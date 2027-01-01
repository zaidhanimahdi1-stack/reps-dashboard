/*
 * sync.js - links everything a rep does on his phone to the server, so the manager sees it.
 * Loaded BEFORE app.js (uses its globals lazily: S, ME, ADMIN, PH, render, softRender, idb*, QK, MI ...).
 * Server: Supabase edge function "repdata" (see supabase/repdata.ts). If window.KH_API is missing this file does nothing.
 *
 *  rep:     every chk() write (prospects, done tasks, MSL counts, own customers, spin, today area ...) and every
 *           stand/ad photo is queued, pushed with the rep code, and pulled back on any other device.
 *  manager: pulls everything (needs the write token), merges new prospects into S.reps[].pros, marks single-rep
 *           tasks as done, and shows an activity card (MSL, photos, customers ...) on each rep's page.
 */
(function () {
  var API = window.KH_REP_API || (window.KH_API ? String(window.KH_API).replace(/\/state$/, "/repdata") : "");
  var KHS = window.KHS = { enabled: !!API, all: null, lastAll: 0 };
  if (!API) return;

  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function post(body, hdr) {
    return fetch(API, { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, hdr || {}), body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) { var e = new Error("http " + r.status); e.status = r.status; throw e; } return r.json(); });
  }
  function tok() { return lget("kh_write_token") || ""; }
  function me() { try { return ME ? S.reps.filter(function (r) { return r.id === ME; })[0] || null : null; } catch (e) { return null; } }
  function rdKey(rep, k) { return "rd|" + rep + "|" + k; }
  function tsKey(rep, k) { return "rdts|" + rep + "|" + k; }
  function loadQ(rep) { try { var q = JSON.parse(lget("kh_q|" + rep) || "null"); if (q && q.i) return { i: q.i, p: q.p || [], d: q.d || [] }; } catch (e) {} return { i: {}, p: [], d: [] }; }
  function saveQ(rep, q) { lset("kh_q|" + rep, JSON.stringify(q)); }
  function uniq(a) { var s = {}; return a.filter(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function rerender() { try { if (typeof softRender === "function") softRender(); } catch (e) {} }

  /* ---------------- rep side: push ---------------- */
  var FT = null, busy = false, RT = null;
  function schedule(ms) { clearTimeout(FT); FT = setTimeout(flush, ms == null ? 1500 : ms); }
  KHS.onSet = function (rep, k, v) {
    if (!rep || typeof k !== "string") return;
    lset(tsKey(rep, k), String(Date.now()));
    var q = loadQ(rep); q.i[k] = 1; saveQ(rep, q); schedule();
  };
  KHS.sid = function (rep) { return rep + ":" + Date.now() + ":" + Math.random().toString(36).slice(2, 7); };
  KHS.photo = function (sid) { var rep = window.ME; if (!rep || !sid) return; var q = loadQ(rep); q.p = uniq(q.p.concat([sid])); saveQ(rep, q); schedule(300); };
  KHS.delPhoto = function (sid) { var rep = window.ME; if (!rep || !sid) return; var q = loadQ(rep); q.d = uniq(q.d.concat([sid])); q.p = q.p.filter(function (x) { return x !== sid; }); saveQ(rep, q); schedule(300); };

  function flush() {
    if (busy) return;
    var rp = me(); if (!rp || !rp.code) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    var rep = rp.id, q = loadQ(rep);
    var keys = Object.keys(q.i), items = [], sentTs = {};
    keys.forEach(function (k) {
      var v = lget(rdKey(rep, k)); if (v === null) { delete q.i[k]; return; }
      var ts = +lget(tsKey(rep, k)) || Date.now(); sentTs[k] = ts; items.push({ k: k, v: v, ts: ts });
    });
    var photos = [], sid = null;
    if (q.p.length) {
      sid = q.p[0]; var rec = (window.PH || []).filter(function (x) { return x.sid === sid; })[0];
      if (rec) photos.push({ sid: rec.sid, mk: rec.mk, kind: rec.kind, shop: rec.shop, w: rec.w, h: rec.h, note: rec.note, ts: rec.ts, img: rec.img || "" });
      else { q.p.shift(); saveQ(rep, q); sid = null; }
    }
    var del = q.d.slice(0, 100);
    if (!items.length && !photos.length && !del.length) { saveQ(rep, q); return; }
    busy = true;
    post({ op: "push", rep: rep, code: rp.code, items: items, photos: photos, del: del }).then(function () {
      var q2 = loadQ(rep);
      keys.forEach(function (k) { if (sentTs[k] !== undefined && (+lget(tsKey(rep, k)) || 0) === sentTs[k]) delete q2.i[k]; else if (sentTs[k] === undefined) delete q2.i[k]; });
      if (sid) q2.p = q2.p.filter(function (x) { return x !== sid; });
      q2.d = q2.d.filter(function (x) { return del.indexOf(x) < 0; });
      saveQ(rep, q2); busy = false; KHS.lastOk = Date.now();
      markSent(rep);
      if (Object.keys(q2.i).length || q2.p.length || q2.d.length) schedule(200);
    }, function (e) {
      busy = false;
      if (e && e.status === 403) return; // wrong code: nothing to retry
      clearTimeout(RT); RT = setTimeout(flush, 20000);
    });
  }
  // the old flow used p.sent to track "sent to manager by WhatsApp"; now a successful sync counts as sent
  function markSent(rep) {
    try {
      var raw = lget(rdKey(rep, "pros")); if (!raw) return;
      var a = JSON.parse(raw), ch = false;
      a.forEach(function (p) { if (p && p.sent === false) { p.sent = true; ch = true; } });
      if (ch) { lset(rdKey(rep, "pros"), JSON.stringify(a)); KHS.onSet(rep, "pros", "x"); }
    } catch (e) {}
  }
  window.addEventListener("online", function () { schedule(500); });

  /* ---------------- rep side: pull ---------------- */
  function idbPut(rec, cb) {
    idbOpen(function (d) { if (!d) return cb(); try { var tx = d.transaction("p", "readwrite"); tx.objectStore("p").put(rec); tx.oncomplete = function () { cb(); }; tx.onerror = function () { cb(); }; } catch (e) { cb(); } });
  }
  function applyPhotos(rep, list, done) {
    var changed = false;
    idbAll(function (local) {
      var bySid = {}; local.forEach(function (x) { if (x.sid) bySid[x.sid] = x; });
      var ops = [];
      // legacy photos made before sync existed: give them an id and upload
      local.forEach(function (x) { if (x.rep === rep && !x.sid) { x.sid = rep + ":" + (x.ts || Date.now()) + ":" + x.id; bySid[x.sid] = x; ops.push(function (n) { idbPut(x, n); }); KHS.photo(x.sid); changed = true; } });
      list.forEach(function (p) {
        var l = bySid[p.sid];
        if (p.del) { if (l) { ops.push(function (n) { idbDel(l.id, n); }); changed = true; } return; }
        if (!l && p.img) { ops.push(function (n) { idbAdd({ sid: p.sid, rep: rep, mk: p.mk, kind: p.kind, shop: p.shop, w: p.w, h: p.h, note: p.note, img: p.img, ts: p.ts }, function () { n(); }); }); changed = true; }
      });
      (function run(i) { if (i >= ops.length) { if (changed && typeof refreshPH === "function") refreshPH(function () { done(true); }); else done(false); return; } ops[i](function () { run(i + 1); }); })(0);
    });
  }
  function pull(rep, code, cb) {
    var since = +lget("kh_ps|" + rep) || 0;
    post({ op: "pull", rep: rep, code: code, since: since }).then(function (res) {
      var changed = false, srv = {};
      (res.items || []).forEach(function (it) {
        srv[it.k] = it.ts;
        var lts = +lget(tsKey(rep, it.k)) || 0;
        if (it.ts > lts) { if (lget(rdKey(rep, it.k)) !== it.v) { lset(rdKey(rep, it.k), it.v); changed = true; } lset(tsKey(rep, it.k), String(it.ts)); }
      });
      // local values the server does not have (or has older) -> queue them
      var q = loadQ(rep), pre = "rd|" + rep + "|", n = 0;
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var kk = localStorage.key(i); if (!kk || kk.indexOf(pre) !== 0) continue;
          var k = kk.slice(pre.length), lts = +lget(tsKey(rep, k)) || 0;
          if (srv[k] === undefined || lts > srv[k]) { if (!lts) lset(tsKey(rep, k), String(Date.now())); q.i[k] = 1; n++; }
        }
      } catch (e) {}
      if (n) saveQ(rep, q);
      var ps = res.photos || [], mx = since;
      ps.forEach(function (p) { if (p.ts > mx) mx = p.ts; });
      applyPhotos(rep, ps, function (pc) {
        if (ps.length) lset("kh_ps|" + rep, String(mx));
        if (res.more) return pull(rep, code, cb);
        if (changed || pc) rerender();
        schedule(300);
        if (cb) cb();
      });
    }, function () { if (cb) cb(); });
  }

  /* rep's status overlay: manager's decision wins unless the rep has an unsent change */
  KHS.overlay = function (arr) {
    try {
      var rp = me(); if (!rp || !rp.pros || !rp.pros.length) return arr;
      var mp = {}; rp.pros.forEach(function (p) { mp[(p.name + "|" + p.phone).toLowerCase()] = p; });
      arr.forEach(function (p) { var m = mp[(p.name + "|" + p.phone).toLowerCase()]; if (m && p.sent !== false && m.status) p.status = m.status; });
    } catch (e) {}
    return arr;
  };

  /* rep devices also pick up manager changes (statuses, new tasks, announcements...) */
  function refreshState() {
    if (!window.KH_API || window.ADMIN) return;
    var rp = me(); if (!rp || rp.sup) return;
    fetch(window.KH_API, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.quarters || !j.reps) return;
      if ((+j.ts || 0) > (+S.ts || 0)) { window.S = j; rerender(); }
    }).catch(function () {});
  }

  /* ---------------- manager side ---------------- */
  function parse(v) { try { return JSON.parse(v); } catch (e) { return null; } }
  function repMap(res) {
    var m = {};
    (res.items || []).forEach(function (x) { (m[x.rep] = m[x.rep] || {})[x.k] = { v: x.v, ts: x.ts }; });
    return m;
  }
  function merge(res) {
    var m = repMap(res), changed = false;
    S.reps.forEach(function (r) {
      var d = m[r.id]; if (!d || !d.pros) return;
      var list = parse(d.pros.v); if (!Array.isArray(list)) return;
      if (!r.pros) r.pros = [];
      list.forEach(function (x) {
        if (!x || !x.name) return;
        var k = (x.name + "|" + x.phone).toLowerCase(), f = r.pros.filter(function (y) { return (y.name + "|" + y.phone).toLowerCase() === k; })[0];
        if (!f) { r.pros.push({ id: x.id || ("p" + Date.now() + Math.random().toString(36).slice(2, 6)), name: x.name, phone: x.phone, area: x.area || "", status: x.status || "محتمل", note: x.note || "", ts: x.ts || Date.now() }); changed = true; }
        else if (x.sent === false && (f.status !== x.status || f.note !== x.note)) { f.status = x.status; f.note = x.note; changed = true; }
      });
    });
    (S.tasks || []).forEach(function (t) {
      if (t.done || !t.to || t.to === "all") return;
      var d = m[t.to]; if (d && d["tdone:" + t.id]) { t.done = true; changed = true; }
    });
    return changed;
  }
  function pullAll(cb) {
    if (!tok()) { KHS.noToken = true; if (cb) cb(); return; }
    post({ op: "all" }, { "X-Write-Token": tok() }).then(function (res) {
      KHS.all = res; KHS.lastAll = Date.now(); KHS.noToken = false;
      var ch = false; try { ch = merge(res); } catch (e) {}
      if (ch) { try { touch(); } catch (e) {} }
      rerender(); if (cb) cb();
    }, function (e) { if (e && e.status === 403) KHS.noToken = true; if (cb) cb(); });
  }

  KHS.activityHtml = function (rp) {
    if (!KHS.all) return KHS.noToken ? '<div class="card"><div class="mute">لعرض نشاط المندوب افتح الرابط مرة وحدة مع رمز الحفظ (?wt=...)</div></div>' : "";
    var m = repMap(KHS.all)[rp.id] || {}, plan = planOf(rp, S.cur), mk = QK() + "|" + MI, mo = plan.months[MI] || {};
    var ph = (KHS.all.photos || []).filter(function (x) { return x.rep === rp.id && x.mk === mk && !x.del; });
    var st = ph.filter(function (x) { return x.kind === "stand"; }).length, ad = ph.filter(function (x) { return x.kind === "ad"; }).length;
    function row(a, b) { return '<div class="row"><span>' + a + '</span><b>' + b + '</b></div>'; }
    var h = '<div class="card" id="actCard"><b>نشاط المندوب — ' + esc(mo.n || "") + '</b>';
    h += row("صور الستاندات", st + (+plan.sp ? " من " + plan.sp : "")) + row("طلبات الإعلان", ad + (+plan.adT ? " من " + plan.adT : ""));
    (plan.msl || []).forEach(function (it) { var c = m["msl:" + QK() + ":" + MI + ":" + it.id]; h += row("MSL: " + esc(it.n), (+(c && c.v) || 0) + (+it.target ? " من " + it.target : "") + " كارتون"); });
    var mc = m.mycust ? parse(m.mycust.v) : null, mine = Array.isArray(mc) ? mc.length : 0;
    h += row("زبائن أضافهم المندوب", mine);
    var pr = m.pros ? parse(m.pros.v) : null; h += row("زبائن محتملون", Array.isArray(pr) ? pr.length : 0);
    var ta = m["area:" + todayStr()]; h += row("منطقة اليوم", ta && ta.v ? esc(ta.v) : "—");
    h += row("عجلة الهدايا (هذه الفترة)", (m["spin:" + QK() + ":" + MI] || m["spin:" + QK() + ":" + (typeof gid === "function" ? gid() : MI)]) ? "لفّ" : "ما لفّ");
    var mine2 = (S.tasks || []).filter(function (t) { return t.to === "all" || t.to === rp.id; }), dn = mine2.filter(function (t) { return t.done || m["tdone:" + t.id]; }).length;
    h += row("التاسكات المنجزة", dn + " من " + mine2.length);
    h += '<button class="btn g" data-actph="' + esc(rp.id) + '" style="margin-top:8px">عرض صور هذا الشهر (' + (st + ad) + ')</button><div id="actImgs"></div></div>';
    return h;
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-actph]"); if (!b) return;
    var box = document.getElementById("actImgs"); if (!box) return;
    box.innerHTML = '<div class="mute">جاري التحميل...</div>';
    post({ op: "photos", rep: b.dataset.actph, mk: QK() + "|" + MI }, { "X-Write-Token": tok() }).then(function (res) {
      var L = res.photos || [];
      box.innerHTML = L.length ? '<div class="grid">' + L.map(function (x) {
        return '<div class="card it"><div class="thumb"><img src="' + x.img + '" alt=""></div><div class="b"><div class="mute">' + (x.kind === "ad" ? "إعلان: " : "ستاند: ") + esc(x.shop || "بدون اسم") + (x.kind === "ad" && (x.w || x.h) ? " (" + esc(x.w) + "×" + esc(x.h) + ")" : "") + (x.note ? " — " + esc(x.note) : "") + '</div></div></div>';
      }).join("") + '</div>' : '<div class="mute">ما فيه صور هذا الشهر</div>';
    }, function () { box.innerHTML = '<div class="mute">تعذر التحميل</div>'; });
  });
  // put the activity card on the rep page of the manager
  var _t = setInterval(function () {
    if (typeof adminEdit !== "function" || typeof S === "undefined") return; clearInterval(_t);
    var orig = adminEdit;
    window.adminEdit = adminEdit = function (rp) { var h = orig(rp), c = ""; try { c = KHS.activityHtml(rp); } catch (e) {} if (!c) return h; var i = h.indexOf('<div class="hero">'); return i < 0 ? c + h : h.slice(0, i) + c + h.slice(i); };
  }, 200);

  /* ---------------- lifecycle ---------------- */
  var started = null, timer = null;
  function tick() {
    var who = window.ADMIN ? "admin" : (window.ME || null);
    if (who === started) return;
    started = who; clearInterval(timer); timer = null;
    if (!who) return;
    if (who === "admin") { pullAll(); timer = setInterval(function () { if (!document.hidden) pullAll(); }, 60000); return; }
    var rp = me(); if (!rp) return;
    pull(rp.id, rp.code, function () { refreshState(); });
    timer = setInterval(function () { if (document.hidden) return; var r = me(); if (r) { pull(r.id, r.code); refreshState(); } }, 60000);
  }
  setInterval(tick, 800);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    if (window.ADMIN) pullAll(); else { var r = me(); if (r) { pull(r.id, r.code); refreshState(); } }
  });
})();

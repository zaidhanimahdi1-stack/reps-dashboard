/*
 * claude-shim.js
 * ---------------------------------------------------------------
 * The original app ran inside "Claude Artifacts" and saved its data with
 *     const ART = await claude.use("artifact");  ART.publish(...)
 * That runtime does not exist outside Claude. This file re-implements ONLY the
 * small part the app uses, and sends the saved state to server.js
 * (PUT /api/state) instead.
 *
 * Behaviour copied from the Claude runtime:
 *   - publish() resolves when saved.
 *   - If someone else saved first ("conflict") the page reloads to the newest
 *     data and the rejected edit is dropped (app.js shows a notice).
 *   - claude.use("<anything else>") resolves to null (capability unavailable).
 *
 * When the page runs inside Claude (window.claude already exists) this file does nothing.
 */
(function () {
  if (window.claude && window.claude.use) return;

  // timestamp of the data this page was loaded with (used for conflict detection)
  var base = 0;
  try { base = (window.__SEED && +window.__SEED.ts) || 0; } catch (e) {}

  // Optional write token (see README, section "Security"). Pass once as  ?wt=TOKEN
  try {
    var m = location.search.match(/[?&]wt=([^&]+)/);
    if (m) {
      localStorage.setItem("kh_write_token", decodeURIComponent(m[1]));
      history.replaceState(null, "", location.pathname);
    }
  } catch (e) {}
  function token() { try { return localStorage.getItem("kh_write_token") || ""; } catch (e) { return ""; } }

  var artifact = {
    publish: function (payload) {
      var json = null;
      if (payload && typeof payload === "object" && payload["data.js"]) {
        // app.js sends  { "data.js": { content: "window.__SEED={...};" } }
        json = String(payload["data.js"].content || "").replace(/^window\.__SEED=/, "").replace(/;\s*$/, "");
      } else if (typeof payload === "string") {
        // fallback path of app.js: whole HTML document with the seed embedded
        var mm = payload.match(/<script type="application\/json" id="seed">([\s\S]*?)<\/script>/);
        if (mm) json = mm[1];
      }
      if (!json) return Promise.reject({ code: "invalid_content" });
      return fetch(window.KH_API||"api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Base-Ts": String(base), "X-Write-Token": token() },
        body: json
      }).then(function (r) {
        if (r.status === 409) { setTimeout(function () { location.reload(); }, 700); return Promise.reject({ code: "conflict" }); }
        if (r.status === 401 || r.status === 403) return Promise.reject({ code: "not_writer" });
        if (!r.ok) return Promise.reject({ code: "error" });
        return r.json().then(function (o) { base = o.ts; return o; });
      }, function () { return Promise.reject({ code: "network" }); });
    }
  };

  window.claude = {
    use: function (name) { return Promise.resolve(name === "artifact" ? artifact : null); }
  };
})();

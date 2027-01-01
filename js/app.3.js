 var h='<div style="display:flex;justify-content:space-between;align-items:center"><h2>'+esc(rp.name)+'</h2><button class="btn g sm" data-back="1">رجوع</button></div>'+qChips();
 h+='<div class="hero"><div class="mute">هدف هذا الربع</div><div class="big">'+fm(tt)+'</div></div>';
 var others=S.reps.map(function(r,i){return i===SEL?"":'<option value="'+i+'">'+esc(r.name)+'</option>'}).join("");
 var b='<div class="f2">'+fld("reps."+SEL+".name",rp.name,"الاسم")+fld("reps."+SEL+".code",rp.code,"الرمز")+'</div>';
 b+='<label class="lbl" for="supSel">الصلاحية</label><select id="supSel"><option value="0"'+(rp.sup?'':' selected')+'>مندوب عادي</option><option value="1"'+(rp.sup?' selected':'')+'>مدير مندوبين (يكدر يضيف مبيعات الكل)</option></select>';
 if(S.reps.length>1)b+='<div class="f3"><div><label>انسخ خطة هذا الربع من مندوب</label><select id="cpSel">'+others+'</select></div><span></span><button class="btn g" id="cpGo">نسخ</button></div>';
 b+='<h3 class="sec">نظام الراتب</h3>'+repPayBox(rp)+'<div style="margin-top:14px"><button class="btn g" data-delrep="'+SEL+'">حذف هذا المندوب</button></div>';
 h+=accH("a-info","بيانات المندوب والراتب",b,(rp.pay&&rp.pay.custom?"نظام راتب خاص":"نفس نظام الباقين"),false);
 var mb='';plan.months.forEach(function(m,i){mb+='<div class="f2">'+fld(pre+".months."+i+".n",m.n,"الشهر")+fld(pre+".months."+i+".t",m.t,"الهدف","n")+'</div>'});
 mb+='<h3 class="sec">بنزين الأشهر (تضيفه أنت للراتب)</h3><div class="f2">'+plan.months.map(function(m,i){return fld(pre+".fuel."+i,(plan.fuel||[])[i]||0,"بنزين "+m.n+" (د.ع)","n")}).join("")+'</div>';
 mb+='<h3 class="sec">الصور والإعلانات والـMSL: مكافأة وخصم</h3><div class="f2">'+fld(pre+".sp",plan.sp||0,"هدف صور الستاندات بالشهر","n")+fld(pre+".spPen",plan.spPen||0,"خصم عن كل صورة ناقصة (د.ع)","n")+fld(pre+".adT",plan.adT||0,"هدف طلبات الإعلان بالشهر","n")+fld(pre+".adPen",plan.adPen||0,"خصم عن كل إعلان ناقص (د.ع)","n")+fld(pre+".spBon",plan.spBon||0,"مكافأة عن كل صورة ستاند (د.ع)","n")+fld(pre+".adBon",plan.adBon||0,"مكافأة عن كل طلب إعلان (د.ع)","n")+fld(pre+".mslPen",mslPenOf(plan),"خصم عن كل كارتون MSL ناقص (د.ع)","n")+'</div>';
 h+=accH("a-tg","الأهداف والبنزين والمكافآت",mb,"أهداف الأشهر، البنزين، المكافآت والخصومات",true);
 h+=accH("a-cu","زبائن المندوب (إكسل)",custAdmin(rp),(rp.cust||[]).length+" زبون",false);
 KINDS.forEach(function(k){h+=accH("a-"+k,KNAME[k],itemsEdit(k,pre,plan[k]),plan[k].length+" عنصر",false)});
 return h}
function adminSet(){
 var h='<h2>الإعدادات</h2>'+qChips();
 h+=accH("g-q","الأرباع",'<div class="f3"><div><label>ربع جديد</label><input id="nq" placeholder="مثال: الربع 1 / 2027"></div><span></span><button class="btn" id="anq">إضافة</button></div><div class="mute">ينسخ خطة كل مندوب من الربع الحالي كنقطة بداية.</div><div class="f3" style="margin-top:14px"><div><label>اسم الربع الحالي</label><input id="qn" value="'+esc(S.cur)+'"></div><button class="btn" id="rnq">حفظ الاسم</button><button class="btn g" id="dq">حذف الربع</button></div><div class="mute" id="qErr" style="color:var(--bad);margin-top:6px"></div>',esc(S.cur),false);
 h+=accH("g-ann","إعلان للمندوبين",annAdmin(),(S.anns&&S.anns.length)?S.anns.length+" إعلان":"ما فيه إعلان",!(S.anns&&S.anns.length));
 h+=accH("g-gift","الهدايا الشهرية (عجلة الحظ)",giftAdmin(),(+S.gift.thr?fm(+S.gift.thr):"ما انحدد رقم")+" · "+giftItems().length+" هدية",false);
 h+=accH("g-w","واتساب المدير ورمز الدخول",fld("mgrPhone",S.mgrPhone,"رقم واتساب المدير (بصيغة دولية بدون +، مثال 9647701234567)")+'<div style="height:10px"></div>'+fld("grpLink",S.grpLink,"رابط مجموعة واتساب للمندوبين (للدردشة بينهم)")+'<div class="mute" style="margin:4px 0 10px">رسائل المندوبين (المحتملين والتقارير) تنفتح مباشرة على هذا الرقم.</div>'+fld("pin",S.pin,"رمز دخول المدير"),S.mgrPhone?esc(S.mgrPhone):"ما انحدد رقم بعد",!S.mgrPhone);
 return h}
/* sales tab: import + whatsapp fallback */
var _salesAdmin=salesAdmin;
salesAdmin=function(){var h=_salesAdmin();
 if(LASTSALES)h+='<a class="btn wa" style="width:100%;margin-top:10px" target="_blank" rel="noopener" href="'+waBase()+encodeURIComponent(LASTSALES)+'">أرسل نفس المبيعات للمدير بواتساب (إذا ما انحفظت)</a>';
 if(ADMIN)h+=accH("simp","استيراد مبيعات من رسالة",'<div class="mute" style="margin-bottom:6px">الصق رسالة مدير المندوبين (سطر لكل مندوب: الاسم: المبلغ، وفيها التاريخ).</div><textarea id="simp" rows="5"></textarea><button class="btn g" id="simpGo" style="margin-top:8px;width:100%">استيراد</button>',"",false);
 return h};
function importSales(text){var d=(text.match(/(\d{4}-\d{2}-\d{2})/)||[])[1]||VD||todayStr(),n=0;
 text.split(/\r?\n/).forEach(function(l){var m=l.match(/^\s*(.+?)\s*[:：]\s*([\d,٬.]+)\s*$/);if(!m)return;var nm=m[1].trim().toLowerCase(),v=+m[2].replace(/[,٬]/g,"");
  var r=S.reps.filter(function(x){return x.name.trim().toLowerCase()===nm})[0];if(r&&v>0){if(!r.sales)r.sales=[];r.sales.push({id:"s"+Date.now()+n,q:S.cur,m:VM,d:d,a:v});n++}});return n}
/* listeners */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button,a");
 var mp=$("mpop");if(!b){if(mp)mp.hidden=true;return}
 if(b.id==="hmenu"){themeLabel();mp.hidden=!mp.hidden;return}
 if(mp)mp.hidden=true;
 if(b.id==="mtheme"||b.id==="ltheme"){var t=curTheme()==="dark"?"light":"dark";applyTheme(t);try{localStorage.setItem("kh_theme",t)}catch(x){}return}
 if(b.dataset.area!==undefined&&ME){CA=b.dataset.area;if(CA)chk("area:"+todayStr(),CA);render();return}
 if(b.dataset.vis&&ME){var key="visit:"+todayStr()+":"+b.dataset.vis;chk(key,chk(key)?"":"1");var rp=myRep(),ar=todayArea(),g=areaGroups(rp);render();if(CA&&g[CA]){var s=vstat(rp,CA);if(s.v>=s.n&&s.n)toast("كملت كل زبائن "+CA+" ✓")}return}
 if(b.dataset.edit!==undefined&&ADMIN){SEL=+b.dataset.edit;EDIT=true;window.scrollTo(0,0);render();return}
 if(b.dataset.back&&ADMIN){EDIT=false;window.scrollTo(0,0);render();return}
 if(b.id==="simpGo"&&ADMIN){var n=importSales($("simp").value);if(!n){toast("ما لقيت مبالغ، تأكد من الصيغة");return}clearDraft(["simp"]);render();touch();toast("انستوردت "+n+" قيد ✓");return}
});
document.addEventListener("change",function(e){var t=e.target;
 if(t.id==="supSel"&&ADMIN){var rp=S.reps[SEL];if(rp){rp.sup=t.value==="1";render();touch()}return}
 if(t.dataset.gimg!==undefined&&ADMIN&&t.files[0]){var i=+t.dataset.gimg;resizeImg(t.files[0],function(url){if(!url){toast("تعذر تحميل الصورة");return}S.gift.items[i].img=url;render();touch()},320,0.7)}
});

/* ===== v7 ===== */
function addMonth(p){if(!p.months)p.months=[];var l=p.months[p.months.length-1]||{t:0};p.months.push({n:"الشهر "+(p.months.length+1),t:l.t});if(!p.fuel)p.fuel=[];while(p.fuel.length<p.months.length)p.fuel.push(0)}
function migMonths(){if(S.mo4)return;S.mo4=1;
 function f(p){if(p&&p.months&&p.months.length===3)addMonth(p)}
 Object.keys(S.quarters).forEach(function(q){f(S.quarters[q])});
 S.reps.forEach(function(r){Object.keys(r.plan||{}).forEach(function(q){f(r.plan[q])})})}
var _r0=render0;render0=function(){migMonths();_r0()};
/* gifts per quarter or month */
function gper(){return S.gift&&S.gift.per==="m"?"m":"q"}
function gid(){return gper()==="q"?"Q":MI}
function gword(){return gper()==="q"?"الربع":"الشهر"}
function gcol(rp){var s=0;if(gper()!=="q")return monthSum(rp,S.cur,MI);((S.quarters[S.cur]||{}).months||[]).forEach(function(m,i){s+=monthSum(rp,S.cur,i)});return s}
function gname(rp){if(gper()==="q")return S.cur;var m=planOf(rp,S.cur).months[MI];return m?m.n:""}
function gspin(){return chk("spin:"+QK()+":"+gid())}
function giftPick(rp,mi){var it=giftItems();if(!it.length)return-1;var s=rp.id+"|"+QK()+"|"+(gper()==="q"?"Q":mi),h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)%it.length}
function giftCard(rp){var it=giftItems();if(!it.length)return"";
 var thr=+S.gift.thr||0,col=gcol(rp),sp=gspin();
 var tx=sp?"ربحت: "+it[giftPick(rp,MI)]+" — اضغط للتفاصيل":(thr>0&&col>=thr)?"وصلت الرقم! اضغط والف العجلة":(thr>0?"حقق "+fm(thr)+" لتلف العجلة (باقي "+fm(thr-col)+")":"المدير ما حدد رقم فتح العجلة بعد");
 return '<button class="gcard" data-wh="1">'+IC.gift+'<span><b>هدايا هذا '+gword()+'</b><small>'+tx+'</small></span></button>'}
function giftStatus(rp){var it=giftItems(),thr=+S.gift.thr||0,col=gcol(rp),sp=gspin(),k=giftPick(rp,MI);
 if(!it.length)return"";
 if(sp&&k>=0)return"لفّ العجلة وربح: "+it[k];
 if(!thr)return"رقم فتح العجلة ما انحدد بعد";
 if(col>=thr)return"وصل رقم الهدية ("+fm(thr)+") ولسه ما لفّ العجلة";
 return"ما وصل رقم الهدية ("+fm(thr)+") — باقي "+fm(thr-col)}
function winLink(rp,gift,col){return waBase()+encodeURIComponent("🎁 "+rp.name+" ربح بعجلة الهدايا ("+gname(rp)+")\nالهدية: "+gift+"\nمبيعاته: "+fm(col)+(+S.gift.thr?" (الرقم المطلوب "+fm(+S.gift.thr)+")":""))}
function giftResult(o,rp){return '<div class="gres">'+(o.img?'<img src="'+o.img+'" alt="'+esc(o.n)+'">':'')+'<div>ربحت: <b>'+esc(o.n)+'</b></div><a class="btn wa sm" target="_blank" rel="noopener" href="'+winLink(rp,o.n,gcol(rp))+'">أبلغ المدير بفوزي</a></div>'}
function openWheel(){var rp=myRep();if(!rp)return;var it=giftObjs(),thr=+S.gift.thr||0,col=gcol(rp),unl=thr>0&&col>=thr,sp=gspin(),k=giftPick(rp,MI);
 var h='<div class="whc"><button class="ib" id="whx" aria-label="إغلاق" style="position:absolute;top:10px;inset-inline-start:10px;background:var(--line);color:var(--ink);font-size:22px">×</button><h2>عجلة هدايا '+(gper()==='q'?'هذا الربع':esc(gname(rp)))+'</h2>';
 if(!it.length)h+='<div class="mute">ما حدد المدير هدايا بعد.</div>';
 else{
  h+=wheelSvg(it,sp&&k>=0?(360*6-(k+.5)*360/it.length):0,false);
  if(thr)h+='<div class="bar"><i class="'+(unl?'o':'')+'" style="width:'+Math.min(100,col/thr*100)+'%"></i></div><div class="mute">مبيعاتك '+fm(col)+' من '+fm(thr)+'</div>';
  h+='<div id="whres" style="margin:8px 0">'+(sp&&k>=0?giftResult(it[k],rp):'')+'</div>';
  h+='<button class="btn" id="spinGo" style="width:100%"'+(unl&&!sp?'':' disabled')+'>'+(sp?'لفيت هذا '+gword()+' ✓':unl?'لف العجلة':(thr>0?'مقفلة — باقي '+fm(thr-col):'غير مفعّلة بعد'))+'</button>'}
 $("wh").innerHTML=h+'</div>';$("wh").hidden=false}
function doSpin(){var rp=myRep(),it=giftObjs(),k=giftPick(rp,MI);if(!rp||k<0||gspin())return;
 chk("spin:"+QK()+":"+gid(),"1");var seg=360/it.length,rot=360*6-(k+.5)*seg+(Math.random()-.5)*seg*.6,g=$("whg"),b=$("spinGo");
 b.disabled=true;b.textContent="...";void g.getBoundingClientRect();g.style.transition="transform 4.5s cubic-bezier(.12,.7,.1,1)";g.style.transform="rotate("+rot+"deg)";
 setTimeout(function(){var r=$("whres");if(r)r.innerHTML=giftResult(it[k],rp);if($("spinGo"))$("spinGo").textContent="لفيت هذا "+gword()+" ✓"},4700)}
function giftAdmin(){var p=gper();
 var h='<label class="lbl" for="gper" style="margin-top:0">العجلة تنلف كل</label><select id="gper"><option value="q"'+(p==="q"?' selected':'')+'>ربع (مبيعات الربع كله)</option><option value="m"'+(p==="m"?' selected':'')+'>شهر (مبيعات الشهر)</option></select>';
 h+='<div style="height:10px"></div>'+fld("gift.thr",S.gift.thr,"رقم المبيعات لفتح العجلة (د.ع) — لا علاقة له بالتاركت","n")+'<div class="mute" style="margin:4px 0 10px">أي مندوب توصل مبيعاته لهذا الرقم خلال '+(p==="q"?"الربع":"الشهر")+' تنفتح له العجلة ويلف مرة وحدة. الهدية تنحدد لحالها وما يكدر يعيد اللف.</div>';
 S.gift.items.forEach(function(x,i){h+='<div class="card" style="padding:10px"><div class="f3" style="grid-template-columns:1fr auto">'+fld("gift.items."+i+".n",x.n,"الهدية "+(i+1))+'<button class="btn g" data-delgift="'+i+'">حذف</button></div>'+(x.img?'<img src="'+x.img+'" alt="" style="height:70px;border-radius:10px;margin-top:8px;display:block">':'')+'<label class="lbl">صورة الهدية (تطلع للمندوب إذا ربحها)</label><input type="file" accept="image/*" data-gimg="'+i+'"></div>'});
 h+='<div style="margin-top:10px"><button class="btn" id="addgift">+ إضافة هدية</button></div>';
 var it=giftItems();
 if(it.length&&S.reps.length){h+='<h3 class="sec">هدية كل مندوب إذا لفّ ('+(p==="q"?S.cur:"الشهر "+(MI+1))+')</h3>';S.reps.forEach(function(r){var k=giftPick(r,MI);h+='<div class="row"><span>'+esc(r.name)+'</span><b>'+(k>=0?esc(it[k]):"-")+'</b></div>'})}
 return h}
/* quarters + targets */
function qtBox(){var q=S.quarters[S.cur],n=q.months.length;
 var h='<label class="lbl" for="qn" style="margin-top:0">اسم الربع الحالي</label><input id="qn" value="'+esc(S.cur)+'"><div class="f2" style="margin-top:8px"><button class="btn" id="rnq">حفظ الاسم</button><button class="btn g" id="dq">حذف الربع</button></div><div class="mute" id="qErr" style="color:var(--bad);margin-top:6px"></div>';
 h+='<label class="lbl" for="nq">ربع جديد (ينسخ الأهداف الحالية)</label><input id="nq" placeholder="مثال: الربع 1 / 2027"><button class="btn" id="anq" style="margin-top:8px;width:100%">إضافة ربع</button>';
 h+='<div class="row" style="margin-top:12px"><span>عدد أشهر الربع</span><span style="display:flex;gap:10px;align-items:center"><button class="btn g sm" id="mdec" aria-label="نقص شهر">−</button><b>'+n+'</b><button class="btn g sm" id="minc" aria-label="زيادة شهر">+</button></span></div>';
 h+='<label class="lbl" for="uni">هدف موحد لكل المندوبين وكل الأشهر (د.ع)</label><input id="uni" inputmode="numeric" placeholder="مثال: 60000000"><button class="btn" id="uniGo" style="margin-top:8px;width:100%">طبّق الهدف على الكل</button>';
 h+='<h3 class="sec">هدف كل مندوب بالأشهر</h3>';
 S.reps.forEach(function(r,ri){var pl=planOf(r,S.cur),pre="reps."+ri+".plan."+S.cur;h+='<div class="card" style="padding:10px"><b>'+esc(r.name)+'</b><div class="f2" style="margin-top:6px">'+pl.months.map(function(m,j){return fld(pre+".months."+j+".t",m.t,m.n,"n")}).join("")+'</div></div>'});
 return h}
function annPage(){return '<h2>الإعلانات</h2>'+annAdmin()}
var BELL='<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 004 0"/></svg>';
function giftPage(){return '<h2>عجلة الهدايا</h2>'+giftAdmin()}
function adminHome(){
 if(EDIT&&S.reps[SEL])return adminEdit(S.reps[SEL]);EDIT=false;
 var q=S.quarters[S.cur],months=(q&&q.months)||[];if(MI>=months.length)MI=0;
 var h='<h2>المندوبين</h2><div class="qk"><button data-go="s-v">'+IC.v+'مبيعات اليوم</button><button data-go="s-a">'+BELL+'الإعلانات</button><button data-go="s-k">'+IC.k+'المحتملون</button><button data-go="s-w">'+IC.gift+'عجلة الهدايا</button><button data-go="s-x">'+IC.t+'التاسكات</button><button data-go="s-g">'+IC.g+'الإعدادات</button></div>';
 h+=qChips()+'<div class="chips">'+months.map(function(m,i){return '<button class="chip" data-mi="'+i+'" aria-pressed="'+(i===MI)+'">'+esc(m.n)+'</button>'}).join("")+'</div>';
 if(!S.reps.length)h+=emptyH("u","ما فيه مندوبين. أضف أول مندوب من تحت.");
 S.reps.forEach(function(r,ri){var tg=planOf(r,S.cur).months[MI],sold=monthSum(r,S.cur,MI),p=tg&&tg.t?sold/tg.t*100:0;
  h+='<button class="rcard" data-edit="'+ri+'"><div class="row" style="padding:0;border:0"><b>'+esc(r.name)+(r.sup?' <span class="pill s2">مدير مندوبين</span>':'')+'</b><b>'+Math.round(p)+'%</b></div><div class="bar"><i class="'+(p>=100?'o':'')+'" style="width:'+Math.min(100,p)+'%"></i></div><div class="mute">'+fm(sold)+(tg?' من '+fm(tg.t):'')+'</div></button>'});
 h+=accH("g-t","الربع والأهداف",qtBox(),S.cur+" · "+months.length+" أشهر",false);
 h+=accH("g-p","نسبة العمولة والشرائح (لكل المندوبين مرة وحدة)",payAdmin(),"الثابت، النسبة، الشرائح",false);
 h+=accH("newrep","+ مندوب جديد",'<div class="f3"><div><label>الاسم</label><input id="rn" placeholder="اسم المندوب"></div><div><label>الرمز</label><input id="rc" inputmode="numeric" placeholder="رمز رقمي"></div><button class="btn" id="addrep">إضافة</button></div><div class="mute" id="repErr" style="color:var(--bad);margin-top:6px"></div>',"",!S.reps.length);
 return h}
function adminSet(){
 var h='<h2>الإعدادات</h2>';
 h+=accH("g-w","واتساب المدير ورمز الدخول",fld("mgrPhone",S.mgrPhone,"رقم واتساب المدير (بصيغة دولية بدون +، مثال 9647701234567)")+'<div style="height:10px"></div>'+fld("grpLink",S.grpLink,"رابط مجموعة واتساب للمندوبين (للدردشة بينهم)")+'<div class="mute" style="margin:4px 0 10px">رسائل المندوبين (المحتملين والتقارير) تنفتح مباشرة على هذا الرقم.</div>'+fld("pin",S.pin,"رمز دخول المدير"),S.mgrPhone?esc(S.mgrPhone):"ما انحدد رقم بعد",true);
 return h}
/* back buttons */
function addBacks(){if(SALESONLY)return;var L=ADMIN?["s-v","s-k","s-g","s-a","s-w","s-x"]:["s-c","s-d","s-m","s-u","s-k","s-r","s-v"];
 L.forEach(function(i){var e=$(i);if(e&&e.innerHTML&&!e.querySelector(".bkb"))e.insertAdjacentHTML("afterbegin",'<button class="btn g sm bkb" data-bk="s-t" style="margin-bottom:10px">→ رجوع للرئيسية</button>')})}
var _rn=render;render=function(){_rn();addBacks()};
var HP=false;
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button,a");if(!b)return;
 if(!HP&&(b.dataset.go||b.dataset.t||b.dataset.edit!==undefined)&&(activeTab()==="s-t"||b.dataset.edit!==undefined)){try{history.pushState({k:1},"");HP=true}catch(x){}}
},true);
try{window.addEventListener("popstate",function(){HP=false;if(ADMIN&&EDIT){EDIT=false;render();showTab("s-t")}else if(activeTab()!=="s-t")showTab("s-t");window.scrollTo(0,0)})}catch(x){}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button,a");if(!b)return;
 if(b.dataset.bk){EDIT=false;showTab(b.dataset.bk);window.scrollTo(0,0);stashUI();return}
 if(!ADMIN)return;
 if(b.id==="minc"){addMonth(S.quarters[S.cur]);S.reps.forEach(function(r){addMonth(planOf(r,S.cur))});render();touch();return}
 if(b.id==="mdec"){var q=S.quarters[S.cur],n=q.months.length;if(n<=1)return;
  var used=S.reps.some(function(r){return(r.sales||[]).some(function(x){return x.q===S.cur&&x.m>=n-1&&(+x.a||0)>0})});
  if(used){toast("فيه مبيعات مسجلة بآخر شهر، ما ينحذف");return}
  q.months.pop();S.reps.forEach(function(r){var p=planOf(r,S.cur);if(p.months.length>1){p.months.pop();if(p.fuel)p.fuel.length=p.months.length}});if(q.fuel)q.fuel.length=q.months.length;if(MI>=q.months.length)MI=0;render();touch();return}
 if(b.id==="uniGo"){var v=+($("uni").value||"").replace(/[^\d]/g,"");if(!(v>0)){toast("اكتب رقم الهدف");return}
  S.quarters[S.cur].months.forEach(function(m){m.t=v});S.reps.forEach(function(r){planOf(r,S.cur).months.forEach(function(m){m.t=v})});clearDraft(["uni"]);render();touch();toast("انطبق الهدف على الكل ✓");return}
});
document.addEventListener("change",function(e){var t=e.target;
 if(t.id==="gper"&&ADMIN){S.gift.per=t.value==="m"?"m":"q";render();touch()}
});
/* ===== v8 ===== */
var AREAS_DEF=[
{g:"بغداد — الرصافة",a:["الأعظمية","الوزيرية","الفضل","الشعب","الحبيبية","حي أور","مدينة الصدر","الشاكرية","الكرادة","الكرادة خارج","الكرادة داخل","الجادرية","العرصات","زيونة","المشتل","الغدير","البلديات","بغداد الجديدة","المعلمين","الأمين","النهضة","الباب الشرقي","الباب المعظم","الشورجة","الشيخ عمر","السعدون","البتاوين","الكسرة","الكمالية","البنوك","القاهرة","جميلة","الزعفرانية","الرصافة","المشروع","حي الجامعة الرصافة","حي تونس","الأورزدي","الصليخ","الفحامة","المنصور الرصافة"].filter(function(x){return x!=="حي الجامعة الرصافة"&&x!=="المنصور الرصافة"})},
{g:"بغداد — الكرخ",a:["المنصور","اليرموك","الحارثية","العامرية","الجامعة","الدورة","الشعلة","الحرية","الكاظمية","الغزالية","العدل","الإسكان","الجهاد","السيدية","البياع","الصالحية","العلاوي","الخضراء","القادسية","الشرطة","المأمون","الجوادين","العطيفية","الرحمانية","الكرخ","حي العامل","الكيلاني","الحي الصناعي","الشرطة الرابعة","الشرطة الخامسة","حي الجزائر","حي الجامعة","الجديدة","الإعلام","الدورة — الميكانيك"].filter(function(x){return x!=="الجديدة"})},
{g:"بغداد — الأطراف",a:["أبو غريب","التاجي","الطارمية","المحمودية","اللطيفية","المدائن","النهروان","الحسينية","الراشدية","الرضوانية","جسر ديالى","الفضيلية","سبع أبكار","الدورة الأطراف"].filter(function(x){return x!=="الدورة الأطراف"})},
{g:"نينوى",a:["الموصل","تلعفر","سنجار","الحمدانية","تلكيف","الشيخان","البعاج","الحضر","القيارة"]},
{g:"أربيل",a:["أربيل","سوران","كويسنجق","شقلاوة","مخمور","ميركسور","كويه","رواندوز","عينكاوة"]},
{g:"السليمانية",a:["السليمانية","رانية","دوكان","حلبجة","كلار","جمجمال","دربندخان","بنجوين","قلعة دزة","سنكاو"]},
{g:"دهوك",a:["دهوك","زاخو","سميل","العمادية","عقرة"]},
{g:"كركوك",a:["كركوك","الحويجة","داقوق","الدبس","ليلان"]},
{g:"صلاح الدين",a:["تكريت","سامراء","بيجي","بلد","الدور","الشرقاط","طوزخورماتو","الضلوعية","العلم","الإسحاقي"]},
{g:"الأنبار",a:["الرمادي","الفلوجة","هيت","حديثة","القائم","عنة","راوة","الخالدية","الرطبة","الكرمة"]},
{g:"ديالى",a:["بعقوبة","الخالص","المقدادية","بلدروز","خانقين","كفري","هبهب","الوجيهية"]},
{g:"واسط",a:["الكوت","الصويرة","الحي","النعمانية","العزيزية","بدرة","الزبيدية","الشيخ سعد","الأحرار"]},
{g:"بابل",a:["الحلة","المسيب","الهاشمية","المحاويل","القاسم","الإسكندرية","جرف الصخر","الكفل"]},
{g:"كربلاء",a:["كربلاء","الهندية","عين التمر","الحر","الخيرات"]},
{g:"النجف",a:["النجف","الكوفة","المناذرة","المشخاب","الحيدرية","الحيرة"]},
{g:"القادسية",a:["الديوانية","عفك","الشامية","الحمزة","الدغارة","السنية"]},
{g:"المثنى",a:["السماوة","الرميثة","الخضر","السلمان","الوركاء"]},
{g:"ذي قار",a:["الناصرية","الشطرة","سوق الشيوخ","الرفاعي","الجبايش","قلعة سكر","الفجر","النصر","الدواية","الإصلاح","الغراف"]},
{g:"ميسان",a:["العمارة","علي الغربي","قلعة صالح","المجر الكبير","الميمونة","الكحلاء","علي الشرقي"]},
{g:"البصرة",a:["البصرة","العشار","الزبير","أبو الخصيب","الفاو","القرنة","شط العرب","المدينة","الهارثة","سفوان","أم قصر","البراضعية","الجمهورية"]}
];
var AIDX=null,AG=0;
function areasInit(){if(!S.tasks)S.tasks=[];if(!S.areas||!S.areas.length)S.areas=clone(AREAS_DEF);S.reps.forEach(function(r){(r.pros||[]).forEach(function(p){if(p.status==="غير مهتم")p.status="مرفوض"})})}
var _r08=render0;render0=function(){areasInit();AIDX=null;_r08()};
function nk(s){return String(s||"").replace(/[ً-ٰٟـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/^\s*(حي|منطقه|منطقة)\s+/,"").replace(/\s+/g,"").toLowerCase()}
function aIdx(){if(AIDX)return AIDX;AIDX={};(S.areas||[]).forEach(function(g){g.a.forEach(function(a){AIDX[nk(a)]=a})});return AIDX}
function canonArea(a){return aIdx()[nk(a)]||""}
function normArea(a){a=String(a||"").replace(/\s+/g," ").trim();if(!a)return"بدون منطقة";return canonArea(a)||a}
function areaSel(id,val){var h='<input id="'+id+'" list="dl-'+id+'" data-areain="1" autocomplete="off" placeholder="اكتب أو اختر المنطقة" value="'+esc(val||"")+'"><datalist id="dl-'+id+'">';
 (S.areas||[]).forEach(function(g){g.a.forEach(function(a){h+='<option value="'+esc(a)+'" label="'+esc(g.g)+'"></option>'})});
 return h+'</datalist>'}
function uniqArea(v){var k=nk(v),m=[];if(k.length<2)return"";Object.keys(aIdx()).forEach(function(x){if(x.indexOf(k)>-1)m.push(aIdx()[x])});return m.length===1?m[0]:""}
function fixAreaIn(el){if(!el)return true;var v=el.value.trim();if(!v)return true;var c=canonArea(v)||uniqArea(v);if(c){el.value=c;return true}el.value="";toast("المنطقة لازم تكون من القائمة");return false}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button");if(!b)return;
 if(b.id==="cAdd")fixAreaIn($("ca"));if(b.id==="pAdd")fixAreaIn($("pa"))},true);
document.addEventListener("change",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.areain)fixAreaIn(t)});
var LASTUNK=0;
var _mc=mergeCust;mergeCust=function(rp,list){LASTUNK=0;list.forEach(function(x){var c=canonArea(x.area);if(c)x.area=c;else if(String(x.area||"").trim())LASTUNK++});return _mc(rp,list)};
function areasBox(){var gs=S.areas;if(AG>=gs.length)AG=0;var g=gs[AG];
 var h='<div class="mute" style="margin-bottom:8px">المناطق ثابتة: المندوب يختار منها فقط ولا يكدر يكتب منطقة من عنده.</div><label class="lbl" for="agov" style="margin-top:0">المحافظة / الجانب</label><select id="agov">'+gs.map(function(x,i){return '<option value="'+i+'"'+(i===AG?' selected':'')+'>'+esc(x.g)+' ('+x.a.length+')</option>'}).join("")+'</select>';
 h+='<label class="lbl" for="anew">إضافة منطقة (أو أكثر، كل واحدة بسطر)</label><textarea id="anew" rows="3" placeholder="اسم المنطقة"></textarea><button class="btn" id="aadd" style="margin-top:8px;width:100%">إضافة</button>';
 h+='<div style="max-height:280px;overflow:auto;margin-top:10px">'+g.a.map(function(a,i){return '<div class="row"><span>'+esc(a)+'</span><button class="btn g sm" data-adel="'+AG+':'+i+'">حذف</button></div>'}).join("")+'</div>';
 return h}
var _ah8=adminHome;adminHome=function(){var h=_ah8();if(EDIT&&S.reps[SEL])return h;return h+accH("g-z","المناطق (ثابتة)",areasBox(),S.areas.length+" مجموعة",false)};
var _sa8=salesAdmin;salesAdmin=function(){var h=_sa8();if(!ADMIN&&canSales())h+=accH("g-z","المناطق (ثابتة)",areasBox(),"",false);return h};
/* prospects: prompt + banner */
var _gp8=getPros;getPros=function(){var a=_gp8();a.forEach(function(p){if(p.status==="غير مهتم")p.status="مرفوض"});return a};
function sentPrompt(id){var rp=myRep(),p=getPros().filter(function(x){return x.id===id})[0];if(!p||!rp)return;
 $("wh").innerHTML='<div class="whc"><button class="ib" id="whx" aria-label="إغلاق" style="position:absolute;top:10px;inset-inline-start:10px;background:var(--line);color:var(--ink);font-size:22px">×</button><h2>انحفظ الزبون ✓</h2><div style="margin:6px 0"><b>'+esc(p.name)+'</b>'+(p.area?' — '+esc(p.area):'')+'</div><div class="mute" style="margin-bottom:12px">باقي خطوة وحدة: أرسله للمدير حتى يوصله.</div><a class="btn wa" data-snd="'+id+'" target="_blank" rel="noopener" style="width:100%" href="'+waBase()+encodeURIComponent(pText(rp,[p]))+'">أرسل للمدير هسة (واتساب)</a><button class="btn g" id="whx2" style="width:100%;margin-top:8px">لاحقاً</button></div>';$("wh").hidden=false}
function unsentBanner(){var n=unsentN(),rp=myRep();if(!n||!rp)return"";return '<a class="btn wa" data-snd="all" target="_blank" rel="noopener" style="width:100%;margin-bottom:12px;background:#e0a82e;color:#0a293b;text-align:center" href="'+waBase()+encodeURIComponent(pText(rp))+'">⚠ عندك '+n+' زبون محتمل ما انرسل للمدير — اضغط للإرسال</a>'}
var _rh8=repHome;repHome=function(rp,plan){return unsentBanner()+_rh8(rp,plan)};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button,a");if(!b)return;
 if(b.id==="whx2"){$("wh").hidden=true;return}
 if(b.dataset.snd&&ME){setTimeout(function(){var w=$("wh");if(w&&!w.hidden&&w.querySelector("#whx2"))w.hidden=true},400);return}
 if(!(ADMIN||canSales()))return;
 if(b.id==="aadd"){var g=S.areas[AG],n=0;($("anew").value||"").split(/[\n,،]/).forEach(function(x){x=x.replace(/\s+/g," ").trim();if(x&&!canonArea(x)){g.a.push(x);AIDX=null;n++}});if(!n){toast("ما انضاف شي (فارغ أو موجودة)");return}clearDraft(["anew"]);render();touch();toast("انضاف "+n+" ✓");return}
 if(b.dataset.adel){var q=b.dataset.adel.split(":");S.areas[+q[0]].a.splice(+q[1],1);AIDX=null;render();touch();return}
});
document.addEventListener("change",function(e){var t=e.target;if(t.id==="agov"){AG=+t.value;render()}});
/* ===== v9 tasks ===== */
var TKIND={task:"مهمة",remind:"تذكير",warn:"تحذير"};
function tdoneBy(t,rp){return !!t.done||(rp&&chk("tdone:"+t.id))}
function tdays(t){if(!t.due)return null;var a=new Date(t.due+"T00:00:00"),b=new Date(todayStr()+"T00:00:00");return Math.round((a-b)/864e5)}
function tstate(t){var d=tdays(t);if(d===null)return{c:"",l:"بدون موعد",o:9999};if(d<0)return{c:"late",l:"متأخرة "+(-d)+" يوم",o:d};if(d===0)return{c:"today",l:"اليوم",o:0};return{c:"",l:"باقي "+d+" يوم",o:d}}
function tmine(rp){return(S.tasks||[]).filter(function(t){return t.to==="all"||t.to===rp.id})}
function tasksCard(rp){var L=tmine(rp).filter(function(t){return !tdoneBy(t,rp)});if(!L.length)return"";
 L.sort(function(a,b){return tstate(a).o-tstate(b).o});
 var h='<h3 class="sec" style="margin-top:4px">مهامك ('+L.length+')</h3>';
 L.forEach(function(t){var s=tstate(t),k=t.kind||"task";
  h+='<div class="tkc '+k+' '+s.c+'"><div class="tkt"><b>'+(k==="warn"?'⚠ ':k==="remind"?'🔔 ':'')+esc(t.title)+'</b><span class="tkb">'+TKIND[k]+' · '+s.l+'</span></div>'+(t.note?'<div class="mute">'+esc(t.note)+'</div>':'')+'<div class="tka"><button class="btn sm" data-tdone="'+t.id+'">تم ✓</button><a class="btn wa sm" data-tdone="'+t.id+'" target="_blank" rel="noopener" href="'+waBase()+encodeURIComponent("✅ "+rp.name+" أنجز: "+t.title)+'">تم + أبلغ المدير</a></div></div>'});
 return h}
var _rh9=repHome;repHome=function(rp,plan){var h=_rh9(rp,plan),i=h.indexOf('class="qk"');if(i<0)return tasksCard(rp)+h;var j=h.indexOf("</div>",i)+6;return h.slice(0,j)+tasksCard(rp)+h.slice(j)};
function tasksAdmin(){var h='<h2>التاسكات</h2>';
 var f='<label class="lbl" for="tkT" style="margin-top:0">عنوان المهمة</label><input id="tkT" placeholder="مثال: زيارة كل زبائن الكرادة"><label class="lbl" for="tkN">تفاصيل (اختياري)</label><textarea id="tkN" rows="2"></textarea>'
 +'<div class="f2"><div><label class="lbl" for="tkK">النوع</label><select id="tkK"><option value="task">مهمة</option><option value="remind">تذكير</option><option value="warn">تحذير</option></select></div><div><label class="lbl" for="tkD">الموعد النهائي</label><input id="tkD" type="date"></div></div>'
 +'<label class="lbl" for="tkTo">لمن؟</label><select id="tkTo"><option value="all">كل المندوبين</option>'+S.reps.map(function(r){return '<option value="'+esc(r.id)+'">'+esc(r.name)+'</option>'}).join("")+'</select><button class="btn" id="tkAdd" style="margin-top:10px;width:100%">إضافة</button>';
 h+=accH("tk-new","+ تاسك جديد",f,"",!(S.tasks||[]).length);
 var L=(S.tasks||[]).slice().sort(function(a,b){return (!!a.done-!!b.done)||(tstate(a).o-tstate(b).o)});
 if(!L.length)return h+emptyH("t","ما فيه تاسكات بعد.");
 L.forEach(function(t){var s=tstate(t),k=t.kind||"task",who=t.to==="all"?"الكل":((S.reps.filter(function(r){return r.id===t.to})[0]||{}).name||"—");
  h+='<div class="tkc '+k+' '+(t.done?'dn':s.c)+'"><div class="tkt"><b>'+(k==="warn"?'⚠ ':k==="remind"?'🔔 ':'')+esc(t.title)+'</b><span class="tkb">'+TKIND[k]+' · '+(t.done?'منجزة':s.l)+'</span></div><div class="mute">إلى: '+esc(who)+(t.note?' — '+esc(t.note):'')+'</div><div class="tka"><button class="btn g sm" data-tadone="'+t.id+'">'+(t.done?'إعادة فتح':'تم ✓')+'</button><button class="btn g sm" data-tdel="'+t.id+'">حذف</button></div></div>'});
 return h}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button,a");if(!b)return;
 if(b.dataset.tdone&&ME){chk("tdone:"+b.dataset.tdone,"1");setTimeout(function(){render()},300);return}
 if(!ADMIN)return;
 if(b.id==="tkAdd"){var t=$("tkT").value.trim();if(!t){toast("اكتب عنوان المهمة");return}
  if(!S.tasks)S.tasks=[];S.tasks.unshift({id:"t"+Date.now(),title:t,note:$("tkN").value.trim(),kind:$("tkK").value,due:$("tkD").value||"",to:$("tkTo").value,ts:Date.now()});
  clearDraft(["tkT","tkN","tkD"]);render();touch();toast("انضاف ✓");return}
 if(b.dataset.tadone){(S.tasks||[]).forEach(function(t){if(t.id===b.dataset.tadone)t.done=!t.done});render();touch();return}
 if(b.dataset.tdel){S.tasks=(S.tasks||[]).filter(function(t){return t.id!==b.dataset.tdel});render();touch();return}
});
/* ===== v10 fixes ===== */
function QK(){return(S.qid&&S.qid[S.cur])||S.cur}
function dg(s){return String(s==null?"":s).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776})}
var UPD=0;
/* two-tap confirm for destructive buttons */
var DELSEL='[data-delrep],#dq,#custClear,[data-vdel],[data-tdel],[data-andel],[data-delgift],[data-delc],[data-adel],[data-pdel],[data-cdel]';
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(DELSEL);if(!b)return;
 if(b.dataset.armed==="1")return;
 e.stopPropagation();e.preventDefault();b.dataset.armed="1";var old=b.textContent;b.textContent="تأكيد الحذف؟";b.style.background="#e5533d";b.style.color="#fff";
 setTimeout(function(){if(b.isConnected){b.dataset.armed="";b.textContent=old;b.style.background="";b.style.color=""}},3500)},true);
/* current quarter / month defaults set by manager */
var _qt10=qtBox;
qtBox=function(){var q=S.quarters[S.cur],cm=Math.min(+S.cm||0,q.months.length-1),isDef=(S.def||Object.keys(S.quarters)[0])===S.cur;
 var h='<div class="card" style="padding:10px;background:var(--accsoft)"><div class="mute">الربع الحالي للمندوبين: <b>'+esc(S.def&&S.quarters[S.def]?S.def:Object.keys(S.quarters)[0])+'</b></div>'+(isDef?'<div class="mute" style="color:#2f7d2e;font-weight:700">هذا الربع هو الحالي ✓</div>':'<button class="btn" id="defQ" style="margin-top:6px;width:100%">اجعل هذا الربع هو الحالي للمندوبين</button>')
 +'<label class="lbl" for="cmSel">الشهر الحالي (الي يفتح عليه المندوبون)</label><select id="cmSel">'+q.months.map(function(m,i){return '<option value="'+i+'"'+(i===cm?' selected':'')+'>'+esc(m.n)+'</option>'}).join("")+'</select></div>';
 return h+_qt10()};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button");if(!b||!ADMIN)return;
 if(b.id==="defQ"){S.def=S.cur;render();touch();toast("انعتمد ✓");return}
});
document.addEventListener("change",function(e){var t=e.target;if(t.id==="cmSel"&&ADMIN){S.cm=+t.value||0;MI=S.cm;render();touch();toast("انحفظ الشهر الحالي ✓")}});
function cleanItems(){if(S.cl1)return;S.cl1=1;
 function f(p){KINDS.forEach(function(k){if(p[k])p[k]=p[k].filter(function(it){return String(it.n||"").trim()||(+it.target||0)||it.img})})}
 Object.keys(S.quarters).forEach(function(q){f(S.quarters[q])});S.reps.forEach(function(r){Object.keys(r.plan||{}).forEach(function(q){f(r.plan[q])})})}
var _r10=render0;render0=function(){cleanItems();_r10()};
function normPhone(v){var s=dg(v).replace(/[\s\-().]/g,"");if(!s)return"";s=s.replace(/^\+?964/,"").replace(/^00964/,"");if(/^7\d{9}$/.test(s))s="0"+s;return s}
function doLogin(){var nm=nk($("ln").value),v=dg($("li").value.trim());
 if(!v)return;
 if(S.salesPin&&v===S.salesPin&&v!==S.pin){SALESONLY=true;ADMIN=true;ME=null;SEL=0;try{sessionStorage.setItem("role","sales")}catch(e){}$("login").hidden=true;$("app").hidden=false;render();return}
 if(v===dg(String(S.pin))){SALESONLY=false;ADMIN=true;ME=null;SEL=0;try{sessionStorage.setItem("role","admin")}catch(e){}$("login").hidden=true;$("app").hidden=false;render();return}
 var rp=S.reps.filter(function(r){return dg(String(r.code))===v&&nk(r.name)===nm})[0];
 if(rp){ADMIN=false;ME=rp.id;try{sessionStorage.setItem("role",rp.id);localStorage.setItem("kh_me",rp.id)}catch(e){}$("login").hidden=true;$("app").hidden=false;render();refreshPH(softRender);return}
 $("liErr").textContent="الاسم أو الرمز غير صحيح"}
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 if(b.dataset.sq&&ME){var a1=b.dataset.sq.split(":"),k1="msl:"+QK()+":"+MI+":"+a1[0],c1=+chk(k1)||0,i1=+a1[1];chk(k1,c1===i1+1?i1:i1+1);render();return}
 if(b.dataset.mp&&ME){var a2=b.dataset.mp.split(":"),k2="msl:"+QK()+":"+MI+":"+a2[0];chk(k2,Math.max(0,(+chk(k2)||0)+(+a2[1])));render();return}
 if(b.dataset.dph&&ME){idbDel(+b.dataset.dph,function(){refreshPH(render)});return}
 if(b.id==="adSave"&&ME){var sh=$("adshop").value.trim(),w=$("adw").value.trim(),hh=$("adh").value.trim(),nt=$("adnote").value.trim();
  if(!AD_TMP&&!w&&!hh&&!sh){$("adMsg").textContent="اكتب المحل والقياسات أو التقط صورة";return}
  var im=AD_TMP;AD_TMP=null;clearDraft(["adshop","adw","adh","adnote"]);addPhoto({kind:"ad",shop:sh,w:w,h:hh,note:nt,img:im||""});return}
 if(b.id==="shareRep"&&ME){shareReport();return}
 if(b.id==="pAdd"&&ME){var nm=$("pn").value.trim();if(!nm){$("pMsg").textContent="اكتب اسم الزبون";return}if(!$("pa").value){$("pMsg").textContent="اختر المنطقة من القائمة";return}
  var ar=getPros();ar.unshift({id:"p"+Date.now(),name:nm,phone:normPhone($("pp").value),area:$("pa").value.trim(),note:$("pnote").value.trim(),status:"محتمل",ts:Date.now(),sent:false});setPros(ar);clearDraft(["pn","pp","pa","pnote"]);OPEN.newpros=false;render();sentPrompt(ar[0].id);return}
 if(b.dataset.pst&&ME){var pa=b.dataset.pst.split(":"),ar2=getPros();ar2.forEach(function(p){if(p.id===pa[0]){p.status=pa[1];p.sent=false}});setPros(ar2);render();return}
 if(b.dataset.pdel&&ME){setPros(getPros().filter(function(p){return p.id!==b.dataset.pdel}));render();return}
 if(b.id==="custAdd"&&ADMIN){var rc0=S.reps[SEL];if(!rc0)return;var n0=mergeCust(rc0,parseRows(textRows($("custPaste").value)));CMSG="تمت إضافة "+n0+" زبون"+(LASTUNK?" — "+LASTUNK+" منهم منطقتهم مو من القائمة":"");clearDraft(["custPaste"]);render();touch();return}
 if(b.id==="custClear"&&ADMIN){if(!CC){CC=true;b.textContent="اضغط مرة ثانية للتأكيد";return}S.reps[SEL].cust=[];CC=false;CMSG="تم مسح الزبائن";render();touch();return}
 if(b.dataset.delc!==undefined&&ADMIN){S.reps[SEL].cust.splice(+b.dataset.delc,1);render();touch();return}
 if(b.dataset.apdel&&ADMIN){var ap=b.dataset.apdel.split(":");S.reps[+ap[0]].pros.splice(+ap[1],1);render();touch();return}
 if(b.id==="pimpGo"&&ADMIN){var res=importPros($("pimp").value);
  if(!res.list.length){PMSG2="ما لقيت زبائن بالرسالة. تأكد إنك لصقتها كاملة.";render();return}
  var tr=S.reps.filter(function(r){return r.name.trim().toLowerCase()===res.repName.toLowerCase()})[0]||S.reps[SEL];
  if(!tr){PMSG2="أضف المندوب أول.";render();return}
  if(!tr.pros)tr.pros=[];
  res.list.forEach(function(x){var k=(x.name+"|"+x.phone).toLowerCase(),f=tr.pros.filter(function(y){return (y.name+"|"+y.phone).toLowerCase()===k})[0];
   if(f){f.status=x.status;f.note=x.note;f.area=x.area;if(x.ts)f.ts=x.ts}else tr.pros.push({id:"p"+Date.now()+Math.random().toString(36).slice(2,6),name:x.name,phone:x.phone,area:x.area,status:x.status,note:x.note,ts:x.ts||Date.now()})});
  PMSG2="تم استيراد "+res.list.length+" زبون للمندوب "+tr.name;clearDraft(["pimp"]);render();touch();return}
 if(b.id==="addslab"&&ADMIN){var sl0=S.pay.slabs,amt0=S.pay.slabMode==="amt",ls=sl0[sl0.length-1];sl0.push({from:ls?(+ls.from+(amt0?10000000:20)):(amt0?50000000:100),rate:ls?(+ls.rate+0.5):1.5});render();touch();return}
 if(b.dataset.delslab!==undefined&&ADMIN){S.pay.slabs.splice(+b.dataset.delslab,1);render();touch();return}
 if(b.dataset.sd){SD=b.dataset.sd;render();return}
 if(b.dataset.pf){PF=b.dataset.pf;render();return}
 if(b.dataset.pr){PR=+b.dataset.pr;render();return}
 if(b.dataset.aps&&ADMIN){var xs=b.dataset.aps.split(":"),pp0=S.reps[+xs[0]].pros[+xs[1]];pp0.status=xs.slice(2).join(":");render();touch();return}
 if(b.id==="pclip"&&ADMIN){var fail0=function(){PMSG2="المتصفح ما سمح بالقراءة من الحافظة. الصق الرسالة يدوياً بالمربع.";render()};
  if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(function(tx){if(!tx){fail0();return}$("pimp").value=tx;$("pimpGo").click()}).catch(fail0)}else fail0();return}
 if(b.dataset.go){var g=b.dataset.go.split(":");if(g[0]==="s-d"&&g[1])SD=g[1];if(g[1]==="new")OPEN.newpros=true;if(g[1]==="ann")OPEN["g-ann"]=true;if(g[1]==="gift")OPEN["g-gift"]=true;render();showTab(g[0]);window.scrollTo(0,0);stashUI();return}
 if(b.id==="qaddGo"&&ME){var qv=+$("qadd").value;if(!(qv>0)){toast("اكتب المبلغ");return}var kq="col:"+QK()+":"+MI;chk(kq,(+chk(kq)||0)+qv);clearDraft(["qadd"]);render();toast("انضافت ✓");return}
 if(b.id==="liGo"){doLogin();return}
 if(b.id==="lo"){SALESONLY=false;ADMIN=false;ME=null;DRAFT={};try{localStorage.removeItem("kh_me");sessionStorage.removeItem("role");sessionStorage.removeItem("draft");sessionStorage.removeItem("ui")}catch(e){}$("app").hidden=true;$("login").hidden=false;$("li").value="";$("ln").value="";$("liErr").textContent="";return}
 if(b.dataset.t){showTab(b.dataset.t);window.scrollTo(0,0);stashUI();return}
 if(b.dataset.q){S.cur=b.dataset.q;MI=Math.max(0,Math.min(+S.cm||0,((S.quarters[S.cur]||{}).months||[]).length-1));render();return}
 if(b.dataset.sel){SEL=+b.dataset.sel;stashUI();render();return}
 if(b.dataset.mi){MI=+b.dataset.mi;stashUI();render();return}
 if(b.dataset.add&&ADMIN){var rp=S.reps[SEL];if(!rp)return;planOf(rp,S.cur)[b.dataset.add].push({id:"i"+Date.now()+Math.random().toString(36).slice(2,6),n:"",d:"",target:0,img:""});render();touch();return}
 if(b.dataset.del&&ADMIN){var a=b.dataset.del.split(":");planOf(S.reps[SEL],S.cur)[a[0]].splice(+a[1],1);render();touch();return}

 if(b.id==="rnq"){var nn=$("qn").value.trim().replace(/\./g,"-");if(!nn)return;
  if(nn===S.cur){$("qErr").textContent="الاسم ما تغيّر";return}
  if(S.quarters[nn]){$("qErr").textContent="هذا الاسم موجود";return}
  var old=S.cur,nq={};(S.qid=S.qid||{})[nn]=QK();Object.keys(S.quarters).forEach(function(k){nq[k===old?nn:k]=S.quarters[k]});S.quarters=nq;
  S.reps.forEach(function(r){if(r.plan){var np2={};Object.keys(r.plan).forEach(function(k){np2[k===old?nn:k]=r.plan[k]});r.plan=np2};(r.sales||[]).forEach(function(s){if(s.q===old)s.q=nn})});
  if(S.def===old)S.def=nn;S.cur=nn;clearDraft(["qn"]);render();touch();return}
 if(b.id==="dq"){if(Object.keys(S.quarters).length<2){$("qErr").textContent="لازم يبقى ربع واحد على الأقل";return}
  if(!DQ){DQ=true;b.textContent="اضغط مرة ثانية للتأكيد";return}
  var dk=S.cur;delete S.quarters[dk];S.reps.forEach(function(r){if(r.plan)delete r.plan[dk];if(r.sales)r.sales=r.sales.filter(function(s){return s.q!==dk})});S.cur=Object.keys(S.quarters)[0];MI=0;render();touch();return}
 if(b.id==="addexp"&&ADMIN){var r0=S.reps[SEL];if(!r0)return;if(!r0.exp)r0.exp=[];r0.exp.push({id:"e"+Date.now(),n:"",a:0});render();touch();return}
 if(b.dataset.delexp!==undefined&&ADMIN){S.reps[SEL].exp.splice(+b.dataset.delexp,1);render();touch();return}
 if(b.id==="anq"){var v=$("nq").value.trim().replace(/\./g,"-");if(v&&!S.quarters[v]){S.quarters[v]=clone(S.quarters[S.cur]);S.reps.forEach(function(r){r.plan[v]=clone(planOf(r,S.cur))});S.cur=v;MI=0;clearDraft(["nq"]);render();touch()}return}
 if(b.id==="addrep"){var rn=$("rn").value.trim(),rc=$("rc").value.trim();
  if(!rn||!rc){$("repErr").textContent="اكتب الاسم والرمز";return}
  if(rc===S.pin||S.reps.some(function(r){return r.code===rc})){$("repErr").textContent="هذا الرمز مستخدم، اختر رمز ثاني";return}
  if(S.reps.some(function(r){return r.name.trim().toLowerCase()===rn.toLowerCase()})){$("repErr").textContent="هذا الاسم موجود";return}
  var np={id:"r"+Date.now()+Math.random().toString(36).slice(2,6),name:rn,code:rc,plan:{}};
  Object.keys(S.quarters).forEach(function(q){np.plan[q]=clone(S.quarters[q])});
  S.reps.push(np);SEL=S.reps.length-1;clearDraft(["rn","rc"]);render();touch();return}
 if(b.id==="cpGo"){var src=S.reps[+$("cpSel").value];if(src){S.reps[SEL].plan[S.cur]=clone(planOf(src,S.cur));render();touch()}return}
 if(b.dataset.delrep!==undefined&&ADMIN){S.reps.splice(+b.dataset.delrep,1);EDIT=false;SEL=Math.max(0,Math.min(SEL,S.reps.length-1));render();touch();return}
});
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&(e.target.id==="li"||e.target.id==="ln")){doLogin()}});
document.addEventListener("input",function(e){
 if(e.target.id&&(DRAFTIDS.indexOf(e.target.id)>-1||/^vs-/.test(e.target.id)))saveDraft(e.target.id,e.target.value);
 if(e.target.id==="cq"){var qv=e.target.value.trim().toLowerCase();document.querySelectorAll("[data-nm]").forEach(function(x){x.style.display=x.dataset.nm.indexOf(qv)>-1?"":"none"});return}
 if(e.target.id==="fuel"&&ME){chk("fuel:"+QK()+":"+MI,Math.max(0,+e.target.value||0));updateCalc();return}
 if(e.target.id==="sim"&&ME){var r0=myRep(),pl0=planOf(r0,S.cur),c0=colOf(MI),x0=Math.max(0,+e.target.value||0),t0=payOf(r0,pl0,c0).total,t1=payOf(r0,pl0,c0+x0).total;$("simT").textContent=fm(t1);$("simD").textContent="+"+fm(t1-t0);return}
 if(e.target.id==="col"&&ME){chk("col:"+QK()+":"+MI,Math.max(0,+e.target.value||0));updateCalc()}
});
document.addEventListener("change",function(e){var t=e.target;
 if(t.id==="slabApply"&&ADMIN){S.pay.slabApply=t.value;render();touch();return}
 if(t.id==="slabMode"&&ADMIN){S.pay.slabMode=t.value;render();touch();return}
 if(t.dataset.pnote&&ME){var ar3=getPros();ar3.forEach(function(p){if(p.id===t.dataset.pnote){p.note=t.value;p.sent=false}});setPros(ar3);return}
 if(t.id==="custFile"&&ADMIN&&t.files[0]){var rpx=S.reps[SEL];if(!rpx)return;
  var fileObj=t.files[0];loadXLSX(function(ok){if(!ok){CMSG="مكتبة إكسل ما اشتغلت، استخدم اللصق بدل الملف";render();return}var fr=new FileReader();fr.onload=function(){try{var wb=XLSX.read(new Uint8Array(fr.result),{type:"array",codepage:65001});var sh=wb.Sheets[wb.SheetNames[0]];var n=mergeCust(rpx,parseRows(XLSX.utils.sheet_to_json(sh,{header:1,raw:false})));CMSG="تمت إضافة "+n+" زبون من الملف"}catch(err){CMSG="تعذر قراءة الملف"}render();touch()};
  fr.readAsArrayBuffer(fileObj)});return}
 if(t.id==="stp"&&ME&&t.files[0]){var shop=($("stshop")||{}).value||"";resizeImg(t.files[0],function(url){if(!url){$("phMsg").textContent="تعذر تحميل الصورة";return}clearDraft(["stshop"]);addPhoto({kind:"stand",shop:shop,img:url})},900,0.62);return}
 if(t.id==="adp"&&ME&&t.files[0]){resizeImg(t.files[0],function(url){if(!url)return;AD_TMP=url;$("adprev").innerHTML='<img src="'+url+'" alt="" style="max-width:100%;border-radius:12px">'},900,0.62);return}
 if(t.dataset.p&&ADMIN){setPath(t.dataset.p,t.dataset.n==="1"?(+t.value||0):t.value);if(t.dataset.p.indexOf("pay.slabs")===0)S.pay.slabs.sort(function(a,b){return (+a.from||0)-(+b.from||0)});else if(/^reps\.\d+\.pay\.slabs\./.test(t.dataset.p)){var rr0=S.reps[SEL];if(rr0&&rr0.pay&&rr0.pay.slabs)rr0.pay.slabs.sort(function(a,b){return (+a.from||0)-(+b.from||0)})}touch();softRender();return}
 if(t.dataset.c){chk(t.dataset.c,t.checked?"1":"");render();return}
 if(t.dataset.q){chk(t.dataset.q,Math.max(0,+t.value||0));return}
 if(t.dataset.img&&ADMIN&&t.files[0]){var a=t.dataset.img.split(":"),el=t;
  resizeImg(t.files[0],function(url){
   if(!url){el.parentElement.insertAdjacentHTML("beforeend",'<div class="mute" style="color:var(--bad)">تعذر تحميل الصورة</div>');return}
   planOf(S.reps[SEL],S.cur)[a[0]][+a[1]].img=url;render();touch();
  });
 }
});
(async function(){
 try{ART=await claude.use("artifact")}catch(e){}
 var role=null;try{role=sessionStorage.getItem("role")||localStorage.getItem("kh_me")}catch(e){}
 if(role==="admin"){ADMIN=true;$("login").hidden=true;$("app").hidden=false;render()}
 else if(role==="sales"&&S.salesPin){SALESONLY=true;ADMIN=true;$("login").hidden=true;$("app").hidden=false;render()}
 else if(role&&S.reps.some(function(r){return r.id===role})){ME=role;$("login").hidden=true;$("app").hidden=false;render();refreshPH(softRender)}
 if(ADMIN||ME)restoreUI();try{if(sessionStorage.getItem("cflt")==="1"){sessionStorage.removeItem("cflt");setTimeout(function(){toast("حصل تعارض بالحفظ: أحد غيرك حفظ قبلك. آخر تعديل ما انحفظ، أعده")},800)}}catch(e){}
 window.addEventListener("scroll",function(){clearTimeout(ST);ST=setTimeout(stashUI,300)});
})();



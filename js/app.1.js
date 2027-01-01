var PAGE_TEMPLATE = document.documentElement.outerHTML;
(function(){var fl=document.createElement("link");fl.rel="stylesheet";fl.href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap";document.head.appendChild(fl)})();
var S=null;
try{S=JSON.parse(document.getElementById("seed").textContent)}catch(e){}
if(window.__SEED&&window.__SEED.quarters&&(!S||(+window.__SEED.ts||0)>=(+S.ts||0)))S=window.__SEED;
if(!S||!S.quarters)S={pin:"2000",reps:[],pay:{base:600000,total:1100000,t2:140,r2:1.5,r3:2},cur:"الربع 4 / 2026",quarters:{"الربع 4 / 2026":{months:[{n:"الشهر 1",t:50000000},{n:"الشهر 2",t:50000000},{n:"الشهر 3",t:50000000}],msl:[],posm:[]}}};
if(!S.reps)S.reps=[];
if(!S.pay)S.pay={base:600000,total:1100000};
if(S.pay.rate==null)S.pay.rate=1;
if(S.pay.slabApply==null)S.pay.slabApply="all";
if(!S.pay.slabs){S.pay.slabMode=S.pay.slabMode||"pct";S.pay.slabs=[{from:100,rate:+S.pay.r2||1.5},{from:+S.pay.t2||140,rate:+S.pay.r3||2}]}
var KINDS=["msl","stands","posm"];
var KNAME={msl:"أصناف MSL",stands:"الستاندات",posm:"مواد الدعاية (POSM)"};
var KADD={msl:"صنف MSL",stands:"ستاند",posm:"مادة دعاية"};
var KTGT={msl:"الهدف (عدد الكراتين بالشهر)",stands:"الهدف (عدد ستاندات)",posm:"الهدف (عدد قطع)"};
var KDONE={msl:"بعتها",stands:"نصبته",posm:"وزّعت"};
var ART=null,ADMIN=false,ME=null,SEL=0,MI=(+S.cm||0),DQ=false;
var $=function(i){return document.getElementById(i)};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var fm=function(n){return Math.round(n||0).toLocaleString("en-US")+" د.ع"};
function clone(o){return JSON.parse(JSON.stringify(o))}
function fixQ(d){KINDS.forEach(function(k){if(!d[k])d[k]=[]});if(!d.fuel)d.fuel=[0,0,0,0];return d}
Object.keys(S.quarters).forEach(function(q){fixQ(S.quarters[q])});
if(!S.quarters[S.cur])S.cur=Object.keys(S.quarters)[0];if(S.def&&S.quarters[S.def])S.cur=S.def;
function planOf(rp,q){if(!rp.plan)rp.plan={};if(!rp.plan[q])rp.plan[q]=clone(S.quarters[q]||S.quarters[Object.keys(S.quarters)[0]]);return fixQ(rp.plan[q])}
function myRep(){return S.reps.filter(function(r){return r.id===ME})[0]||null}
function curRep(){return ADMIN?(S.reps[SEL]||null):myRep()}
function setPath(p,v){var a=p.split("."),o=S;for(var i=0;i<a.length-1;i++)o=o[a[i]];o[a[a.length-1]]=v}
function chk(k,v){var kk="rd|"+(ME||"x")+"|"+k;try{if(v===undefined)return localStorage.getItem(kk)||"";localStorage.setItem(kk,v);if(ME&&window.KHS&&KHS.onSet)KHS.onSet(ME,k,v)}catch(e){return""}}
function resizeImg(file,cb,mx0,q0){
 var r=new FileReader();
 r.onload=function(){
  var img=new Image();
  img.onload=function(){
   var mx=mx0||480,w=img.width,h=img.height;
   if(w>h&&w>mx){h=h*mx/w;w=mx}else if(h>mx){w=w*mx/h;h=mx}
   var c=document.createElement("canvas");c.width=w;c.height=h;
   c.getContext("2d").drawImage(img,0,0,w,h);
   cb(c.toDataURL("image/jpeg",q0||0.72));
  };
  img.onerror=function(){cb(null)};
  img.src=r.result;
 };
 r.onerror=function(){cb(null)};
 r.readAsDataURL(file);
}
function fld(path,val,ph,type){return '<div><label>'+ph+'</label><input data-p="'+esc(path)+'" data-n="'+(type==="n"?1:0)+'" value="'+esc(val)+'"'+(type==="n"?' inputmode="numeric"':'')+'></div>'}
function itemsEdit(kind,pre,L){var h='<div class="grid">';
 L.forEach(function(it,i){var p=pre+"."+kind+"."+i;
  h+='<div class="card it"><div class="ph">'+(it.img?'<img src="'+it.img+'" alt="">':'بدون صورة')+'</div><div class="b">'
   +fld(p+".n",it.n,"الاسم")+fld(p+".d",it.d,"الوصف")+fld(p+".target",it.target,KTGT[kind],"n")+(kind==="msl"?fld(p+".inc",it.inc||0,"حافز كل كارتون (د.ع)","n"):"")
   +'<div style="margin-top:8px"><label class="mute" style="font-size:13px;display:block;margin-bottom:2px">صورة</label><input type="file" accept="image/*" data-img="'+kind+':'+i+'"></div>'
   +'<div style="margin-top:8px"><button class="btn g" data-del="'+kind+':'+i+'">حذف</button></div></div></div>'});
 h+='</div><p><button class="btn" data-add="'+kind+'">+ إضافة '+KADD[kind]+'</button></p>';
 return h}
function itemsView(kind,plan,ro){var L=plan[kind],h='';
 if(!L.length)return '<p class="mute">ما أضاف المدير شي هنا لهذا الربع بعد.</p>';
 h+='<div class="grid">';
 L.forEach(function(it){
  h+='<div class="card it"><div class="ph">'+(it.img?'<img src="'+it.img+'" alt="'+esc(it.n)+'">':'بدون صورة')+'</div><div class="b"><h3>'+esc(it.n)+'</h3><div class="mute">'+esc(it.d)+'</div>';
  if(it.target)h+='<div class="mute">الهدف: '+esc(it.target)+'</div>';
  if(!ro){var k=kind+":"+QK()+":"+it.id;
   if(kind==="msl"||!it.target)h+='<label><input type="checkbox" data-c="'+esc(k)+'"'+(chk(k)?" checked":"")+'>'+KDONE[kind]+'</label>';
   else h+='<label>'+KDONE[kind]+': <input type="number" min="0" inputmode="numeric" data-q="'+esc(k)+'" value="'+esc(chk(k)||0)+'" style="width:70px;padding:4px 8px;margin-inline-start:6px"></label>';
  }
  h+='</div></div>'});
 h+='</div>';return h}
function dedOf(rp){var s=0;(rp.exp||[]).forEach(function(x){s+=+x.a||0});return s}
function fuelOf(){var rp=curRep();if(!rp)return 0;return +((planOf(rp,S.cur).fuel||[])[MI])||0}
var PH=[],AD_TMP=null,IDB=null;
function slabs(){return (PY().slabs||[]).slice().sort(function(a,b){return (+a.from||0)-(+b.from||0)})}
function slabFrom(sl,t){return PY().slabMode==="amt"?(+sl.from||0):t*(+sl.from||0)/100}
var PT=null,RT=null,ST=null,FILES_OK=true,DRAFT={},DRAFTIDS=["pn","pp","pa","pnote","stshop","adshop","adw","adh","adnote","custPaste","pimp","rn","rc","nq","qn","qadd","cn","cp","ca","cnote","annText","cadr","uni","anew","tkT","tkN","tkD"];
try{DRAFT=JSON.parse(sessionStorage.getItem("draft")||"{}")}catch(e){DRAFT={}}
try{if(sessionStorage.getItem("files_off")==="1")FILES_OK=false}catch(e){}
function typing(){var a=document.activeElement;return !!(a&&(a.tagName==="TEXTAREA"||a.tagName==="SELECT"||(a.tagName==="INPUT"&&a.type!=="file"&&a.type!=="checkbox")))}
function showSave(t){var e=$("svst");if(e)e.textContent=(ADMIN||canSales())?t:"";if(!ADMIN&&canSales()&&/تعذر|صلاحية|غير متاح/.test(t))toast(t)}
function touch(){if(!ADMIN&&!(ME&&myRep()&&myRep().sup))return;showSave("جاري الحفظ...");clearTimeout(PT);PT=setTimeout(tryPublish,2500)}
function tryPublish(){if(typing()){PT=setTimeout(tryPublish,1500);return}doPublish()}
function softRender(){clearTimeout(RT);RT=setTimeout(function(){if(typing()){softRender();return}render()},500)}
function doPublish(){

 if(!ART){showSave("الحفظ غير متاح من هذا المتصفح");return}
 S.ts=Date.now();
 var json=JSON.stringify(S).replace(/</g,"\\u003c");
 stashUI();
 var done=function(){showSave("تم الحفظ ✓")};
 var fail=function(e){var c=e&&e.code;if(c==="conflict"){try{sessionStorage.setItem("cflt","1")}catch(x){}return}
  if(c==="not_writer"||c==="not_granted"){showSave("هذا الحساب ما يملك صلاحية الحفظ");return}
  showSave("تعذر الحفظ، حاول مرة ثانية")};
 var htmlPub=function(){
  var html=PAGE_TEMPLATE.replace(/(<script type="application\/json" id="seed">)([\s\S]*?)(<\/script>)/,function(m,a,b,c){return a+json+c});
  ART.publish("<!DOCTYPE html>\n"+html).then(done).catch(fail)};
 if(FILES_OK){
  ART.publish({"data.js":{content:"window.__SEED="+json+";",contentType:"text/javascript"}}).then(done).catch(function(e){
   var c=e&&e.code;
   if(c==="capability_disabled"||c==="capability_removed"||c==="invalid_content"||c==="read_only_path"||c==="transform_error"){FILES_OK=false;try{sessionStorage.setItem("files_off","1")}catch(x){}htmlPub()}
   else fail(e)})
 }else htmlPub()}
function saveDraft(id,v){DRAFT[id]=v;try{sessionStorage.setItem("draft",JSON.stringify(DRAFT))}catch(e){}}
function clearDraft(ids){ids.forEach(function(i){delete DRAFT[i]});try{sessionStorage.setItem("draft",JSON.stringify(DRAFT))}catch(e){}}
function restoreDrafts(){Object.keys(DRAFT).forEach(function(id){var el=$(id);if(el&&"value" in el&&!el.value&&DRAFT[id])el.value=DRAFT[id]})}
function activeTab(){var s=document.querySelector("section.on");return s?s.id:"s-t"}
function showTab(id){document.querySelectorAll("section").forEach(function(s){s.classList.toggle("on",s.id===id)});document.querySelectorAll("nav button").forEach(function(x){x.setAttribute("aria-selected",x.dataset.t===id)})}
function stashUI(){try{sessionStorage.setItem("ui",JSON.stringify({tab:activeTab(),SEL:SEL,MI:MI,y:window.scrollY||0}))}catch(e){}}
function restoreUI(){try{var u=JSON.parse(sessionStorage.getItem("ui")||"null");if(!u)return;
 if(typeof u.SEL==="number"&&S.reps[u.SEL])SEL=u.SEL;
 if(typeof u.MI==="number"&&u.MI>=0&&u.MI<3)MI=u.MI;
 render();showTab(u.tab||"s-t");
 setTimeout(function(){window.scrollTo(0,u.y||0)},50)}catch(e){}}
function loadXLSX(cb){if(typeof XLSX!=="undefined")return cb(true);
 var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
 s.onload=function(){cb(true)};s.onerror=function(){cb(false)};document.head.appendChild(s)}
function payAdmin(){var p=S.pay,sl=p.slabs||[],amt=p.slabMode==="amt",u=amt?" د.ع":"%";
 var h='<h3 class="sec">قواعد الراتب (لكل المندوبين)</h3><div class="card"><div class="f2">'+fld("pay.base",p.base,"الراتب الثابت","n")+fld("pay.rate",p.rate,"نسبة العمولة على المبيعات لين التاركت (%)","n")+'</div><div class="mute" style="margin-top:6px">الراتب = الثابت + نسبة من المبيعات لين الهدف. مثلاً هدف 50 مليون ونسبة 1% = 500 ألف عمولة عند تحقيقه. بعد الهدف تبدي الشرائح.</div>';
 h+='<label class="lbl" for="slabMode">حدود الشرائح بعد الهدف</label><select id="slabMode"><option value="pct"'+(amt?'':' selected')+'>نسبة من التاركت (%)</option><option value="amt"'+(amt?' selected':'')+'>مبلغ مبيعات (د.ع)</option></select><label class="lbl" for="slabApply">طريقة تطبيق نسبة الشريحة</label><select id="slabApply"><option value="all"'+(p.slabApply==="part"?'':' selected')+'>على كل مبيعاته (النسبة تتغير حسب مستواه)</option><option value="part"'+(p.slabApply==="part"?' selected':'')+'>على الجزء اللي فوق الحد بس</option></select>';
 sl.forEach(function(x,i){var nx=sl[i+1];
  h+='<div class="f3">'+fld("pay.slabs."+i+".from",x.from,amt?"من (مبلغ د.ع)":"من (% من التاركت)","n")+fld("pay.slabs."+i+".rate",x.rate,"النسبة %","n")+'<button class="btn g" data-delslab="'+i+'">حذف</button></div><div class="mute">من '+esc(x.from)+u+' إلى '+(nx?esc(nx.from)+u:'وفوق')+'</div>'});
 h+='<div style="margin-top:10px"><button class="btn" id="addslab">+ إضافة شريحة</button></div></div>';
 return h}

function idbOpen(cb){if(IDB)return cb(IDB);
 try{var rq=indexedDB.open("reps_photos",1);
  rq.onupgradeneeded=function(){rq.result.createObjectStore("p",{keyPath:"id",autoIncrement:true})};
  rq.onsuccess=function(){IDB=rq.result;cb(IDB)};rq.onerror=function(){cb(null)};
 }catch(e){cb(null)}}
function idbAdd(rec,cb){idbOpen(function(d){if(!d)return cb(false);
 try{var tx=d.transaction("p","readwrite");tx.objectStore("p").add(rec);tx.oncomplete=function(){cb(true)};tx.onerror=function(){cb(false)}}catch(e){cb(false)}})}
function idbAll(cb){idbOpen(function(d){if(!d)return cb([]);
 try{var out=[],rq=d.transaction("p").objectStore("p").openCursor();
  rq.onsuccess=function(){var c=rq.result;if(c){out.push(c.value);c.continue()}else cb(out)};rq.onerror=function(){cb([])}}catch(e){cb([])}})}
function idbDel(id,cb){idbOpen(function(d){if(!d)return cb();
 try{var tx=d.transaction("p","readwrite");tx.objectStore("p").delete(id);tx.oncomplete=function(){cb()};tx.onerror=function(){cb()}}catch(e){cb()}})}
function refreshPH(cb){idbAll(function(a){PH=a;if(cb)cb()})}
function phFor(kind){var mk=QK()+"|"+MI;return PH.filter(function(x){return x.rep===ME&&x.mk===mk&&x.kind===kind})}
function addPhoto(rec){rec.rep=ME;rec.mk=QK()+"|"+MI;rec.ts=Date.now();if(window.KHS&&KHS.enabled)rec.sid=KHS.sid(ME);
 idbAdd(rec,function(ok){refreshPH(function(){if(ok&&rec.sid)KHS.photo(rec.sid);render();if(!ok){var m=$("phMsg")||$("adMsg");if(m)m.textContent="تعذر حفظ الصورة على هذا الجهاز"}})})}
function mslCount(it){return +chk("msl:"+QK()+":"+MI+":"+it.id)||0}
function monthChips(plan){return '<div class="chips">'+plan.months.map(function(x,i){return '<button class="chip" data-mi="'+i+'" aria-pressed="'+(i===MI)+'">'+esc(x.n)+'</button>'}).join("")+'</div>'}
function mslPage(plan){
 var L=plan.msl,tot=0,done=0;
 L.forEach(function(it){var t=+it.target||0;tot+=t;done+=t?Math.min(mslCount(it),t):mslCount(it)});
 var h='<h2>MSL: الأصناف المطلوب بيعها</h2>'+monthChips(plan);
 if(!L.length)return h+'<p class="mute">ما أضاف المدير أصناف MSL لك بعد.</p>';
 var pc=tot?Math.min(100,done/tot*100):0;
 h+='<div class="card"><b>إنجازك هذا الشهر: '+done+(tot?' من '+tot:'')+' كارتون</b><div class="bar"><i class="'+(pc>=100?'o':'')+'" style="width:'+pc+'%"></i></div></div><div class="grid">';
 L.forEach(function(it){var t=+it.target||0,c=mslCount(it),p=t?Math.min(100,c/t*100):0,fin=t&&c>=t;
  h+='<div class="card it"><div class="ph">'+(it.img?'<img src="'+it.img+'" alt="'+esc(it.n)+'">':'بدون صورة')+'<div class="rise'+(fin?' done':'')+'" style="height:'+p+'%"></div><div class="cnt">'+c+(t?' / '+t:'')+'</div></div><div class="b"><h3>'+esc(it.n)+'</h3><div class="mute">'+esc(it.d)+'</div>'+(+it.inc?'<div class="mute" style="color:var(--pri);font-weight:700">حافز: '+fm(+it.inc)+' لكل كارتون</div>':'');
  if(t&&t<=20){h+='<div class="sqs">';for(var i=0;i<t;i++)h+='<button class="sq'+(i<c?' on':'')+(fin?' done':'')+'" data-sq="'+it.id+':'+i+'" aria-label="كارتون '+(i+1)+'">'+(i<c?'✓':'')+'</button>';h+='</div>'}
  h+='<div class="stp"><button class="btn" data-mp="'+it.id+':1" style="flex:1">+1 كارتون</button><button class="btn g" data-mp="'+it.id+':-1">−</button></div>'+(fin?'<div class="mute" style="color:var(--pri);font-weight:800;margin-top:4px">كمّلت الخط ✓</div>':'')+'</div></div>'});
 return h+'</div>'}
function standsPage(plan){
 var arr=phFor("stand"),sp=+plan.sp||0,pc=sp?Math.min(100,arr.length/sp*100):0;
 var h='';
 h+='<div class="card"><b>صور الستاندات هذا الشهر: '+arr.length+(sp?' من '+sp:'')+'</b>'+(sp&&+plan.spPen?'<div class="mute">خصم عن كل صورة ناقصة: '+fm(+plan.spPen)+'</div>':'')+(sp?'<div class="bar"><i class="'+(pc>=100?'o':'')+'" style="width:'+pc+'%"></i></div>':'')+'<label class="lbl" for="stshop">اسم المحل</label><input id="stshop" placeholder="اسم المحل (اختياري)"><label class="btn pick" style="margin-top:10px">التقط صورة الستاند<input id="stp" type="file" accept="image/*" capture="environment" class="fi"></label><div class="mute" id="phMsg"></div></div>';
 if(arr.length)h+='<div class="grid">'+arr.map(function(x){return '<div class="card it"><div class="thumb"><img src="'+x.img+'" alt=""></div><div class="b"><div class="mute">'+esc(x.shop||"بدون اسم")+'</div><button class="btn g" data-dph="'+x.id+'" style="margin-top:6px">حذف</button></div></div>'}).join("")+'</div>';
 h+='<h3 class="sec">الستاندات المطلوبة</h3>'+itemsView("stands",plan,false);
 return h}
function posmPage(plan){
 var ads=phFor("ad");
 var h=itemsView("posm",plan,false);
 h+='<h3 class="sec">طلب إعلان جديد</h3><div class="card"><div class="mute">طلبات هذا الشهر: '+ads.length+(+plan.adT?' من '+plan.adT:'')+(+plan.adT&&+plan.adPen?' — خصم عن كل إعلان ناقص: '+fm(+plan.adPen):'')+'</div><label class="lbl" for="adshop">اسم المحل</label><input id="adshop" placeholder="اسم المحل"><div class="f2"><div><label class="lbl" for="adw">العرض (سم)</label><input id="adw" inputmode="decimal" placeholder="مثال 200"></div><div><label class="lbl" for="adh">الارتفاع (سم)</label><input id="adh" inputmode="decimal" placeholder="مثال 100"></div></div><label class="lbl" for="adnote">مكان الإعلان / ملاحظات</label><input id="adnote" placeholder="مثال: الواجهة فوق الباب"><label class="btn pick g" style="margin-top:10px">التقط صورة المكان<input id="adp" type="file" accept="image/*" capture="environment" class="fi"></label><div id="adprev" style="margin-top:8px">'+(AD_TMP?'<img src="'+AD_TMP+'" alt="" style="max-width:100%;border-radius:12px">':'')+'</div><button class="btn" id="adSave" style="margin-top:10px;width:100%">حفظ طلب الإعلان</button><div class="mute" id="adMsg"></div></div>';
 if(ads.length)h+='<h3 class="sec">طلباتك ('+ads.length+')</h3>'+ads.map(function(x){return '<div class="card">'+(x.img?'<img src="'+x.img+'" alt="" style="width:100%;border-radius:12px;margin-bottom:8px">':'')+'<div class="row"><b>'+esc(x.shop||"بدون اسم")+'</b><b>'+esc(x.w||"?")+' × '+esc(x.h||"?")+' سم</b></div>'+(x.note?'<div class="mute">'+esc(x.note)+'</div>':'')+'<div style="margin-top:8px"><button class="btn g" data-dph="'+x.id+'">حذف</button></div></div>'}).join("");
 return h}
function waLink(m,col,r,t,rp){return "https://wa.me/?text="+encodeURIComponent(repText(m,col,r,t,rp))}
function reportPage(plan){
 var rp=myRep(),m=plan.months[MI],mt=m.t,col=colOf(MI),r=calc(mt,col),pc=mt?Math.round(col/mt*100):0,ded=dedOf(rp)+fuelOf();
 var st=phFor("stand"),ads=phFor("ad"),sp=+plan.sp||0,tot=0,done=0;
 plan.msl.forEach(function(it){var t=+it.target||0;tot+=t;done+=t?Math.min(mslCount(it),t):mslCount(it)});
 var h='<div style="display:flex;justify-content:space-between;align-items:center"><h2>تقرير الشهر</h2><button class="btn g sm" data-t="s-c">رجوع</button></div><div class="mute" style="margin:-4px 0 10px">اختياري: ملخص الشهر تشاركه مع المدير.</div>'+monthChips(plan)+'<div class="card"><div class="row"><span>المبيعات</span><b>'+fm(col)+' ('+pc+'%)</b></div><div class="row"><span>إجمالي الراتب</span><b>'+fm(payOf(rp,plan,col).total)+'</b></div><div class="row"><span>MSL</span><b>'+done+(tot?' / '+tot:'')+' كارتون</b></div><div class="row"><span>صور الستاندات</span><b>'+st.length+(sp?' / '+sp:'')+'</b></div><div class="row"><span>طلبات الإعلان</span><b>'+ads.length+'</b></div></div>';
 h+='<button class="btn" id="shareRep" style="width:100%">مشاركة التقرير مع الصور</button><a class="btn g" style="width:100%;text-align:center;margin-top:8px" target="_blank" rel="noopener" href="'+waLink(m,col,r,mt,rp)+'">أرسل نص التقرير عبر واتساب</a><div class="mute" id="shMsg" style="margin-top:6px"></div>';
 var all=st.concat(ads).filter(function(x){return x.img});
 if(all.length)h+='<h3 class="sec">الصور المرفقة ('+all.length+')</h3><div class="grid">'+all.map(function(x){return '<div class="thumb"><img src="'+x.img+'" alt=""></div>'}).join("")+'</div>';
 return h}
function dataFile(d,name){var p=d.split(","),bin=atob(p[1]),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new File([u],name,{type:"image/jpeg"})}
async function shareReport(){
 var rp=myRep(),plan=planOf(rp,S.cur),m=plan.months[MI],mt=m.t,col=colOf(MI),r=calc(mt,col),msg=$("shMsg");
 var txt=repText(m,col,r,mt,rp),files=[];
 phFor("stand").concat(phFor("ad")).forEach(function(x,i){if(x.img){try{files.push(dataFile(x.img,(x.kind==="ad"?"ad-":"stand-")+(i+1)+".jpg"))}catch(e){}}});
 try{
  if(navigator.share&&(!navigator.canShare||navigator.canShare({files:files}))){await navigator.share({title:"تقرير "+rp.name,text:txt,files:files});msg.textContent="";return}
 }catch(e){if(e&&e.name==="AbortError")return}
 msg.textContent="هذا الجهاز أو المتصفح ما يسمح بمشاركة الصور من هنا. أرسل نص التقرير بالواتساب، وأرسل الصور من المعرض أو خذ لقطة شاشة للصور المرفقة تحت."}

var CMSG="",PMSG2="",CC=false;
var PST=["محتمل","مؤكد","مرفوض"];
function normCell(v){return String(v==null?"":v).replace(/\s+/g," ").trim()}
function cl(s){return String(s||"").replace(/\|/g,"/").replace(/\s+/g," ").trim()}
function parseRows(rows){var out=[];
 rows.forEach(function(r,i){
  if(!r||!r.length)return;
  var c=r.map(normCell);
  if(!c[0])return;
  if(i===0&&/^(اسم|الاسم|اسم الزبون|الزبون|name|customer)/i.test(c[0]))return;
  out.push({id:"c"+Date.now()+Math.random().toString(36).slice(2,7)+out.length,name:c[0],phone:normPhone(c[1]||""),area:c[2]||"",note:c[3]||"",addr:c[4]||""});
 });
 return out}
function mergeCust(rp,list){
 if(!rp.cust)rp.cust=[];
 var seen={};rp.cust.forEach(function(x){seen[(x.name+"|"+x.phone).toLowerCase()]=1});
 var n=0;list.forEach(function(x){var k=(x.name+"|"+x.phone).toLowerCase();if(!seen[k]){seen[k]=1;rp.cust.push(x);n++}});
 return n}
function textRows(tx){return tx.split(/\r?\n/).filter(function(l){return l.trim()}).map(function(l){return l.indexOf("\t")>-1?l.split("\t"):l.split(/[,;،]/)})}
function getPros(){var a=[];try{a=JSON.parse(chk("pros")||"[]")}catch(e){}return(window.KHS&&KHS.overlay)?KHS.overlay(a):a}
function setPros(a){chk("pros",JSON.stringify(a))}
function pText(rp){var L=["KHCRM v1","مندوب: "+rp.name];
 getPros().forEach(function(p,i){L.push((i+1)+"|"+cl(p.name)+"|"+cl(p.phone)+"|"+cl(p.area)+"|"+p.status+"|"+cl(p.note))});
 return L.join("\n")}
function custPage(rp){
 var cust=rp.cust||[],pros=getPros(),np=pros.filter(function(p){return p.status==="محتمل"}).length,nc=pros.filter(function(p){return p.status==="مؤكد"}).length;
 var h='<h2>زبائني</h2>';
 h+='<div class="card"><b>زبون محتمل جديد</b><label class="lbl" for="pn">اسم الزبون / المحل</label><input id="pn" placeholder="الاسم"><div class="f2"><div><label class="lbl" for="pp">الهاتف</label><input id="pp" inputmode="tel" placeholder="07xxxxxxxxx"></div><div><label class="lbl" for="pa">المنطقة</label>'+areaSel("pa","")+'</div></div><label class="lbl" for="pnote">ملاحظات (ليش ما انفتح، شنو يحتاج...)</label><textarea id="pnote" rows="3" placeholder="مثال: يريد سعر أقل، يرجع بعد أسبوع"></textarea><button class="btn" id="pAdd" style="margin-top:10px;width:100%">إضافة زبون محتمل</button><div class="mute" id="pMsg" style="color:var(--bad)"></div></div>';
 h+='<h3 class="sec">المحتملون ('+np+' محتمل، '+nc+' مؤكد)</h3>';
 if(!pros.length)h+='<p class="mute">ما أضفت زبائن محتملين بعد.</p>';
 pros.forEach(function(p){
  h+='<div class="card"><div class="row" style="border:0;padding:0"><b>'+esc(p.name)+'</b><span class="chip" style="cursor:default'+(p.status==="مؤكد"?';background:var(--gold);color:#0a293b;border-color:var(--gold)':'')+'">'+esc(p.status)+'</span></div><div class="mute">'+esc(p.area)+(p.phone?' — <a href="tel:'+esc(p.phone)+'">'+esc(p.phone)+'</a>':'')+'</div><textarea rows="2" data-pnote="'+p.id+'" placeholder="ملاحظات" style="margin-top:6px">'+esc(p.note)+'</textarea><div class="stp">';
  PST.forEach(function(s){if(s!==p.status)h+='<button class="btn g" data-pst="'+p.id+':'+s+'" style="flex:1">'+(s==="مؤكد"?"تأكيد":s==="مرفوض"?"مرفوض":"رجوع لمحتمل")+'</button>'});
  h+='<button class="btn g" data-pdel="'+p.id+'">حذف</button></div></div>'});
 if(pros.length)h+='<a class="btn" style="width:100%;text-align:center" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(pText(rp))+'">أرسل قائمة المحتملين للمدير عبر واتساب</a>';
 h+='<h3 class="sec">زبائني ('+cust.length+')</h3>';
 if(!cust.length)h+='<p class="mute">ما أضاف المدير زبائن لك بعد.</p>';
 else{h+='<input id="cq" placeholder="ابحث باسم الزبون" style="margin-bottom:10px">';
  cust.forEach(function(x){h+='<div class="card" data-nm="'+esc((x.name+" "+x.area).toLowerCase())+'"><b>'+esc(x.name)+'</b><div class="mute">'+esc(x.area)+(x.phone?' — <a href="tel:'+esc(x.phone)+'">'+esc(x.phone)+'</a>':'')+'</div>'+(x.note?'<div>'+esc(x.note)+'</div>':'')+'</div>'})}
 return h}
function custAdmin(rp){var c=rp.cust||[];
 var h='<h3 class="sec">زبائن '+esc(rp.name)+' ('+c.length+')</h3><div class="card"><label class="lbl" for="custFile">ملف إكسل (عمود 1 الاسم، 2 الهاتف، 3 المنطقة، 4 ملاحظة، 5 العنوان)</label><input type="file" id="custFile" accept=".xlsx,.xls,.csv"><label class="lbl" for="custPaste">أو الصق الأسماء من إكسل</label><textarea id="custPaste" rows="4" placeholder="انسخ الأعمدة من إكسل والصقها هنا"></textarea><div class="f2"><button class="btn" id="custAdd">إضافة الأسماء</button><button class="btn g" id="custClear">مسح كل الزبائن</button></div><div class="mute" id="cMsg">'+esc(CMSG)+'</div>';
 if(c.length)h+='<div style="max-height:220px;overflow:auto;margin-top:8px">'+c.map(function(x,i){return '<div class="row"><span>'+esc(x.name)+(x.area?' — '+esc(x.area):'')+(x.addr?' · '+esc(x.addr):'')+'</span><button class="btn g" data-delc="'+i+'">حذف</button></div>'}).join("")+'</div>';
 return h+'</div>'}
function adminPros(){
 var h='<h3 class="sec">الزبائن المحتملون (من المندوبين)</h3><div class="card">',any=false;
 S.reps.forEach(function(r,ri){(r.pros||[]).forEach(function(p,pi){any=true;
  h+='<div class="row" style="flex-direction:column;gap:2px"><div style="display:flex;justify-content:space-between;gap:8px"><b>'+esc(p.name)+'</b><span class="chip" style="cursor:default">'+esc(p.status)+'</span></div><div class="mute">'+esc(r.name)+(p.area?' — '+esc(p.area):'')+(p.phone?' — '+esc(p.phone):'')+'</div>'+(p.note?'<div>'+esc(p.note)+'</div>':'')+'<div><button class="btn g" data-apdel="'+ri+':'+pi+'">حذف</button></div></div>'})});
 if(!any)h+='<p class="mute">ما وصلت قوائم بعد. المندوب يرسلها لك بالواتساب، تلصقها هنا.</p>';
 h+='<label class="lbl" for="pimp">استيراد قائمة مندوب (الصق الرسالة اللي أرسلها)</label><textarea id="pimp" rows="5" placeholder="الصق رسالة المندوب هنا"></textarea><button class="btn" id="pimpGo" style="margin-top:8px;width:100%">استيراد</button><div class="mute" id="pMsg2">'+esc(PMSG2)+'</div></div>';
 return h}
function importPros(text){var repName="",out=[];
 text.split(/\r?\n/).forEach(function(l){l=l.trim();if(!l)return;
  var m=l.match(/^مندوب\s*[:：]\s*(.+)$/);if(m){repName=m[1].trim();return}
  var p=l.split("|");
  if(p.length>=5&&/^\d+$/.test(p[0].trim()))out.push({name:p[1].trim(),phone:p[2].trim(),area:p[3].trim(),status:p[4].trim()||"محتمل",note:p.slice(5).join("|").trim()})});
 return{repName:repName,list:out}}

function calc(t,c){var p=PY(),r1=(+p.rate||0)/100,sl=slabs(),a=0,b=0,rate=r1*100;
 if(p.slabApply==="part"){
  a=Math.min(c,t)*r1;
  for(var i=0;i<sl.length;i++){var lo=Math.max(slabFrom(sl[i],t),t),hi=i+1<sl.length?slabFrom(sl[i+1],t):Infinity;if(hi<=lo)continue;b+=Math.max(0,Math.min(c,hi)-lo)*(+sl[i].rate||0)/100}
  rate=c?(a+b)/c*100:r1*100;
 }else{
  for(var j=0;j<sl.length;j++){if(c>Math.max(slabFrom(sl[j],t),t))rate=+sl[j].rate||0}
  a=c*rate/100;
 }
 return{a:a,b:b,d:0,com:a+b,tot:p.base+a+b,r1:r1,rate:rate}}
function slabText(t){var p=PY(),sl=slabs(),r1=(+p.rate||0),part=p.slabApply==="part";
 var s="لين الهدف ("+fm(t)+"): "+r1+"% من مبيعاتك. راتبك عند تحقيقه "+fm((+p.base||0)+t*r1/100)+".";
 sl.forEach(function(x,i){var lo=Math.max(slabFrom(x,t),t),hi=i+1<sl.length?slabFrom(sl[i+1],t):null;if(hi!==null&&hi<=lo)return;
  s+="\n"+(hi===null?"فوق "+fm(lo):"من "+fm(lo)+" إلى "+fm(hi))+": "+x.rate+"%"+(part?" على هذا الجزء فقط":" على كل مبيعاتك")});
 return s}
function mslBonus(plan){var s=0;plan.msl.forEach(function(it){s+=mslCount(it)*(+it.inc||0)});return s}
function penalties(plan){
 var st=Math.max(0,(+plan.sp||0)-phFor("stand").length)*(+plan.spPen||0),ad=Math.max(0,(+plan.adT||0)-phFor("ad").length)*(+plan.adPen||0);
 return{st:st,ad:ad,tot:st+ad}}
function payOf(rp,plan,col){var m=plan.months[MI],r=calc(m.t,col),al=dedOf(rp),fu=fuelOf(),mb=mslBonus(plan),pn=penalties(plan);
 var bn=phFor("stand").length*(+plan.spBon||0)+phFor("ad").length*(+plan.adBon||0);return{r:r,al:al,fu:fu,mb:mb,bn:bn,pn:pn,total:r.tot+al+fu+mb+bn-pn.tot}}
function calcCard(rp,plan,P,m,mt,col,pc){var p=PY();
 var chips='<div class="chips">'+plan.months.map(function(x,i){return '<button class="chip" data-mi="'+i+'" aria-pressed="'+(i===MI)+'">'+esc(x.n)+'</button>'}).join("")+'</div>';
 return '<h2>حاسبة راتبي</h2>'+chips+'<div class="card"><div class="mute">هدفك لهذا الشهر: '+fm(mt)+'</div><label for="col"><b>اكتب مبيعاتك (د.ع)</b></label><input id="col" type="number" inputmode="numeric" min="0" value="'+(col||"")+'" placeholder="0"><div class="pct" id="pctO">'+Math.round(pc)+'%</div><div class="mute">نسبة تحقيقك للهدف</div><div class="bar"><i id="barI" class="'+(col>mt?"o":"")+'" style="width:'+Math.min(100,pc)+'%"></i></div><div class="mute" id="barL">'+(col<mt?'باقي لك '+fm(mt-col)+' وتوصل الهدف':'حققت الهدف')+'</div></div>'
 +'<div class="card"><div class="mute">إجمالي راتبك هذا الشهر</div><div class="total" id="totOut">'+fm(P.total)+'</div>'
 +'<div class="row"><span>الراتب الثابت</span><b id="b0">'+fm(p.base)+'</b></div>'
 +'<div class="row"><span>عمولة المبيعات (<span id="rt">'+(+P.r.rate||0).toFixed(2)+'</span>%)</span><b id="bc">'+fm(P.r.com)+'</b></div>'
 +'<div class="row"><span>حافز MSL</span><b id="bm">'+fm(P.mb)+'</b></div>'+'<div class="row"><span>مكافأة الستاندات والإعلانات</span><b id="bbn">'+fm(P.bn)+'</b></div>'
 +''
 +'<div class="row"><span>بنزين هذا الشهر (يضيفه المدير)</span><b>'+fm(fuelOf())+'</b></div>'
 +'<div class="row"><span>خصم نقص صور الستاندات</span><b id="bps">'+fm(P.pn.st)+'</b></div>'
 +'<div class="row"><span>خصم نقص طلبات الإعلان</span><b id="bpa">'+fm(P.pn.ad)+'</b></div>'+'<div class="row"><span>خصم نقص MSL ('+fm(mslPenOf(plan))+' للكارتون)</span><b id="bpm">'+fm(P.pn.ms)+'</b></div>'
 +'<div class="mute" style="margin-top:6px;white-space:pre-line">'+esc(slabText(mt))+'</div></div>'
 +'<a class="btn" id="wa" target="_blank" rel="noopener" href="'+waLink(m,col,P.r,mt,rp)+'">أرسل تقريري عبر واتساب</a>'}
function updateCalc(){
 var rp=myRep(),plan=planOf(rp,S.cur),m=plan.months[MI],mt=m.t,col=colOf(MI),P=payOf(rp,plan,col),pc=mt?col/mt*100:0;
 $("pctO").textContent=Math.round(pc)+"%";$("barI").style.width=Math.min(100,pc)+"%";$("barI").className=col>mt?"o":"";
 $("barL").textContent=col<mt?"باقي لك "+fm(mt-col)+" وتوصل الهدف":"حققت الهدف";
 $("totOut").textContent=fm(P.total);$("bc").textContent=fm(P.r.com);$("rt").textContent=(+P.r.rate||0).toFixed(2);
 $("bm").textContent=fm(P.mb);if($("bbn"))$("bbn").textContent=fm(P.bn);if($("bpm"))$("bpm").textContent=fm(P.pn.ms);$("bps").textContent=fm(P.pn.st);$("bpa").textContent=fm(P.pn.ad);
 $("wa").href=waLink(m,col,P.r,mt,rp)}
function repText(m,col,r,t,rp){
 var pc=t?Math.round(col/t*100):0,plan=planOf(rp,S.cur),P=payOf(rp,plan,col);
 var L=["تقرير "+rp.name+" - "+m.n+" ("+S.cur+")","المبيعات: "+fm(col)+" من "+fm(t)+" ("+pc+"%)","الراتب الثابت: "+fm(PY().base),"عمولة المبيعات ("+(+P.r.rate||0).toFixed(2)+"%): "+fm(P.r.com)];
 if(P.mb)L.push("حافز MSL: "+fm(P.mb));
 if(P.al+P.fu)L.push("بنزين (يضيفه المدير): "+fm(P.al+P.fu));
 if(P.bn)L.push("مكافأة ستاندات/إعلانات: "+fm(P.bn));if(P.pn.tot)L.push("خصم نقص (صور/إعلانات/MSL): "+fm(P.pn.tot));
 L.push("الإجمالي: "+fm(P.total));
 if(plan.msl.length){L.push("","MSL:");var mst=0;plan.msl.forEach(function(it){mst+=mslCount(it);L.push("- "+it.n+": "+mslCount(it)+(it.target?"/"+it.target:"")+" كارتون")});L.push("مجموع كراتين MSL: "+mst)}var gs=giftStatus(rp);if(gs)L.push("","عجلة الهدايا: "+gs);
 var vl=visitLine(rp);if(vl)L.push("",vl);L.push("","صور الستاندات: "+phFor("stand").length+(plan.sp?" / "+plan.sp:""));
 var ads=phFor("ad");
 L.push("طلبات الإعلان: "+ads.length+(plan.adT?" / "+plan.adT:""));
 ads.forEach(function(a){L.push("- "+(a.shop||"بدون اسم")+": "+(a.w||"?")+"×"+(a.h||"?")+" سم"+(a.note?" - "+a.note:""))});
 return L.join("\n")}

function render(){render0();restoreDrafts()}
/* ===== redesign v2 ===== */
var SD="s",PF="all",PR=-1,OPEN={};
if(S.mgrPhone==null)S.mgrPhone="";
var IC={
 t:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/></svg>',
 c:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.5h18M15.5 15h2"/></svg>',
 d:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M9 3v18"/></svg>',
 m:'<svg viewBox="0 0 24 24"><path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/></svg>',
 u:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.2-5.5 6.5-5.5s5.9 2 6.5 5.5M17 5a3.2 3.2 0 010 6M18.5 14.8c1.6.7 2.6 2.4 3 5.2"/></svg>',
 k:'<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5"/><path d="M3 20c.6-3.5 3.2-5.5 7-5.5M18 13v6M15 16h6"/></svg>',
 r:'<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/></svg>',
 g:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
 ph:'<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>'
};
function toast(m){var t=$("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";document.body.appendChild(t)}
 t.textContent=m;t.style.display="block";clearTimeout(t._h);t._h=setTimeout(function(){t.style.display="none"},3400)}
function ago(ts){if(!ts)return"";var s=(Date.now()-ts)/1000;if(s<90)return"الآن";var m=s/60;if(m<60)return"قبل "+Math.round(m)+" دقيقة";var h=m/60;if(h<24)return"قبل "+Math.round(h)+" ساعة";var d=h/24;if(d<30)return"قبل "+Math.round(d)+" يوم";return new Date(ts).toLocaleDateString("en-GB")}
function stc(s){return s==="مؤكد"?"s2":s==="مرفوض"?"s3":"s1"}
function waBase(){var n=String(S.mgrPhone||"").replace(/\D/g,"");return "https://wa.me/"+n+"?text="}
function waLink(m,col,r,t,rp){return waBase()+encodeURIComponent(repText(m,col,r,t,rp))}
function accH(id,title,body,sub,def){var o=OPEN[id]===undefined?!!def:OPEN[id];
 return '<details class="acc" data-acc="'+id+'"'+(o?' open':'')+'><summary><span>'+title+(sub?'<small>'+sub+'</small>':'')+'</span></summary><div class="in">'+body+'</div></details>'}
function emptyH(ic,t){return '<div class="empty">'+IC[ic]+'<div>'+t+'</div></div>'}
function qChips(){return '<div class="chips">'+Object.keys(S.quarters).map(function(k){return '<button class="chip" data-q="'+esc(k)+'" aria-pressed="'+(k===S.cur)+'">'+esc(k)+'</button>'}).join("")+'</div>'}
function unsentN(){if(window.KHS&&KHS.enabled)return 0;return getPros().filter(function(p){return !p.sent}).length}
function navHtml(){
 var L=ADMIN?(SALESONLY?[["s-v","المبيعات","v"]]:[["s-t","المندوبين","u"],["s-v","المبيعات","v"],["s-k","المحتملون","k"],["s-g","الإعدادات","g"]]):[["s-t","الرئيسية","t"],["s-c","راتبي","c"],["s-d","ستاند ودعاية","d"],["s-m","MSL","m"],["s-u","زبائني","u"],["s-k","المحتملون","k"]];
 var bd=0;
 if(ADMIN){S.reps.forEach(function(r){(r.pros||[]).forEach(function(p){if(p.status==="محتمل")bd++})})}else bd=unsentN();
 return L.map(function(x){return '<button data-t="'+x[0]+'" role="tab" aria-selected="false">'+IC[x[2]]+'<span>'+x[1]+'</span>'+(x[0]==="s-k"&&bd?'<i class="bdg">'+bd+'</i>':'')+'</button>'}).join("")}
function restoreUI(){try{var u=JSON.parse(sessionStorage.getItem("ui")||"null");if(!u)return;
 if(typeof u.SEL==="number"&&S.reps[u.SEL])SEL=u.SEL;
 if(typeof u.MI==="number"&&u.MI>=0&&u.MI<3)MI=u.MI;
 render();var st=savedTab();if(document.querySelector('nav [data-t="'+st+'"]')||(st==="s-r"&&!ADMIN))showTab(st);
 setTimeout(function(){window.scrollTo(0,u.y||0)},50)}catch(e){}}
function stashUI(){try{sessionStorage.setItem("ui",JSON.stringify({SEL:SEL,MI:MI,y:window.scrollY||0}));sessionStorage.setItem("tab",activeTab())}catch(e){}}
function savedTab(){try{return sessionStorage.getItem("tab")||"s-t"}catch(e){return"s-t"}}

/* pay rules (inside accordion) */
function payAdmin(){var p=S.pay,sl=p.slabs||[],amt=p.slabMode==="amt",u=amt?" د.ع":"%";
 var h='<div><div class="f2">'+fld("pay.base",p.base,"الراتب الثابت","n")+fld("pay.rate",p.rate,"نسبة العمولة لين التاركت (%)","n")+'</div><div class="mute" style="margin-top:6px">الراتب = الثابت + نسبة من المبيعات لين الهدف. مثلاً هدف 50 مليون ونسبة 1% = 500 ألف عمولة عند تحقيقه. بعد الهدف تبدي الشرائح.</div>';
 h+='<label class="lbl" for="slabMode">حدود الشرائح بعد الهدف</label><select id="slabMode"><option value="pct"'+(amt?'':' selected')+'>نسبة من التاركت (%)</option><option value="amt"'+(amt?' selected':'')+'>مبلغ مبيعات (د.ع)</option></select><label class="lbl" for="slabApply">طريقة تطبيق نسبة الشريحة</label><select id="slabApply"><option value="all"'+(p.slabApply==="part"?'':' selected')+'>على كل مبيعاته (النسبة تتغير حسب مستواه)</option><option value="part"'+(p.slabApply==="part"?' selected':'')+'>على الجزء اللي فوق الحد بس</option></select>';
 sl.forEach(function(x,i){var nx=sl[i+1];
  h+='<div class="f3">'+fld("pay.slabs."+i+".from",x.from,amt?"من (مبلغ د.ع)":"من (% من التاركت)","n")+fld("pay.slabs."+i+".rate",x.rate,"النسبة %","n")+'<button class="btn g" data-delslab="'+i+'">حذف</button></div><div class="mute">من '+esc(x.from)+u+' إلى '+(nx?esc(nx.from)+u:'وفوق')+'</div>'});
 h+='<div style="margin-top:10px"><button class="btn" id="addslab">+ إضافة شريحة</button></div></div>';
 return h}

/* ---- rep: goals ---- */
function repHome(rp,plan){
 var m=plan.months[MI],mt=m.t,col=colOf(MI),pc=mt?col/mt*100:0,P=payOf(rp,plan,col);
 var h='<h2>أهلاً '+esc(rp.name)+'</h2>'+qChips()+monthChips(plan);
 h+=annCard();h+='<div class="hero"><div class="mute">راتبك لحد الآن — '+esc(m.n)+'</div><div class="total">'+fm(P.total)+'</div><div class="bar"><i class="'+(col>=mt?'o':'')+'" style="width:'+Math.min(100,pc)+'%"></i></div><div class="sp"><span class="mute">مبيعاتك '+fm(col)+' من '+fm(mt)+'</span><b>'+Math.round(pc)+'%</b></div></div>';
 h+=giftCard(rp);h+=salesBox(rp,plan,false);
 h+='<div class="qk"><button data-go="s-d:s">'+IC.d+'صوّر ستاند</button><button data-go="s-d:a">'+IC.r+'طلب إعلان</button><button data-go="s-k:new">'+IC.k+'زبون محتمل</button><button data-go="s-m">'+IC.m+'سجّل MSL</button></div>';
 var rm=[],sp=+plan.sp||0,st=phFor("stand").length,ad=+plan.adT||0,an=phFor("ad").length,tot=0,done=0,un=unsentN();
 plan.msl.forEach(function(it){var t=+it.target||0;tot+=t;done+=t?Math.min(mslCount(it),t):0});
 if(sp>st)rm.push(["باقي "+(sp-st)+" صورة ستاند هذا الشهر"+(+plan.spPen?" (خصم "+fm(+plan.spPen)+" عن كل صورة)":""),"s-d:s"]);
 if(ad>an)rm.push(["باقي "+(ad-an)+" طلب إعلان هذا الشهر"+(+plan.adPen?" (خصم "+fm(+plan.adPen)+" عن كل طلب)":""),"s-d:a"]);
 if(tot>done)rm.push(["باقي "+(tot-done)+" كارتون MSL (خصم "+fm(mslPenOf(plan))+" عن كل كارتون ناقص)","s-m"]);
 if(un)rm.push([un+" زبون محتمل ما انرسل للمدير","s-k"]);
 h+='<h3 class="sec">تذكيرات</h3>';
 if(rm.length)rm.forEach(function(x){h+='<button class="rmd" data-go="'+x[1]+'">'+esc(x[0])+'</button>'});
 else h+='<button class="rmd ok" data-go="s-c">كل شي تمام هذا الشهر ✓</button>';
 h+='<h3 class="sec">أشهر الربع</h3>';
 plan.months.forEach(function(mm,i){var c2=colOf(i),p2=mm.t?Math.min(100,c2/mm.t*100):0,r=calc(mm.t,mm.t);
  h+='<div class="card mrow"><div class="row"><b>'+esc(mm.n)+'</b><b>'+fm(mm.t)+'</b></div><div class="bar"><i class="'+(c2>=mm.t?'o':'')+'" style="width:'+p2+'%"></i></div><div class="mute">مبيعاتك: '+fm(c2)+' ('+Math.round(p2)+'%) — راتبك عند تحقيق الهدف: '+fm(r.tot+dedOf(rp))+(dedOf(rp)?' (مع المصاريف)':'')+'</div></div>'});
 if((rp.exp||[]).length)h+='<h3 class="sec">مصاريفك التشغيلية الشهرية (تنضاف لراتبك)</h3><div class="card">'+rp.exp.map(function(x){return '<div class="row"><span>'+esc(x.n)+'</span><b>'+fm(x.a)+'</b></div>'}).join("")+'</div>';
 return h}

/* ---- rep: pay ---- */
function calcCard(rp,plan,P,m,mt,col,pc){var p=PY();
 return '<h2>راتبي</h2>'+monthChips(plan)
 +'<div class="hero"><div class="mute">إجمالي راتبك — '+esc(m.n)+'</div><div class="total" id="totOut">'+fm(P.total)+'</div><div class="bar"><i id="barI" class="'+(col>mt?"o":"")+'" style="width:'+Math.min(100,pc)+'%"></i></div><div class="sp"><span class="mute" id="barL">'+(col<mt?'باقي لك '+fm(mt-col)+' وتوصل الهدف':'حققت الهدف')+'</span><b id="pctO">'+Math.round(pc)+'%</b></div><div class="mute" style="margin-top:4px">هدفك: '+fm(mt)+'</div></div>'
 +'<div class="card" id="simCard"><b>احسب راتبك لو زادت مبيعاتك</b><div class="mute">اكتب المبلغ الإضافي (د.ع) اللي تتوقع تبيعه هذا الشهر</div><input id="sim" type="number" inputmode="numeric" min="0" placeholder="0"><div class="row"><span>راتبك المتوقع</span><b id="simT">'+fm(P.total)+'</b></div><div class="row"><span>الزيادة على راتبك الحالي</span><b id="simD">+'+fm(0)+'</b></div></div>'
+salesBox(rp,plan,true)
 +'<div class="card"><div class="row"><span>الراتب الثابت</span><b id="b0">'+fm(p.base)+'</b></div>'
 +'<div class="row"><span>عمولة المبيعات (<span id="rt">'+(+P.r.rate||0).toFixed(2)+'</span>%)</span><b id="bc">'+fm(P.r.com)+'</b></div>'
 +'<div class="row"><span>حافز MSL</span><b id="bm">'+fm(P.mb)+'</b></div>'+'<div class="row"><span>مكافأة الستاندات والإعلانات</span><b id="bbn">'+fm(P.bn)+'</b></div>'
 +''
 +'<div class="row"><span>بنزين هذا الشهر (يضيفه المدير)</span><b>'+fm(fuelOf())+'</b></div>'
 +'<div class="row"><span>خصم نقص صور الستاندات</span><b id="bps">'+fm(P.pn.st)+'</b></div>'
 +'<div class="row"><span>خصم نقص طلبات الإعلان</span><b id="bpa">'+fm(P.pn.ad)+'</b></div>'+'<div class="row"><span>خصم نقص MSL ('+fm(mslPenOf(plan))+' للكارتون)</span><b id="bpm">'+fm(P.pn.ms)+'</b></div>'
 +'<div class="mute" style="margin-top:8px;white-space:pre-line">'+esc(slabText(mt))+'</div></div>'
 +'<a class="btn wa" id="wa" style="width:100%" target="_blank" rel="noopener" href="'+waLink(m,col,P.r,mt,rp)+'">أرسل تقريري للمدير عبر واتساب</a>'}

/* ---- rep: stands + ads ---- */
function dPage(plan){
 return '<h2>ستاند ودعاية</h2><div class="seg"><button data-sd="s" aria-pressed="'+(SD==="s")+'">الستاندات</button><button data-sd="a" aria-pressed="'+(SD==="a")+'">الدعاية</button></div>'+monthChips(plan)+(SD==="s"?standsPage(plan):posmPage(plan))}

/* ---- rep: customers ---- */
function custPage(rp){var cust=rp.cust||[];
 var h='<h2>زبائني<span class="cnt2">'+cust.length+'</span></h2>';
 if(!cust.length)return h+emptyH("u","ما أضاف المدير زبائن لك بعد.");
 h+='<input id="cq" type="search" placeholder="ابحث باسم الزبون أو المنطقة" style="margin-bottom:12px">';
 cust.forEach(function(x){var ch=(x.name||"?").trim().charAt(0);
  h+='<div class="crow" data-nm="'+esc((x.name+" "+x.area).toLowerCase())+'"><div class="av">'+esc(ch)+'</div><div class="cm"><b>'+esc(x.name)+'</b><div class="mute">'+esc(x.area)+(x.note?' · '+esc(x.note):'')+'</div></div>'+(x.phone?'<a class="cbtn" href="tel:'+esc(x.phone)+'" aria-label="اتصال">'+IC.ph+'</a>':'')+'</div>'});
 return h}

/* ---- prospects: format v2 ---- */
function pText(rp,list){list=list||getPros();var L=["KHCRM v2","مندوب: "+rp.name];
 list.forEach(function(p,i){L.push((i+1)+"|"+cl(p.name)+"|"+cl(p.phone)+"|"+cl(p.area)+"|"+p.status+"|"+cl(p.note)+"|"+(p.ts||0))});
 return L.join("\n")}
function importPros(text){var repName="",out=[];
 text.split(/\r?\n/).forEach(function(l){l=l.trim();if(!l)return;
  var m=l.match(/^مندوب\s*[:：]\s*(.+)$/);if(m){repName=m[1].trim();return}
  var p=l.split("|");
  if(p.length>=5&&/^\d+$/.test(p[0].trim())){var ts=0,e=p.length;
   if(p.length>=7&&/^\d{10,}$/.test(p[p.length-1].trim())){ts=+p[p.length-1].trim();e=p.length-1}
   out.push({name:p[1].trim(),phone:p[2].trim(),area:p[3].trim(),status:p[4].trim()||"محتمل",note:p.slice(5,e).join("|").trim(),ts:ts||0})}});
 return{repName:repName,list:out}}
function kRep(rp){var pros=getPros(),c={"محتمل":0,"مؤكد":0,"مرفوض":0},un=unsentN();
 pros.forEach(function(p){if(c[p.status]!=null)c[p.status]++});
 var h='<h2>المحتملون</h2><div class="mute" style="margin:-4px 0 12px">زبائن جدد تكتشفهم بالسوق. سجّلهم وأرسلهم للمدير مباشرة.</div>';
 h+='<div class="tiles t3"><div class="tile"><b>'+c["محتمل"]+'</b><span>محتمل</span></div><div class="tile"><b>'+c["مؤكد"]+'</b><span>مؤكد</span></div><div class="tile"><b>'+c["مرفوض"]+'</b><span>مرفوض</span></div></div>';
 var form='<label class="lbl" for="pn">اسم الزبون / المحل</label><input id="pn" placeholder="الاسم"><div class="f2"><div><label class="lbl" for="pp">الهاتف</label><input id="pp" inputmode="tel" placeholder="07xxxxxxxxx"></div><div><label class="lbl" for="pa">المنطقة</label>'+areaSel("pa","")+'</div></div><label class="lbl" for="pnote">ملاحظات (ليش منفتح، شنو يحتاج...)</label><textarea id="pnote" rows="3" placeholder="مثال: يريد سعر أقل، يرجع بعد أسبوع"></textarea><button class="btn" id="pAdd" style="margin-top:12px;width:100%">إضافة</button><div class="mute" id="pMsg" style="color:var(--bad)"></div>';
 h+=accH("newpros","+ زبون محتمل جديد",form,"",!pros.length);
 if(pros.length)h+='<a class="btn wa" data-snd="all" style="width:100%;margin:4px 0 14px" target="_blank" rel="noopener" href="'+waBase()+encodeURIComponent(pText(rp))+'">'+(un?'أرسل للمدير ('+un+' جديد)':'أعد إرسال الكل للمدير')+'</a>';
 if(!pros.length)return h+emptyH("k","ما سجلت زبائن محتملين بعد.");
 h+='<div class="tl">';
 pros.forEach(function(p){var s=stc(p.status);
  h+='<div class="tli '+s+'"><div class="tc"><div class="tt"><b>'+esc(p.name)+'</b><span class="pill '+s+'">'+esc(p.status)+'</span></div><div class="meta">'+(p.area?'<span>'+esc(p.area)+'</span>':'')+(p.ts?'<span>'+ago(p.ts)+'</span>':'')+'<span class="'+(p.sent?'sent':'unsent')+'">'+(p.sent?'أُرسل للمدير ✓':'لم يُرسل بعد')+'</span></div>'+(p.phone?'<a class="ph2" href="tel:'+esc(p.phone)+'">'+IC.ph+esc(p.phone)+'</a>':'')
  +'<textarea rows="2" data-pnote="'+p.id+'" placeholder="ملاحظات">'+esc(p.note)+'</textarea><div class="acts">';
  PST.forEach(function(x){if(x!==p.status)h+='<button class="btn g sm" data-pst="'+p.id+':'+x+'">'+(x==="مؤكد"?"تأكيد":x==="مرفوض"?"مرفوض":"رجوع لمحتمل")+'</button>'});
  h+='<a class="btn sm wa" data-snd="'+p.id+'" target="_blank" rel="noopener" href="'+waBase()+encodeURIComponent(pText(rp,[p]))+'">إرسال للمدير</a><button class="btn g sm" data-pdel="'+p.id+'">حذف</button></div></div></div>'});
 return h+'</div>'}

/* ---- manager: prospects timeline ---- */
function adminPros(){
 var all=[];S.reps.forEach(function(r,ri){(r.pros||[]).forEach(function(p,pi){all.push({r:r,ri:ri,p:p,pi:pi})})});
 var cnt={"محتمل":0,"مؤكد":0,"مرفوض":0};all.forEach(function(x){if(cnt[x.p.status]!=null)cnt[x.p.status]++});
 var list=all.filter(function(x){return(PF==="all"||x.p.status===PF)&&(PR<0||x.ri===PR)});
 list.sort(function(a,b){return (b.p.ts||0)-(a.p.ts||0)});
 var h='<h2>الزبائن المحتملون</h2><div class="mute" style="margin:-4px 0 12px">اللي يرسلهم المندوبون يوصلوك هنا مرتبين من الأحدث.</div>';
 h+='<div class="tiles">'+[["all","الكل",all.length],["محتمل","محتمل",cnt["محتمل"]],["مؤكد","مؤكد",cnt["مؤكد"]],["مرفوض","مرفوض",cnt["مرفوض"]]].map(function(x){return '<button class="tile" data-pf="'+x[0]+'" aria-pressed="'+(PF===x[0])+'"><b>'+x[2]+'</b><span>'+x[1]+'</span></button>'}).join("")+'</div>';
 if(S.reps.length>1)h+='<div class="chips"><button class="chip" data-pr="-1" aria-pressed="'+(PR<0)+'">كل المندوبين</button>'+S.reps.map(function(r,i){return '<button class="chip" data-pr="'+i+'" aria-pressed="'+(PR===i)+'">'+esc(r.name)+'</button>'}).join("")+'</div>';
 var imp='<div class="mute" style="margin-bottom:6px">المندوب يرسل لك رسالة واتساب. انسخها واضغط "لصق واستيراد" أو الصقها يدوياً.</div><button class="btn" id="pclip" style="width:100%;margin-bottom:8px">لصق من الحافظة واستيراد</button><textarea id="pimp" rows="4" placeholder="أو الصق رسالة المندوب هنا"></textarea><button class="btn g" id="pimpGo" style="margin-top:8px;width:100%">استيراد</button><div class="mute" id="pMsg2" style="margin-top:6px">'+esc(PMSG2)+'</div>';
 h+=accH("imp","استيراد من مندوب",imp,"",!all.length);
 if(!list.length)return h+emptyH("k",all.length?"ما فيه نتائج بهذا الفلتر.":"ما وصل شي بعد.");
 h+='<div class="tl">';
 list.forEach(function(x){var p=x.p,s=stc(p.status);
  h+='<div class="tli '+s+'"><div class="tc"><div class="tt"><b>'+esc(p.name)+'</b><span class="pill '+s+'">'+esc(p.status)+'</span></div><div class="meta"><span class="rb">'+esc(x.r.name)+'</span>'+(p.area?'<span>'+esc(p.area)+'</span>':'')+(p.ts?'<span>'+ago(p.ts)+'</span>':'')+'</div>'+(p.phone?'<a class="ph2" href="tel:'+esc(p.phone)+'">'+IC.ph+esc(p.phone)+'</a>':'')+(p.note?'<div class="nt">'+esc(p.note)+'</div>':'')+'<div class="acts">';
  PST.forEach(function(st){if(st!==p.status)h+='<button class="btn g sm" data-aps="'+x.ri+':'+x.pi+':'+st+'">'+(st==="مؤكد"?"تأكيد":st==="مرفوض"?"مرفوض":"رجوع لمحتمل")+'</button>'});
  h+='<button class="btn g sm" data-apdel="'+x.ri+':'+x.pi+'">حذف</button></div></div></div>'});
 return h+'</div>'}

/* ---- manager: reps ---- */
function adminHome(rp,plan){
 var h='<h2>المندوبين</h2>'+qChips();
 h+='<div class="chips">'+S.reps.map(function(r,i){return '<button class="chip" data-sel="'+i+'" aria-pressed="'+(i===SEL)+'">'+esc(r.name)+'</button>'}).join("")+'</div>';
 h+=accH("newrep","+ مندوب جديد",'<div class="f3"><div><label>الاسم</label><input id="rn" placeholder="اسم المندوب"></div><div><label>الرمز</label><input id="rc" inputmode="numeric" placeholder="رمز رقمي"></div><button class="btn" id="addrep">إضافة</button></div><div class="mute" id="repErr" style="color:var(--bad);margin-top:6px"></div>',"",!S.reps.length);
 if(!rp)return h+emptyH("u","ما فيه مندوبين. أضف أول مندوب من فوق.");
 var pre="reps."+SEL+".plan."+S.cur,tt=0;plan.months.forEach(function(m){tt+=m.t});
 h+='<div class="hero"><div class="mute">'+esc(rp.name)+' — هدف هذا الربع</div><div class="big">'+fm(tt)+'</div></div>';
 var others=S.reps.map(function(r,i){return i===SEL?"":'<option value="'+i+'">'+esc(r.name)+'</option>'}).join("");
 var b='<div class="f2">'+fld("reps."+SEL+".name",rp.name,"الاسم")+fld("reps."+SEL+".code",rp.code,"الرمز")+'</div>';
 if(S.reps.length>1)b+='<div class="f3"><div><label>انسخ خطة هذا الربع من مندوب</label><select id="cpSel">'+others+'</select></div><span></span><button class="btn g" id="cpGo">نسخ</button></div>';
 b+='<div style="margin-top:12px"><button class="btn g" data-delrep="'+SEL+'">حذف هذا المندوب</button></div>';
 h+=accH("a-info","بيانات المندوب",b,esc(rp.name)+" · رمز "+esc(rp.code),false);
 var mb='';plan.months.forEach(function(m,i){mb+='<div class="f2">'+fld(pre+".months."+i+".n",m.n,"الشهر")+fld(pre+".months."+i+".t",m.t,"الهدف","n")+'</div>'});
 mb+='<h3 class="sec">الصور والإعلانات والـMSL: مكافأة وخصم</h3><div class="f2">'+fld(pre+".sp",plan.sp||0,"هدف صور الستاندات بالشهر","n")+fld(pre+".spPen",plan.spPen||0,"خصم عن كل صورة ناقصة (د.ع)","n")+fld(pre+".adT",plan.adT||0,"هدف طلبات الإعلان بالشهر","n")+fld(pre+".adPen",plan.adPen||0,"خصم عن كل إعلان ناقص (د.ع)","n")+fld(pre+".spBon",plan.spBon||0,"مكافأة عن كل صورة ستاند (د.ع)","n")+fld(pre+".adBon",plan.adBon||0,"مكافأة عن كل طلب إعلان (د.ع)","n")+fld(pre+".mslPen",mslPenOf(plan),"خصم عن كل كارتون MSL ناقص (د.ع)","n")+'</div>';

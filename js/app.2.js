 h+=accH("a-tg","الأهداف والخصومات",mb,"أهداف الأشهر وخصم الصور والإعلانات",false);
 var eb='<h3 class="sec" style="margin-top:0">بنزين الأشهر (يكتبه المدير فقط)</h3><div class="f2">'+plan.months.map(function(m,i){return fld(pre+".fuel."+i,(plan.fuel||[])[i]||0,"بنزين "+m.n+" (د.ع)","n")}).join("")+'</div><h3 class="sec">مصاريف شهرية ثابتة</h3>'+(rp.exp||[]).map(function(x,i){return '<div class="f3">'+fld("reps."+SEL+".exp."+i+".n",x.n,"البند")+fld("reps."+SEL+".exp."+i+".a",x.a,"المبلغ الشهري","n")+'<button class="btn g" data-delexp="'+i+'">حذف</button></div>'}).join("")+'<div style="margin-top:10px"><button class="btn" id="addexp">+ إضافة مصروف (بنزين، صيانة...)</button></div><div class="mute" style="margin-top:6px">يُضاف لراتب هذا المندوب كل شهر.</div>';
 h+=accH("a-ex","المصاريف التشغيلية",eb,(rp.exp||[]).length+" بند",false);
 h+=accH("a-pay","نظام الراتب",repPayBox(rp),rp.pay&&rp.pay.custom?"نظام خاص":"نفس نظام الباقين",false);h+=accH("a-cu","زبائن المندوب (إكسل)",custAdmin(rp),(rp.cust||[]).length+" زبون",false);
 KINDS.forEach(function(k){h+=accH("a-"+k,KNAME[k],itemsEdit(k,pre,plan[k]),plan[k].length+" عنصر",false)});
 return h}
function custAdmin(rp){var c=rp.cust||[];
 var h='<label class="lbl" for="custFile">ملف إكسل (عمود 1 الاسم، 2 الهاتف، 3 المنطقة، 4 ملاحظة، 5 العنوان)</label><input type="file" id="custFile" accept=".xlsx,.xls,.csv"><label class="lbl" for="custPaste">أو الصق الأسماء من إكسل</label><textarea id="custPaste" rows="4" placeholder="انسخ الأعمدة من إكسل والصقها هنا"></textarea><div class="f2"><button class="btn" id="custAdd">إضافة الأسماء</button><button class="btn g" id="custClear">مسح كل الزبائن</button></div><div class="mute" id="cMsg">'+esc(CMSG)+'</div>';
 if(c.length)h+='<div style="max-height:220px;overflow:auto;margin-top:8px">'+c.map(function(x,i){return '<div class="row"><span>'+esc(x.name)+(x.area?' — '+esc(x.area):'')+(x.addr?' · '+esc(x.addr):'')+'</span><button class="btn g sm" data-delc="'+i+'">حذف</button></div>'}).join("")+'</div>';
 return h}
function adminSet(){
 var h='<h2>الإعدادات</h2>'+qChips();
 h+=accH("g-q","الأرباع",'<div class="f3"><div><label>ربع جديد</label><input id="nq" placeholder="مثال: الربع 1 / 2027"></div><span></span><button class="btn" id="anq">إضافة</button></div><div class="mute">ينسخ خطة كل مندوب من الربع الحالي كنقطة بداية.</div><div class="f3" style="margin-top:14px"><div><label>اسم الربع الحالي</label><input id="qn" value="'+esc(S.cur)+'"></div><button class="btn" id="rnq">حفظ الاسم</button><button class="btn g" id="dq">حذف الربع</button></div><div class="mute" id="qErr" style="color:var(--bad);margin-top:6px"></div>',esc(S.cur),false);
 h+=accH("g-p","قواعد الراتب (لكل المندوبين)",payAdmin(),"الثابت، النسبة، الشرائح",false);
 h+=accH("g-ann","إعلان للمندوبين",annAdmin(),(S.anns&&S.anns.length)?S.anns.length+" إعلان":"ما فيه إعلان",!(S.anns&&S.anns.length));h+=accH("g-gift","الهدايا الشهرية (عجلة الحظ)",giftAdmin(),(+S.gift.thr?fm(+S.gift.thr):"ما انحدد رقم")+" · "+giftItems().length+" هدية",false);h+=accH("g-w","واتساب المدير ورمز الدخول",fld("mgrPhone",S.mgrPhone,"رقم واتساب المدير (بصيغة دولية بدون +، مثال 9647701234567)")+'<div style="height:10px"></div>'+fld("grpLink",S.grpLink,"رابط مجموعة واتساب للمندوبين (للدردشة بينهم)")+'<div class="mute" style="margin:4px 0 10px">رسائل المندوبين (المحتملين والتقارير) تنفتح مباشرة على هذا الرقم.</div>'+fld("pin",S.pin,"رمز دخول المدير")+'<div style="height:10px"></div>'+fld("salesPin",S.salesPin||"","رمز دخول مدير المبيعات (يضيف المبيعات اليومية فقط)")+'<div class="mute">حتى تنحفظ مبيعات مدير المبيعات لازم تعطيه صلاحية تعديل على الصفحة من قائمة المشاركة.</div>',S.mgrPhone?esc(S.mgrPhone):"ما انحدد رقم بعد",!S.mgrPhone);
 return h}

/* ---- main render ---- */
function render0(){
 DQ=false;CC=false;var rp=curRep(),plan=rp?planOf(rp,S.cur):null;
 if(MI>=((S.quarters[S.cur]||{}).months||[]).length)MI=0;
 $("ttl").textContent=ADMIN?(SALESONLY?"مدير المبيعات":"لوحة المدير"):"أهلاً "+(rp?rp.name:"");
 $("sub").textContent="الرابية الخضراء";
 $("hrep").hidden=ADMIN;$("hgift").hidden=ADMIN;$("hbell").hidden=ADMIN;$("hchat").hidden=SALESONLY||!S.grpLink;var un0=ADMIN?0:annUnread();$("hbadge").textContent=un0;$("hbadge").hidden=!un0;$("hchat").href=S.grpLink||"#";
 ["s-t","s-c","s-d","s-m","s-u","s-k","s-r","s-g","s-a","s-w","s-x","s-v"].forEach(function(i){$(i).innerHTML=""});
 $("nav").innerHTML=navHtml();
 if(ADMIN){
  $("s-v").innerHTML=salesAdmin();if(!SALESONLY){$("s-t").innerHTML=adminHome(rp,plan);$("s-k").innerHTML=adminPros();$("s-g").innerHTML=adminSet();$("s-a").innerHTML=annPage();$("s-w").innerHTML=giftPage();$("s-x").innerHTML=tasksAdmin()}
 }else if(rp){
  var m=plan.months[MI],mt=m.t,col=colOf(MI),pc=mt?col/mt*100:0,P=payOf(rp,plan,col);
  $("s-t").innerHTML=repHome(rp,plan);
  $("s-c").innerHTML=calcCard(rp,plan,P,m,mt,col,pc);
  $("s-d").innerHTML=dPage(plan);
  $("s-m").innerHTML=mslPage(plan);
  $("s-u").innerHTML=custPage(rp);
  $("s-k").innerHTML=kRep(rp);
  $("s-r").innerHTML=reportPage(plan);if(rp.sup)$("s-v").innerHTML=salesAdmin();
 }
 var cur=activeTab(),ok=ADMIN?(SALESONLY?["s-v"]:["s-t","s-v","s-k","s-g","s-a","s-w","s-x"]):["s-t","s-c","s-d","s-m","s-u","s-k","s-r","s-v"];
 showTab(ok.indexOf(cur)>-1?cur:ok[0]);themeLabel();if(!ADMIN)showAnn()}
document.addEventListener("toggle",function(e){var d=e.target;if(d&&d.dataset&&d.dataset.acc)OPEN[d.dataset.acc]=d.open},true);
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-snd]");if(!a||!ME)return;
 var id=a.dataset.snd,ar=getPros();ar.forEach(function(p){if(id==="all"||p.id===id)p.sent=true});setPros(ar);setTimeout(function(){if(!typing())render()},500)});

/* ===== v3 additions ===== */
if(!S.gift)S.gift={thr:0,items:[]};
if(!S.gift.items)S.gift.items=[];
if(S.grpLink==null)S.grpLink="";
IC.gift='<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 001 1h12a1 1 0 001-1v-8M7.5 8a2.5 2.5 0 010-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 010 5"/></svg>';
function PY(){var rp=curRep();return(rp&&rp.pay&&rp.pay.custom)?rp.pay:S.pay}
function mslPenOf(plan){return(plan.mslPen==null||plan.mslPen==="")?5000:(+plan.mslPen||0)}
function penalties(plan){
 var st=Math.max(0,(+plan.sp||0)-phFor("stand").length)*(+plan.spPen||0),ad=Math.max(0,(+plan.adT||0)-phFor("ad").length)*(+plan.adPen||0),mp=mslPenOf(plan),ms=0;
 plan.msl.forEach(function(it){var t=+it.target||0;if(t)ms+=Math.max(0,t-mslCount(it))*mp});
 return{st:st,ad:ad,ms:ms,tot:st+ad+ms}}
function payBox(pre,p,R){var sl=p.slabs||[],amt=p.slabMode==="amt",u=amt?" د.ع":"%",x=R?"R":"";
 var h='<div><div class="f2">'+fld(pre+".base",p.base,"الراتب الثابت","n")+fld(pre+".rate",p.rate,"نسبة العمولة لين التاركت (%)","n")+'</div><div class="mute" style="margin-top:6px">الراتب = الثابت + نسبة من المبيعات لين الهدف. بعد الهدف تبدي الشرائح.</div>';
 h+='<label class="lbl" for="slabMode'+x+'">حدود الشرائح بعد الهدف</label><select id="slabMode'+x+'"><option value="pct"'+(amt?'':' selected')+'>نسبة من التاركت (%)</option><option value="amt"'+(amt?' selected':'')+'>مبلغ مبيعات (د.ع)</option></select><label class="lbl" for="slabApply'+x+'">طريقة تطبيق نسبة الشريحة</label><select id="slabApply'+x+'"><option value="all"'+(p.slabApply==="part"?'':' selected')+'>على كل مبيعاته</option><option value="part"'+(p.slabApply==="part"?' selected':'')+'>على الجزء اللي فوق الحد بس</option></select>';
 sl.forEach(function(s,i){var nx=sl[i+1];
  h+='<div class="f3">'+fld(pre+".slabs."+i+".from",s.from,amt?"من (مبلغ د.ع)":"من (% من التاركت)","n")+fld(pre+".slabs."+i+".rate",s.rate,"النسبة %","n")+'<button class="btn g" '+(R?'data-delslabr':'data-delslab')+'="'+i+'">حذف</button></div><div class="mute">من '+esc(s.from)+u+' إلى '+(nx?esc(nx.from)+u:'وفوق')+'</div>'});
 return h+'<div style="margin-top:10px"><button class="btn" id="addslab'+x+'">+ إضافة شريحة</button></div></div>'}
function payAdmin(){return payBox("pay",S.pay,false)}
function repPayBox(rp){var c=rp.pay&&rp.pay.custom;
 var h='<div class="mute" style="margin-bottom:8px">لو هذا المندوب (مثل مدير المندوبين) نظام راتبه يختلف، فعّل النظام الخاص وحط راتبه ونسبه وشرائحه. الهدف الشهري تحدده من "الأهداف والخصومات".</div><select id="payCustom"><option value="0"'+(c?'':' selected')+'>نفس نظام باقي المندوبين</option><option value="1"'+(c?' selected':'')+'>نظام راتب خاص بهذا المندوب</option></select>';
 if(c)h+='<div style="margin-top:10px">'+payBox("reps."+SEL+".pay",rp.pay,true)+'</div>';
 return h}
function giftItems(){return S.gift.items.map(function(x){return String(x.n||"").trim()}).filter(function(x){return x})}
function giftPick(rp,mi){var it=giftItems(),s=rp.id+"|"+QK()+"|"+mi,h=2166136261;if(!it.length)return-1;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)%it.length}
function giftAdmin(){var h=fld("gift.thr",S.gift.thr,"رقم المبيعات لفتح العجلة (د.ع) — لا علاقة له بالتاركت","n")+'<div class="mute" style="margin:4px 0 10px">أي مندوب توصل مبيعاته الشهرية لهذا الرقم تنفتح له العجلة ويلف مرة وحدة بالشهر. الهدية تنحدد لحالها وما يكدر يعيد اللف.</div>';
 S.gift.items.forEach(function(x,i){h+='<div class="f3" style="grid-template-columns:1fr auto">'+fld("gift.items."+i+".n",x.n,"الهدية "+(i+1))+'<button class="btn g" data-delgift="'+i+'">حذف</button></div>'});
 h+='<div style="margin-top:10px"><button class="btn" id="addgift">+ إضافة هدية</button></div>';
 var it=giftItems();
 if(it.length&&S.reps.length){h+='<h3 class="sec">هدية كل مندوب إذا لفّ هذا الشهر ('+esc(S.quarters[S.cur]?S.cur:"")+' — الشهر '+(MI+1)+')</h3>';
  S.reps.forEach(function(r){var k=giftPick(r,MI);h+='<div class="row"><span>'+esc(r.name)+'</span><b>'+(k>=0?esc(it[k]):"-")+'</b></div>'})}
 return h}
function giftCard(rp){var it=giftItems();if(!it.length)return"";
 var thr=+S.gift.thr||0,col=colOf(MI),sp=chk("spin:"+QK()+":"+MI);
 var tx=sp?"ربحت: "+it[giftPick(rp,MI)]+" — اضغط للتفاصيل":(thr>0&&col>=thr)?"وصلت الرقم! اضغط والف العجلة":(thr>0?"حقق "+fm(thr)+" لتلف العجلة (باقي "+fm(thr-col)+")":"المدير ما حدد رقم فتح العجلة بعد");
 return '<button class="gcard" data-wh="1">'+IC.gift+'<span><b>هدايا هذا الشهر</b><small>'+tx+'</small></span></button>'}
function wheelSvg(it,rot,anim){var n=it.length,cx=150,cy=150,R=140,cols=["#0a293b","#4faf4e","#14587a","#e0a82e","#2f7d2e","#0f4560"],d2r=Math.PI/180;
 var s='<svg viewBox="0 0 300 300" class="whsvg"><g id="whg" style="transform-origin:150px 150px;'+(anim?'transition:transform 4.5s cubic-bezier(.12,.7,.1,1);':'')+'transform:rotate('+rot+'deg)">';
 if(n===1)s+='<circle cx="150" cy="150" r="140" fill="'+cols[0]+'"/>';
 for(var i=0;i<n;i++){var a0=(i/n*360-90)*d2r,a1=((i+1)/n*360-90)*d2r,am=((i+.5)/n*360-90),f=cols[i%cols.length];
  if(n>1)s+='<path d="M150 150L'+(cx+R*Math.cos(a0)).toFixed(2)+' '+(cy+R*Math.sin(a0)).toFixed(2)+'A140 140 0 '+(n===2?1:0)+' 1 '+(cx+R*Math.cos(a1)).toFixed(2)+' '+(cy+R*Math.sin(a1)).toFixed(2)+'Z" fill="'+f+'" stroke="#fff" stroke-width="2"/>';
  var tr=0.62*R,tx=cx+tr*Math.cos(am*d2r),ty=cy+tr*Math.sin(am*d2r),flip=Math.cos(am*d2r)<0?180:0,lb=it[i].length>12?it[i].slice(0,11)+"…":it[i];
  s+='<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" transform="rotate('+(am+flip).toFixed(1)+' '+tx.toFixed(1)+' '+ty.toFixed(1)+')" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="13" font-weight="800" font-family="Tajawal,Tahoma,Arial">'+esc(lb)+'</text>'}
 s+='<circle cx="150" cy="150" r="16" fill="#fff"/></g><polygon points="136,0 164,0 150,26" fill="#e5533d" stroke="#fff" stroke-width="2"/></svg>';
 return s}
function openWheel(){var rp=myRep();if(!rp)return;var it=giftItems(),thr=+S.gift.thr||0,col=colOf(MI),unl=!thr||col>=thr,sp=chk("spin:"+QK()+":"+MI),m=planOf(rp,S.cur).months[MI],k=giftPick(rp,MI);
 var h='<div class="whc"><button class="ib" id="whx" aria-label="إغلاق" style="position:absolute;top:10px;inset-inline-start:10px;background:var(--line);color:var(--ink);font-size:22px">×</button><h2>هدايا '+esc(m.n)+'</h2>';
 if(!it.length)h+='<div class="mute">ما حدد المدير هدايا لهذا الشهر بعد.</div>';
 else{
  h+=wheelSvg(it,sp&&k>=0?(360*6-(k+.5)*360/it.length):0,false);
  if(thr)h+='<div class="bar"><i class="'+(unl?'o':'')+'" style="width:'+Math.min(100,col/thr*100)+'%"></i></div><div class="mute">مبيعاتك '+fm(col)+' من '+fm(thr)+'</div>';
  h+='<div id="whres" style="font-size:18px;margin:8px 0">'+(sp&&k>=0?'ربحت: <b>'+esc(it[k])+'</b> <div><a class="btn wa sm" target="_blank" rel="noopener" href="'+winLink(rp,it[k],col)+'">أبلغ المدير بفوزي</a></div>':'')+'</div>';
  h+='<button class="btn" id="spinGo" style="width:100%"'+(unl&&!sp?'':' disabled')+'>'+(sp?'لفيت هالشهر ✓':unl?'لف العجلة':(thr>0?'مقفلة — باقي '+fm(thr-col):'غير مفعّلة بعد'))+'</button>';
  h+='<div class="chips" style="flex-wrap:wrap;justify-content:center;margin-top:12px;overflow:visible">'+it.map(function(x){return '<span class="chip" style="cursor:default">'+esc(x)+'</span>'}).join("")+'</div>'}
 $("wh").innerHTML=h+'</div>';$("wh").hidden=false}
function doSpin(){var rp=myRep(),it=giftItems(),k=giftPick(rp,MI);if(!rp||k<0||chk("spin:"+QK()+":"+MI))return;
 chk("spin:"+QK()+":"+MI,"1");var seg=360/it.length,rot=360*6-(k+.5)*seg+(Math.random()-.5)*seg*.6,g=$("whg"),b=$("spinGo");
 b.disabled=true;b.textContent="...";void g.getBoundingClientRect();g.style.transition="transform 4.5s cubic-bezier(.12,.7,.1,1)";g.style.transform="rotate("+rot+"deg)";
 setTimeout(function(){var r=$("whres");if(r)r.innerHTML='ربحت: <b>'+esc(it[k])+'</b> <div><a class="btn wa sm" target="_blank" rel="noopener" href="'+winLink(rp,it[k],colOf(MI))+'">أبلغ المدير بفوزي</a></div>';if($("spinGo"))$("spinGo").textContent="لفيت هالشهر ✓";if(!typing())render()},4700)}
/* customers added by rep */
function myCust(){try{return JSON.parse(chk("mycust")||"[]")}catch(e){return[]}}
function setMyCust(a){chk("mycust",JSON.stringify(a))}
function custPage(rp){var cust=rp.cust||[],mine=myCust(),tot=cust.length+mine.length;
 var h='<h2>زبائني<span class="cnt2">'+tot+'</span></h2>';
 var form='<label class="lbl" for="cn">اسم الزبون / المحل</label><input id="cn" placeholder="الاسم"><div class="f2"><div><label class="lbl" for="cp">الهاتف</label><input id="cp" inputmode="tel" placeholder="07xxxxxxxxx"></div><div><label class="lbl" for="ca">المنطقة</label><input id="ca" placeholder="المنطقة"></div></div><label class="lbl" for="cadr">العنوان (اختياري — مثال: شارع 14 قرب المدرسة)</label><input id="cadr" placeholder="العنوان بالتفصيل"><label class="lbl" for="cnote">ملاحظة (اختياري)</label><input id="cnote" placeholder="مثال: يشتري كل أسبوع"><button class="btn" id="cAdd" style="margin-top:12px;width:100%">إضافة</button><div class="mute" id="cMsg2" style="color:var(--bad)"></div>';
 h+=accH("newcust","+ إضافة زبون",form,"",!tot);
 if(mine.length)h+='<a class="btn wa" style="width:100%;margin:2px 0 12px" target="_blank" rel="noopener" href="'+waBase()+encodeURIComponent(mine.map(function(x){return [cl(x.name),cl(x.phone),cl(x.area),cl(x.note),cl(x.addr)].join(",")}).join("\n"))+'">أرسل زبائني الجدد للمدير</a>';
 if(!tot)return h+emptyH("u","ما عندك زبائن بعد. أضف أول زبون من فوق.");
 h+='<input id="cq" type="search" placeholder="ابحث باسم الزبون أو المنطقة" style="margin-bottom:12px">';
 mine.map(function(x){return{x:x,m:1}}).concat(cust.map(function(x){return{x:x,m:0}})).forEach(function(o){var x=o.x,ch=(x.name||"?").trim().charAt(0);
  h+='<div class="crow" data-nm="'+esc((x.name+" "+x.area).toLowerCase())+'"><div class="av">'+esc(ch)+'</div><div class="cm"><b>'+esc(x.name)+'</b><div class="mute">'+esc(x.area)+(x.note?' · '+esc(x.note):'')+(o.m?' · <button class="btn g sm" data-cdel="'+x.id+'" style="padding:0 10px">حذف</button>':'')+'</div></div>'+(x.phone?'<a class="cbtn" href="tel:'+esc(x.phone)+'" aria-label="اتصال">'+IC.ph+'</a>':'')+'</div>'});
 return h}
document.addEventListener("click",function(e){
 if(e.target&&e.target.id==="wh"){$("wh").hidden=true;return}
 var b=e.target.closest&&e.target.closest("button,a");if(!b)return;
 if(b.id==="hchat"){if(!S.grpLink){e.preventDefault();toast("المدير ما حط رابط المجموعة بعد")}return}
 if(b.dataset.wh!==undefined&&ME){openWheel();return}
 if(b.id==="whx"){$("wh").hidden=true;return}
 if(b.id==="spinGo"){doSpin();return}
 if(b.id==="addgift"&&ADMIN){S.gift.items.push({n:""});render();touch();return}
 if(b.dataset.delgift!==undefined&&ADMIN){S.gift.items.splice(+b.dataset.delgift,1);render();touch();return}
 if(b.id==="addslabR"&&ADMIN){var o=S.reps[SEL].pay,sl0=o.slabs||(o.slabs=[]),amt0=o.slabMode==="amt",ls=sl0[sl0.length-1];sl0.push({from:ls?(+ls.from+(amt0?10000000:20)):(amt0?50000000:100),rate:ls?(+ls.rate+0.5):1.5});render();touch();return}
 if(b.dataset.delslabr!==undefined&&ADMIN){S.reps[SEL].pay.slabs.splice(+b.dataset.delslabr,1);render();touch();return}
 if(b.id==="cAdd"&&ME){var nm=$("cn").value.trim();if(!nm){$("cMsg2").textContent="اكتب اسم الزبون";return}if(!$("ca").value){$("cMsg2").textContent="اختر المنطقة من القائمة";return}
  var ar=myCust();ar.unshift({id:"m"+Date.now(),name:nm,phone:normPhone($("cp").value),area:$("ca").value.trim(),addr:($("cadr")||{value:""}).value.trim(),note:$("cnote").value.trim()});setMyCust(ar);clearDraft(["cn","cp","ca","cnote","cadr"]);OPEN.newcust=false;render();toast("انضاف ✓");return}
 if(b.dataset.cdel&&ME){setMyCust(myCust().filter(function(x){return x.id!==b.dataset.cdel}));render();return}
});
document.addEventListener("change",function(e){var t=e.target;
 if(t.id==="payCustom"&&ADMIN){var rp=S.reps[SEL];if(!rp)return;if(t.value==="1"){if(!rp.pay)rp.pay=clone(S.pay);rp.pay.custom=true}else if(rp.pay)rp.pay.custom=false;render();touch();return}
 if(t.id==="slabApplyR"&&ADMIN){S.reps[SEL].pay.slabApply=t.value;render();touch();return}
 if(t.id==="slabModeR"&&ADMIN){S.reps[SEL].pay.slabMode=t.value;render();touch();return}
});

/* ===== v5: notifications inbox, daily sales ledger, sales role ===== */
var SALESONLY=false,VD="",VM=-1,ANN_IMG="",PYO=null;
if(!S.anns)S.anns=(S.ann&&S.ann.text)?[S.ann]:[];
if(S.salesPin==null)S.salesPin="";
IC.v='<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>';
function PY(){if(PYO)return PYO;var rp=curRep();return(rp&&rp.pay&&rp.pay.custom)?rp.pay:S.pay}
function todayStr(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function dfmt(d){var p=String(d).split("-");return p.length===3?(+p[2])+"/"+(+p[1]):d}
function monthSum(rp,q,mi){var s=0;(rp.sales||[]).forEach(function(x){if(x.q===q&&x.m===mi)s+=+x.a||0});return s}
function colOf(i){var rp=curRep();return rp?monthSum(rp,S.cur,i==null?MI:i):0}
function salesList(rp,mi,lim){var by={};(rp.sales||[]).forEach(function(x){if(x.q===S.cur&&x.m===mi)by[x.d]=(by[x.d]||0)+(+x.a||0)});
 var ds=Object.keys(by).sort().reverse(),t=todayStr();
 if(!ds.length)return'<div class="mute">ما سجل المدير مبيعات لهذا الشهر بعد.</div>';
 return ds.slice(0,lim||99).map(function(d){return '<div class="row"><span>'+(d===t?"اليوم":dfmt(d))+'</span><b>'+fm(by[d])+'</b></div>'}).join("")}
function salesBox(rp,plan,full){var m=plan.months[MI],tot=monthSum(rp,S.cur,MI),t=todayStr(),td=0;(rp.sales||[]).forEach(function(x){if(x.q===S.cur&&x.m===MI&&x.d===t)td+=+x.a||0});
 var h='<div class="card"><div class="row" style="padding-top:0"><span>مبيعاتك المؤكدة — '+esc(m.n)+'</span><b>'+fm(tot)+'</b></div>';
 h+='<div class="mute" style="margin:6px 0 4px">المدير هو اللي يؤكد المبيعات ويضيفها كل يوم، والراتب يتحدث تلقائياً.</div>'+salesList(rp,MI,full?99:5);
 h+='<label class="lbl" for="rsale">ابلّغ المدير بمبيعات اليوم</label><div class="qa"><input id="rsale" type="number" inputmode="numeric" min="0" placeholder="المبلغ (د.ع)"><a class="btn wa" id="rsaleA" target="_blank" rel="noopener" href="'+waBase()+encodeURIComponent("مبيعات اليوم — "+rp.name+"\nالتاريخ: "+t)+'">أرسل</a></div></div>';
 return h}
function slabTextFor(p,t){PYO=p;var s=slabText(t);PYO=null;return s}
/* payBox with example */
var _payBox=payBox;
payBox=function(pre,p,R){return _payBox(pre,p,R)+'<div class="nt" style="white-space:pre-line;margin-top:10px"><b>مثال لهدف 50,000,000:</b>\n'+esc(slabTextFor(p,50000000))+'</div>'};
/* announcements inbox */
function annMine(){return(S.anns||[]).filter(function(a){return a&&(a.text||a.img)&&(!a.to||a.to==="all"||a.to===ME)})}
function annSeen(){return +chk("annseen")||0}
function annUnread(){return annMine().filter(function(a){return a.id>annSeen()}).length}
function annItem(a,isNew){return '<div class="card anncard"><div class="mute">'+(isNew?'<b style="color:#e5533d">جديد</b> · ':'')+ago(a.ts)+'</div>'+(a.img?'<img src="'+a.img+'" alt="" style="width:100%;border-radius:14px;margin:6px 0">':'')+(a.text?'<div style="white-space:pre-line;margin-top:4px">'+esc(a.text)+'</div>':'')+'</div>'}
function annMarkSeen(){var l=annMine();if(l.length)chk("annseen",String(Math.max.apply(null,l.map(function(a){return a.id}))))}
function showAnn(){if(!ME||!$("an").hidden)return;var u=annMine().filter(function(a){return a.id>annSeen()});if(!u.length)return;
 $("an").innerHTML='<div class="whc" style="text-align:start"><h2 style="text-align:center">إعلان من المدير</h2>'+annItem(u[0],false).replace('class="card anncard"','style="margin:0 0 12px"')+(u.length>1?'<div class="mute" style="text-align:center;margin-bottom:8px">و '+(u.length-1)+' إعلان ثاني بالإشعارات</div>':'')+'<button class="btn" id="anx" style="width:100%">تمام، فهمت</button></div>';$("an").hidden=false}
function openNotes(){var l=annMine(),s=annSeen();
 $("an").innerHTML='<div class="whc" style="text-align:start;max-height:88vh;overflow:auto"><button class="ib" id="anx" aria-label="إغلاق" style="position:absolute;top:10px;inset-inline-start:10px;background:var(--line);color:var(--ink);font-size:22px">×</button><h2 style="text-align:center">الإشعارات</h2>'+(l.length?l.map(function(a){return annItem(a,a.id>s)}).join(""):emptyH("g","ما فيه إشعارات."))+'</div>';
 $("an").hidden=false;annMarkSeen()}
function annCard(){var l=annMine();return l.length?annItem(l[0],false):""}
function annAdmin(){var h='<label class="lbl" for="annText" style="margin-top:0">نص الإعلان</label><textarea id="annText" rows="4" placeholder="مثال: غداً اجتماع الساعة 10، وعرض جديد على الدفاتر"></textarea>'
 +'<label class="lbl" for="annImg">صورة (اختياري)</label><input type="file" id="annImg" accept="image/*"><div id="annPrev" style="margin-top:8px">'+(ANN_IMG?'<img src="'+ANN_IMG+'" alt="" style="max-width:100%;border-radius:12px">':'')+'</div>'
 +'<label class="lbl" for="annTo">لمن؟</label><select id="annTo"><option value="all">كل المندوبين</option>'+S.reps.map(function(r){return '<option value="'+r.id+'">'+esc(r.name)+' فقط</option>'}).join("")+'</select>'
 +'<button class="btn" id="annGo" style="margin-top:12px;width:100%">نشر الإعلان</button><div class="mute" style="margin-top:6px">يطلع للمندوب بنافذة أول ما يفتح التطبيق، ويبقى بالإشعارات (الجرس فوق) يكدر يرجع يقراه.</div>';
 var L=S.anns||[];if(L.length){h+='<h3 class="sec">الإعلانات المنشورة ('+L.length+')</h3>'+L.map(function(a){var who=(!a.to||a.to==="all")?"الكل":esc((S.reps.filter(function(r){return r.id===a.to})[0]||{name:"?"}).name);
  return '<div class="row" style="align-items:flex-start"><span style="flex:1;min-width:0"><span class="mute">'+who+' · '+ago(a.ts)+'</span><br>'+(a.img?'[صورة] ':'')+esc((a.text||"").slice(0,70))+'</span><button class="btn g sm" data-andel="'+a.id+'">حذف</button></div>'}).join("")}
 return h}
function giftStatus(rp){var it=giftItems(),thr=+S.gift.thr||0,col=colOf(MI),sp=chk("spin:"+QK()+":"+MI),k=giftPick(rp,MI);
 if(!it.length)return"";
 if(sp&&k>=0)return"لفّ العجلة وربح: "+it[k];
 if(!thr)return"رقم فتح العجلة ما انحدد بعد";
 if(col>=thr)return"وصل رقم الهدية ("+fm(thr)+") ولسه ما لفّ العجلة";
 return"ما وصل رقم الهدية ("+fm(thr)+") — باقي "+fm(thr-col)}
function winLink(rp,gift,col){var m=planOf(rp,S.cur).months[MI];
 return waBase()+encodeURIComponent("🎁 "+rp.name+" ربح بعجلة الهدايا ("+m.n+")\nالهدية: "+gift+"\nمبيعاته: "+fm(col)+(+S.gift.thr?" (الرقم المطلوب "+fm(+S.gift.thr)+")":""))}
/* manager: daily sales */
function salesAdmin(){if(!VD)VD=todayStr();
 var q=S.quarters[S.cur],months=(q&&q.months)||[];if(VM<0||VM>=months.length)VM=Math.min(MI,Math.max(0,months.length-1));
 var h='<h2>المبيعات اليومية</h2>'+qChips()+'<div class="chips">'+months.map(function(m,i){return '<button class="chip" data-vm="'+i+'" aria-pressed="'+(i===VM)+'">'+esc(m.n)+'</button>'}).join("")+'</div>';
 if(!S.reps.length)return h+emptyH("u","ما فيه مندوبين.");
 h+='<div class="card"><label class="lbl" for="vdate" style="margin-top:0">تاريخ المبيعات</label><input id="vdate" type="date" value="'+VD+'">';
 S.reps.forEach(function(r,ri){var tg=planOf(r,S.cur).months[VM],tot=monthSum(r,S.cur,VM),dt=0;(r.sales||[]).forEach(function(x){if(x.q===S.cur&&x.m===VM&&x.d===VD)dt+=+x.a||0});
  h+='<div class="vrow"><div style="flex:1;min-width:0"><b>'+esc(r.name)+'</b><div class="mute">الشهر: '+fm(tot)+(tg?' من '+fm(tg.t):'')+(dt?' · هذا اليوم: '+fm(dt):'')+'</div></div><input id="vs-'+ri+'" type="number" inputmode="numeric" min="0" placeholder="مبيعات اليوم" style="width:130px"></div>'});
 h+='<button class="btn" id="vsSave" style="width:100%;margin-top:12px">حفظ مبيعات اليوم</button></div>';
 var rows=[];S.reps.forEach(function(r,ri){(r.sales||[]).forEach(function(x){if(x.q===S.cur&&x.m===VM)rows.push({r:r,ri:ri,x:x})})});
 rows.sort(function(a,b){return a.x.d<b.x.d?1:a.x.d>b.x.d?-1:(b.x.id>a.x.id?1:-1)});
 h+='<h3 class="sec">سجل '+esc(months[VM]?months[VM].n:"")+' ('+rows.length+')</h3>';
 if(!rows.length)return h+emptyH("v","ما سجلت مبيعات لهذا الشهر بعد.");
 rows.slice(0,80).forEach(function(o){h+='<div class="crow"><div class="cm"><b>'+esc(o.r.name)+'</b><div class="mute">'+dfmt(o.x.d)+'</div></div><b>'+fm(o.x.a)+'</b><button class="btn g sm" data-vdel="'+o.ri+':'+o.x.id+'">حذف</button></div>'});
 return h}
document.addEventListener("click",function(e){
 var b=e.target.closest&&e.target.closest("button,a");if(!b)return;
 if(b.id==="rsaleA"){var v=+($("rsale").value||0);if(!(v>0)){e.preventDefault();toast("اكتب المبلغ")}return}
 if(b.id==="hbell"){openNotes();return}
 if(b.id==="anx"){annMarkSeen();$("an").hidden=true;render();return}
 if(b.id==="annGo"&&ADMIN){var tx=$("annText").value.trim();if(!tx&&!ANN_IMG){toast("اكتب نص أو أضف صورة");return}
  if(!S.anns)S.anns=[];S.anns.unshift({id:Date.now(),text:tx,img:ANN_IMG,to:$("annTo").value,ts:Date.now()});S.anns=S.anns.slice(0,30);ANN_IMG="";clearDraft(["annText"]);render();touch();toast("انحفظ الإعلان ✓");return}
 if(b.dataset.andel&&ADMIN){S.anns=(S.anns||[]).filter(function(a){return String(a.id)!==b.dataset.andel});render();touch();return}
 if(b.dataset.vm!==undefined&&canSales()){VM=+b.dataset.vm;render();return}
 if(b.id==="vsSave"&&canSales()){var d=$("vdate").value||todayStr(),n=0;UPD=0;
  var ls=[];S.reps.forEach(function(r,ri){var el=$("vs-"+ri),v2=el?+el.value:0;if(v2>0){if(!r.sales)r.sales=[];var ex=r.sales.filter(function(x){return x.q===S.cur&&x.m===VM&&x.d===d})[0];if(ex){ex.a=v2;UPD++}else r.sales.push({id:"s"+Date.now()+ri,q:S.cur,m:VM,d:d,a:v2});ls.push(r.name+": "+v2);n++}});LASTSALES="مبيعات التاريخ: "+d+"\n"+ls.join("\n");
  if(!n){toast("اكتب مبلغ لمندوب واحد على الأقل");return}
  Object.keys(DRAFT).forEach(function(k){if(/^vs-/.test(k))delete DRAFT[k]});try{sessionStorage.setItem("draft",JSON.stringify(DRAFT))}catch(x){}
  VD=d;render();touch();toast("انحفظت مبيعات "+n+" مندوب ✓"+(UPD?" (حدّثت "+UPD+" مبلغ موجود لنفس اليوم)":""));return}
 if(b.dataset.vdel&&canSales()){var p=b.dataset.vdel.split(":"),r0=S.reps[+p[0]];if(r0)r0.sales=(r0.sales||[]).filter(function(x){return x.id!==p[1]});render();touch();return}
});
document.addEventListener("change",function(e){var t=e.target;
 if(t.id==="vdate"&&canSales()){VD=t.value||todayStr();render();return}
 if(t.id==="annImg"&&ADMIN&&t.files[0]){resizeImg(t.files[0],function(url){if(!url){toast("تعذر تحميل الصورة");return}ANN_IMG=url;var pv=$("annPrev");if(pv)pv.innerHTML='<img src="'+url+'" alt="" style="max-width:100%;border-radius:12px">'},700,0.6)}
});
document.addEventListener("input",function(e){if(e.target.id==="rsale"){var v=+e.target.value||0,a=$("rsaleA"),rp=myRep();if(a&&rp)a.href=waBase()+encodeURIComponent("مبيعات اليوم — "+rp.name+"\nالتاريخ: "+todayStr()+"\nالمبلغ: "+fm(v))}});

/* ===== v6: simplified UI, areas, iconic wheel, supervisor, themes ===== */
var EDIT=false,CA=null,LASTSALES=null;
var WD=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
IC.menu='<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
function dedOf(rp){return 0}
function canSales(){if(ADMIN)return true;var r=myRep();return !!(r&&r.sup)}
/* theme */
function applyTheme(t){document.documentElement.setAttribute("data-theme",t);document.documentElement.style.colorScheme=t}
function curTheme(){var a=document.documentElement.getAttribute("data-theme");if(a)return a;try{return matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){return"light"}}
try{var _th=localStorage.getItem("kh_theme");if(_th)applyTheme(_th)}catch(e){}
function themeLabel(){var m=$("mtheme");if(m)m.textContent=curTheme()==="dark"?"الوضع النهاري":"الوضع الليلي"}
/* sales (weekday rows) */
function wday(d){var p=String(d).split("-");if(p.length!==3)return d;var dt=new Date(+p[0],+p[1]-1,+p[2]);return WD[dt.getDay()]+" "+(+p[2])+"/"+(+p[1])}
function salesList(rp,mi,lim){var by={};(rp.sales||[]).forEach(function(x){if(x.q===S.cur&&x.m===mi)by[x.d]=(by[x.d]||0)+(+x.a||0)});
 var ds=Object.keys(by).sort().reverse(),t=todayStr();
 if(!ds.length)return'<div class="mute">ما سجل المدير مبيعات لهذا الشهر بعد.</div>';
 return ds.slice(0,lim||99).map(function(d){return '<div class="row"><span>'+(d===t?"<b>اليوم</b> — ":"")+wday(d)+'</span><b>'+fm(by[d])+'</b></div>'}).join("")}
function salesBox(rp,plan,full){var h='<h3 class="sec">مبيعاتك يوم بيوم</h3><div class="card">'+salesList(rp,MI,full?99:7);
 h+='<div class="mute" style="margin-top:8px">المدير يضيف المبيعات كل يوم، والراتب يتحدث تلقائياً.</div>';
 h+='<label class="lbl" for="rsale">ابلّغ المدير بمبيعات اليوم</label><div class="qa"><input id="rsale" type="number" inputmode="numeric" min="0" placeholder="المبلغ (د.ع)"><a class="btn wa" id="rsaleA" target="_blank" rel="noopener" href="'+waBase()+encodeURIComponent("مبيعات اليوم — "+rp.name+"\nالتاريخ: "+todayStr())+'">أرسل</a></div></div>';
 return h}
/* areas */
function normArea(a){a=String(a||"").replace(/\s+/g," ").trim();return a||"بدون منطقة"}
function cid(c){return c.id||(c.name+"|"+c.phone)}
function allCust(rp){return myCust().map(function(x){var o={mine:1};for(var k in x)o[k]=x[k];return o}).concat((rp.cust||[]).map(function(x){var o={};for(var k in x)o[k]=x[k];return o}))}
function areaGroups(rp){var g={};allCust(rp).forEach(function(c){var a=normArea(c.area);(g[a]=g[a]||[]).push(c)});return g}
function vkey(c){return "visit:"+todayStr()+":"+cid(c)}
function todayArea(){return chk("area:"+todayStr())}
function vstat(rp,a){var L=areaGroups(rp)[a]||[],v=0;L.forEach(function(c){if(chk(vkey(c)))v++});return{v:v,n:L.length}}
function visitLine(rp){var a=todayArea();if(!a||!areaGroups(rp)[a])return"";var s=vstat(rp,a);return"منطقة اليوم ("+a+"): زار "+s.v+" من "+s.n+(s.v>=s.n?" ✓":"")}
function routeCard(rp){var g=areaGroups(rp);if(!Object.keys(g).length)return"";var a=todayArea();
 if(!a||!g[a])return '<button class="rmd" data-go="s-u">اختر منطقة اليوم لتبدي الزيارات</button>';
 var s=vstat(rp,a);
 return '<button class="route" data-go="s-u"><b>منطقة اليوم: '+esc(a)+'</b><div class="bar"><i class="'+(s.v>=s.n?'o':'')+'" style="width:'+(s.n?s.v/s.n*100:0)+'%"></i></div><small class="mute">'+(s.v>=s.n?'كملت كل زبائن المنطقة ✓':'زرت '+s.v+' من '+s.n+' — باقي '+(s.n-s.v))+'</small></button>'}
function custPage(rp){var g=areaGroups(rp),areas=Object.keys(g).sort(),tot=0;areas.forEach(function(a){tot+=g[a].length});
 if(CA===null)CA=todayArea()||"";if(CA&&!g[CA])CA="";
 var h='<h2>زبائني<span class="cnt2">'+tot+'</span></h2>';
 var form='<label class="lbl" for="cn">اسم الزبون / المحل</label><input id="cn" placeholder="الاسم"><div class="f2"><div><label class="lbl" for="cp">الهاتف</label><input id="cp" inputmode="tel" placeholder="07xxxxxxxxx"></div><div><label class="lbl" for="ca">المنطقة</label>'+areaSel("ca","")+'</div></div><label class="lbl" for="cadr">العنوان (اختياري — مثال: شارع 14 قرب المدرسة)</label><input id="cadr" placeholder="العنوان بالتفصيل"><label class="lbl" for="cnote">ملاحظة (اختياري)</label><input id="cnote" placeholder="مثال: يشتري كل أسبوع"><button class="btn" id="cAdd" style="margin-top:12px;width:100%">إضافة</button><div class="mute" id="cMsg2" style="color:var(--bad)"></div>';
 h+=accH("newcust","+ إضافة زبون",form,"الزبائن ينفرزون حسب المنطقة تلقائياً",!tot);
 if(!tot)return h+emptyH("u","ما عندك زبائن بعد. أضف أول زبون من فوق.");
 h+='<div class="chips"><button class="chip" data-area="" aria-pressed="'+(CA==="")+'">الكل ('+tot+')</button>'+areas.map(function(a){var s=vstat(rp,a);return '<button class="chip" data-area="'+esc(a)+'" aria-pressed="'+(CA===a)+'">'+esc(a)+' '+s.v+'/'+s.n+(s.v>=s.n&&s.n?' ✓':'')+'</button>'}).join("")+'</div>';
 var list=CA?g[CA]:allCust(rp);
 if(CA){var s=vstat(rp,CA);h+='<div class="card route" style="cursor:default"><b>'+(todayArea()===CA?'منطقة اليوم: ':'')+esc(CA)+'</b><div class="bar"><i class="'+(s.v>=s.n?'o':'')+'" style="width:'+(s.n?s.v/s.n*100:0)+'%"></i></div><small class="mute">'+(s.v>=s.n?'كملت كل الزبائن ✓':'زرت '+s.v+' من '+s.n+' — باقي '+(s.n-s.v)+' لازم تكملهم اليوم')+'</small></div>'}
 else h+='<input id="cq" type="search" placeholder="ابحث باسم الزبون أو المنطقة" style="margin-bottom:12px">';
 list=list.slice().sort(function(a,b){return (chk(vkey(a))?1:0)-(chk(vkey(b))?1:0)});
 list.forEach(function(x){var done=chk(vkey(x)),ch=(x.name||"?").trim().charAt(0);
  h+='<div class="crow'+(done?' done':'')+'" data-nm="'+esc((x.name+" "+x.area).toLowerCase())+'"><button class="vis" data-vis="'+esc(cid(x))+'" aria-label="تمت الزيارة" aria-pressed="'+(!!done)+'"></button><div class="cm"><b>'+esc(x.name)+'</b><div class="mute">'+(CA?'':esc(normArea(x.area))+' · ')+(x.addr?esc(x.addr)+' · ':'')+(x.note?esc(x.note)+' · ':'')+(done?'تمت الزيارة':'لم تتم الزيارة')+(x.mine?' · <button class="btn g sm" data-cdel="'+esc(x.id)+'" style="padding:0 10px">حذف</button>':'')+'</div></div>'+(x.phone?'<a class="cbtn" href="tel:'+esc(x.phone)+'" aria-label="اتصال">'+IC.ph+'</a>':'')+'</div>'});
 var mine=myCust();
 if(mine.length)h+='<a class="btn wa" style="width:100%;margin:10px 0 0" target="_blank" rel="noopener" href="'+waBase()+encodeURIComponent(mine.map(function(x){return [cl(x.name),cl(x.phone),cl(x.area),cl(x.note),cl(x.addr)].join(",")}).join("\n"))+'">أرسل زبائني الجدد للمدير</a>';
 return h}
/* home */
function repHome(rp,plan){
 var m=plan.months[MI],mt=m.t,col=colOf(MI),pc=mt?col/mt*100:0,P=payOf(rp,plan,col),t=todayStr(),td=0;
 (rp.sales||[]).forEach(function(x){if(x.q===S.cur&&x.m===MI&&x.d===t)td+=+x.a||0});
 var h='<div class="qk"><button data-go="s-d:s">'+IC.d+'صوّر ستاند</button><button data-go="s-d:a">'+IC.r+'طلب إعلان</button><button data-go="s-k:new">'+IC.k+'زبون محتمل</button><button data-go="s-m">'+IC.m+'سجّل MSL</button></div>';
 if(rp.sup)h+='<button class="rmd ok" data-go="s-v" style="margin-bottom:12px">إضافة مبيعات المندوبين</button>';
 h+=qChips()+monthChips(plan);
 h+='<div class="hero"><div class="mute">راتبك لحد الآن — '+esc(m.n)+'</div><div class="total">'+fm(P.total)+'</div><div class="bar"><i class="'+(col>=mt?'o':'')+'" style="width:'+Math.min(100,pc)+'%"></i></div><div class="sp"><span class="mute">الهدف '+fm(mt)+'</span><b>'+Math.round(pc)+'%</b></div><div class="hst"><div><span class="mute">باع اليوم</span><b>'+fm(td)+'</b></div><div><span class="mute">مبيعات الشهر</span><b>'+fm(col)+'</b></div></div></div>';
 h+=salesBox(rp,plan,false);
 h+=routeCard(rp);h+=giftCard(rp);
 var rm=[],sp=+plan.sp||0,st=phFor("stand").length,ad=+plan.adT||0,an=phFor("ad").length,tot=0,done=0,un=unsentN(),ta=todayArea();
 plan.msl.forEach(function(it){var tt=+it.target||0;tot+=tt;done+=tt?Math.min(mslCount(it),tt):0});
 if(ta&&areaGroups(rp)[ta]){var vs=vstat(rp,ta);if(vs.v<vs.n)rm.push(["باقي "+(vs.n-vs.v)+" زبون بمنطقة "+ta+" اليوم","s-u"])}
 if(sp>st)rm.push(["باقي "+(sp-st)+" صورة ستاند هذا الشهر"+(+plan.spPen?" (خصم "+fm(+plan.spPen)+" عن كل صورة)":""),"s-d:s"]);
 if(ad>an)rm.push(["باقي "+(ad-an)+" طلب إعلان هذا الشهر"+(+plan.adPen?" (خصم "+fm(+plan.adPen)+" عن كل طلب)":""),"s-d:a"]);
 if(tot>done)rm.push(["باقي "+(tot-done)+" كارتون MSL (خصم "+fm(mslPenOf(plan))+" عن كل كارتون ناقص)","s-m"]);
 if(un)rm.push([un+" زبون محتمل ما انرسل للمدير","s-k"]);
 h+='<h3 class="sec">تذكيرات</h3>';
 if(rm.length)rm.forEach(function(x){h+='<button class="rmd" data-go="'+x[1]+'">'+esc(x[0])+'</button>'});else h+='<button class="rmd ok" data-go="s-c">كل شي تمام ✓</button>';
 h+=annCard();
 h+='<h3 class="sec">أشهر الربع</h3>';
 plan.months.forEach(function(mm,i){var c2=colOf(i),p2=mm.t?Math.min(100,c2/mm.t*100):0,r=calc(mm.t,mm.t);
  h+='<div class="card mrow"><div class="row"><b>'+esc(mm.n)+'</b><b>'+fm(mm.t)+'</b></div><div class="bar"><i class="'+(c2>=mm.t?'o':'')+'" style="width:'+p2+'%"></i></div><div class="mute">مبيعاتك: '+fm(c2)+' ('+Math.round(p2)+'%) — راتبك الأساسي عند تحقيق الهدف: '+fm(r.tot)+'</div></div>'});
 return h}
/* wheel */
function giftObjs(){return S.gift.items.filter(function(x){return String(x.n||"").trim()}).map(function(x){return{n:String(x.n).trim(),img:x.img||""}})}
function giftItems(){return giftObjs().map(function(x){return x.n})}
function wheelSvg(it,rot,anim){var n=it.length,cx=170,cy=170,R=138,cols=["#4faf4e","#0a293b","#e0a82e","#14587a","#e5533d","#2f7d2e"],d2r=Math.PI/180,u="w"+Math.floor(Math.random()*1e6);
 var s='<svg viewBox="0 0 340 340" class="whsvg"><defs>';
 it.forEach(function(o,i){if(o.img){var am=((i+.5)/n*360-90)*d2r,tx=cx+R*0.8*Math.cos(am),ty=cy+R*0.8*Math.sin(am);s+='<clipPath id="'+u+i+'"><circle cx="'+tx.toFixed(1)+'" cy="'+ty.toFixed(1)+'" r="16"/></clipPath>'}});
 s+='</defs><circle cx="170" cy="170" r="167" fill="#0a293b"/><circle cx="170" cy="170" r="161" fill="none" stroke="#e0a82e" stroke-width="4"/>';
 for(var j=0;j<20;j++){var a=j*18*d2r;s+='<circle cx="'+(cx+151*Math.cos(a)).toFixed(1)+'" cy="'+(cy+151*Math.sin(a)).toFixed(1)+'" r="4.5" fill="'+(j%2?"#fff":"#ffd45e")+'"/>'}
 s+='<g id="whg" style="transform-origin:170px 170px;'+(anim?'transition:transform 4.5s cubic-bezier(.12,.7,.1,1);':'')+'transform:rotate('+rot+'deg)">';
 if(n===1)s+='<circle cx="170" cy="170" r="'+R+'" fill="'+cols[0]+'"/>';
 for(var i=0;i<n;i++){var a0=(i/n*360-90)*d2r,a1=((i+1)/n*360-90)*d2r,am2=((i+.5)/n*360-90),f=cols[i%cols.length],dark=f==="#e0a82e";
  if(n>1)s+='<path d="M170 170L'+(cx+R*Math.cos(a0)).toFixed(2)+' '+(cy+R*Math.sin(a0)).toFixed(2)+'A'+R+' '+R+' 0 '+(n===2?1:0)+' 1 '+(cx+R*Math.cos(a1)).toFixed(2)+' '+(cy+R*Math.sin(a1)).toFixed(2)+'Z" fill="'+f+'" stroke="#fff" stroke-width="2.5"/>';
  var rr=it[i].img?0.5:0.6,tx2=cx+R*rr*Math.cos(am2*d2r),ty2=cy+R*rr*Math.sin(am2*d2r),flip=Math.cos(am2*d2r)<0?180:0,lb=it[i].n.length>10?it[i].n.slice(0,9)+"…":it[i].n;
  s+='<text x="'+tx2.toFixed(1)+'" y="'+ty2.toFixed(1)+'" transform="rotate('+(am2+flip).toFixed(1)+' '+tx2.toFixed(1)+' '+ty2.toFixed(1)+')" text-anchor="middle" dominant-baseline="middle" fill="'+(dark?"#0a293b":"#fff")+'" font-size="13" font-weight="800" font-family="Tajawal,Tahoma,Arial">'+esc(lb)+'</text>';
  if(it[i].img){var ax=cx+R*0.8*Math.cos(am2*d2r),ay=cy+R*0.8*Math.sin(am2*d2r);s+='<circle cx="'+ax.toFixed(1)+'" cy="'+ay.toFixed(1)+'" r="17.5" fill="#fff"/><image href="'+it[i].img+'" x="'+(ax-16).toFixed(1)+'" y="'+(ay-16).toFixed(1)+'" width="32" height="32" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+u+i+')"/>'}}
 s+='<circle cx="170" cy="170" r="24" fill="#e0a82e" stroke="#fff" stroke-width="4"/><circle cx="170" cy="170" r="9" fill="#0a293b"/></g>';
 s+='<polygon points="152,0 188,0 170,40" fill="#e5533d" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="170" cy="13" r="5" fill="#fff"/></svg>';
 return s}
function giftResult(o,rp){return '<div class="gres">'+(o.img?'<img src="'+o.img+'" alt="'+esc(o.n)+'">':'')+'<div>ربحت: <b>'+esc(o.n)+'</b></div><a class="btn wa sm" target="_blank" rel="noopener" href="'+winLink(rp,o.n,colOf(MI))+'">أبلغ المدير بفوزي</a></div>'}
function openWheel(){var rp=myRep();if(!rp)return;var it=giftObjs(),thr=+S.gift.thr||0,col=colOf(MI),unl=!thr||col>=thr,sp=chk("spin:"+QK()+":"+MI),m=planOf(rp,S.cur).months[MI],k=giftPick(rp,MI);
 var h='<div class="whc"><button class="ib" id="whx" aria-label="إغلاق" style="position:absolute;top:10px;inset-inline-start:10px;background:var(--line);color:var(--ink);font-size:22px">×</button><h2>عجلة هدايا '+esc(m.n)+'</h2>';
 if(!it.length)h+='<div class="mute">ما حدد المدير هدايا لهذا الشهر بعد.</div>';
 else{
  h+=wheelSvg(it,sp&&k>=0?(360*6-(k+.5)*360/it.length):0,false);
  if(thr)h+='<div class="bar"><i class="'+(unl?'o':'')+'" style="width:'+Math.min(100,col/thr*100)+'%"></i></div><div class="mute">مبيعاتك '+fm(col)+' من '+fm(thr)+'</div>';
  h+='<div id="whres" style="margin:8px 0">'+(sp&&k>=0?giftResult(it[k],rp):'')+'</div>';
  h+='<button class="btn" id="spinGo" style="width:100%"'+(unl&&!sp?'':' disabled')+'>'+(sp?'لفيت هالشهر ✓':unl?'لف العجلة':(thr>0?'مقفلة — باقي '+fm(thr-col):'غير مفعّلة بعد'))+'</button>'}
 $("wh").innerHTML=h+'</div>';$("wh").hidden=false}
function doSpin(){var rp=myRep(),it=giftObjs(),k=giftPick(rp,MI);if(!rp||k<0||chk("spin:"+QK()+":"+MI))return;
 chk("spin:"+QK()+":"+MI,"1");var seg=360/it.length,rot=360*6-(k+.5)*seg+(Math.random()-.5)*seg*.6,g=$("whg"),b=$("spinGo");
 b.disabled=true;b.textContent="...";void g.getBoundingClientRect();g.style.transition="transform 4.5s cubic-bezier(.12,.7,.1,1)";g.style.transform="rotate("+rot+"deg)";
 setTimeout(function(){var r=$("whres");if(r)r.innerHTML=giftResult(it[k],rp);if($("spinGo"))$("spinGo").textContent="لفيت هالشهر ✓"},4700)}
function giftAdmin(){var h=fld("gift.thr",S.gift.thr,"رقم المبيعات لفتح العجلة (د.ع) — لا علاقة له بالتاركت","n")+'<div class="mute" style="margin:4px 0 10px">أي مندوب توصل مبيعاته الشهرية لهذا الرقم تنفتح له العجلة ويلف مرة وحدة بالشهر. الهدية تنحدد لحالها وما يكدر يعيد اللف.</div>';
 S.gift.items.forEach(function(x,i){h+='<div class="card" style="padding:10px"><div class="f3" style="grid-template-columns:1fr auto">'+fld("gift.items."+i+".n",x.n,"الهدية "+(i+1))+'<button class="btn g" data-delgift="'+i+'">حذف</button></div>'+(x.img?'<img src="'+x.img+'" alt="" style="height:70px;border-radius:10px;margin-top:8px;display:block">':'')+'<label class="lbl">صورة الهدية (تطلع للمندوب إذا ربحها)</label><input type="file" accept="image/*" data-gimg="'+i+'"></div>'});
 h+='<div style="margin-top:10px"><button class="btn" id="addgift">+ إضافة هدية</button></div>';
 var it=giftItems();
 if(it.length&&S.reps.length){h+='<h3 class="sec">هدية كل مندوب إذا لفّ (الشهر '+(MI+1)+')</h3>';S.reps.forEach(function(r){var k=giftPick(r,MI);h+='<div class="row"><span>'+esc(r.name)+'</span><b>'+(k>=0?esc(it[k]):"-")+'</b></div>'})}
 return h}
/* manager */
function adminHome(){
 if(EDIT&&S.reps[SEL])return adminEdit(S.reps[SEL]);EDIT=false;
 var q=S.quarters[S.cur],months=(q&&q.months)||[];if(MI>=months.length)MI=0;
 var h='<h2>المندوبين</h2><div class="qk"><button data-go="s-v">'+IC.v+'مبيعات اليوم</button><button data-go="s-g:ann">'+IC.g+'إعلان</button><button data-go="s-k">'+IC.k+'المحتملون</button><button data-go="s-g:gift">'+IC.gift+'عجلة الهدايا</button></div>';
 h+=qChips()+'<div class="chips">'+months.map(function(m,i){return '<button class="chip" data-mi="'+i+'" aria-pressed="'+(i===MI)+'">'+esc(m.n)+'</button>'}).join("")+'</div>';
 if(!S.reps.length)h+=emptyH("u","ما فيه مندوبين. أضف أول مندوب من تحت.");
 S.reps.forEach(function(r,ri){var tg=planOf(r,S.cur).months[MI],sold=monthSum(r,S.cur,MI),p=tg&&tg.t?sold/tg.t*100:0;
  h+='<button class="rcard" data-edit="'+ri+'"><div class="row" style="padding:0;border:0"><b>'+esc(r.name)+(r.sup?' <span class="pill s2">مدير مندوبين</span>':'')+'</b><b>'+Math.round(p)+'%</b></div><div class="bar"><i class="'+(p>=100?'o':'')+'" style="width:'+Math.min(100,p)+'%"></i></div><div class="mute">'+fm(sold)+(tg?' من '+fm(tg.t):'')+'</div></button>'});
 h+=accH("newrep","+ مندوب جديد",'<div class="f3"><div><label>الاسم</label><input id="rn" placeholder="اسم المندوب"></div><div><label>الرمز</label><input id="rc" inputmode="numeric" placeholder="رمز رقمي"></div><button class="btn" id="addrep">إضافة</button></div><div class="mute" id="repErr" style="color:var(--bad);margin-top:6px"></div>',"",!S.reps.length);
 h+=accH("g-p","نسبة العمولة والشرائح (لكل المندوبين مرة وحدة)",payAdmin(),"الثابت، النسبة، الشرائح",false);
 return h}
function adminEdit(rp){var plan=planOf(rp,S.cur),pre="reps."+SEL+".plan."+S.cur,tt=0;plan.months.forEach(function(m){tt+=m.t});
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

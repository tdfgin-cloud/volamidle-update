/* PORT 1.4.225 mobile only: canh MU, Fashion Vault, Quan Doanh,
   Tang Bao Do, Tet Than Tai. Bot bu: vault tinh vao calc ca __gsRawCalc. */
(function(){'use strict';if(window.__port225)return;window.__port225=1;
var CDN='https://jx-offline.pages.dev/play/';
var WINGS=[['wing_20','Cánh Bất Diệt',20],['wing_21','Cánh Huyết Sắc',21],['wing_22','Cánh Thuần Khiết',22],['wing_23','Cánh Chính Trực',23],['wing_24','Cánh Thiên Sứ',24],['wing_25','Cánh Diệt Thế',25],['wing_26','Cánh Huyễn Ảnh',26],['wing_27','Cánh Kết Giới',27],['wing_28','Cánh Trí Tuệ',28],['wing_29','Cánh Xích Viêm',29],['wing_32','Cánh Định Mệnh',32]];
function g(n){try{return window[n]||eval(n)}catch(e){return null}}
function st(){try{var S=g('S');if(!S)return null;S.p225=S.p225||{};var p=S.p225;
 p.owned=p.owned||{};p.qd=p.qd||{};p.tbd=p.tbd||{};p.tet=p.tet||{};return p}catch(e){return null}}
function toast2(m){try{var t=g('toast');if(t)t(m)}catch(e){}}
function save2(){try{var s=g('save');if(s)s()}catch(e){}}
function dayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function reborn(){try{var f=g('rebornN');if(f)return f()|0;var S=g('S');return (S&&(S.reborn||0))|0}catch(e){return 0}}
function matAdd2(k,n){try{var f=g('matAdd');if(f){f('misc',k,n);return}var S=g('S');S.mats=S.mats||{};S.mats.misc=S.mats.misc||{};S.mats.misc[k]=Math.max(0,(S.mats.misc[k]|0)+n)}catch(e){}}
function fashionCount(){var p=st(),S=g('S'),n=Object.keys(p?p.owned:{}).length;
 try{if(S&&S.p205&&S.p205.owned)n+=Object.keys(S.p205.owned).length}catch(e){}
 try{if(S&&S.ntOwned)n+=Object.keys(S.ntOwned).length}catch(e){}return n}
/* KTC wings skin-only 5000 KNB */
var injected=false;
function inject(){if(injected)return true;try{var KTC=g('KTC'),CAT=g('KTC_CAT');if(!KTC||!CAT)return false;
 WINGS.forEach(function(w){var key='p225_'+w[0];
  if(!KTC.some(function(x){return x&&x.k===key}))KTC.push({k:key,n:w[1],ic:CDN+'img/wing/i'+w[2]+'.png',knb:5000,d:'Ngoại trang Thú Cưỡi (skin)'});
  var cat=null;for(var i=0;i<CAT.length;i++)if(CAT[i][0]==='Ngoại Trang')cat=CAT[i];
  if(!cat){cat=['Ngoại Trang',[]];CAT.push(cat)}if(cat[1].indexOf(key)<0)cat[1].push(key)});
 injected=true;return true}catch(e){return false}}
var iv=setInterval(function(){if(inject())clearInterval(iv)},250);setTimeout(function(){clearInterval(iv)},180000);
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
 var btn=t.closest('[data-ktc^="p225_wing"],[data-ktc10^="p225_wing"],[data-ktc100^="p225_wing"]');if(!btn)return;
 var key=btn.getAttribute('data-ktc')||btn.getAttribute('data-ktc10')||btn.getAttribute('data-ktc100');
 var w=null;WINGS.forEach(function(x){if('p225_'+x[0]===key)w=x});if(!w)return;
 e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();
 var p=st(),S=g('S');if(!p||!S)return;
 if(!p.owned[key]){if((S.knb|0)<5000){toast2('⚠️ Không đủ Kim Nguyên Bảo');return}S.knb-=5000;p.owned[key]=1}
 p.wing=key;save2();toast2('🪽 '+w[1]);
 try{var km=g('ktcModal');if(km)km()}catch(err){}},true);
/* Fashion Vault calc buff (bot neo theo) */
function installCalc(){var c=g('calc');if(!c||c.__p225)return false;var orig=c;
 var wrapped=function(){var P=orig.apply(null,arguments);try{if(P){
  var n=fashionCount(),f=1+(n>=40?0.15:n>=30?0.10:n>=20?0.07:n>=15?0.05:n>=10?0.03:0);
  if(P.def)P.def*=1+(n>=5?0.05:0)+(n>=40?0.10:0);
  if(P.life)P.life*=1+(n>=25?0.10:0);
  if(P.speed&&n>=5)P.speed*=1.06;
  var seen=[];['main','basic','bestAuto'].forEach(function(kk){var so=P[kk];
   if(!so||!so.tot||seen.indexOf(so)>=0)return;seen.push(so);
   so.tot=so.tot/(so.__p225F||1)*f;so.__p225F=f});
  P.__p225={fashion:n,f:f}}}catch(e){}return P};
 wrapped.__p225=1;window.calc=wrapped;return true}
/* panel + bi canh + tet */
function panel(title,html){var m=document.getElementById('modal'),b=document.getElementById('mBody');
 if(!m||!b)return;var t=document.getElementById('mTitle');if(t)t.textContent=title;b.innerHTML=html;m.classList.remove('hidden')}
function btn(id,label){return '<button id="'+id+'" style="display:block;width:100%;margin:6px 0;padding:10px;font-size:15px">'+label+'</button>'}
var session=null;
function open225(){var p=st(),S=g('S');if(!p||!S)return;
 panel('Đoàn Thị · Bí Cảnh · Tết Ba Lăng',
 '<div>Thời trang: '+fashionCount()+' món · Cánh: '+(p.wing||'chưa đeo')+'</div>'+
 '<div>Quân Doanh: 10 ải · Tàng Bảo Đồ: 6 ải (CS5+, 10 phút/ngày mỗi loại)</div>'+
 '<div>Thần Tài: '+((p.tet.day===dayKey()?p.tet.n:0)|0)+'/10 lượt hôm nay</div>'+
 btn('p225Qd','⚔️ Quân Doanh Bí Cảnh')+btn('p225Tbd','🗺️ Tàng Bảo Đồ')+
 btn('p225Tet','🧧 Thần Tài — nộp đồ Xanh/Tím'));
 document.getElementById('p225Qd').onclick=function(){enter('qd')};
 document.getElementById('p225Tbd').onclick=function(){enter('tbd')};
 document.getElementById('p225Tet').onclick=thanTai}
function enter(kind){var p=st(),S=g('S');if(!p||!S)return;
 if(reborn()<5){toast2('Cần Chuyển Sinh 5+');return}
 var rec=p[kind];if(rec.day!==dayKey()){rec.day=dayKey();rec.sec=600;rec.stage=0}
 if((rec.sec|0)<=0){toast2('Hết lượt hôm nay');return}
 session={kind:kind,last:Date.now(),acc:0};
 toast2(kind==='qd'?'⚔️ Vào Quân Doanh Bí Cảnh':'🗺️ Vào Tàng Bảo Đồ');save2()}
setInterval(function(){if(!session)return;var p=st(),S=g('S');if(!p||!S){session=null;return}
 var now=Date.now(),dt=(now-session.last)/1000;session.last=now;
 var rec=p[session.kind];rec.sec=Math.max(0,(rec.sec||0)-dt);session.acc+=dt;
 var stageSec=session.kind==='qd'?60:100;
 if(session.acc>=stageSec){session.acc-=stageSec;rec.stage=(rec.stage|0)+1;
  var max=session.kind==='qd'?10:6;
  if(session.kind==='qd'){matAdd2('tinh_chuy',2);S.gold=(S.gold|0)+50000;toast2('⚔️ Qua ải '+rec.stage+'/'+max+' · +Tinh Chuỳ +Ngân Lượng')}
  else{matAdd2('manh_hkmp',1);toast2('🗺️ Qua ải '+rec.stage+'/'+max+' · +Mảnh HKMP')}
  if(rec.stage>=max){toast2('🏆 Hoàn thành bí cảnh');session=null;rec.sec=0}}
 if(rec.sec<=0)session=null;save2()},1000);
function thanTai(){var p=st(),S=g('S');if(!p||!S)return;
 if(p.tet.day!==dayKey()){p.tet.day=dayKey();p.tet.n=0}
 if(p.tet.n>=10){toast2('Hết 10 lượt Thần Tài hôm nay');return}
 var idx=-1;try{(S.inv||[]).forEach(function(it,i){if(idx<0&&it&&(it.q===1||it.q===2||/xanh|tím/i.test(it.n||'')))idx=i})}catch(e){}
 if(idx<0){toast2('Không có đồ Xanh/Tím trong hành trang');return}
 try{S.inv.splice(idx,1)}catch(e){}
 p.tet.n++;S.gold=(S.gold|0)+100000;S.knb=(S.knb|0)+20;matAdd2('manh_hkmp',1);
 save2();toast2('🧧 Thần Tài: +Ngân Lượng +20 KNB +Mảnh HKMP');open225()}
function installAct(){var am=g('actModal');if(!am||am.__p225)return false;var orig=am;
 var wrapped=function(){var r=orig.apply(null,arguments);try{
  var body=document.getElementById('mBody');
  if(body&&!document.getElementById('p225ActBtn')){var b=document.createElement('button');
   b.id='p225ActBtn';b.style.cssText='display:block;width:100%;margin:8px 0;padding:10px;font-size:16px';
   b.textContent='🪽 Đoàn Thị · Bí Cảnh · Tết Ba Lăng';b.onclick=open225;
   body.insertBefore(b,body.firstChild)}}catch(e){}return r};
 wrapped.__p225=1;window.actModal=wrapped;return true}
var boot=setInterval(function(){if(installCalc()&&installAct())clearInterval(boot)},500);
setTimeout(function(){clearInterval(boot)},180000);
window.__port225State=function(){var p=st();return{owned:p?Object.keys(p.owned).length:0,
 wing:p&&p.wing,fashion:fashionCount(),ktc:injected,session:session?session.kind:null,
 tet:p&&p.tet.day===dayKey()?p.tet.n:0}};
window.__port225Open=open225;
})();

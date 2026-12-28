/* ===== PORT 1.4.205 (v95 mobile only) =====
 Thanh chot port het: thoi trang/mat na skin, Tuyet Ky 200, Tang Kinh
 Cac, Thap Lich Luyen, bay Duong Mon, Bao Cac, Dai Thanh Bi Kip.
 Mat na SKIN-ONLY (bo chi so goc), ban KNB trong KTC (khong Xu Vip).
 Bot bu suc manh: neo bot doc calc() live - SK200/Bao Cac tinh vao
 calc ke ca khi __gsRawCalc de bot theo kip (fair-game). */
(function(){'use strict';
if(window.__port205)return;window.__port205=1;
var DATA={"cloaks":[["cloak_43","Kim Long Huyền Bào","img/fashion/cloak_43.png",54],["cloak_45","Bạch Phụng Lễ Bào","img/fashion/cloak_45.png",55],["cloak_46","Chu Tước Lễ Bào","img/fashion/cloak_46.png",56],["cloak_48","Xích Huyết Chiến Bào","img/fashion/cloak_48.png",57],["cloak_50","Thanh Băng Tiên Bào","img/fashion/cloak_50.png",58],["cloak_51","Hỏa Vũ Thần Bào","img/fashion/cloak_51.png",59],["cloak_53","Đào Hoa Phấn Bào","img/fashion/cloak_53.png",60],["cloak_54","Tử La Lan Bào","img/fashion/cloak_54.png",61],["cloak_55","Tử Ảnh Hiệp Bào","img/fashion/cloak_55.png",62],["cloak_56","Bích Ngọc Thanh Bào","img/fashion/cloak_56.png",63],["cloak_57","Huyết Giáp Chiến Bào","img/fashion/cloak_57.png",64],["cloak_58","Xích Kim Long Bào","img/fashion/cloak_58.png",65],["cloak_59","Lam Vũ Phi Bào","img/fashion/cloak_59.png",66],["cloak_60","Kim Tước Huyền Bào","img/fashion/cloak_60.png",67],["cloak_62","Bạch Hạc Tuyết Bào","img/fashion/cloak_62.png",68],["cloak_63","Ngọc Lân Bạch Bào","img/fashion/cloak_63.png",69],["cloak_66","Ngân Giáp Lam Bào","img/fashion/cloak_66.png",70],["cloak_73","Ma Tôn Huyền Bào","img/fashion/cloak_73.png",71],["cloak_75","Dạ Ảnh Lam Bào","img/fashion/cloak_75.png",72],["cloak_79","Hoàng Sa Chiến Bào","img/fashion/cloak_79.png",73]],"hoods":[["hood_6","Thượng Thanh Quán","img/fashion/hood_6.png",28],["hood_13","Thiết Khôi Quán","img/fashion/hood_13.png",29],["hood_14","Ngân Khôi Quán","img/fashion/hood_14.png",30],["hood_15","Yểm Nhật Quán","img/fashion/hood_15.png",31],["hood_17","Song Tầng Quán","img/fashion/hood_17.png",32],["hood_20","Chu Khởi Quán","img/fashion/hood_20.png",33],["hood_43","Kim Long Quán","img/fashion/hood_43.png",34],["hood_45","Bạch Phụng Quán","img/fashion/hood_45.png",35],["hood_48","Xích Huyết Quán","img/fashion/hood_48.png",36],["hood_50","Thanh Băng Quán","img/fashion/hood_50.png",37],["hood_51","Hỏa Vũ Quán","img/fashion/hood_51.png",38],["hood_54","Tử La Lan Quán","img/fashion/hood_54.png",39],["hood_56","Bích Ngọc Quán","img/fashion/hood_56.png",40],["hood_58","Xích Kim Long Quán","img/fashion/hood_58.png",41],["hood_59","Lam Vũ Quán","img/fashion/hood_59.png",42],["hood_60","Kim Tước Quán","img/fashion/hood_60.png",43],["hood_63","Ngọc Lân Quán","img/fashion/hood_63.png",44],["hood_69","Bạch Ngọc Quán","img/fashion/hood_69.png",45],["hood_72","Tử Tinh Quán","img/fashion/hood_72.png",46],["hood_73","Ma Tôn Quán","img/fashion/hood_73.png",47]],"masks":[[11101,"Mặt Nạ Ngoại Công - Chiến Thần Phá Giáp",6,"#ff2a1f","«Chiến Thần Phá Giáp»"],[11102,"Mặt Nạ Ngoại Công - Cuồng Đao Sát Phách",6,"#ff551a","«Cuồng Đao Sát Phách»"],[11103,"Mặt Nạ Ngoại Công - Bạch Hổ Xuyên Tâm",5,"#f5b727","«Bạch Hổ Xuyên Tâm»"],[11104,"Mặt Nạ Ngoại Công - Huyết Sát Tu La",9,"#d9142b","«Huyết Sát Tu La»"],[11105,"Mặt Nạ Ngoại Công - Lôi Đình Bá Vương",8,"#a855f7","«Lôi Đình Bá Vương»"],[11106,"Mặt Nạ Ngoại Công - Thiết Kỵ Xung Phong",5,"#d97706","«Thiết Kỵ Xung Phong»"],[11107,"Mặt Nạ Ngoại Công - Đoạt Mệnh Truy Hồn",9,"#ef4444","«Đoạt Mệnh Truy Hồn»"],[11108,"Mặt Nạ Ngoại Công - Vạn Độc Ngoại Sát",1,"#16a34a","«Vạn Độc Ngoại Sát»"],[11109,"Mặt Nạ Ngoại Công - Liệt Hỏa Phần Thiên",6,"#ea580c","«Liệt Hỏa Phần Thiên»"],[11110,"Mặt Nạ Ngoại Công - Vô Song Ngoại Tôn",5,"#e2e8f0","«Vô Song Ngoại Tôn»"],[11111,"Mặt Nạ Nội Công - Huyền Băng Cửu Thiên",3,"#0ea5e9","«Huyền Băng Cửu Thiên»"],[11112,"Mặt Nạ Nội Công - Tam Muội Chân Hỏa",2,"#f97316","«Tam Muội Chân Hỏa»"],[11113,"Mặt Nạ Nội Công - Cửu Tiêu Thần Lôi",8,"#9333ea","«Cửu Tiêu Thần Lôi»"],[11114,"Mặt Nạ Nội Công - Thiên Độc Ma Quân",1,"#10b981","«Thiên Độc Ma Quân»"],[11115,"Mặt Nạ Nội Công - Thái Cực Vô Cực",7,"#38bdf8","«Thái Cực Vô Cực»"],[11116,"Mặt Nạ Nội Công - Băng Tâm Tuyết Ảnh",3,"#06b6d4","«Băng Tâm Tuyết Ảnh»"],[11117,"Mặt Nạ Nội Công - Ngũ Hành Pháp Tôn",7,"#6366f1","«Ngũ Hành Pháp Tôn»"],[11118,"Mặt Nạ Nội Công - Thanh Phong Ngự Kiếm",3,"#14b8a6","«Thanh Phong Ngự Kiếm»"],[11119,"Mặt Nạ Nội Công - Phá Thiên Thần Chưởng",7,"#3b82f6","«Phá Thiên Thần Chưởng»"],[11120,"Mặt Nạ Nội Công - Diệu Âm Tịnh Tâm",8,"#ec4899","«Diệu Âm Tịnh Tâm»"],[11121,"Mặt Nạ Thủ - Kim Cang Bất Hoại",5,"#eab308","«Kim Cang Bất Hoại»"],[11122,"Mặt Nạ Thủ - Phản Chấn Huyền Giáp",2,"#b45309","«Phản Chấn Huyền Giáp»"],[11123,"Mặt Nạ Thủ - Trường Sinh Bất Lão",1,"#22c55e","«Trường Sinh Bất Lão»"],[11124,"Mặt Nạ Thủ - Huyền Vũ Thần Thuẫn",3,"#0d9488","«Huyền Vũ Thần Thuẫn»"],[11125,"Mặt Nạ Thủ - Địa Tạng Phản Phệ",9,"#ca8a04","«Địa Tạng Phản Phệ»"],[11126,"Mặt Nạ Train - Thiên Địa Tụ Linh",2,"#facc15","«Thiên Địa Tụ Linh»"],[11127,"Mặt Nạ Train - Cát Tường Như Ý",1,"#84cc16","«Cát Tường Như Ý»"],[11128,"Mặt Nạ Train - Tâm Pháp Ngộ Đạo",7,"#38bdf8","«Tâm Pháp Ngộ Đạo»"],[11129,"Mặt Nạ Train - Tài Thần Bảo Giám",5,"#f59e0b","«Tài Thần Bảo Giám»"],[11130,"Mặt Nạ Train - Phúc Tinh Cao Chiếu",4,"#ec4899","«Phúc Tinh Cao Chiếu»"]]};
var CDN='https://jx-offline.pages.dev/play/';
var SK200_COST=[[10,200,200000,200],[15,400,400000,300],[20,600,800000,500],[30,800,1400000,700],[40,1000,2000000,1000]];
var SK200_DMG=[1.6,3.2,4.8,6.4,8,9.6,11.2,12.8,14.4,16,17.8,19.6,21.4,23.2,25,27,29,31,33,35,38,41,44,47,50];
var TRAPS=[347,303,343,345,349,351];
function g(n){try{return window[n]||eval(n)}catch(e){return null}}
function st(){try{var S=g('S');if(!S)return null;S.p205=S.p205||{};var p=S.p205;
 p.owned=p.owned||{};p.vault=p.vault||{pieces:{}};p.tkc=p.tkc||{};p.tll=p.tll||{};
 if(!S.sk200)S.sk200={};return p}catch(e){return null}}
function toast2(m){try{var t=g('toast');if(t)t(m)}catch(e){}}
function save2(){try{var s=g('save');if(s)s()}catch(e){}}
function reborn(){try{var f=g('rebornN');if(f)return f()|0;var S=g('S');return (S&&(S.reborn||(S.rw&&S.rw.stat&&S.rw.stat.reborn)))|0}catch(e){return 0}}
function matHave2(k){try{var f=g('matHave');if(f)return f('misc',k)|0;var S=g('S');return (S.mats&&S.mats.misc&&S.mats.misc[k])|0}catch(e){return 0}}
function matAdd2(k,n){try{var f=g('matAdd');if(f){f('misc',k,n);return}var S=g('S');S.mats=S.mats||{};S.mats.misc=S.mats.misc||{};S.mats.misc[k]=Math.max(0,(S.mats.misc[k]|0)+n)}catch(e){}}
function sk200Step(){try{var S=g('S'),SK=g('SK');if(!S||!SK)return 0;var best=0;
 Object.keys(S.sk200||{}).forEach(function(id){if(SK[id]&&SK[id].tier===150)best=Math.max(best,S.sk200[id]|0)});return best}catch(e){return 0}}
function vaultDone(){var p=st();if(!p)return 0;return Math.min(42,Object.keys(p.vault.pieces).length)}
/* ---- KTC: thoi trang + mat na + dtbk + tan quyen ---- */
function ktcItems(){var out=[];
 DATA.cloaks.forEach(function(c){out.push({key:'p205_'+c[0],name:c[1],ic:CDN+c[2],price:5000,type:'cloak',row:c[3]})});
 DATA.hoods.forEach(function(c){out.push({key:'p205_'+c[0],name:c[1],ic:CDN+c[2],price:5000,type:'hood',row:c[3]})});
 DATA.masks.forEach(function(m){out.push({key:'p205_mask'+m[0],name:m[1],ic:CDN+'img/mask/yrmj_01.png',price:5000,type:'mask',rb:m[2],col:m[3],title:m[4]})});
 out.push({key:'p205_dtbk',name:'Đại Thành Bí Kíp',ic:CDN+'img/ep/dtbk.png',price:2000,type:'dtbk'});
 out.push({key:'p205_tq',name:'Tàn Quyển Tuyệt Kỹ (×200)',ic:CDN+'img/ep/bk150.png',price:10,type:'tq'});
 return out}
var injected=false;
function inject(){if(injected)return true;try{
 var KTC=g('KTC'),CAT=g('KTC_CAT');if(!KTC||!CAT)return false;
 ktcItems().forEach(function(it){
  if(!KTC.some(function(x){return x&&x.k===it.key}))KTC.push({k:it.key,n:it.name,ic:it.ic,knb:it.price,d:it.type==='mask'?'Skin + vòng sáng rồng (không chỉ số)':''});
  var catName=(it.type==='dtbk'||it.type==='tq')?'Quý hiếm':'Ngoại Trang',cat=null;
  for(var i=0;i<CAT.length;i++)if(CAT[i][0]===catName)cat=CAT[i];
  if(!cat){cat=[catName,[]];CAT.push(cat)}
  if(cat[1].indexOf(it.key)<0)cat[1].push(it.key)});
 injected=true;return true}catch(e){return false}}
var iv=setInterval(function(){if(inject())clearInterval(iv)},250);
setTimeout(function(){clearInterval(iv)},180000);
function equip(it){var p=st(),S=g('S');if(!p||!S)return;
 if(it.type==='cloak'||it.type==='hood'){p[it.type]=it.key;
  try{var cur=S.ntFashion||{key:'p205_fashion',a:null,h:null};cur.key='p205_fashion';
   if(it.type==='cloak')cur.a={d:2,k:0,s:it.row,lvl:10};
   else cur.h={d:7,k:0,s:it.row,lvl:10};
   if(cur.a&&cur.h)S.ntFashion=cur}catch(e){}}
 else if(it.type==='mask'){p.mask=it.key;p.maskRb=it.rb;p.maskCol=it.col;p.maskTitle=it.title}
 save2();toast2('✨ '+it.name)}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
 var btn=t.closest('[data-ktc^="p205_"],[data-ktc10^="p205_"],[data-ktc100^="p205_"]');if(!btn)return;
 var key=btn.getAttribute('data-ktc')||btn.getAttribute('data-ktc10')||btn.getAttribute('data-ktc100');
 var it=null;ktcItems().forEach(function(x){if(x.key===key)it=x});if(!it)return;
 e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();
 var p=st(),S=g('S');if(!p||!S)return;
 var mult=btn.hasAttribute('data-ktc100')?100:(btn.hasAttribute('data-ktc10')?10:1);
 if(it.type==='dtbk'||it.type==='tq'){
  if((S.knb|0)<it.price*mult){toast2('⚠️ Không đủ Kim Nguyên Bảo');return}
  S.knb-=it.price*mult;
  if(it.type==='dtbk')matAdd2('dtbk',mult);else matAdd2('tan_quyen_200',200*mult);
  save2();toast2('✨ '+it.name+' ×'+mult);
  try{var km=g('ktcModal');if(km)km()}catch(err){}return}
 if(p.owned[key]){equip(it);return}
 if((S.knb|0)<it.price){toast2('⚠️ Không đủ Kim Nguyên Bảo');return}
 S.knb-=it.price;p.owned[key]=1;equip(it);
 try{var km2=g('ktcModal');if(km2)km2()}catch(err){}
},true);
/* ---- calc wrap: SK200 % + Bao Cac (tinh ca vao neo bot) ---- */
function installCalc(){var calcFn=g('calc');if(!calcFn||calcFn.__p205)return false;
 var orig=calcFn;
 var wrapped=function(){var P=orig.apply(null,arguments);try{
  if(P){var step=sk200Step(),f=1+(step>0?SK200_DMG[Math.min(25,step)-1]/100:0);
   var done=vaultDone(),eff=Math.min(40,done);
   var skillEnh=(done>=40?30:done>=30?25:done>=20?15:done>=10?10:0);
   f*=1+skillEnh/100;
   if(P.wmin)P.wmin*=f;if(P.wmax)P.wmax*=f;
   var seen=[];['main','basic','bestAuto'].forEach(function(kk){var so=P[kk];
    if(!so||!so.tot||seen.indexOf(so)>=0)return;seen.push(so);
    so.tot=so.tot/(so.__p205F||1)*f;so.__p205F=f});
   var lifeF=1+eff*0.02+(done>=40?0.30:done>=30?0.30:done>=10?0.20:0);
   if(P.life)P.life*=lifeF;
   var resAdd=(done>=40?30:done>=30?10:done>=10?15:done>=5?15:0);
   if(P.res&&resAdd){var prev=P.res.__p205Res||0;
    if(prev!==resAdd){for(var rk in P.res)if(rk!=='__p205Res')P.res[rk]=(P.res[rk]||0)-prev+resAdd;P.res.__p205Res=resAdd}}
   P.expPct=(P.expPct||0)+eff*5;
   if(P.speed&&done>=5)P.speed*=1.10;
   P.__p205={step:step,vault:done,f:f}}
 }catch(e){}return P};
 wrapped.__p205=1;window.calc=wrapped;return true}
/* ---- panel chung ---- */
function panel(title,html){var m=document.getElementById('modal'),b=document.getElementById('mBody');
 if(!m||!b)return;var t=document.getElementById('mTitle');if(t)t.textContent=title;
 b.innerHTML=html;m.classList.remove('hidden')}
function btn(id,label){return '<button id="'+id+'" style="display:block;width:100%;margin:6px 0;padding:10px;font-size:15px">'+label+'</button>'}
function open205(){var p=st(),S=g('S');if(!p||!S)return;
 var step=sk200Step(),done=vaultDone();
 panel('Tuyệt Kỹ 200 · Tàng Kinh Các · Bảo Các',
  '<div>Chuyển Sinh '+reborn()+' · Cấp '+(S.lvl|0)+' · Tàn Quyển: '+matHave2('tan_quyen_200')+
  ' · Đại Thành Bí Kíp: '+matHave2('dtbk')+'</div>'+
  '<div>Tuyệt Kỹ 200: nấc '+step+'/25'+(step>0?' (+'+SK200_DMG[step-1]+'% ST chiêu 150'+(step>=15?', AoE +35px':'')+')':'')+'</div>'+
  '<div>Bảo Các: '+done+'/42 bộ</div>'+
  btn('p205Asc','⬆️ Thăng hoa Tuyệt Kỹ 200')+
  btn('p205Tkc','📚 Tàng Kinh Các (CS50+, 30 phút/ngày)')+
  btn('p205Tll','🗼 Tháp Lịch Luyện (CS5–50, 30 phút/ngày)')+
  btn('p205Vault','🏺 Bảo Các — khắc bộ trang bị')+
  btn('p205Dtbk','📖 Dùng Đại Thành Bí Kíp'));
 document.getElementById('p205Asc').onclick=ascend;
 document.getElementById('p205Tkc').onclick=function(){enterTower('tkc')};
 document.getElementById('p205Tll').onclick=function(){enterTower('tll')};
 document.getElementById('p205Vault').onclick=openVault;
 document.getElementById('p205Dtbk').onclick=useDtbk}
function ascend(){var S=g('S'),SK=g('SK');if(!S||!SK)return;
 if(reborn()<50||(S.lvl|0)<180){toast2('Cần Chuyển Sinh 50+ và Cấp 180+!');return}
 var id=null;Object.keys(S.sk||{}).forEach(function(k){if(SK[k]&&SK[k].tier===150&&SK[k].f===S.fac&&(S.sk[k]|0)>=20)id=k});
 if(!id){toast2('Cần chiêu 150 cấp 20+!');return}
 var step=(S.sk200[id]|0);if(step>=25){toast2('Tuyệt Kỹ 200 đã Đỉnh Phong Bậc V!');return}
 var c=SK200_COST[Math.floor(step/5)];
 if((S.skPts|0)<c[0]){toast2('Thiếu Điểm Kỹ Năng (cần '+c[0]+')');return}
 if(matHave2('tan_quyen_200')<c[1]){toast2('Thiếu Tàn Quyển (cần '+c[1]+') — cày Tàng Kinh Các');return}
 if((S.gold|0)<c[2]){toast2('Thiếu Ngân Lượng');return}
 if((S.knb|0)<c[3]){toast2('Thiếu KNB');return}
 S.skPts-=c[0];matAdd2('tan_quyen_200',-c[1]);S.gold-=c[2];S.knb-=c[3];
 S.sk200[id]=step+1;save2();
 try{var r=g('recalc');if(r)r()}catch(e){}
 toast2('🔥 Tuyệt Kỹ 200 nấc '+(step+1)+'/25');open205()}
function useDtbk(){var S=g('S'),SK=g('SK');if(!S||!SK)return;
 if(matHave2('dtbk')<1){toast2('Chưa có Đại Thành Bí Kíp — mua trong Kỳ Trân Các');return}
 var id=null;Object.keys(S.sk||{}).forEach(function(k){var d=SK[k];
  if(d&&(d.tier===90||d.tier===150)&&(S.sk[k]|0)>=1&&(S.sk[k]|0)<(d.max|0))id=k});
 if(!id){toast2('Không có chiêu 90/150 nào chưa tối đa');return}
 matAdd2('dtbk',-1);S.sk[id]=SK[id].max|0;
 try{if(S.skL&&S.skL[id]){S.skL[id].lv=SK[id].max|0;S.skL[id].xp=0}}catch(e){}
 save2();toast2('📖 '+SK[id].n+' lên cấp tối đa');open205()}
/* ---- TKC / TLL: phien 30 phut, EXP + Tan Quyen theo thoi gian ---- */
var tower=null;
function dayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function enterTower(kind){var p=st(),S=g('S');if(!p||!S)return;
 var rb=reborn();
 if(kind==='tkc'&&(rb<50||(S.lvl|0)<100)){toast2('Tàng Kinh Các cần CS50+ và Cấp 100+');return}
 if(kind==='tll'&&(rb<5||rb>50)){toast2(rb<5?'Tháp Lịch Luyện cần CS5+':'CS50+ hãy vào Tàng Kinh Các');return}
 var rec=p[kind];if(rec.day!==dayKey()){rec.day=dayKey();rec.sec=1800;rec.got=0;rec.cap=300+Math.floor(Math.random()*301)}
 if((rec.sec|0)<=0){toast2('Hết lượt hôm nay, mai quay lại');return}
 tower={kind:kind,last:Date.now(),acc:0};
 toast2(kind==='tkc'?'📚 Vào Tàng Kinh Các — quái Lv200, nhặt Tàn Quyển':'🗼 Vào Tháp Lịch Luyện — EXP ×'+(rb<=10?6:5));
 save2()}
setInterval(function(){if(!tower)return;var p=st(),S=g('S');if(!p||!S){tower=null;return}
 var now=Date.now(),dt=(now-tower.last)/1000;tower.last=now;
 var rec=p[tower.kind];rec.sec=Math.max(0,(rec.sec||0)-dt);tower.acc+=dt;
 if(tower.acc>=10){var chunks=Math.floor(tower.acc/10);tower.acc-=chunks*10;
  try{var ef=g('expFor');var lv=tower.kind==='tkc'?200:(reborn()<=10?105:195);
   var mul=tower.kind==='tkc'?4:(reborn()<=10?6:5);
   if(ef&&S.exp!==undefined)S.exp=(S.exp||0)+ef(lv)*mul*chunks}catch(e){}
  if(tower.kind==='tkc'&&rec.got<rec.cap){var give=Math.min(rec.cap-rec.got,chunks*2);
   rec.got+=give;matAdd2('tan_quyen_200',give)}}
 if(rec.sec<=0){toast2('Hết 30 phút hôm nay');tower=null}
 save2()},1000);
/* ---- Bao Cac: khac bo tu hanh trang ---- */
function openVault(){var p=st(),S=g('S');if(!p||!S)return;
 var done=vaultDone(),fee=done>=30?200000:done>=20?150000:done>=10?100000:50000;
 var cands=[];try{(S.inv||[]).forEach(function(it,i){if(it&&it.set&&it.set.grp!==undefined&&!p.vault.pieces[it.set.grp])cands.push([i,it])})}catch(e){}
 var html='<div>Bảo Các: '+done+'/42 bộ · phí khắc '+fee.toLocaleString()+' lượng/món</div>'+
  '<div>Mốc 5/10/20/30/40 bộ cho buff cộng dồn (bot được bù tương đương qua neo).</div>';
 if(!cands.length)html+='<div>Không có món bộ mới trong hành trang để khắc.</div>';
 cands.slice(0,20).forEach(function(c){html+=btn('p205v'+c[0],'Khắc: '+(c[1].n||'Trang bị bộ'))});
 panel('🏺 Bảo Các',html);
 cands.slice(0,20).forEach(function(c){var el=document.getElementById('p205v'+c[0]);
  if(el)el.onclick=function(){if((S.gold|0)<fee){toast2('Thiếu Ngân Lượng');return}
   S.gold-=fee;p.vault.pieces[c[1].set.grp]=1;
   try{S.inv.splice(c[0],1)}catch(e){}
   save2();toast2('🏺 Đã khắc vào Bảo Các: '+vaultDone()+'/42 bộ');openVault()}})}
/* ---- Bay Duong Mon ---- */
var traps=[];
function installTraps(){var hh=g('heroHit');if(!hh||hh.__p205)return false;
 var orig=hh;
 var wrapped=function(skill,target){try{
  if(skill&&TRAPS.indexOf(skill.id)>=0&&!skill._fromTrap&&target&&target.hp>0){
   traps.push({id:skill.id,x:target.x||0,y:target.y||0,t:Date.now(),ttl:skill.id===351?60000:30000,arm:Date.now()+250});
   if(traps.length>5)traps.shift();
   toast2('🪤 Đã đặt bẫy '+(skill.n||''));return 0}
 }catch(e){}return orig.apply(null,arguments)};
 wrapped.__p205=1;window.heroHit=wrapped;return true}
setInterval(function(){if(!traps.length)return;var R=g('R'),SK=g('SK'),hh=g('heroHit');
 if(!R||!SK||!hh)return;var now=Date.now();
 traps=traps.filter(function(tr){if(now-tr.t>tr.ttl)return false;
  if(now<tr.arm)return true;
  var ents=[];try{ents=(R.mobs||R.ents||R.enemies||[])}catch(e){}
  var hit=ents.filter(function(e){return e&&e.hp>0&&Math.hypot((e.x||0)-tr.x,(e.y||0)-tr.y)<=140});
  var near=ents.some(function(e){return e&&e.hp>0&&Math.hypot((e.x||0)-tr.x,(e.y||0)-tr.y)<=95+(e.r||18)});
  if(near&&hit.length){var copy=Object.assign({},SK[tr.id],{_fromTrap:true});
   hit.forEach(function(e){try{hh(copy,e)}catch(err){}});
   toast2('💥 Bẫy nổ!');return false}
  return true})},250);
/* ---- vong sang rong mat na ---- */
var auraImg=null;
function installDraw(){var dr=g('draw');if(!dr||dr.__p205)return false;
 var orig=dr;
 var wrapped=function(){var r=orig.apply(null,arguments);try{
  var p=st();if(p&&p.maskRb){var cv=document.querySelector('canvas');
   if(cv){var ctx=cv.getContext('2d');
    if(!auraImg||auraImg.__rb!==p.maskRb){auraImg=new Image();auraImg.__rb=p.maskRb;
     auraImg.src=CDN+'img/fx/rongbay_'+p.maskRb+'.webp'}
    if(auraImg.complete&&auraImg.naturalWidth){var fr=Math.floor(Date.now()/120)%16;
     var fw=auraImg.naturalWidth/16;
     ctx.save();ctx.globalAlpha=0.78;ctx.globalCompositeOperation='lighter';
     ctx.drawImage(auraImg,fr*fw,0,fw,auraImg.naturalHeight,cv.width/2-108,cv.height/2-140,216,216);
     ctx.restore()}}}
 }catch(e){}return r};
 wrapped.__p205=1;window.draw=wrapped;return true}
/* ---- nut vao menu Hoat Dong ---- */
function installAct(){var am=g('actModal');if(!am||am.__p205)return false;
 var orig=am;
 var wrapped=function(){var r=orig.apply(null,arguments);try{
  var body=document.getElementById('mBody');
  if(body&&!document.getElementById('p205ActBtn')){
   var b=document.createElement('button');b.id='p205ActBtn';
   b.style.cssText='display:block;width:100%;margin:8px 0;padding:10px;font-size:16px';
   b.textContent='🔥 Tuyệt Kỹ 200 · Tàng Kinh Các · Bảo Các';
   b.onclick=open205;body.insertBefore(b,body.firstChild)}
 }catch(e){}return r};
 wrapped.__p205=1;window.actModal=wrapped;return true}
var boot=setInterval(function(){var a=installCalc(),b=installAct(),c=installTraps(),d=installDraw();
 if(a&&b&&c&&d)clearInterval(boot)},500);
setTimeout(function(){clearInterval(boot)},180000);
window.__port205State=function(){var p=st();return{owned:p?Object.keys(p.owned).length:0,
 cloak:p&&p.cloak,hood:p&&p.hood,mask:p&&p.mask,sk200:sk200Step(),vault:vaultDone(),
 tq:matHave2('tan_quyen_200'),dtbk:matHave2('dtbk'),traps:traps.length,
 tower:tower?tower.kind:null,ktc:injected}};
window.__port205Open=open205;
})();

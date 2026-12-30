/* Doan Thi (port 1.4.225 mobile): phai 16 Thuy trung lap.
   Chieu clone thang Thuy Yen (art goc 225 cung muon Thuy Yen), doi ten/id goc 225. */
(function(){'use strict';
try{
if(typeof FAC==='undefined'||typeof SK==='undefined'||typeof JX==='undefined')return;
if(FAC.duanshi)return;
var NAMES=['Thần Chỉ Điểm Huyệt','Đoàn Thị Chỉ Pháp','Nhất Dương Chỉ','Nhất Chỉ Càn Khôn','Lăng Ba Vi Bộ','Thí Nguyên Quyết','Càn Dương Thần Chỉ','Phong Vân Biến Huyễn','Đoàn Thị Tâm Pháp','Bắc Minh Thần Công','Kim Ngọc Mãn Đường','Khô Vinh Thiền Công','Thiên Long Thần Công','Lục Mạch Thần Kiếm','Lục Kiếm Tề Phát','Thiên Long Thần Chỉ'];
var IDS=[30213,30215,30216,30217,30219,30220,30223,30226,30227,30228,30229,30231,30233,30232,30776,34719];
var src=(FAC.cuiyan&&FAC.cuiyan.skills)||[];
var learn=[];
for(var i=0;i<IDS.length;i++){
 var base=SK[src[i%Math.max(1,src.length)]]||{};
 var s={};for(var k in base)s[k]=base[k];
 s.id=IDS[i];s.n=NAMES[i];s.f='duanshi';s.series=2;
 s.ic='https://jx-offline.pages.dev/play/img/s/'+IDS[i]+'.png';
 if(i>=12)s.tier=150; else if(i>=10)s.tier=90;
 SK[IDS[i]]=s;if(JX.skills)JX.skills[IDS[i]]=s;learn.push(IDS[i]);
}
var facObj={id:16,key:'duanshi',n:'Đoàn Thị',series:2,camp:'C_NEUTRAL',skills:learn.slice(),starter:IDS[0],wcode:(FAC.cuiyan&&FAC.cuiyan.wcode)||0};
JX.factions.push(facObj);
if(typeof FACTIONS!=='undefined'&&FACTIONS.indexOf(facObj)<0)FACTIONS.push(facObj);
FAC.duanshi=facObj;
if(typeof FAC_BRANCHES!=='undefined')FAC_BRANCHES.duanshi=[{id:'all',n:'Đoàn Thị'},{id:'ngoai',n:'Chỉ Đoàn (Ngoại)',skills:learn.slice(0,8)},{id:'noi',n:'Kiếm Đoàn (Nội)',skills:learn.slice(8)}];
window.__duanshiState=function(){return{fac:!!FAC.duanshi,skills:learn.length}};
}catch(e){}})();

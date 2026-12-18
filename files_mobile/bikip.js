/* ===== ĐẠI THÀNH BÍ KÍP (90 + 150) — vật phẩm thêm cho Võ Lâm Idle (bản mod của Thanh) =====
   Yêu cầu của Thanh: (2026-12-07) "Bạn thêm đại thành bí kíp vào kì trân
   các. Ăn vào là max kill 90"; (2026-12-08) "thêm đại thành bí kiếp 15x
   vào kì trân các luôn bạn" — "15x" đọc theo dữ liệu game là bậc 150
   (game đặt tên sách gốc là "Bí Kíp 90" / "Bí Kíp 150", Thanh gọi chiêu
   bậc 90 là "kill 90"). File này bán HAI cuốn trong Kỳ Trân Các:
     1) Đại Thành Bí Kíp      — 5.000 KNB: lĩnh ngộ + max võ công 90 của
        phái đang chơi, max mọi võ công đã học.
     2) Đại Thành Bí Kíp 150  — 10.000 KNB: bản mạnh hơn trọn gói — lĩnh
        ngộ + max võ công 150 của phái, KÈM cả phần của cuốn 90 (lĩnh ngộ
        + max võ công 90), max mọi võ công đã học.

   KHẢO SÁT GAME GỐC (kiểm chứng trong harness, .bikipwork/recon*.js,
   recon150.js, tier150_dump.json):
   - Kỳ Trân Các là shop modal gốc (#ktcBtn / #bKtcT mở), hàng hóa ở mảng
     toàn cục KTC + KTC_CAT (6 thẻ: Tiện ích / Quý hiếm / Đặc biệt / Văn
     Cương / Thú cưỡi / Mặt nạ), tiền tệ Kim Nguyên Bảo (S.knb) / Ngân
     lượng (S.gold). Món có kx:1 mua xong cất thành "nguyên liệu"
     S.mats.misc qua KTC_FLOW (mt90 -> bk90, mt150 -> bk150) và hiện nút
     Dùng ngay trên thẻ hàng; ktcUseN đếm số đang có từ mats.
   - Không có kỹ năng nào cấp tối đa 90/150: con số là BẬC võ công. Kỹ
     năng thường max theo def.max (đa số 20). Trấn phái tier:90 (req cấp
     80, max 20), tier:150 (req cấp 150, max 25–27), tier:180 (max 20).
     Học bằng sách gốc (Bí Kíp 90 = 1000 KNB, Bí Kíp 150 = 2000 KNB — cả
     hai đều dùng icon img/ep/mt90.png, game không có icon mt150 riêng)
     ở cấp 1 rồi tự luyện lên khi diệt quái qua S.skL[id]={lv,xp}.
   - Bậc 150 có 33 chiêu phủ đủ 14 phái: Đường Môn 4; Thiếu Lâm, Thiên
     Vương, Nga My 3; 10 phái còn lại 2 (Cái Bang: Thời Thặng Lục Long
     1073 + Bổng Huýnh Lược Địa 1074, max 27). Không chiêu 150 nào là
     chiêu nhánh (isBr90=false hết).
   - Sách gốc Bí Kíp 150 có CỔNG CẤP: dùng ở cấp < 150 game từ chối
     ("Võ công 150 cần cấp 150"), không trừ sách. Hai cuốn Đại Thành thì
     KHÔNG đặt cổng cấp — đúng như cuốn 90 đã chạy (ăn là lĩnh ngộ luôn),
     vì đây là vật phẩm tiện ích theo yêu cầu của Thanh, không phải sách
     luyện công gốc.
   - Hiệu ứng khi Dùng (cả hai cuốn): (1) mọi võ công ĐÃ HỌC lên cấp tối
     đa theo def.max (kỹ năng bậc 90/150 đồng bộ cả S.skL về {lv:max,
     xp:0}, kỹ năng nhánh isBr90 chỉ nằm ở S.sk), (2) võ công thuộc bậc
     của cuốn (90; cuốn 150 gồm cả 90 + 150) của môn phái đang chơi CHƯA
     học thì lĩnh ngộ luôn và đạt tối đa (ghi S.bkOk[id]=1 như bookUse
     gốc). Chưa vào phái thì chỉ có phần (1). Nếu mọi thứ đã tối đa rồi
     thì KHÔNG trừ sách, báo bằng toast gốc của game.
   - Giá cuốn 150: 10.000 KNB = 2× cuốn 90 (5.000) và 5× sách gốc Bí Kíp
     150 (2.000 dạy 1 chiêu cấp 1) — cùng tỉ lệ 5× mà cuốn 90 đã dùng so
     với Bí Kíp 90 (1.000 -> 5.000); cuốn này dạy + max trọn bộ 150 (và
     cả 90) thay vì 1 chiêu cấp 1.
   Cách gắn: file nạp trước các bundle như lenhbai.js, poll chờ KTC xuất
   hiện rồi bơm hàng + KTC_FLOW + thêm key vào thẻ "Quý hiếm". HIỆU ỨNG
   MUA/DÙNG của game là bảng dispatch ĐÓNG theo key: ktcBuy gốc trừ tiền
   xong gọi hàm hiệu ứng theo key — key lạ không có hàm nên NÉM
   TypeError và không cấp vật phẩm (đã kiểm chứng với cuốn 90). Vì vậy
   add-on chặn click Mua/Dùng ở capture phase cho riêng hai key của mình
   và tự thực hiện bằng đúng nguyên liệu gốc của game (trừ S.knb,
   matAdd('misc', kind), save(), ktcModal() vẽ lại thẻ) — bên ngoài nhìn
   y hệt mua một món FLOW gốc. Nút Dùng: trừ sách bằng matAdd gốc, gọi
   recalc() + save() gốc — trạng thái thật của game, lưu bình thường. */
(function () {
  'use strict';
  var BOOKS = [
    {
      key: 'dtbk', kind: 'bkdt', price: 5000, name: 'Đại Thành Bí Kíp', tiers: [90],
      d: 'Bấm Dùng: toàn bộ võ công 90 của môn phái đạt đại thành (cấp tối đa), mọi võ công đã học lên cấp tối đa'
    },
    {
      key: 'dtbk150', kind: 'bkd150', price: 10000, name: 'Đại Thành Bí Kíp 150', tiers: [90, 150],
      d: 'Bấm Dùng: toàn bộ võ công 150 (và 90) của môn phái đạt đại thành (cấp tối đa), mọi võ công đã học lên cấp tối đa'
    },
    {
      key: 'mt180', kind: 'bk180', price: 4000, name: 'Bí Kíp 180', tiers: [180], regular: true,
      d: 'Bấm Dùng: lĩnh ngộ võ công 180 của môn phái (cấp 1), tự luyện lên khi diệt quái'
    },
    {
      key: 'dtbk180', kind: 'bkd180', price: 20000, name: 'Đại Thành Bí Kíp 180', tiers: [90, 150, 180],
      d: 'Bấm Dùng: toàn bộ võ công 180 (và 150, 90) của môn phái đạt đại thành (cấp tối đa), mọi võ công đã học lên cấp tối đa'
    }
  ];
  /* v54 (Thanh: "Ban tat ca vat pham trong KTC" + "Ban full do bach
     kim dang long voi tinh suong trong ktc luon" + xoa GM): moi
     nguyen lieu GM tung cap gio ban trong KTC; bo Bach Kim nguyen
     bo dung phai (noi/ngoai) mua thang vao tui. */
  var EXTRA = [
    { key:'dnh', kind:'dnh', price:50, name:'Đá Ngũ Hành', ic:'img/ep/box3.png', d:'Nguyên liệu ép đồ' },
    { key:'ckh', kind:'ckh', price:20, name:'Chân Khí Hoàn', ic:'img/ep/bmd.png', d:'Nguyên liệu kinh mạch' },
    { key:'mys', kind:'mys', price:100, name:'Thần Bí Khoáng Thạch', ic:'img/ep/box2.png', d:'Nguyên liệu quý' },
    { key:'tinhchuy', kind:'tinhchuy', price:200, name:'Tinh Chùy', ic:'img/ep/box2.png', d:'Nguyên liệu thức tỉnh' },
    { key:'anpack', kind:null, price:2000, name:'Gói Ấn 120–180', ic:'img/ep/box3.png', pack:'an', d:'Nhận 10 ấn mỗi bậc 120–180' },
    { key:'shpack', kind:null, price:5000, name:'Gói Mảnh Boss 120–180', ic:'img/ep/box3.png', pack:'sh', d:'Nhận 10 mảnh boss mỗi loại, mỗi bậc 120–180' },
    { key:'set_dl_noi', kind:null, price:50000, name:'Bộ Bạch Kim Đằng Long (nội công)', ic:'img/i/0_10.png', setFam:'Đằng Long', setIdx:0, d:'Nguyên bộ 10 món Bạch Kim đúng phái — nội công' },
    { key:'set_dl_ngoai', kind:null, price:50000, name:'Bộ Bạch Kim Đằng Long (ngoại công)', ic:'img/i/0_10.png', setFam:'Đằng Long', setIdx:1, d:'Nguyên bộ 10 món Bạch Kim đúng phái — ngoại công' },
    { key:'set_ts_noi', kind:null, price:50000, name:'Bộ Bạch Kim Tinh Sương (nội công)', ic:'img/i/0_10.png', setFam:'Tinh Sương', setIdx:0, d:'Nguyên bộ 10 món Bạch Kim đúng phái — nội công' },
    { key:'set_ts_ngoai', kind:null, price:50000, name:'Bộ Bạch Kim Tinh Sương (ngoại công)', ic:'img/i/0_10.png', setFam:'Tinh Sương', setIdx:1, d:'Nguyên bộ 10 món Bạch Kim đúng phái — ngoại công' },
    { key:'set_tr_noi', kind:null, price:50000, name:'Bộ Bạch Kim Trung Hồn (nội công)', ic:'img/i/g2618.png', setFam:'Trung Hồn', setIdx:0, d:'Nguyên bộ 10 món Bạch Kim Vũ Hồn — Thuẫn nội công' },
    { key:'set_ch_ngoai', kind:null, price:50000, name:'Bộ Bạch Kim Chiến Hồn (ngoại công)', ic:'img/i/g2618.png', setFam:'Chiến Hồn', setIdx:0, d:'Nguyên bộ 10 món Bạch Kim Vũ Hồn — Đao ngoại công' },
    /* v62 (Thanh 13/12 11:21): ngoc an vao tang chuyen sinh / cap */
    { key:'ngoc_cs', kind:'ngoc_cs', price:20000, name:'Ngọc Chuyển Sinh', ic:'img/ep/mys.png', gem:'reborn', d:'Bấm Dùng: tăng ngay 10 chuyển sinh' },
    { key:'ngoc_cap', kind:'ngoc_cap', price:10000, name:'Ngọc Tăng Cấp', ic:'img/ep/dnh.png', gem:'level', d:'Bấm Dùng: lên ngay cấp 180' },
    /* v64 (Thanh 13/12 12:57): diem nang cap dong hanh ban trong KTC */
    { key:'petpts100', kind:null, price:2000, name:'Điểm Bồi Dưỡng ×100', ic:'img/ep/box2.png', petPts:100, d:'Cộng ngay 100 điểm bồi dưỡng đồng hành' },
    { key:'petpts500', kind:null, price:9000, name:'Điểm Bồi Dưỡng ×500', ic:'img/ep/box2.png', petPts:500, d:'Cộng ngay 500 điểm bồi dưỡng đồng hành' },
    { key:'petpts1000', kind:null, price:16000, name:'Điểm Bồi Dưỡng ×1000', ic:'img/ep/box3.png', petPts:1000, d:'Cộng ngay 1000 điểm bồi dưỡng đồng hành' }
  ];
  var ICON = 'img/ep/mt90.png'; /* game dùng chung icon này cho Bí Kíp 90 lẫn 150 */

  function globalsReady() {
    try {
      return typeof KTC !== 'undefined' && typeof KTC_CAT !== 'undefined' &&
        typeof KTC_FLOW !== 'undefined' && typeof S !== 'undefined';
    } catch (e) { return false; }
  }

  var injected = false;
  function inject() {
    if (injected) return 'already';
    if (!globalsReady()) return false;
    var added = false;
    BOOKS.forEach(function (b) {
      var has = false;
      for (var i = 0; i < KTC.length; i++) if (KTC[i] && KTC[i].k === b.key) { has = true; break; }
      if (!has) {
        KTC.push({ k: b.key, n: b.name, ic: ICON, knb: b.price, kx: 1, d: b.d });
        added = true;
      }
      KTC_FLOW[b.key] = b.kind;
      for (var j = 0; j < KTC_CAT.length; j++) {
        if (KTC_CAT[j][0] === 'Quý hiếm' && KTC_CAT[j][1].indexOf(b.key) < 0) KTC_CAT[j][1].push(b.key);
      }
    });
    EXTRA.forEach(function (x) {
      var has = false;
      for (var i = 0; i < KTC.length; i++) if (KTC[i] && KTC[i].k === x.key) { has = true; break; }
      if (!has) {
        KTC.push({ k: x.key, n: x.name, ic: x.ic, knb: x.price, kx: x.kind ? 1 : 0, d: x.d });
        added = true;
      }
      if (x.kind) KTC_FLOW[x.key] = x.kind;
      for (var j = 0; j < KTC_CAT.length; j++) {
        if (KTC_CAT[j][0] === 'Quý hiếm' && KTC_CAT[j][1].indexOf(x.key) < 0) KTC_CAT[j][1].push(x.key);
      }
    });
    injected = true;
    return added ? 'new' : 'already';
  }

  var iv = setInterval(function () { if (inject()) clearInterval(iv); }, 250);
  setTimeout(function () { clearInterval(iv); }, 180000);
  /* Mở shop mà hàng chưa kịp bơm (rất hiếm) thì bơm + vẽ lại ngay. */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('#ktcBtn') && !t.closest('#bKtcT')) return;
    setTimeout(function () {
      if (inject() === 'new') {
        try {
          var m = document.getElementById('modal');
          if (m && /u2ktc/.test(m.className) && typeof ktcModal === 'function') ktcModal();
        } catch (err) {}
      }
    }, 350);
  }, true);

  function bookByKey(key) {
    for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].key === key) return BOOKS[i];
    return null;
  }

  function have(kind) {
    try {
      if (typeof matHave === 'function') return matHave('misc', kind) | 0;
    } catch (e) {}
    try { return (S.mats && S.mats.misc && S.mats.misc[kind]) | 0; } catch (e) { return 0; }
  }

  function addKind(kind, n) {
    try {
      if (typeof matAdd === 'function') { matAdd('misc', kind, n); return; }
    } catch (e) {}
    try {
      S.mats = S.mats || {}; S.mats.misc = S.mats.misc || {};
      S.mats.misc[kind] = Math.max(0, (S.mats.misc[kind] | 0) + n);
    } catch (e) {}
  }

  function snapshot() {
    try { return JSON.stringify({ sk: S.sk || {}, skL: S.skL || {}, bkOk: S.bkOk || {} }); }
    catch (e) { return ''; }
  }

  function isBranch(id) {
    try { return typeof isBr90 === 'function' && !!isBr90(id); } catch (e) { return false; }
  }

  /* Trả về {maxed:[tên], unlocked:[tên]} hoặc null nếu không có gì thay đổi. */
  function applyBook(book) {
    if (typeof S === 'undefined' || !S || typeof SK === 'undefined') return null;
    var before = snapshot();
    S.sk = S.sk || {}; S.skL = S.skL || {}; S.bkOk = S.bkOk || {};
    var maxed = [], unlocked = [];
    function maxOne(id, def) {
      var mx = def.max | 0;
      if (!mx) return;
      if ((S.sk[id] | 0) < mx) { S.sk[id] = mx; maxed.push(def.n); }
      if ((def.tier === 90 || def.tier === 150 || def.tier === 180) && !isBranch(id)) {
        var e = S.skL[id] || (S.skL[id] = { lv: 0, xp: 0 });
        if ((e.lv | 0) !== mx || (e.xp | 0) !== 0) { e.lv = mx; e.xp = 0; }
      }
      if (def.tier === 90 || def.tier === 150 || def.tier === 180) S.bkOk[id] = 1;
    }
    /* (1) mọi võ công đã học -> tối đa */
    Object.keys(S.sk).forEach(function (id) {
      var def = SK[id];
      if (def && (S.sk[id] | 0) > 0) maxOne(id, def);
    });
    /* (2) võ công thuộc bậc của cuốn, của phái đang chơi -> lĩnh ngộ + tối đa */
    if (S.fac) {
      book.tiers.forEach(function (tier) {
        Object.keys(SK).forEach(function (id) {
          var def = SK[id];
          if (!def || def.tier !== tier || def.f !== S.fac) return;
          if (!((S.sk[id] | 0) > 0)) unlocked.push(def.n);
          maxOne(id, def);
        });
      });
    }
    if (snapshot() === before) return null;
    return { maxed: maxed, unlocked: unlocked };
  }

  /* v46 Bí Kíp 180 thường: lĩnh ngộ chiêu 180 của phái ở cấp 1
     (như sách gốc 90/150 dạy chiêu rồi tự luyện); đã học rồi thì
     không trừ sách. Không đặt cổng cấp 180 — như hai cuốn Đại
     Thành, đây là vật phẩm tiện ích Thanh đặt bán. */
  function applyRegular(book) {
    if (typeof S === 'undefined' || !S || typeof SK === 'undefined' || !S.fac) return null;
    S.sk = S.sk || {}; S.skL = S.skL || {}; S.bkOk = S.bkOk || {};
    var learned = [];
    Object.keys(SK).forEach(function (id) {
      var def = SK[id];
      if (!def || def.tier !== 180 || def.f !== S.fac) return;
      if ((S.sk[id] | 0) > 0 || S.bkOk[id]) return;
      S.bkOk[id] = 1; S.sk[id] = 1;
      S.skL[id] = { lv: 1, xp: 0 };
      learned.push(def.n);
    });
    return learned.length ? { maxed: [], unlocked: learned } : null;
  }

  function onUse(book) {
    if (have(book.kind) <= 0) return;
    var r = book.regular ? applyRegular(book) : applyBook(book);
    if (!r) {
      if (typeof toast === 'function') toast(book.regular ? '⚠️ Đã lĩnh ngộ võ công 180 rồi, không cần dùng thêm' : '⚠️ Võ công đã đạt tối đa, không cần dùng thêm');
      return;
    }
    addKind(book.kind, -1);
    try { if (typeof recalc === 'function') recalc(); } catch (e) {}
    try { if (typeof save === 'function') save(); } catch (e) {}
    if (typeof toast === 'function') {
      toast('📖 ' + book.name + ': ' + (r.unlocked.length ? 'lĩnh ngộ ' + r.unlocked.join(', ') + (book.regular ? '!' : ' — ') : '') + (book.regular ? '' : 'toàn bộ võ công đạt đại thành!'));
    }
    try { if (typeof ktcModal === 'function') ktcModal(); } catch (e) {}
  }

  /* Mua của riêng hai cuốn này (xem ghi chú dispatch đóng ở đầu file):
     trừ KNB, cộng sách, lưu, vẽ lại thẻ — đúng những gì ktcBuy làm với
     món FLOW gốc. Nút bị disabled (không đủ tiền) thì click không phát
     sinh. */
  function onBuy(book, n) {
    if (typeof S === 'undefined' || !S) return;
    var cost = book.price * n;
    if ((S.knb | 0) < cost) {
      if (typeof toast === 'function') toast('⚠️ Không đủ Kim Nguyên Bảo');
      return;
    }
    S.knb = (S.knb | 0) - cost;
    addKind(book.kind, n);
    try { if (typeof save === 'function') save(); } catch (e) {}
    try { if (typeof ktcModal === 'function') ktcModal(); } catch (e) {}
  }

  /* Nút Mua (x1/x10/x100) + nút Dùng của hai cuốn này: chặn ở capture,
     không cho handler gốc chạy (nó sẽ ném lỗi với key lạ). */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var book = null, use = null, buy = null;
    for (var i = 0; i < BOOKS.length && !book; i++) {
      var b = BOOKS[i];
      use = t.closest('[data-ktcuse="' + b.key + '"]');
      buy = use ? null : (t.closest('[data-ktc="' + b.key + '"]') || t.closest('[data-ktc10="' + b.key + '"]') || t.closest('[data-ktc100="' + b.key + '"]'));
      if (use || buy) book = b;
    }
    var btn = use || buy;
    if (!book || !btn || btn.disabled) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (use) { onUse(book); return; }
    var n = btn.hasAttribute('data-ktc100') ? 100 : (btn.hasAttribute('data-ktc10') ? 10 : 1);
    onBuy(book, n);
  }, true);

  /* ---- v54: mua EXTRA (nguyen lieu / goi / nguyen bo Bach Kim) ---- */
  function stripPre(n) { return String(n || '').replace(/^(\[[^\]]*\]\s*)+/, ''); }
  function setNameOf(rows) {
    if (!rows.length) return '';
    var ws = rows.map(function (r) { return stripPre(r.n).split(/\s+/); });
    var out = [];
    for (var i = 0; ; i++) {
      var w = ws[0][i];
      if (!w) break;
      if (ws.every(function (a) { return a[i] === w; })) out.push(w); else break;
    }
    return out.length ? out.join(' ') : stripPre(rows[0].n).split(/\s+/).slice(0, 2).join(' ');
  }
  function pickRows(grp) {
    var gold = (window.JX && window.JX.sets && window.JX.sets.gold) || [];
    var rows = gold.filter(function (r) { return r && r.grp === grp; });
    rows.sort(function (a, b) { return (a.sid || 0) - (b.sid || 0); });
    var used = {}, picked = [];
    var w = rows.filter(function (r) { return r.d === 0 || r.d === 1; })[0];
    if (w) { used[rows.indexOf(w)] = 1; picked.push(w); }
    [2, 7, 6, 5, 8, 4, 9, 3, 3].forEach(function (d) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].d === d && !used[i]) { used[i] = 1; picked.push(rows[i]); return; }
      }
    });
    return picked;
  }
  function facId() {
    var facs = (window.JX && window.JX.factions) || [];
    for (var i = 0; i < facs.length; i++) if (facs[i] && facs[i].key === S.fac) return facs[i].id;
    return -1;
  }
  function setPlans(fam) {
    var fid = facId(), gold = (window.JX && window.JX.sets && window.JX.sets.gold) || [];
    var seen = {}, out = [];
    gold.forEach(function (r) {
      if (!r || seen[r.grp]) return;
      var req = r.req || [], rf = -1;
      for (var i = 0; i < req.length; i++) if (req[i] && req[i][0] === 39) rf = req[i][1];
      if (rf !== fid) return;
      seen[r.grp] = 1;
      var rows = pickRows(r.grp);
      if (rows.length === 10 && setNameOf(rows).indexOf(fam) === 0) out.push({ grp: r.grp, rows: rows, setName: setNameOf(rows) });
    });
    out.sort(function (a, b) { return a.grp - b.grp; });
    return out;
  }
  function buyExtra(x, n) {
    if (typeof S === 'undefined' || !S) return;
    var cost = x.price * n;
    if ((S.knb | 0) < cost) { if (typeof toast === 'function') toast('⚠️ Không đủ Kim Nguyên Bảo'); return; }
    if (x.setFam) {
      var plans = setPlans(x.setFam);
      var plan = plans[x.setIdx] || plans[0];
      if (!plan) { if (typeof toast === 'function') toast('⚠️ Phái hiện tại không có bộ này'); return; }
      var free = 60 - ((S.inv || []).length);
      if (free < 10 * n) { if (typeof toast === 'function') toast('⚠️ Hành trang không đủ chỗ'); return; }
      var mk = window.makeSetItem, pres = window.platResult, papply = window.platApply;
      if (!mk || !pres) return;
      S.knb = (S.knb | 0) - cost;
      var made = 0;
      for (var q = 0; q < n; q++) plan.rows.forEach(function (row) {
        try {
          var prow = pres(row.n); if (!prow) return;
          var it = mk('platina', prow, 10); if (!it) return;
          it.plv = 10; it.pv3 = 1; it.pv4 = 1; /* v55: full Bach Kim +10 */
          if (it.n && it.n.indexOf('[Bạch Kim]') < 0) it.n = '[Bạch Kim] ' + it.n;
          if (papply) papply(it);
          it.uid = S.uid++; S.inv.push(it); made++;
        } catch (e) {}
      });
      if (typeof toast === 'function') toast('⚜ Đã nhận ' + made + ' món Bạch Kim bộ ' + plan.setName);
    } else if (x.petPts) {
      var pet = null;
      try { pet = (typeof getCurPetData === 'function') ? getCurPetData() : (S.rw && S.rw.pet); } catch (e) {}
      if (!pet) { if (typeof toast === 'function') toast('⚠️ Chưa có đồng hành, nhận đồng hành trước đã'); return; }
      S.knb = (S.knb | 0) - cost;
      pet.points = (pet.points | 0) + x.petPts * n;
      if (typeof toast === 'function') toast('⭐ +' + (x.petPts * n) + ' điểm bồi dưỡng đồng hành (đang có ' + pet.points + ')');
    } else if (x.pack) {
      S.knb = (S.knb | 0) - cost;
      var tiers = [120, 130, 140, 150, 160, 170, 180];
      var slots = ['weapon', 'armor', 'helm', 'belt', 'boot', 'cuff', 'amulet', 'ring1', 'ring2', 'pendant'];
      tiers.forEach(function (t) {
        if (x.pack === 'an') addKind('an_' + t, 10 * n);
        else slots.forEach(function (sl) { addKind('sh_' + t + '_' + sl, 10 * n); });
      });
      if (typeof toast === 'function') toast('🎁 Đã nhận ' + x.name);
    } else {
      S.knb = (S.knb | 0) - cost;
      addKind(x.kind, n);
    }
    try { if (typeof save === 'function') save(); } catch (e) {}
    try { if (typeof ktcModal === 'function') ktcModal(); } catch (e) {}
  }
  /* v62: Ngoc Chuyen Sinh (+10 CS) / Ngoc Tang Cap (len 180) */
  function useGem(x) {
    if (typeof S === 'undefined' || !S || have(x.kind) <= 0) return;
    if (x.gem === 'level') {
      if ((S.lvl | 0) >= 180) { if (typeof toast === 'function') toast('⚠️ Đã cấp 180 rồi, không cần dùng thêm'); return; }
      addKind(x.kind, -1);
      try {
        var need = 0;
        for (var l = S.lvl | 0; l < 180; l++) need += (typeof expFor === 'function' ? expFor(l) : 0);
        need -= (S.xp || S.exp || 0);
        if (typeof gainXp === 'function' && need > 0) gainXp(need);
        if ((S.lvl | 0) < 180) { S.lvl = 180; }
      } catch (e) { S.lvl = 180; }
      if (typeof toast === 'function') toast('💎 Ngọc Tăng Cấp: lên cấp 180!');
    } else {
      addKind(x.kind, -1);
      try {
        S.rw = S.rw || {}; S.rw.stat = S.rw.stat || {};
        S.rw.stat.reborn = (S.rw.stat.reborn | 0) + 10;
        if (typeof S.reborn === 'number') S.reborn += 10;
      } catch (e) {}
      if (typeof toast === 'function') toast('💎 Ngọc Chuyển Sinh: +10 chuyển sinh!');
    }
    try { if (typeof recalc === 'function') recalc(); } catch (e) {}
    try { if (typeof save === 'function') save(); } catch (e) {}
    try { if (typeof ktcModal === 'function') ktcModal(); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    for (var i = 0; i < EXTRA.length; i++) {
      var x = EXTRA[i];
      var use = t.closest('[data-ktcuse="' + x.key + '"]');
      var buy = use ? null : (t.closest('[data-ktc="' + x.key + '"]') || t.closest('[data-ktc10="' + x.key + '"]') || t.closest('[data-ktc100="' + x.key + '"]'));
      var btn = use || buy;
      if (!btn || btn.disabled) continue;
      e.preventDefault(); e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (use) {
        if (x.gem) { useGem(x); return; }
        if (typeof toast === 'function') toast(x.name + ': đang có ' + have(x.kind));
        return;
      }
      var n = btn.hasAttribute('data-ktc100') ? 100 : btn.hasAttribute('data-ktc10') ? 10 : 1;
      buyExtra(x, n);
      return;
    }
  }, true);
})();

/* ===== v66 KTC SACH x100 (Thanh 2026-12-13 20:00: "Minh mua ttk
   voi vlmt khong duoc du con knb" + "chinh mua moi lan 100 cuon
   cho le") — Tay Tuy Kinh / Vo Lam Mat Tich la hang goc KTC, mua
   tung cuon mot, khong co nut x10/x100; mua x1 qua dispatch goc
   co the hong am tham (hanh trang day / stack). Ban nay tu xu ly
   mua sach goc: nut Mua = 1 cuon, them nut x100 canh ben, mua
   100 cuon 1 bam, kiem tra KNB tong + cho trong, bao ro ly do
   neu khong mua duoc. Bi Kip 90/150 them x100 cung cach. */
(function () {
  'use strict';
  var BOOK100 = {
    ttk:  { price: 100,  name: 'Tẩy Tủy Kinh',    ic: 'img/ep/dtbk.png' },
    vlmt: { price: 100,  name: 'Võ Lâm Mật Tịch', ic: 'img/ep/mt90.png' },
    mt90: { price: 1000, name: 'Bí Kíp 90',  kind: 'bk90' },
    mt150:{ price: 2000, name: 'Bí Kíp 150', kind: 'bk150' }
  };
  function toast66(m) { if (typeof toast === 'function') toast(m); }
  function creditBook(key, n) {
    var b = BOOK100[key];
    if (b.kind) { /* Bi Kip: nguyen lieu misc nhu goc */
      try {
        if (typeof matAdd === 'function') { matAdd('misc', b.kind, n); return true; }
      } catch (e) {}
      S.mats = S.mats || {}; S.mats.misc = S.mats.misc || {};
      S.mats.misc[b.kind] = (S.mats.misc[b.kind] | 0) + n;
      return true;
    }
    /* ttk/vlmt: stack trong hanh trang {ktc:{k,c}} nhu goc */
    S.inv = S.inv || [];
    for (var i = 0; i < S.inv.length; i++) {
      var it = S.inv[i];
      if (it && it.ktc && it.ktc.k === key) {
        it.ktc.c = (it.ktc.c | 0) + n;
        it.n = b.name + ' ×' + it.ktc.c;
        return true;
      }
    }
    if (S.inv.length >= 60) return false;
    S.inv.push({ uid: (S.uid = (S.uid | 0) + 1), n: b.name + ' ×' + n, d: 99, k: 0,
      lvl: 1, s: -1, r: 0, ic: b.ic, price: 0, base: [], req: [], mag: [], ext: [],
      ktc: { k: key, c: n } });
    return true;
  }
  function buyBook(key, n) {
    if (typeof S === 'undefined' || !S) return;
    var b = BOOK100[key], cost = b.price * n;
    if ((S.knb | 0) < cost) {
      toast66('⚠️ Không đủ KNB: cần ' + cost.toLocaleString('vi-VN') + ', đang có ' + (S.knb | 0).toLocaleString('vi-VN'));
      return;
    }
    if (!creditBook(key, n)) { toast66('⚠️ Hành trang đầy — dọn bớt đồ rồi mua tiếp'); return; }
    S.knb = (S.knb | 0) - cost;
    toast66('📖 Đã mua ' + n + ' cuốn ' + b.name + ' (−' + cost.toLocaleString('vi-VN') + ' KNB)');
    try { if (typeof save === 'function') save(); } catch (e) {}
    try { if (typeof ktcModal === 'function') ktcModal(); } catch (e) {}
  }
  /* chan click Mua/x100 sach goc o capture, tu xu ly (dispatch goc
     hong am tham voi Thanh du con KNB) */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    for (var key in BOOK100) {
      var b100 = t.closest('[data-ktc100book="' + key + '"]');
      var b1 = b100 ? null : t.closest('[data-ktc="' + key + '"]');
      var btn = b100 || b1;
      if (!btn) continue;
      e.preventDefault(); e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      buyBook(key, b100 ? 100 : 1);
      return;
    }
  }, true);
  /* chen nut x100 canh nut Mua trong the sach KTC */
  setInterval(function () {
    try {
      for (var key in BOOK100) {
        var buy = document.querySelector('[data-ktc="' + key + '"]');
        if (!buy || buy.disabled) continue;
        if (document.querySelector('[data-ktc100book="' + key + '"]')) continue;
        var btn = document.createElement('button');
        btn.className = buy.className;
        btn.setAttribute('data-ktc100book', key);
        btn.textContent = '×100';
        btn.title = 'Mua 100 cuốn';
        buy.parentNode.insertBefore(btn, buy.nextSibling);
      }
    } catch (e) {}
  }, 700);
  window.__bk100 = { buy: buyBook };
})();

/* ===== v72 (Thanh 17/12 19:24: "chinh cho mua do nang cap len x100")
   Nguyen lieu nang cap trong KTC (Da Ngu Hanh, Chan Khi Hoan, Than Bi
   Khoang Thach, Tinh Chuy + goi An/Manh Boss) them nut x100 canh nut
   Mua — handler EXTRA da xu ly data-ktc100 (tru KNB tong, bao thieu). */
(function () {
  'use strict';
  var UP100 = ['dnh', 'ckh', 'mys', 'tinhchuy', 'anpack', 'shpack'];
  setInterval(function () {
    try {
      UP100.forEach(function (key) {
        var buy = document.querySelector('[data-ktc="' + key + '"]');
        if (!buy) return;
        if (document.querySelector('[data-ktc100="' + key + '"]')) return;
        var btn = document.createElement('button');
        btn.className = buy.className;
        btn.setAttribute('data-ktc100', key);
        btn.textContent = '×100';
        btn.title = 'Mua 100';
        buy.parentNode.insertBefore(btn, buy.nextSibling);
      });
    } catch (e) {}
  }, 700);
  window.__up100 = UP100;
})();

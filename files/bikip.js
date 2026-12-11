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
})();

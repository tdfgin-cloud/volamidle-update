/* ===== NGOẠI TRANG (v47) — mẫu thú cưỡi + trang phục, bán trong Kỳ Trân Các =====
   Thanh (2026-12-12): "Lấy hết cho mình" (24 mẫu ngựa) + "Bạn thêm mục
   ngoại trang vào ktc" + "Ngựa bot cũng thay đổi luôn".
   - 24 mẫu thú cưỡi: 2 mẫu gốc (row 27 Kim Ti Mã, 28 Hoàng Kim Giáp
     Tượng) + 22 mẫu từ kho Võ Lâm gốc (row 29–50, sprite .spr đóng
     trong APK + Drive ZIP; kênh manifest chỉ mang code này).
   - Mua trong KTC thẻ "Ngoại Trang" -> mở khóa; bấm Dùng để mặc.
     Ngựa: chỉ đổi hình (S.horseSkin + skinRow trên item ngựa), chỉ
     số vẫn của ngựa max. Trang phục: S.ntFashion ghi đè hàng áo/nón
     khi dựng look (patch Jf trong engine bundle), chỉ số không đổi.
   - Bot: mỗi bot một mẫu ổn định theo hash tên/id (ntBotHorseRow),
     dùng ở world/TK/arena/CTC qua botGearLookSpec + roster TK.
   - Máy chỉ cập nhật kênh manifest (chưa cài APK v47) không có file
     sprite: probe fetch 1 file, thiếu thì __ntHorseOk=false và mọi
     skinRow bị bỏ qua -> ngựa gốc, không mất hình. */
(function () {
  'use strict';
  var HORSES = [
    [27, '130huoyanma', 'Kim Ti Mã', 0], [28, 'daxiang01', 'Hoàng Kim Giáp Tượng', 0],
    [29, 'qilin', 'Kim Hoàng Lân', 5000], [30, 'lanqilin', 'Lục Hoàng Lân', 5000],
    [31, 'huoqilin', 'Tử Hoàng Lân', 5000], [32, 'horse082', 'Hỏa Kỳ Lân', 5000],
    [33, 'horse73', 'Hắc Kỳ Lân', 5000], [34, 'horse_110', 'Giáp Kỳ Lân', 5000],
    [35, 'QianLiMa', 'Thiên Lý Mã', 3000], [36, 'ma_jinma', 'Kim Mã', 3000],
    [37, 'ma_lanma', 'Lam Mã', 3000], [38, 'horse114', 'Hoàng Vân Mã', 3000],
    [39, 'horse115', 'Tích Vân Mã', 3000], [40, 'horse074', 'Huyết Câu', 4000],
    [41, 'horse_32', 'Độc Hành Mã', 3000], [42, 'ma_001', 'Ngựa Cổ Điển 001', 2000],
    [43, 'ma_006', 'Ngựa Cổ Điển 006', 2000], [44, 'horse056', 'Kim Tê', 4000],
    [45, 'horse_044', 'Kim Tích Ngưu', 4000], [46, 'vipyaohu01', 'Yêu Hổ', 4000],
    [47, 'ma_xiong', 'Hùng', 4000], [48, 'vipyang01', 'Dê Núi', 3000],
    [49, 'luotuobai', 'Lạc Đà Trắng', 3000], [50, 'horse_tuzi', 'Thỏ Ngọc', 4000]
  ];
  window.__ntHorseOk = false;
  try {
    fetch('spr/jxhorse/qilin_hb_rs01.spr', { method: 'GET' }).then(function (r) {
      window.__ntHorseOk = !!(r && r.ok);
      if (window.__ntHorseOk) ntClearBotLookCaches();
    }).catch(function () { window.__ntHorseOk = false; });
  } catch (e) {}

  function ntClearBotLookCaches() {
    try {
      var seen = [];
      function walk(o, depth) {
        if (!o || depth > 3 || seen.indexOf(o) >= 0) return;
        if (typeof o === 'object') {
          seen.push(o);
          if (o._lookCache) o._lookCache = null;
          if (Array.isArray(o)) o.forEach(function (x) { walk(x, depth + 1); });
        }
      }
      if (typeof R !== 'undefined' && R) Object.keys(R).forEach(function (k) { walk(R[k], 0); });
    } catch (e) {}
  }

  /* Mẫu ngựa ổn định cho bot: stride theo số roster (bot_1..60) để
     60 bot trải đều 24 mẫu, bot kề nhau khác mẫu; không có số thì
     hash tên. Trả row id hoặc null khi sprite chưa có trên máy. */
  window.ntBotHorseRow = function (bot) {
    try {
      if (!window.__ntHorseOk || !bot) return null;
      var m = /bot_(\d+)/.exec(bot.id || bot.botId || '');
      var idx;
      if (m) idx = ((+m[1]) * 7) % HORSES.length;
      else {
        var nm = bot.name || bot.botName || '';
        if (!nm) return null;
        var hh = 0;
        for (var i = 0; i < nm.length; i++) hh = (hh * 31 + nm.charCodeAt(i)) >>> 0;
        idx = hh % HORSES.length;
      }
      return HORSES[idx][0];
    } catch (e) { return null; }
  };
  window.__ntHorses = HORSES;

  function owned() {
    try {
      if (typeof S === 'undefined' || !S) return {};
      S.ntOwned = S.ntOwned || {};
      return S.ntOwned;
    } catch (e) { return {}; }
  }
  function isOwned(key) {
    if (key === 'nt_h27' || key === 'nt_h28' || key === 'nt_none') return true;
    return !!owned()[key];
  }

  /* Pool trang phục: cùng nguồn bot fashion (JX.sets platina+gold,
     nhóm có áo d=2 + nón d=7), lấy 24 bộ trải đều toàn pool. */
  var _outfits = null;
  function outfits() {
    if (_outfits) return _outfits;
    var out = [];
    try {
      var SS = (typeof JX !== 'undefined' && JX && JX.sets) || {};
      var pool = [];
      ['platina', 'gold'].forEach(function (kind) {
        var byGrp = {};
        (SS[kind] || []).forEach(function (r) {
          if (r && typeof r.grp === 'number') (byGrp[r.grp] = byGrp[r.grp] || {})[r.d] = r;
        });
        Object.keys(byGrp).forEach(function (g) {
          var m = byGrp[g];
          if (m[2] && m[7]) pool.push({ kind: kind, grp: +g, a: m[2], h: m[7] });
        });
      });
      var N = 24;
      for (var i = 0; i < N && pool.length; i++) {
        var f = pool[Math.floor(i * pool.length / N)];
        var nm = String((f.a && f.a.n) || 'Ngoại Trang').replace(/\s+\d+$/, '');
        out.push({
          key: 'nt_o' + i, name: nm, price: f.kind === 'platina' ? 3000 : 2000,
          ic: (f.a && f.a.ic) || 'img/i/10_bachho.png',
          spec: {
            a: { d: f.a.d, k: f.a.k, s: f.a.s, lvl: 10, set: { kind: f.kind, grp: f.grp, sid: f.a.sid } },
            h: { d: f.h.d, k: f.h.k, s: f.h.s, lvl: 10, set: { kind: f.kind, grp: f.grp, sid: f.h.sid } }
          }
        });
      }
    } catch (e) {}
    if (out.length) _outfits = out;
    return out;
  }

  function items() {
    var list = [{ key: 'nt_none', name: 'Mặc Định', price: 0, ic: 'img/i/10_bachho.png', type: 'none' }];
    HORSES.forEach(function (h) {
      list.push({ key: 'nt_h' + h[0], name: h[2], price: h[3], ic: 'img/i/10_bachho.png', type: 'horse', row: h[0] });
    });
    outfits().forEach(function (o) {
      list.push({ key: o.key, name: o.name, price: o.price, ic: o.ic, type: 'outfit', spec: o.spec });
    });
    return list;
  }
  function itemByKey(key) {
    var list = items();
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }
  function isEquipped(it) {
    try {
      if (it.type === 'horse') return (S.horseSkin | 0) === it.row;
      if (it.type === 'outfit') return !!(S.ntFashion && S.ntFashion.key === it.key);
      if (it.type === 'none') return !S.ntFashion && !(S.horseSkin | 0);
    } catch (e) {}
    return false;
  }
  function equip(it) {
    try {
      if (it.type === 'horse') {
        S.horseSkin = it.row;
        if (S.eq && S.eq.horse) S.eq.horse.skinRow = it.row;
      } else if (it.type === 'outfit') {
        S.ntFashion = { key: it.key, a: it.spec.a, h: it.spec.h };
      } else if (it.type === 'none') {
        S.ntFashion = null; S.horseSkin = 0;
        if (S.eq && S.eq.horse) delete S.eq.horse.skinRow;
      }
      if (typeof save === 'function') save();
      if (typeof toast === 'function') toast('✨ ' + it.name);
    } catch (e) {}
  }
  window.__ntEquip = function (key) { var it = itemByKey(key); if (it && isOwned(key)) equip(it); };
  window.__ntState = function () {
    return {
      horseOk: !!window.__ntHorseOk,
      owned: Object.keys(owned()),
      horseSkin: (typeof S !== 'undefined' && S && S.horseSkin) | 0,
      fashion: (typeof S !== 'undefined' && S && S.ntFashion) ? S.ntFashion.key : null,
      items: items().length
    };
  };

  /* Áp skin đã lưu lên item ngựa khi vào game / đổi ngựa. */
  setInterval(function () {
    try {
      if (typeof S !== 'undefined' && S && S.eq && S.eq.horse && (S.horseSkin | 0) &&
          S.eq.horse.skinRow !== (S.horseSkin | 0)) {
        S.eq.horse.skinRow = S.horseSkin | 0;
      }
    } catch (e) {}
  }, 1000);

  /* Bơm thẻ Ngoại Trang vào KTC. */
  var injected = false;
  function inject() {
    if (injected) return 'already';
    try {
      if (typeof KTC === 'undefined' || typeof KTC_CAT === 'undefined') return false;
      var list = items();
      if (list.length < 25) return false; /* chờ JX.sets */
      var keys = [];
      list.forEach(function (it) {
        keys.push(it.key);
        var has = KTC.some(function (x) { return x && x.k === it.key; });
        if (!has) KTC.push({ k: it.key, n: it.name, ic: it.ic, knb: it.price, d: '' });
      });
      var cat = null;
      for (var i = 0; i < KTC_CAT.length; i++) if (KTC_CAT[i][0] === 'Ngoại Trang') cat = KTC_CAT[i];
      if (!cat) { cat = ['Ngoại Trang', []]; KTC_CAT.push(cat); }
      keys.forEach(function (k) { if (cat[1].indexOf(k) < 0) cat[1].push(k); });
      injected = true;
      return 'new';
    } catch (e) { return false; }
  }
  var iv = setInterval(function () { if (inject()) clearInterval(iv); }, 250);
  setTimeout(function () { clearInterval(iv); }, 180000);

  /* Thẻ đã sở hữu: nút Mua -> Dùng / Đang dùng, ẩn x10/x100. */
  function paintCards() {
    try {
      items().forEach(function (it) {
        var btn = document.querySelector('[data-ktc="' + it.key + '"]');
        if (!btn) return;
        ['data-ktc10', 'data-ktc100'].forEach(function (attr) {
          var b = document.querySelector('[' + attr + '="' + it.key + '"]');
          if (b && b.style.display !== 'none') b.style.display = 'none';
        });
        var label = isOwned(it.key) ? (isEquipped(it) ? 'Đang dùng' : 'Dùng') : 'Mua';
        if (btn.textContent !== label) btn.textContent = label;
        if (btn.disabled) btn.disabled = false;
      });
    } catch (e) {}
  }
  var mo = new MutationObserver(function () { paintCards(); });
  function watchModal() {
    var m = document.getElementById('modal');
    if (m) { mo.observe(m, { childList: true, subtree: true }); paintCards(); }
    else setTimeout(watchModal, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchModal);
  else watchModal();

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var btn = t.closest('[data-ktc^="nt_"], [data-ktc10^="nt_"], [data-ktc100^="nt_"]');
    if (!btn) return;
    var key = btn.getAttribute('data-ktc') || btn.getAttribute('data-ktc10') || btn.getAttribute('data-ktc100');
    var it = itemByKey(key);
    if (!it) return;
    e.preventDefault(); e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (btn.disabled) return;
    if (isOwned(key)) { equip(it); paintCards(); return; }
    try {
      if ((S.knb | 0) < it.price) {
        if (typeof toast === 'function') toast('⚠️ Không đủ Kim Nguyên Bảo');
        return;
      }
      S.knb = (S.knb | 0) - it.price;
      owned()[key] = 1;
      equip(it);
      if (typeof ktcModal === 'function') ktcModal();
      paintCards();
    } catch (err) {}
  }, true);

  /* Chọn mẫu ngựa trong panel Ngựa (chuồng): lưới mẫu đã sở hữu. */
  function paintStable() {
    try {
      var modal = document.getElementById('modal');
      if (!modal || modal.classList.contains('hidden')) return;
      var body = document.getElementById('mBody');
      if (!body || body.querySelector('#ntStablePick')) return;
      if (!/Chuồng|Ngựa/.test(body.textContent || '')) return;
      if (!body.querySelector('[data-stable], [data-horse], .stable')) {
        /* chỉ gắn khi đúng panel chuồng: có nút bán/cho ăn ngựa */
        if (!/Cho ăn|Bán ngựa|Chuồng ngựa/.test(body.textContent || '')) return;
      }
      var div = document.createElement('div');
      div.id = 'ntStablePick';
      div.style.cssText = 'margin-top:10px;display:flex;flex-wrap:wrap;gap:6px';
      HORSES.forEach(function (h) {
        var key = 'nt_h' + h[0];
        if (!isOwned(key)) return;
        var b = document.createElement('button');
        b.className = 'btn sm' + (((S.horseSkin | 0) === h[0]) ? ' on' : '');
        b.textContent = h[2];
        b.setAttribute('data-nt-horse', h[0]);
        div.appendChild(b);
      });
      body.appendChild(div);
    } catch (e) {}
  }
  setInterval(paintStable, 1500); /* v50 perf */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('[data-nt-horse]');
    if (!b) return;
    var row = +b.getAttribute('data-nt-horse');
    var it = itemByKey('nt_h' + row);
    if (it && isOwned(it.key)) {
      equip(it);
      var old = document.getElementById('ntStablePick');
      if (old) old.remove();
      paintStable();
    }
  }, true);
  /* ===== MÃ TRƯỜNG FULL NGỰA (v47, Thanh 03:57: "Mã trường bạn cho
     full ngựa luôn. Với tất cả các ngựa đang có đều lên cấp 20") —
     mở khóa mọi ngựa trong catalogue chuồng (J.items[10], gom theo
     tên như hcAll), mọi ngựa đang có (chuồng/túi/đang cưỡi) lên
     cấp 20. Idempotent, ngựa mới nhận sau cũng tự max. ===== */
  function ntHorseKey(it) {
    return String((it && it.n) || '').replace(/\s+\d+$/, '').toLowerCase();
  }
  function ntAllHorses() {
    var list = [];
    try {
      if (S.eq && S.eq.horse) list.push(S.eq.horse);
      (S.stable || []).forEach(function (x) { if (x) list.push(x); });
      (S.inv || []).forEach(function (x) { if (x && x.d === 10) list.push(x); });
    } catch (e) {}
    return list;
  }
  var ntStableToasted = false;
  function ntStableFull() {
    try {
      if (typeof S === 'undefined' || !S || !S.eq) return;
      if (typeof J === 'undefined' || !J.items || !J.items[10]) return;
      var changed = false;
      S.stable = S.stable || [];
      var ownedKeys = {};
      ntAllHorses().forEach(function (it) { ownedKeys[ntHorseKey(it)] = 1; });
      var best = {};
      (J.items[10].list || []).forEach(function (e) {
        if (!e || !e.n) return;
        try { if (typeof hcTier === 'function' && hcTier(Object.assign({}, e, { d: 10 })) < 0) return; } catch (err) {}
        var k = ntHorseKey(e);
        if (!best[k] || (e.lvl || 0) > (best[k].lvl || 0)) best[k] = e;
      });
      Object.keys(best).forEach(function (k) {
        if (ownedKeys[k]) return;
        if (S.stable.length >= 60) return; /* STABLE_MAX */
        var e = best[k], it = null;
        try { if (typeof makeItem === 'function') it = makeItem(10, e.k, e.lvl, 0); } catch (err) {}
        if (!it) return;
        it.hlv = 20; it.hxp = 0;
        try { if (typeof horseFixReq === 'function') horseFixReq(it); } catch (err) {}
        S.stable.push(it);
        ownedKeys[k] = 1;
        changed = true;
      });
      ntAllHorses().forEach(function (it) {
        if ((it.hlv | 0) < 20) { it.hlv = 20; it.hxp = 0; changed = true; }
      });
      if (changed) {
        try { if (typeof recalc === 'function') recalc(); } catch (e) {}
        try { if (typeof save === 'function') save(); } catch (e) {}
        if (!ntStableToasted) {
          ntStableToasted = true;
          try { if (typeof toast === 'function') toast('🐎 Mã trường full ngựa cấp 20!'); } catch (e) {}
        }
      }
    } catch (e) {}
  }
  setInterval(ntStableFull, 10000); /* v50 perf: catalogue scan 2s->10s, idempotent */
  window.__ntStableState = function () {
    try {
      var all = ntAllHorses();
      var keys = {};
      all.forEach(function (it) { keys[ntHorseKey(it)] = 1; });
      return {
        total: all.length, distinct: Object.keys(keys).length,
        stable: (S.stable || []).length,
        minLv: all.reduce(function (m, it) { return Math.min(m, it.hlv | 0); }, 99),
        eqLv: S.eq && S.eq.horse ? (S.eq.horse.hlv | 0) : null
      };
    } catch (e) { return null; }
  };

  /* ===== v47 BOSS HP WATCHDOG + FPS + NGA MY BUFF TOAN DOI ===== */
  var ntBossTrack = { ent: null, hp: 0, t: 0 };
  window.__ntBossGuard = { capped: 0, maxDropPct: 0 };
  function ntGoldBossEnt() {
    try {
      if (typeof R !== 'undefined' && R) {
        if (R.goldBoss && R.goldBoss.hp > 0) return R.goldBoss;
        if (R.enemies) for (var i = 0; i < R.enemies.length; i++) {
          var m = R.enemies[i];
          if (m && m.goldBoss && m.hp > 0 && !m.dead) return m;
        }
      }
    } catch (e) {}
    return null;
  }
  setInterval(function () {
    try {
      var b = ntGoldBossEnt();
      if (!b) { ntBossTrack.ent = null; return; }
      var now = Date.now();
      if (ntBossTrack.ent === b && now - ntBossTrack.t <= 250) {
        var max = b.max || b.maxHp || ntBossTrack.hp;
        var drop = ntBossTrack.hp - b.hp;
        if (max > 0 && drop > 0) {
          var pct = drop / max * 100;
          if (pct > window.__ntBossGuard.maxDropPct) window.__ntBossGuard.maxDropPct = +pct.toFixed(2);
          /* cliff: >3% max HP in <=250ms is not legit contested DPS
             (TTK 3-5 min ~ 0.1% per 250ms); restore the excess */
          if (drop > max * 0.03 && b.hp > 0) {
            b.hp = ntBossTrack.hp - max * 0.03;
            window.__ntBossGuard.capped++;
          }
        }
      }
      ntBossTrack.ent = b; ntBossTrack.hp = b.hp; ntBossTrack.t = now;
    } catch (e) {}
  }, 200); /* v50 perf */

  /* FPS (Thanh 04:01 "chinh fps lai cho do lag"): cap damage-number
     and particle arrays in crowds; counts/scale unchanged. */
  window.__ntPerf = { trimmed: 0 };
  setInterval(function () {
    try {
      if (typeof R === 'undefined' || !R) return;
      var crowd = (R.aiBotsActive && R.aiBotsActive.length) || 0;
      var txtCap = crowd > 25 ? 36 : 64;
      if (Array.isArray(R.txt) && R.txt.length > txtCap) {
        window.__ntPerf.trimmed += R.txt.length - txtCap;
        R.txt.splice(0, R.txt.length - txtCap);
      }
      ['parts', 'particles', 'fx'].forEach(function (k) {
        if (Array.isArray(R[k]) && R[k].length > 160) {
          window.__ntPerf.trimmed += R[k].length - 160;
          R[k].splice(0, R[k].length - 160);
        }
      });
    } catch (e) {}
  }, 250);

  /* ===== v50 BUFF 120 NGA MY CHO TAT CA (Thanh 17:05-17:06:
     "Tat ca cac nhan vat va bot deu duoc huong chieu buff 120
     cua Nga mi" + icon that duoi thanh mau/mana nhu icon buff).
     Chieu 120 Nga My = Be Nguyet Phat Tran (id 712, Ho tro, aura,
     icon img/s/712.png): tang toc chay, hoi sinh luc/noi luc,
     sinh luc toi da, khang tat ca, giam thoi gian choang/bang/doc.
     Luat: con bat ky bot Nga My nao song tren map (hoac hero la
     Nga My) thi hero + MOI bot (ca hai phe, khong gioi han tam)
     deu duoc buff, lam moi lien tuc; het Nga My thi buff con
     12 giay roi tat. Hieu ung: _buffUntil (dame +12% theo co che
     buff san co cua bot) + hoi mau theo thoi gian; hero cung vay.
     Icon: chen vao stateIcons() -> hien trong #skBuffs duoi
     thanh HP/MP dung icon that cua chieu, kem so giay con lai.
     Bo chip chu "Nga My" cua v47. ===== */
  window.__ntNm = { casts: 0, allies: 0, heroBuffs: 0, active: 0 };
  var ntNmHeroUntil = 0, ntNmWasActive = false;
  /* icon that trong dai buff duoi HP/MP */
  (function () {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      try {
        if (typeof stateIcons === 'function' && !window.__ntNmIconWrapped) {
          window.__ntNmIconWrapped = true;
          var origSI = stateIcons;
          window.stateIcons = function () {
            var list = origSI.apply(null, arguments) || [];
            try {
              var remain = (ntNmHeroUntil - Date.now()) / 1000;
              if (remain > 0) {
                var ic = (typeof SK !== 'undefined' && SK[712] && SK[712].ic) || 'img/s/712.png';
                list.push({ ic: ic, t: Math.ceil(remain), n: 'Bế Nguyệt Phất Trần (Nga My 120): hồi sinh lực/nội lực, kháng tất cả' });
              }
            } catch (e) {}
            return list;
          };
          clearInterval(iv);
        }
      } catch (e) {}
      if (tries > 120) clearInterval(iv);
    }, 500);
  })();
  setInterval(function () {
    try {
      if (typeof R === 'undefined' || !R) return;
      var bots = R.aiBotsActive || [];
      var gt = (typeof botAiGameT === 'function') ? botAiGameT() : 0;
      var hasNm = false;
      for (var i = 0; i < bots.length; i++) {
        if (bots[i] && bots[i].fac === 'emei' && bots[i].hp > 0) { hasNm = true; break; }
      }
      if (!hasNm && typeof S !== 'undefined' && S && S.fac === 'emei') hasNm = true;
      if (hasNm) {
        if (!ntNmWasActive) window.__ntNm.casts++;
        ntNmWasActive = true;
        window.__ntNm.active = 1;
        var until = gt + 12;
        bots.forEach(function (b) {
          if (!b || b.hp <= 0) return;
          if (!(b._nm120Until > gt)) window.__ntNm.allies++;
          b._nm120Until = until;
          b._buffUntil = Math.max(b._buffUntil || 0, until);
          b._nmHotUntil = until;
        });
        if (!(ntNmHeroUntil > Date.now())) window.__ntNm.heroBuffs++;
        ntNmHeroUntil = Date.now() + 12000;
      } else {
        ntNmWasActive = false;
        window.__ntNm.active = 0;
      }
      /* HoT tick (1s): bot + hero con buff thi hoi mau */
      bots.forEach(function (b) {
        if (b && b.hp > 0 && b._nmHotUntil > gt && b.maxHp > 0) {
          b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.004);
        }
      });
      if (ntNmHeroUntil > Date.now() && R.P && R.P.life > 0 && R.life > 0) {
        R.life = Math.min(R.P.life, R.life + R.P.life * 0.004);
      }
      var chip = document.getElementById('ntNmChip');
      if (chip) chip.style.display = 'none';
    } catch (e) {}
  }, 1000);
  window.__ntNmState = function () {
    try {
      var gt = (typeof botAiGameT === 'function') ? botAiGameT() : 0;
      var buffed = 0, emei = 0, total = 0;
      (R.aiBotsActive || []).forEach(function (b) {
        if (!b) return;
        total++;
        if (b.fac === 'emei') emei++;
        if (b._nm120Until > gt) buffed++;
      });
      var strip = document.getElementById('skBuffs');
      return { emei: emei, bots: total, buffedAll: buffed,
        heroRemain: Math.max(0, Math.round((ntNmHeroUntil - Date.now()) / 1000)),
        iconInStrip: !!(strip && strip.innerHTML.indexOf('712') >= 0),
        stats: window.__ntNm };
    } catch (e) { return null; }
  };

})();

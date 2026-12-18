/* ===== v88 (1.4.177) — tach kenh cap nhat PC / mobile (Thanh 18/12):
   PC (localhost:8765) -> version.json + files/; mobile (Capacitor,
   khong cong 8765) -> version_mobile.json + files_mobile/.
   Chan fetch version de hai ben khong con dung chung kenh. ===== */
(function () {
  try {
    if (window.__chan88) return; window.__chan88 = 1;
    var isPc = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port) === '8765';
    window.__chan88pc = isPc;
    var origFetch = window.fetch;
    if (typeof origFetch !== 'function') return;
    window.fetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.indexOf('volamidle-update') >= 0 && /version(_mobile)?\.json/.test(url)) {
          var nu = isPc ? url.replace('version_mobile.json', 'version.json')
                        : url.replace(/version\.json/, 'version_mobile.json');
          if (nu !== url) input = typeof input === 'string' ? nu : new Request(nu, input);
        } else if (!isPc && url.indexOf('1OliaSg1fnDMNxeHycOH1BPqSj6CwQaUz') >= 0) {
          /* guong Drive la kenh PC: mobile khong dung, de guong mobile tra loi */
          return Promise.reject(new Error('mobile channel'));
        }
      } catch (e) {}
      return origFetch.call(this, input, init);
    };
  } catch (e) {}
})();

/* MOD v69 (1.4.158) — Thanh 15/12 10:28: may phim chon ben trai cho vao bang chung (☰), bo khoi man choi. Goc v68 (1.4.157) — Thanh 14/12 20:52: lay 3 cai tu ban ARPG (khong bay sap, PK la chinh):
   1) Chien thuat to doi: Chu Cong / Tap Trung / Ho Ve + Tap Hop + 3 preset.
   2) Tong Kim: so bot/phe tu co gian theo FPS (22/16/12/8).
   3) An/gian hieu ung chieu cua bot (giam lag), FX nhan vat chinh giu nguyen.
   Original implementation. */
(function () {
  'use strict';
  var LS = 'v68_tactics';
  var st = { tactic: 'chucong', fx: 1, presets: [null, null, null] };
  try { var raw = localStorage.getItem(LS); if (raw) { var p = JSON.parse(raw); if (p) { st.tactic = p.tactic || st.tactic; st.fx = (typeof p.fx === 'number') ? p.fx : st.fx; if (Array.isArray(p.presets)) st.presets = p.presets; } } } catch (e) {}
  /* v91 mobile: FX bot day du (Giam an chieu xa hero >380px -> Thanh
     khong thay bot tung chieu). Chi mobile, PC giu lua chon cu. */
  if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port) === '8765')) st.fx = 0;
  function saveSt() { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} }
  function gR() { try { return (typeof R !== 'undefined') ? R : null; } catch (e) { return null; } }
  function gH() { try { return (typeof H !== 'undefined') ? H : null; } catch (e) { return null; } }
  function toast68(m) { try { if (typeof toast === 'function') toast(m); } catch (e) {} }

  var V = window.__v68 = {
    fps: 60, emaMs: 16.7, frames: 0, fxHidden: 0, fxThrottled: 0,
    tkTier: 22, tkBenched: 0, tacticApplied: 0, rallyCount: 0,
    state: st, heroTarget: null, rallyUntil: 0
  };
  /* ---- FPS meter ---- */
  var lastT = 0;
  function raf(t) {
    if (lastT) { var dt = t - lastT; if (dt > 0 && dt < 1000) { V.emaMs = V.emaMs * 0.95 + dt * 0.05; V.fps = 1000 / V.emaMs; V.frames++; } }
    lastT = t; requestAnimationFrame(raf);
  }
  try { requestAnimationFrame(raf); } catch (e) {}
  V.setFps = function (f) { V.fps = f; V.emaMs = 1000 / Math.max(1, f); };
  V.tierForFps = function (f) { return f >= 50 ? 22 : f >= 35 ? 16 : f >= 25 ? 12 : 8; };

  /* ---- 3) Bot FX hide/reduce ---- */
  function isBotCaster(c) {
    if (!c) return false; var H = gH(); if (H && c === H) return false;
    return !!(c._party || c.isBot || c.role === 'bot' || (typeof c.id === 'string' && c.id.indexOf('bot_') === 0) || c.botId);
  }
  var fxHooked = false, heroHitHooked = false;
  function hookFx() {
    if (!fxHooked && typeof skillFx === 'function') {
      fxHooked = true; var orig = skillFx;
      window.skillFx = function (caster, target, skill) {
        try {
          if (isBotCaster(caster)) {
            if (st.fx === 2) { V.fxHidden++; return; }
            if (st.fx === 1 && !((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') && caster.target && caster.target.ent && (caster.target.ent.goldBoss || caster.target.ent.isWb16 || caster.target.ent.guildBoss))) {
              var H = gH(), now = performance.now();
              var far = H && caster && Math.hypot(caster.x - H.x, caster.y - H.y) > 380;
              if (far || (caster._fx68 && now - caster._fx68 < 450)) { V.fxThrottled++; return; }
              caster._fx68 = now;
            }
          }
        } catch (e) {}
        return orig.apply(null, arguments);
      };
    }
    if (!heroHitHooked && typeof heroHit === 'function') {
      heroHitHooked = true; var oh = heroHit;
      window.heroHit = function (skill, ent) { try { if (ent) V.heroTarget = ent; } catch (e) {} return oh.apply(null, arguments); };
    }
  }
  /* trim live FX list in hide mode */
  setInterval(function () {
    hookFx();
    try {
      var R = gR(); if (!R || !Array.isArray(R.fx)) return;
      var cap = st.fx === 2 ? 8 : st.fx === 1 ? 18 : 999;
      if (R.fx.length > cap) { V.fxHidden += R.fx.length - cap; R.fx.splice(0, R.fx.length - cap); }
    } catch (e) {}
  }, 500);

  /* ---- 2) Tong Kim FPS scaling ---- */
  function benchBot(B, b) {
    if (!b || b._benched68) return;
    b._benched68 = 1; V.tkBenched++;
    if (B.allies) { var i = B.allies.indexOf(b); if (i >= 0) B.allies.splice(i, 1); }
    var R = gR(); if (R && R.enemies) { var j = R.enemies.indexOf(b); if (j >= 0) R.enemies.splice(j, 1); }
    /* keep in B.bots so score/settle still counts */
  }
  V.applyTkTier = function (tier) {
    var R = gR(); if (!R || !R.tkBattle || !R.tkBattle.bots) return 0;
    var B = R.tkBattle, ps = B.playerSide, H = gH(), benched = 0;
    [ps, 1 - ps].forEach(function (side) {
      var mine = B.bots.filter(function (b) { return b && b.side === side && !b._benched68; });
      if (mine.length <= tier) return;
      /* bench farthest from hero first (alive), dead last */
      mine.sort(function (a, b) {
        var da = H ? Math.hypot(a.x - H.x, a.y - H.y) : 0, db = H ? Math.hypot(b.x - H.x, b.y - H.y) : 0;
        return db - da;
      });
      mine.slice(0, mine.length - tier).forEach(function (b) { benchBot(B, b); benched++; });
    });
    V.tkTier = tier;
    return benched;
  };
  var tkHooked = false;
  function hookTk() {
    if (tkHooked || typeof tkInitBots !== 'function') return;
    tkHooked = true; var orig = tkInitBots;
    window.tkInitBots = function () {
      var r = orig.apply(null, arguments);
      try {
        var tier = V.tierForFps(V.fps);
        var n = V.applyTkTier(tier);
        if (n > 0) toast68('Tống Kim: ' + tier + ' bot/phe (theo FPS ' + Math.round(V.fps) + ')');
      } catch (e) {}
      return r;
    };
  }
  /* mid-battle: FPS collapses -> bench down a tier (never below 8) */
  var tkCheckT = 0;
  setInterval(function () {
    hookTk();
    try {
      var R = gR(); if (!R || !R.tkBattle || !R.tkBattle.bots) return;
      var now = performance.now(); if (now - tkCheckT < 4000) return; tkCheckT = now;
      var tier = V.tierForFps(V.fps);
      if (tier < V.tkTier) { var n = V.applyTkTier(tier); if (n > 0) toast68('Tống Kim giảm còn ' + tier + ' bot/phe cho đỡ lag'); }
    } catch (e) {}
  }, 1000);

  /* ---- 1) Party tactics ---- */
  function partyBots() {
    var R = gR(); if (!R || !R.aiBotsActive) return [];
    return R.aiBotsActive.filter(function (b) { return b && b._party && b.hp > 0 && !b.removed && !b.hostile; });
  }
  function liveEnemies() {
    var R = gR(); if (!R || !R.enemies) return [];
    return R.enemies.filter(function (m) { return m && !m.dead && m.hp > 0 && !m.arenaBot; });
  }
  function setTarget(bot, ent) {
    if (!ent) return;
    bot.target = { type: 'monster', ent: ent, x: ent.x, y: ent.y };
    bot.seekX = null; bot.seekEnt = null;
  }
  V.rally = function () {
    var H = gH(); if (!H) return 0;
    V.rallyUntil = performance.now() + 3500; V.rallyCount++;
    var n = 0;
    partyBots().forEach(function (b, i) {
      var ang = (i / Math.max(1, partyBots().length)) * Math.PI * 2;
      b.target = null; b.campX = H.x + Math.cos(ang) * 90; b.campY = H.y + Math.sin(ang) * 90;
      b.wanderX = b.campX; b.wanderY = b.campY; b.wanderT = 3; b.seekX = b.campX; b.seekY = b.campY; b.seekEnt = null;
      n++;
    });
    toast68('📣 Tập hợp!');
    return n;
  };
  function tacticTick() {
    var bots = partyBots(); if (!bots.length) return;
    var H = gH(); if (!H) return;
    if (performance.now() < V.rallyUntil) return;
    var foes = liveEnemies(); if (!foes.length) return;
    var pick = null;
    if (st.tactic === 'taptrung') {
      var best = 1e9;
      foes.forEach(function (m) {
        var frac = m.hp / Math.max(1, m.maxHp || m.max || m.hp);
        var d = Math.hypot(m.x - H.x, m.y - H.y);
        if (d < 1100 && frac < best) { best = frac; pick = m; }
      });
    } else if (st.tactic === 'hove') {
      var bd = 520;
      foes.forEach(function (m) { var d = Math.hypot(m.x - H.x, m.y - H.y); if (d < bd) { bd = d; pick = m; } });
      if (!pick) { /* guard ring around hero */
        bots.forEach(function (b, i) {
          var ang = (i / bots.length) * Math.PI * 2;
          b.campX = H.x + Math.cos(ang) * 110; b.campY = H.y + Math.sin(ang) * 110;
          if (Math.hypot(b.x - H.x, b.y - H.y) > 260) { b.target = null; b.seekX = b.campX; b.seekY = b.campY; b.seekEnt = null; }
        });
        return;
      }
    } else { /* chucong: hero's target, else nearest to hero */
      var ht = V.heroTarget;
      if (ht && !ht.dead && ht.hp > 0 && foes.indexOf(ht) >= 0) pick = ht;
      else { var bd2 = 1e9; foes.forEach(function (m) { var d = Math.hypot(m.x - H.x, m.y - H.y); if (d < bd2) { bd2 = d; pick = m; } }); }
    }
    if (!pick) return;
    bots.forEach(function (b) { setTarget(b, pick); V.tacticApplied++; });
    V.lastPick = pick;
  }
  setInterval(function () { try { tacticTick(); } catch (e) {} }, 250);

  /* ---- UI bar (functional labels only) ---- */
  var TAC = [['chucong', '⚔', 'Chủ Công'], ['taptrung', '🎯', 'Tập Trung'], ['hove', '🛡', 'Hộ Vệ']];
  var FXL = ['✨ Đầy', '✨ Giảm', '✨ Ẩn bot'];
  function buildUI() {
    if (document.getElementById('v68bar')) return;
    var sheet = document.getElementById('minhudSheet');
    if (!sheet) return; /* cho bang chung ☰ dung xong moi gan vao, khong de tren man choi */
    var bar = document.createElement('div'); bar.id = 'v68bar';
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;width:100%;box-sizing:border-box;font-family:sans-serif';
    function btn(label, title) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.title = title || label;
      b.style.cssText = 'flex:1 1 auto;min-width:52px;padding:7px 5px;font-size:11px;font-weight:700;color:#ffe9b0;background:rgba(30,20,8,.72);border:1px solid rgba(245,197,66,.55);border-radius:8px;cursor:pointer';
      bar.appendChild(b); return b;
    }
    /* v92 mobile: Thanh bo phim keu goi chien thuat (Chu Cong/Tap
       Trung/Ho Ve/Tap Hop/P1-P3) khoi khung chung — chi giu nut FX */
    var fxB = btn(FXL[st.fx]); fxB.onclick = function () { st.fx = (st.fx + 1) % 3; saveSt(); paint(); toast68(FXL[st.fx] + ' hiệu ứng bot'); };
    function paint() {
      fxB.textContent = FXL[st.fx];
    }
    V.paintUI = paint;
    var grid = document.getElementById('minhudGrid');
    if (grid && grid.parentNode === sheet) sheet.insertBefore(bar, grid); else sheet.appendChild(bar);
    paint();
  }
  var uiIv = setInterval(function () { try { if (document.body) { buildUI(); hookFx(); hookTk(); if (document.getElementById('v68bar')) clearInterval(uiIv); } } catch (e) {} }, 700);
  V.setTactic = function (t) { st.tactic = t; saveSt(); if (V.paintUI) V.paintUI(); };
  V.setFx = function (f) { st.fx = f; saveSt(); if (V.paintUI) V.paintUI(); };
})();

/* ---- PC (localhost): hanh trang vua mot man khong cuon + bang nut phai
 * dang luoi co nut mo ra/mo vo. Dien thoai (khong phai localhost) khong doi. */
(function () {
  try {
    if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
    var css = document.createElement('style');
    css.id = 'pcUiFix';
    css.textContent = [
      '#t-inv{overflow:hidden!important}',
      'body.u20[data-u2t="inv"] #panel{width:478px!important;max-height:calc(100vh - 10px)!important}',
      '#u2bagw .u2bag .invgrid,#t-inv .u2bag .invgrid{grid-template-columns:repeat(10,40px)!important}',
      '#u2bagw .u2bag .it,#t-inv .u2bag .it{width:40px!important;height:40px!important}',
      '#u2bagw{width:478px!important;max-height:calc(100vh - 10px)!important;overflow:hidden!important}',
      /* v72: bang nut phai nam tren hanh trang/minimap, khong bi che mat ben kia */
      '#u20r{display:grid!important;grid-template-columns:repeat(3,40px);justify-items:center;align-content:start;border-radius:14px!important;position:fixed!important;right:6px!important;top:148px!important;z-index:90!important}',
      '#u20r.pcClosed{display:none!important}',
      '#pcU20Toggle{position:fixed;top:148px;z-index:91;width:26px;height:40px;border-radius:8px;background:rgba(14,19,16,.94);border:1px solid #c8a356;color:#ffe9b0;font:700 14px Tahoma;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.85)}'
    ].join('\n');
    document.head.appendChild(css);
    function buildToggle() {
      var host = document.getElementById('u20r');
      if (!host || document.getElementById('pcU20Toggle')) return;
      var closed = false;
      try { closed = localStorage.getItem('pcU20Closed') === '1'; } catch (e) {}
      var b = document.createElement('button');
      b.id = 'pcU20Toggle'; b.type = 'button';
      function paint() {
        host.classList.toggle('pcClosed', closed);
        b.textContent = closed ? '◀' : '▶';
        b.title = closed ? 'Mở bảng' : 'Thu bảng';
        var r = host.getBoundingClientRect();
        if (!closed && r.width) b.style.left = Math.max(2, r.left - 30) + 'px';
        else if (closed) b.style.left = (innerWidth - 34) + 'px';
        b.style.right = 'auto';
      }
      b.addEventListener('click', function () {
        closed = !closed;
        try { localStorage.setItem('pcU20Closed', closed ? '1' : '0'); } catch (e) {}
        paint();
      });
      document.body.appendChild(b);
      paint();
      setInterval(paint, 1500);
    }
    setInterval(buildToggle, 700);
  } catch (e) {}
})();

/* PC: DoanhDoanh them ngan luong nhieu nua (+99.999M, mot lan). */
(function () {
  try {
    if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
    setInterval(function () {
      try {
        if (typeof S === 'undefined' || !S || String(S.name || '').toLowerCase() !== 'doanhdoanh') return;
        if (S.pcGrantSilver9999) return;
        S.gold = (S.gold || 0) + 99999000000;
        S.pcGrantSilver9999 = 1;
        if (typeof save === 'function') save();
        if (typeof updateHud === 'function') updateHud();
        if (typeof toast === 'function') toast('DoanhDoanh +99.999M ngân lượng');
      } catch (e) {}
    }, 1000);
  } catch (e) {}
})();

/* ===== v71 (1.4.160) — Thanh 17/12 19:15: bot dung cuc o Ba Lang,
   "cho chung di luyen cap lam nhiem vu cac kieu di ban".
   - Moi bot active duoc gan diem trai rieng trai khap map (luoi +
     jitter, snap walkable), camp/wander theo diem do thay vi quanh
     cong thanh/nhan vat. Bot dung gan nhau (<150px, khong danh nhau)
     thi mot con tu di cho khac.
   - Bot ngoai man hinh luan phien hoat dong: luyen cap o bai stage
     khac nhau (70%), ve thanh lam nhiem vu/Da Tau (15%), stage khac
     (15%) — zone phan bo deu, khong don het ve town/hero zone.
     Sim ngoai man hinh (botLifeSimEntry) van cong exp/loot nhu cu.
   - Chi doi phan bo/di chuyen, khong doi suc manh. Boss rush giu
     nguyen (bot van keo ve boss). */
(function () {
  'use strict';
  var ACTS = [
    { k: 'grind', w: 70, q: 'Đi luyện cấp thôi!' },
    { k: 'quest', w: 15, q: 'Về thành làm nhiệm vụ, Dã Tẩu nào!' },
    { k: 'roam',  w: 15, q: 'Qua bãi khác cày tiếp!' }
  ];
  var V71 = window.__v71 = { spread: 0, separated: 0, rotated: 0, acts: {} };
  function pickAct() {
    var r = Math.random() * 100, acc = 0;
    for (var i = 0; i < ACTS.length; i++) { acc += ACTS[i].w; if (r < acc) return ACTS[i]; }
    return ACTS[0];
  }
  function snap(x, y) {
    try { if (typeof inWorld === 'function') { var p = inWorld(x, y); x = p[0]; y = p[1]; } } catch (e) {}
    try { if (typeof obsWalk === 'function' && !obsWalk(x, y) && typeof obsSnap === 'function') { var q = obsSnap(x, y); x = q[0]; y = q[1]; } } catch (e) {}
    return [x, y];
  }
  function spreadPoint(idx, total) {
    var Wd = (typeof WORLD !== 'undefined' && WORLD && WORLD.w) || 3072;
    var Ht = (typeof WORLD !== 'undefined' && WORLD && WORLD.h) || 3072;
    var cols = Math.max(2, Math.ceil(Math.sqrt(total * Wd / Ht)));
    var rows = Math.max(2, Math.ceil(total / cols));
    var cx = idx % cols, cy = Math.floor(idx / cols) % rows;
    var x = (cx + 0.5) * Wd / cols + (Math.random() * 240 - 120);
    var y = (cy + 0.5) * Ht / rows + (Math.random() * 240 - 120);
    /* trong thanh: trai quanh khu thanh, ban kinh 250-950 tu diem spawn */
    try {
      if (typeof R !== 'undefined' && R && R.town && typeof W !== 'undefined' && W && W.town && W.town.spawn) {
        var ang = (idx / Math.max(1, total)) * Math.PI * 2 + Math.random() * 0.5;
        var rad = 260 + (idx % 4) * 210 + Math.random() * 120;
        x = W.town.spawn[0] + Math.cos(ang) * rad;
        y = W.town.spawn[1] + Math.sin(ang) * rad * 0.72;
      }
    } catch (e) {}
    return snap(x, y);
  }
  function tick() {
    try {
      if (typeof S === 'undefined' || !S || !S.fac) return;
      if (typeof R === 'undefined' || !R) return;
      if (R._gbRush || R.dg || R.tk || R.tkBattle || R.phBattle) return; /* boss/instance: giu nguyen */
      var entries = (S.aiBots && Array.isArray(S.aiBots)) ? S.aiBots : [];
      var active = (R.aiBotsActive || []).filter(function (b) { return b && !b.removed && b.hp > 0; });
      var activeIds = {};
      active.forEach(function (b) { activeIds[b.id] = 1; });
      var now = Date.now();
      /* 1) v77: tat camp cu, v77 walker la lop duy nhat */
      if (false) active.forEach(function (bot, i) {
        if (bot._party || bot.hostile || bot.target) return;
        if (!bot._camp71 || now - (bot._camp71T || 0) > 150000) {
          var p = spreadPoint(i + (bot._seed71 || (bot._seed71 = Math.floor(Math.random() * 7))), Math.max(active.length, 8));
          bot._camp71 = p; bot._camp71T = now;
          bot.campX = p[0]; bot.campY = p[1];
          bot.wanderX = p[0]; bot.wanderY = p[1]; bot.wanderT = 20;
          V71.spread++;
        }
      });
      /* 2) tach bot dung sat nhau */
      for (var i = 0; false && i < active.length; i++) {
        for (var j = i + 1; j < active.length; j++) {
          var a = active[i], b = active[j];
          if (a._party || b._party || a.hostile || b.hostile || a.target || b.target) continue;
          if (Math.hypot(a.x - b.x, a.y - b.y) < 150) {
            var p2 = spreadPoint(j + 3, Math.max(active.length, 8));
            b._camp71 = p2; b._camp71T = now;
            b.campX = p2[0]; b.campY = p2[1];
            b.wanderX = p2[0]; b.wanderY = p2[1]; b.wanderT = 20;
            V71.separated++;
          }
        }
      }
      /* 3) luan phien hoat dong bot ngoai man hinh */
      var maxField = Math.max(3, S.stage || 1);
      entries.forEach(function (e, idx) {
        if (!e || activeIds[e.id]) return;
        if (!e._act71T) { e._act71T = now + 20000 + Math.random() * 100000; return; }
        if (now < e._act71T) return;
        e._act71T = now + 90000 + Math.random() * 120000;
        var act = pickAct();
        e._act71 = act.k;
        V71.acts[act.k] = (V71.acts[act.k] || 0) + 1;
        if (act.k === 'quest') e.zone = 'town';
        else e.zone = 'stage_' + (1 + Math.floor(Math.random() * maxField));
        e.homeZone = null; /* bo diem cu don cuc, spawn lai trai ra */
        V71.rotated++;
      });
      V71.activeCount = active.length;
      V71.zones = {};
      entries.forEach(function (e) { if (e) V71.zones[e.zone] = (V71.zones[e.zone] || 0) + 1; });
    } catch (e) {}
  }
  setInterval(tick, 2000);
  V71.tick = tick;
})();

/* ===== v71 — Thanh 17/12 19:15: "ttk vs vlmt an mot lan 100 cuon".
   Chen nut "Dung x100" vao modal Tay Tuy Kinh / Vo Lam Mat Tich:
   an lien tuc toi 100 cuon (dung som khi het sach hoac dat tran
   useMax), bao so cuon da an. Dung ham goc bookUse/u2BagUse. */
(function () {
  'use strict';
  function have(key) {
    try { if (typeof matHave === 'function') return matHave('misc', key) | 0; } catch (e) {}
    try { return (S.mats && S.mats.misc && S.mats.misc[key]) | 0; } catch (e) {}
    return 0;
  }
  function use100(key) {
    var before = have(key), used = 0;
    for (var i = 0; i < 100; i++) {
      if (have(key) <= 0) break;
      var h0 = have(key);
      try {
        if (typeof bookUse === 'function') bookUse(key);
        else if (typeof u2BagUse === 'function') u2BagUse(key);
        else break;
      } catch (e) { break; }
      if (have(key) >= h0) break; /* dat tran / khong an duoc nua */
      used++;
    }
    var name = key === 'ttk' ? 'Tẩy Tủy Kinh' : 'Võ Lâm Mật Tịch';
    try { if (typeof toast === 'function') toast(used ? ('📖 Đã ăn ' + used + ' cuốn ' + name + ' (còn ' + have(key) + ')') : ('⚠️ Không ăn thêm được ' + name + ' (đã đạt trần hoặc hết sách)')); } catch (e) {}
    try { if (typeof save === 'function') save(); } catch (e) {}
    try { if (typeof renderInv === 'function') renderInv(); } catch (e) {}
    try { if (typeof u2BagModal === 'function' && have(key) > 0) u2BagModal(key); } catch (e) {}
    window.__v71book = { key: key, used: used, before: before, after: have(key) };
    return used;
  }
  setInterval(function () {
    try {
      var x = document.getElementById('miX');
      if (!x || document.getElementById('miUse100')) return;
      var modalEl = x.closest ? (x.closest('.modal') || x.parentNode) : x.parentNode;
      var txt = modalEl ? (modalEl.textContent || '') : '';
      var key = txt.indexOf('Tẩy Tủy Kinh') >= 0 ? 'ttk' : (txt.indexOf('Võ Lâm Mật Tịch') >= 0 ? 'vlmt' : null);
      if (!key) return;
      var btn = document.createElement('button');
      btn.className = x.className; btn.id = 'miUse100';
      btn.textContent = 'Dùng ×100';
      btn.title = 'Ăn 100 cuốn một lần';
      btn.onclick = function () { use100(key); };
      x.parentNode.insertBefore(btn, x);
    } catch (e) {}
  }, 500);
  window.__useBook100 = use100;
})();

/* ===== v74 (1.4.163) — Thanh 17/12 19:41: da cap nhat ma bot PC chua
   di chuyen tan ra, chua phi phong Vo Cuc.
   Root cause: ban PC giu nguyen guild.js + bundle 4.features (file
   rieng PC, server.ps1 Test-Protected) nen va phi phong v73 nam trong
   4.features khong bao gio toi PC; con v71 chi dat camp/wander roi cho
   AI tu di — bot o thanh co target cu / camp snap ve cong thanh nen
   van dung cuc. tactics.js KHONG bi bao ve, PC + dien thoai deu nap,
   nen dua ca hai sua vao day o tang runtime:
   - Phi phong: boc botGearLookSpec ep pp=10 + reborn>=50, xoa
     _lookCache cua bot dang hien de ve lai ngay.
   - Di chuyen: moi giay dat camp trai vong quanh thanh/bai, xoa
     target cu trong thanh, tu buoc bot ve camp (botAiMove neu co),
     bot thua o thanh rut departT de roi thanh di luyen cap som,
     bot ngoai man hinh chia lai zone ngay (70% bai luyen cap,
     15% thanh nhiem vu/Da Tau, 15% bai khac). Boss/instance giu nguyen. */
(function () {
  'use strict';
  var V74 = window.__v74 = { capeWrapped: false, capeCleared: 0, moved: 0, spread: 0, departed: 0, rezoned: 0 };
  function wrapCape() {
    try {
      if (typeof botGearLookSpec !== 'function' || botGearLookSpec.__v74) return;
      var orig = botGearLookSpec;
      var wrapped = function (bot, defWpn, horseP) {
        var spec = orig(bot, defWpn, horseP) || {};
        spec.pp = 10;
        spec.reborn = Math.max(spec.reborn || 0, 50);
        return spec;
      };
      wrapped.__v74 = true;
      window.botGearLookSpec = wrapped;
      try { botGearLookSpec = wrapped; } catch (e) {}
      V74.capeWrapped = true;
    } catch (e) {}
  }
  wrapCape();
  function snap(x, y) {
    try { if (typeof inWorld === 'function') { var p = inWorld(x, y); x = p[0]; y = p[1]; } } catch (e) {}
    try { if (typeof obsWalk === 'function' && !obsWalk(x, y) && typeof obsSnap === 'function') { var q = obsSnap(x, y); x = q[0]; y = q[1]; } } catch (e) {}
    return [x, y];
  }
  function campPoint(bot, i, total) {
    var cx, cy;
    try {
      if (typeof R !== 'undefined' && R && R.town && typeof W !== 'undefined' && W && W.town && W.town.spawn) {
        cx = W.town.spawn[0]; cy = W.town.spawn[1];
      }
    } catch (e) {}
    if (cx === undefined) {
      var Wd = (typeof WORLD !== 'undefined' && WORLD && WORLD.w) || 3072;
      var Ht = (typeof WORLD !== 'undefined' && WORLD && WORLD.h) || 3072;
      cx = Wd / 2; cy = Ht / 2;
    }
    var ang = i * 2.399963; /* golden angle theo thu tu: trai deu, khong trung diem */
    var rad = 340 + (i % 4) * 230; /* 340..1030 */
    return snap(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.72);
  }
  var lastT = Date.now();
  function tick() {
    wrapCape();
    try {
      if (typeof S === 'undefined' || !S || !S.fac) return;
      if (typeof R === 'undefined' || !R) return;
      if (R._gbRush || R.dg || R.tk || R.tkBattle || R.phBattle) return;
      var now = Date.now();
      var dt = Math.min(2, Math.max(0.2, (now - lastT) / 1000)); lastT = now;
      var active = (R.aiBotsActive || []).filter(function (b) { return b && !b.removed && b.hp > 0; });
      var activeIds = {};
      active.forEach(function (b) { activeIds[b.id] = 1; });
      /* phi phong: bot da ve voi cache cu thi xoa de ve lai tier 10 */
      active.forEach(function (bot) {
        if (!bot._cape74) {
          if (bot._lookCache) { bot._lookCache = {}; V74.capeCleared++; }
          bot._cape74 = 1;
        }
      });
      /* trai + tu buoc ve camp */
      var townKeep = 10;
      if (false) active.forEach(function (bot, i) {
        if (bot._party || bot.hostile || bot.departing) return;
        if (R.town && bot.target) bot.target = null; /* target cu o thanh giu bot dung yen */
        if (bot.target) return; /* dang danh quai o bai: giu nguyen */
        if (!bot._camp74 || now - (bot._camp74T || 0) > 90000) {
          var p = campPoint(bot, i, Math.max(active.length, 8));
          bot._camp74 = p; bot._camp74T = now;
          bot.campX = p[0]; bot.campY = p[1];
          V74.spread++;
        }
        bot.wanderX = bot._camp74[0]; bot.wanderY = bot._camp74[1];
        if (!(bot.wanderT > 5)) bot.wanderT = 30;
        var dx = bot._camp74[0] - bot.x, dy = bot._camp74[1] - bot.y;
        var dist = Math.hypot(dx, dy);
        if (dist > 60) {
          var step = Math.min(dist - 40, 110 * dt);
          var nx = bot.x + dx / dist * step, ny = bot.y + dy / dist * step;
          var moved = false;
          try { if (typeof botAiMove === 'function') moved = botAiMove(bot, nx, ny); } catch (e) {}
          if (!moved) {
            try {
              if (typeof obsWalk !== 'function' || obsWalk(nx, ny)) { bot.x = nx; bot.y = ny; moved = true; }
            } catch (e) {}
          }
          if (moved) {
            bot.act = 'run';
            try { if (typeof botAiFace === 'function') botAiFace(bot, dx, dy); } catch (e) {}
            V74.moved++;
          }
        }
        /* thua bot o thanh: roi thanh di luyen cap som, giu lai 10 con */
        if (R.town && i >= townKeep && !bot._dep74) {
          bot._dep74 = 1;
          if (typeof bot.departT !== 'number' || bot.departT > 8 + (i - townKeep) * 4)
            bot.departT = 8 + (i - townKeep) * 4;
          V74.departed++;
        }
      });
      /* bot ngoai man hinh: chia zone ngay, khong cho 20-120 giay */
      var entries = (S.aiBots && Array.isArray(S.aiBots)) ? S.aiBots : [];
      var maxField = Math.max(3, S.stage || 1);
      entries.forEach(function (e, idx) {
        if (!e || activeIds[e.id] || e._zone74) return;
        e._zone74 = 1;
        var r = (idx * 37) % 100;
        if (r < 70) e.zone = 'stage_' + (1 + (idx % maxField));
        else if (r < 85) e.zone = 'town';
        else e.zone = 'stage_' + (1 + ((idx * 7) % maxField));
        e.homeZone = null;
        V74.rezoned++;
      });
      V74.activeCount = active.length;
      V74.zones = {};
      entries.forEach(function (e) { if (e) V74.zones[e.zone] = (V74.zones[e.zone] || 0) + 1; });
    } catch (e) {}
  }
  setInterval(tick, 1000);
  V74.tick = tick;
})();

/* ===== v75 (1.4.164) — Thanh 17/12 19:44: "them diem tong kim de
   minh lay quan ham luon". Quan ham cao nhat Nguyen Soai can
   S.tk.totalPts >= 300000 (TK_MILITARY_RANKS). Cong bu mot lan qua
   addQuanCong goc (tu bao thang ham + an quan an), co trong save. */
(function () {
  'use strict';
  var TARGET = 300000;
  function grant() {
    try {
      if (typeof S === 'undefined' || !S || !S.fac) return;
      if (S.tkGrant75) return;
      S.tk = S.tk || {};
      var cur = S.tk.totalPts || 0;
      if (cur < TARGET) {
        if (typeof addQuanCong === 'function') addQuanCong(TARGET - cur, 'Tống Kim');
        else S.tk.totalPts = TARGET;
      }
      S.tkGrant75 = 1;
      try { if (typeof save === 'function') save(); } catch (e) {}
      try { if (typeof updateHud === 'function') updateHud(); } catch (e) {}
      window.__v75 = { totalPts: S.tk.totalPts, rank: (typeof getTkRank === 'function' && getTkRank()) ? getTkRank().name : null };
    } catch (e) {}
  }
  setInterval(grant, 1000);
  grant();
})();

/* ===== v76 (1.4.165) — Thanh 17/12 19:52-20:06, sau 1.4.164 van:
   bot dung yen khong di lam nhiem vu/luyen cap, hanh trang cuon,
   ttk x1, full ngua + cap ngua, full kinh mach, dong hanh khong
   thay, nut Hoat dong mat.
   Root causes do tren PC-staged build:
   - Bot: v74 buoc thang 110px/1s ve camp, dap tuong nha o Ba Lang
     thi botAiMove tra ve gan nhu 0 -> dung yen (do: 5/8 bot <30px
     sau 15s). Nay di lien tuc 100ms theo obsPath A* cua engine toi
     diem nhiem vu/luyen cap, den noi nghi ngan roi di diem khac.
   - Hanh trang: theme body.u20.u2bagon #u2bagw width:262px thang
     CSS #u2bagw cua v70 -> luoi 433px tran trong khung 262px, cuon
     ngang. Nay selector manh hon, khung 478px vua luoi 10x40.
   - Sach x100: nut doc text o hang nut (chi "Dung/Dong") nen khong
     bao gio thay ten sach -> khong gan nut. Nay doc #modal.
   - Dong hanh: S.rw.pet null / active=false -> khong ve. Cap/cho
     xuat chien. Ngua: mo full mau ngoai trang + hlv20. Kinh mach:
     15 mach cap 10. Hoat dong: actBtn nam trong #top bi an tren PC
     -> chuyen vao bang nut phai #u20r. */
(function () {
  'use strict';
  var V76 = window.__v76 = { walked: 0, dests: 0, arrived: 0, repath: 0, bookBtn: 0, horses: 0, km: 0, pet: null, actBtn: false };
  var isPc = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765');

  /* ---- PC: hanh trang vua mot man + nut Hoat dong ---- */
  if (isPc) {
    var css = document.createElement('style'); css.id = 'pcUiFix76';
    css.textContent = [
      'body.u20.u2bagon #u2bagw,body.u2s.u2bagon #u2bagw{width:478px!important;max-width:calc(100vw - 8px)!important;max-height:calc(100vh - 8px)!important;overflow:hidden!important}',
      'body.u20.u2bagon #u2bagw .u2bag,body.u2s.u2bagon #u2bagw .u2bag{width:433px!important;max-width:100%!important;overflow:hidden!important;box-sizing:border-box!important}',
      '#u20r{top:218px!important}',
      '#pcU20Toggle{top:218px!important}',
      '#minhudSheet{top:218px!important;max-height:calc(100vh - 228px)!important;overflow:auto!important}',
      'body.u20.u2bagon #u2bagw .invgrid,body.u2s.u2bagon #u2bagw .invgrid{grid-template-columns:repeat(10,40px)!important;gap:2px!important;width:433px!important;max-width:433px!important}',
      'body.u20.u2bagon #u2bagw .invgrid .it,body.u2s.u2bagon #u2bagw .invgrid .it{width:40px!important;height:40px!important}',
      'body.u20[data-u2t="inv"] #panel{width:478px!important;max-height:calc(100vh - 8px)!important;overflow:hidden!important}',
      '#t-inv{overflow:hidden!important}',
      '#t-inv .invgrid{grid-template-columns:repeat(10,40px)!important;gap:2px!important}',
      '#t-inv .invgrid .it{width:40px!important;height:40px!important}'
    ].join('\n');
    document.head.appendChild(css);
    setInterval(function () {
      try {
        if (window.__v78 && isPc) return; /* v78: nut Hoat dong o thanh duoi phai, khong tranh nhau gay nhap nhay */
        var host = document.getElementById('u20r'), b = document.getElementById('actBtn');
        if (!host || !b) return;
        if (b.parentNode !== host) host.appendChild(b);
        b.className = 'u20rb'; b.textContent = 'Hoạt động'; b.title = 'Nhiệm vụ · Hoạt động';
        b.style.display = ''; b.style.visibility = 'visible'; b.style.opacity = '1';
        V76.actBtn = true;
      } catch (e) {}
    }, 800);
  }

  /* ---- Sach x100: gan nut dung cho (doc text #modal) ---- */
  setInterval(function () {
    try {
      var x = document.getElementById('miX');
      if (!x || document.getElementById('miUse100')) return;
      var modal = document.getElementById('modal');
      var txt = modal ? (modal.textContent || '') : '';
      var key = txt.indexOf('Tẩy Tủy Kinh') >= 0 ? 'ttk' : (txt.indexOf('Võ Lâm Mật Tịch') >= 0 ? 'vlmt' : null);
      if (!key || typeof window.__useBook100 !== 'function') return;
      var btn = document.createElement('button');
      btn.className = x.className; btn.id = 'miUse100';
      btn.textContent = 'Dùng ×100'; btn.title = 'Ăn 100 cuốn một lần';
      btn.onclick = function () { window.__useBook100(key); };
      x.parentNode.insertBefore(btn, x);
      V76.bookBtn++;
    } catch (e) {}
  }, 400);

  /* ---- Full ngua + cap ngua max, full kinh mach, dong hanh ---- */
  function grantAll() {
    try {
      if (typeof S === 'undefined' || !S || !S.fac) return;
      var changed = false;
      S.ntOwned = S.ntOwned || {};
      for (var r = 27; r <= 50; r++) if (!S.ntOwned['nt_h' + r]) { S.ntOwned['nt_h' + r] = 1; changed = true; }
      var horses = [];
      if (S.eq && S.eq.horse) horses.push(S.eq.horse);
      (S.stable || []).forEach(function (h) { if (h) horses.push(h); });
      (S.inv || []).forEach(function (h) { if (h && h.d === 10) horses.push(h); });
      horses.forEach(function (h) { if ((h.hlv | 0) < 20) { h.hlv = 20; h.hxp = 0; changed = true; } });
      V76.horses = horses.length;
      if (typeof KINH_MACH_DEFS !== 'undefined' && Array.isArray(KINH_MACH_DEFS)) {
        S.kinhmach = S.kinhmach || {};
        KINH_MACH_DEFS.forEach(function (d) { if (d && d.k && (S.kinhmach[d.k] | 0) < 10) { S.kinhmach[d.k] = 10; changed = true; } });
        V76.km = KINH_MACH_DEFS.filter(function (d) { return (S.kinhmach[d.k] | 0) >= 10; }).length;
      }
      S.rw = S.rw || {};
      if (!S.rw.pet && typeof JX_PETS !== 'undefined' && Array.isArray(JX_PETS) && JX_PETS.length) {
        var pool = JX_PETS.filter(function (p) { return p && p.fac === S.fac; });
        if (!pool.length) pool = JX_PETS.slice();
        pool.sort(function (a, b) { return (b.cap || 0) - (a.cap || 0); });
        var cfg = pool[0];
        S.rw.pet = { id: cfg.id, tid: cfg.tid, lvl: 24, xp: 0, active: true, points: 20, truyenCount: 0, truyenDate: '', onlineTime: 0, restCd: 0 };
        changed = true;
      }
      if (S.rw.pet) {
        if (S.rw.pet.active !== true) { S.rw.pet.active = true; changed = true; }
        if (S.rw.pet.restCd) { S.rw.pet.restCd = 0; changed = true; }
        V76.pet = { id: S.rw.pet.id, lvl: S.rw.pet.lvl, active: S.rw.pet.active };
      }
      if (changed) {
        try { if (typeof recalc === 'function') recalc(); } catch (e) {}
        try { if (typeof save === 'function') save(); } catch (e) {}
        try { if (typeof updateHud === 'function') updateHud(); } catch (e) {}
      }
    } catch (e) {}
  }
  setInterval(grantAll, 2000); grantAll();

  /* ---- Bot di bo that: A* toi diem nhiem vu / luyen cap ---- */
  function snap(x, y) {
    try { if (typeof inWorld === 'function') { var p = inWorld(x, y); x = p[0]; y = p[1]; } } catch (e) {}
    try { if (typeof obsWalk === 'function' && !obsWalk(x, y) && typeof obsSnap === 'function') { var q = obsSnap(x, y); x = q[0]; y = q[1]; } } catch (e) {}
    return [x, y];
  }
  function destPoint(bot, i) {
    bot._cyc76 = (bot._cyc76 || 0) + 1;
    var cx, cy;
    try {
      if (R.town && typeof W !== 'undefined' && W && W.town && W.town.spawn) { cx = W.town.spawn[0]; cy = W.town.spawn[1]; }
    } catch (e) {}
    if (cx === undefined) {
      try { cx = H.x; cy = H.y; } catch (e) { cx = bot.x; cy = bot.y; }
    }
    var ang = (i + bot._cyc76 * 3) * 2.399963 + Math.random() * 0.6;
    var rad = R.town ? 380 + ((i + bot._cyc76) % 5) * 190 : 300 + ((i + bot._cyc76) % 4) * 220;
    return snap(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.72);
  }
  function newDest(bot, i) {
    var p = destPoint(bot, i);
    bot._dest76 = { x: p[0], y: p[1], path: null, pi: 0, pauseUntil: 0 };
    try { if (typeof obsPath === 'function') bot._dest76.path = obsPath(bot.x, bot.y, p[0], p[1]); } catch (e) {}
    bot.campX = p[0]; bot.campY = p[1];
    bot.wanderX = p[0]; bot.wanderY = p[1]; bot.wanderT = 30;
    bot._stuck76 = { x: bot.x, y: bot.y, t: Date.now() };
    V76.dests++;
    if (R.town && Math.random() < 0.25) { bot.bubbleText = Math.random() < 0.5 ? 'Đi làm nhiệm vụ đây!' : 'Ra bãi luyện cấp thôi!'; bot.bubbleT = 2.5; }
  }
  var lastT = Date.now();
  function walkTick() {
    try {
      if (typeof S === 'undefined' || !S || !S.fac) return;
      if (typeof R === 'undefined' || !R) return;
      if (R._gbRush || R.dg || R.tk || R.tkBattle || R.phBattle || R.arenaMatch) return;
      var now = Date.now();
      var dt = Math.min(0.5, Math.max(0.02, (now - lastT) / 1000)); lastT = now;
      var active = (R.aiBotsActive || []).filter(function (b) { return b && !b.removed && b.hp > 0; });
      V76.active = active.length;
      active.forEach(function (bot, i) {
        if (bot._party || bot.hostile || bot.departing || bot.fleeing) return;
        if (R.town && bot.target) bot.target = null;
        if (bot.target) return; /* dang danh quai: engine tu di */
        if (R.town && i >= 12) { /* thua o thanh: roi thanh luyen cap */
          if (typeof bot.departT !== 'number' || bot.departT > 6 + (i - 12) * 3) bot.departT = 6 + (i - 12) * 3;
          return;
        }
        if (!bot._dest76) newDest(bot, i);
        var d = bot._dest76;
        if (now < d.pauseUntil) { bot.act = 'st'; return; }
        var tx = d.x, ty = d.y;
        if (d.path && d.path.length) {
          while (d.pi < d.path.length - 1 && Math.hypot(d.path[d.pi].x - bot.x, d.path[d.pi].y - bot.y) < 26) d.pi++;
          var wp = d.path[Math.min(d.pi, d.path.length - 1)];
          tx = wp.x; ty = wp.y;
        }
        var dx = tx - bot.x, dy = ty - bot.y, dist = Math.hypot(dx, dy);
        var distDest = Math.hypot(d.x - bot.x, d.y - bot.y);
        if (distDest < 36) {
          V76.arrived++;
          d.pauseUntil = now + 1200 + Math.random() * 2200;
          bot.act = 'st';
          setTimeout(function () { try { bot._dest76 = null; } catch (e) {} }, d.pauseUntil - now);
          return;
        }
        var speed = R.town ? 200 : 230;
        var step = Math.min(dist, speed * dt);
        if (dist > 1) {
          var nx = bot.x + dx / dist * step, ny = bot.y + dy / dist * step, moved = false;
          try { if (typeof obsMove === 'function') { var ox = bot.x, oy = bot.y; obsMove(bot, nx, ny); moved = Math.hypot(bot.x - ox, bot.y - oy) > 0.5; } } catch (e) {}
          if (!moved) { try { if (typeof botAiMove === 'function') moved = botAiMove(bot, nx, ny); } catch (e) {} }
          if (!moved && (typeof obsWalk !== 'function' || obsWalk(nx, ny))) { bot.x = nx; bot.y = ny; moved = true; }
          if (moved) {
            bot.act = 'run'; bot.actT = (bot.actT || 0) + dt;
            try { if (typeof botAiFace === 'function') botAiFace(bot, dx, dy); } catch (e) {}
            V76.walked++;
          }
        }
        bot.wanderX = d.x; bot.wanderY = d.y; bot.wanderT = 30;
        /* ket tuong 3s: tim duong lai, van ket thi snap ra cho di duoc gan nhat */
        if (!bot._stuck76) bot._stuck76 = { x: bot.x, y: bot.y, t: now };
        if (now - bot._stuck76.t > 3000) {
          var movedDist = Math.hypot(bot.x - bot._stuck76.x, bot.y - bot._stuck76.y);
          bot._stuck76 = { x: bot.x, y: bot.y, t: now };
          if (movedDist < 24) {
            V76.repath++;
            try { var q = snap(bot.x, bot.y); bot.x = q[0]; bot.y = q[1]; } catch (e) {}
            bot._dest76 = null;
          }
        }
      });
    } catch (e) {}
  }
  /* v77: walkTick cu tat, v77 walker thay */
  V76.walkTick = walkTick; V76.grantAll = grantAll;
})();

/* ===== v77 (1.4.166) — Thanh 17/12 20:22-20:26: bot chua tan ra,
   khong co phi phong nua, Hoat dong mo trong, khung chung de duoi
   canh nut cai dat, hanh trang thieu 1 o ben phai, ttk an 1 cuon.
   - Bot: tat 3 lop di chuyen cu danh nhau (v71/v74/v76), mot walker
     duy nhat: diem den theo goc vang + ban kinh so le, diem den cach
     nhau >200px, di A* lien tuc, den nghi ngan roi di diem khac;
     thua bot o thanh roi thanh luyen cap (giu 12).
   - Phi phong: boc jxBuildLook ep rows.mantle=10 (qua ca cong le
     phuc chan cape), bot nao cache mantle !=10 thi xoa ve lai.
   - Hoat dong PC: nut ra thanh duoi cung ben phai (cung thanh Nhan
     vat/Vo cong/Cai dat), bam mo u20Open('quest','dt') day du noi
     dung nhu mobile (openQuest cu thieu class u20win nen panel an).
   - Khung chung PC: bang nut phai + minhudSheet xuong duoi, tren
     thanh duoi cung ben phai, khong che ban do nho nua.
   - Hanh trang PC: khung rong 540, luoi 10x44 vua du, khong thieu o.
   - Sach: dung mac dinh ttk/vlmt an 100 cuon (khong chi nut x100). */
(function () {
  'use strict';
  var V77 = window.__v77 = { walked: 0, dests: 0, arrived: 0, capeFix: 0, actBtn: false };
  var isPc = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765');

  /* ---- Phi phong Vo Cuc ben: ep mantle=10 o tang dung hinh ---- */
  function wrapLook() {
    try {
      if (typeof jxBuildLook !== 'function' || jxBuildLook.__v77) return;
      var orig = jxBuildLook;
      var wrapped = function (sex, spec, riding) {
        spec = spec || {};
        spec.pp = 10;
        spec.reborn = Math.max(spec.reborn || 0, 50);
        var look = orig(sex, spec, riding);
        if (look && look.rows && look.rows.mantle !== 10) {
          look.rows.mantle = 10;
          look.key = JSON.stringify([look.sx, look.rows, look.ride]);
          V77.capeFix++;
        }
        return look;
      };
      wrapped.__v77 = true;
      window.jxBuildLook = wrapped;
      try { jxBuildLook = wrapped; } catch (e) {}
    } catch (e) {}
  }
  wrapLook();
  setInterval(function () {
    wrapLook();
    try {
      var a = (typeof R !== 'undefined' && R && R.aiBotsActive) || [];
      a.forEach(function (bot) {
        if (!bot || !bot._lookCache) return;
        var bad = false;
        [0, 1].forEach(function (k) {
          var l = bot._lookCache[k];
          if (l && l.rows && l.rows.mantle !== 10) bad = true;
        });
        if (bad && (isPc || !bot._capeClear91)) { bot._lookCache = {}; bot._capeClear91 = 1; V77.capeFix++; }
      });
    } catch (e) {}
  }, 2000);

  /* ---- Bot tan ra: mot walker duy nhat ---- */
  function snap(x, y) {
    try { if (typeof inWorld === 'function') { var p = inWorld(x, y); x = p[0]; y = p[1]; } } catch (e) {}
    try { if (typeof obsWalk === 'function' && !obsWalk(x, y) && typeof obsSnap === 'function') { var q = obsSnap(x, y); x = q[0]; y = q[1]; } } catch (e) {}
    return [x, y];
  }
  function newDest(bot, i, active) {
    bot._cyc77 = (bot._cyc77 || 0) + 1;
    var cx, cy;
    try { if (R.town && typeof W !== 'undefined' && W && W.town && W.town.spawn) { cx = W.town.spawn[0]; cy = W.town.spawn[1]; } } catch (e) {}
    if (cx === undefined) { try { cx = H.x; cy = H.y; } catch (e) { cx = bot.x; cy = bot.y; } }
    var best = null, bestScore = -1;
    for (var t = 0; t < 8; t++) {
      var ang = (i + bot._cyc77 * 5 + t * 2.7) * 2.399963 + Math.random() * 0.5;
      var rad = R.town ? 420 + ((i + bot._cyc77 + t) % 5) * 200 : 360 + ((i + bot._cyc77 + t) % 4) * 240;
      var p = snap(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.72);
      var minD = 1e9;
      active.forEach(function (o) {
        if (o === bot) return;
        var ox = o._dest77 ? o._dest77.x : o.x, oy = o._dest77 ? o._dest77.y : o.y;
        minD = Math.min(minD, Math.hypot(p[0] - ox, p[1] - oy));
      });
      if (minD > bestScore) { bestScore = minD; best = p; }
      if (minD > 260) break;
    }
    bot._dest77 = { x: best[0], y: best[1], path: null, pi: 0, pauseUntil: 0 };
    try { if (typeof obsPath === 'function') bot._dest77.path = obsPath(bot.x, bot.y, best[0], best[1]); } catch (e) {}
    bot.campX = best[0]; bot.campY = best[1];
    bot.wanderX = best[0]; bot.wanderY = best[1]; bot.wanderT = 30;
    bot._stuck77 = { x: bot.x, y: bot.y, t: Date.now() };
    V77.dests++;
  }
  var lastT = Date.now();
  function walkTick() {
    try {
      if (typeof S === 'undefined' || !S || !S.fac) return;
      if (typeof R === 'undefined' || !R) return;
      if (R._gbRush || R.dg || R.tk || R.tkBattle || R.phBattle || R.arenaMatch) return;
      var now = Date.now();
      var dt = Math.min(0.5, Math.max(0.02, (now - lastT) / 1000)); lastT = now;
      var active = (R.aiBotsActive || []).filter(function (b) { return b && !b.removed && b.hp > 0; });
      V77.active = active.length;
      for (var si = 0; si < active.length; si++) for (var sj = si + 1; sj < active.length; sj++) {
        var sa = active[si], sb = active[sj];
        if (sa._party || sb._party || sa.hostile || sb.hostile || sa.target || sb.target) continue;
        if (Math.hypot(sa.x - sb.x, sa.y - sb.y) < 70 && now - (sb._sep77 || 0) > 4000) {
          sb._sep77 = now; sb._dest77 = null;
        }
      }
      active.forEach(function (bot, i) {
        if (bot._party || bot.hostile || bot.departing || bot.fleeing) return;
        if (R.town && bot.target) bot.target = null;
        if (bot.target) return;
        var townCap77 = isPc ? 8 : 12;
        if (R.town && i >= townCap77) {
          if (typeof bot.departT !== 'number' || bot.departT > 2 + (i - townCap77) * 2) bot.departT = 2 + (i - townCap77) * 2;
          return;
        }
        if (!bot._dest77) newDest(bot, i, active);
        var d = bot._dest77;
        if (now < d.pauseUntil) { bot.act = 'st'; return; }
        var tx = d.x, ty = d.y;
        if (d.path && d.path.length) {
          while (d.pi < d.path.length - 1 && Math.hypot(d.path[d.pi].x - bot.x, d.path[d.pi].y - bot.y) < 26) d.pi++;
          var wp = d.path[Math.min(d.pi, d.path.length - 1)];
          tx = wp.x; ty = wp.y;
        }
        var dx = tx - bot.x, dy = ty - bot.y, dist = Math.hypot(dx, dy);
        if (Math.hypot(d.x - bot.x, d.y - bot.y) < 40) {
          V77.arrived++;
          d.pauseUntil = now + 1000 + Math.random() * 2000;
          bot.act = 'st';
          setTimeout(function () { try { bot._dest77 = null; } catch (e) {} }, d.pauseUntil - now);
          return;
        }
        var step = Math.min(dist, (R.town ? 230 : 250) * dt);
        if (dist > 1) {
          var nx = bot.x + dx / dist * step, ny = bot.y + dy / dist * step, moved = false;
          try { if (typeof obsMove === 'function') { var ox = bot.x, oy = bot.y; obsMove(bot, nx, ny); moved = Math.hypot(bot.x - ox, bot.y - oy) > 0.5; } } catch (e) {}
          if (!moved) { try { if (typeof botAiMove === 'function') moved = botAiMove(bot, nx, ny); } catch (e) {} }
          if (!moved && (typeof obsWalk !== 'function' || obsWalk(nx, ny))) { bot.x = nx; bot.y = ny; moved = true; }
          if (moved) {
            bot.act = 'run'; bot.actT = (bot.actT || 0) + dt;
            try { if (typeof botAiFace === 'function') botAiFace(bot, dx, dy); } catch (e) {}
            V77.walked++;
          }
        }
        bot.wanderX = d.x; bot.wanderY = d.y; bot.wanderT = 30;
        if (!bot._stuck77) bot._stuck77 = { x: bot.x, y: bot.y, t: now };
        if (now - bot._stuck77.t > 3000) {
          var md = Math.hypot(bot.x - bot._stuck77.x, bot.y - bot._stuck77.y);
          bot._stuck77 = { x: bot.x, y: bot.y, t: now };
          if (md < 24) {
            try { var q = snap(bot.x, bot.y); bot.x = q[0]; bot.y = q[1]; } catch (e) {}
            bot._dest77 = null;
          }
        }
      });
    } catch (e) {}
  }
  setInterval(walkTick, 100);
  V77.walkTick = walkTick;

  /* ---- Sach ttk/vlmt: dung mac dinh an 100 ---- */
  var bookGuard = false;
  function wrapBook() {
    try {
      if (typeof u2BagUse !== 'function' || u2BagUse.__v77) return;
      var orig = u2BagUse;
      var wrapped = function (key) {
        if ((key === 'ttk' || key === 'vlmt') && !bookGuard && typeof window.__useBook100 === 'function') {
          bookGuard = true;
          try { return window.__useBook100(key); } finally { bookGuard = false; }
        }
        return orig.apply(null, arguments);
      };
      wrapped.__v77 = true;
      window.u2BagUse = wrapped;
      try { u2BagUse = wrapped; } catch (e) {}
    } catch (e) {}
  }
  wrapBook(); setInterval(wrapBook, 1000);

  /* ---- Hoat dong mo day du ca mobile + PC ---- */
  setInterval(function () {
    try {
      var ua = document.getElementById('u20act');
      if (ua && !ua.__v77) {
        ua.__v77 = true;
        ua.addEventListener('click', function (ev) {
          ev.preventDefault(); ev.stopPropagation();
          if (typeof u20Open === 'function') u20Open('quest', 'dt');
          else if (typeof openQuest === 'function') openQuest('dt');
        }, true);
      }
    } catch (e) {}
  }, 800);

  /* ---- PC: 59 bot + hero = 60, 4 bang max15, duoi 10 xoa bang (Thanh 20:30) ----
     guild.js PC cu tu nap lai 100 bot moi tick va khong cap nhat qua
     kenh (file bao ve), nen tactics giu tran 60 lien tuc: giu 4 bot
     manh nhat moi phai, chia bang hero + 3 bang bot moi bang 15,
     bot thua bi cat khoi roster/def/active. Bang rot duoi 15 duoc
     bu tu pool/bang thua de khong bi giai tan o nguong cu 15; chi
     khi tong bot thieu that thi bang duoi 10 moi de giai tan. */
  if (isPc) {
    var pc60 = function () {
      try {
        if (typeof S === 'undefined' || !S || !S.fac || !Array.isArray(S.aiBots)) return;
        if (S.aiBots.length < 59) return;
        function score(e) { return (e.lvl || 0) + (e.reborn || 0) * 20 + (e.gearTier || 0) * 5; }
        if (!Array.isArray(S.pc60keep) || S.pc60keep.length !== 59) {
          var byFac = {};
          S.aiBots.forEach(function (e) { if (e && e.fac) (byFac[e.fac] = byFac[e.fac] || []).push(e); });
          var keep = [];
          Object.keys(byFac).forEach(function (fac) {
            byFac[fac].slice().sort(function (a, b) { return score(b) - score(a); })
              .slice(0, fac === S.fac ? 3 : 4).forEach(function (e) { keep.push(e); });
          });
          if (keep.length !== 59) return;
          S.pc60keep = keep.map(function (e) { return e.id; });
          /* chia 4 bang x15 ran theo suc manh, tranh trung phai */
          keep.forEach(function (e) { e.guild = null; e.hguild = 0; e.glead = 0; });
          var groups = ['hero', 0, 1, 2], counts = { hero: 0, 0: 0, 1: 0, 2: 0 };
          keep.slice().sort(function (a, b) { return score(b) - score(a); }).forEach(function (e) {
            var order = groups.slice().sort(function (a, b) { return counts[a] - counts[b]; });
            var placed = false;
            for (var i = 0; i < order.length && !placed; i++) {
              var g = order[i];
              if (counts[g] >= (g === 'hero' ? 14 : 15)) continue;
              var same = keep.filter(function (x) {
                return x.fac === e.fac && (g === 'hero' ? x.hguild : x.guild === g);
              }).length;
              if (same >= 2) continue;
              if (g === 'hero') e.hguild = 1; else e.guild = g;
              counts[g]++; placed = true;
            }
            if (!placed) { var g2 = order[0]; if (g2 === 'hero') e.hguild = 1; else e.guild = g2; counts[g2]++; }
          });
          [0, 1, 2].forEach(function (gid) {
            var ms = keep.filter(function (e) { return e.guild === gid; })
              .sort(function (a, b) { return score(b) - score(a); });
            if (ms[0]) ms[0].glead = 1;
          });
          try { if (typeof save === 'function') save(); } catch (e) {}
        }
        var keepSet = {};
        S.pc60keep.forEach(function (id) { keepSet[id] = 1; });
        if (S.aiBots.length > 59)
          S.aiBots = S.aiBots.filter(function (e) { return e && keepSet[e.id]; });
      try {
        var defs = (typeof AI_BOT_DEFS !== 'undefined') ? AI_BOT_DEFS : window.AI_BOT_DEFS;
        if (Array.isArray(defs)) for (var di = defs.length - 1; di >= 0; di--)
          if (!defs[di] || !keepSet[defs[di].id]) defs.splice(di, 1);
      } catch (e) {}
        try {
          var defs = (typeof AI_BOT_DEFS !== 'undefined') ? AI_BOT_DEFS : window.AI_BOT_DEFS;
          if (Array.isArray(defs) && defs.length > 59) {
            for (var i = defs.length - 1; i >= 0; i--)
              if (!defs[i] || !keepSet[defs[i].id]) defs.splice(i, 1);
          }
        } catch (e) {}
        try {
          if (typeof R !== 'undefined' && R && Array.isArray(R.aiBotsActive))
            R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && keepSet[b.id]; });
        } catch (e) {}
        /* bu bang thieu len 15 tu pool/bang thua (max 15, duoi 10 xoa) */
        var counts2 = { hero: 0, 0: 0, 1: 0, 2: 0 };
        S.aiBots.forEach(function (e) {
          if (e.hguild) counts2.hero++;
          else if (e.guild === 0 || e.guild === 1 || e.guild === 2) counts2[e.guild]++;
        });
        ['hero', 0, 1, 2].forEach(function (g) {
          var capG = g === 'hero' ? 14 : 15;
          while (counts2[g] < capG) {
            var donor = S.aiBots.filter(function (e) {
              if (e.hguild) return counts2.hero > 14;
              if (e.guild === 0 || e.guild === 1 || e.guild === 2) return counts2[e.guild] > 15;
              return true; /* pool / bang 3 cu */
            })[0];
            if (!donor) break;
            if (donor.hguild) counts2.hero--;
            else if (donor.guild === 0 || donor.guild === 1 || donor.guild === 2) counts2[donor.guild]--;
            donor.hguild = g === 'hero' ? 1 : 0;
            donor.guild = g === 'hero' ? null : g;
            counts2[g]++;
          }
        });
        V77.roster = S.aiBots.length;
        V77.guilds = counts2;
      } catch (e) {}
    };
    setInterval(pc60, 700); pc60();
    V77.pc60 = pc60;
  }

  /* ---- PC: khung chung xuong duoi + Hoat dong ra thanh duoi phai
     + hanh trang rong du o ---- */
  if (isPc) {
    var css = document.createElement('style'); css.id = 'pcUiFix77';
    css.textContent = [
      'body.u20 #u20r{position:fixed!important;right:6px!important;left:auto!important;top:auto!important;bottom:58px!important;z-index:90!important}',
      '#pcU20Toggle{top:auto!important;bottom:58px!important}',
      '#minhudSheet{top:auto!important;bottom:58px!important;right:6px!important;max-height:calc(100vh - 120px)!important}',
      'body.u20.u2bagon #u2bagw,body.u2s.u2bagon #u2bagw{width:540px!important;max-width:calc(100vw - 8px)!important}',
      'body.u20.u2bagon #u2bagw .u2bag,body.u2s.u2bagon #u2bagw .u2bag{width:492px!important;max-width:100%!important}',
      'body.u20.u2bagon #u2bagw .invgrid,body.u2s.u2bagon #u2bagw .invgrid{grid-template-columns:repeat(10,44px)!important;gap:3px!important;width:467px!important;max-width:467px!important}',
      'body.u20.u2bagon #u2bagw .invgrid .it,body.u2s.u2bagon #u2bagw .invgrid .it{width:44px!important;height:44px!important}',
      'body.u20[data-u2t="inv"] #panel{width:540px!important}',
      '#t-inv .invgrid{grid-template-columns:repeat(10,44px)!important;gap:3px!important}',
      '#t-inv .invgrid .it{width:44px!important;height:44px!important}',
      '#u20menu #actBtn,#u20menu #pcChungBtn{position:static!important;width:38px!important;height:38px!important;flex:0 0 auto!important;font-size:9px!important;line-height:1.1!important;white-space:normal!important;padding:1px!important}'
    ].join('\n');
    document.head.appendChild(css);
    setInterval(function () {
      try {
        /* Hoat dong: ra thanh duoi cung ben phai, canh Nhan vat/Vo cong/Cai dat */
        var bar = document.getElementById('u20menu');
        var b = document.getElementById('actBtn');
        if (bar && b) {
          if (b.parentNode !== bar) bar.insertBefore(b, bar.children[Math.max(0, bar.children.length - 1)] || null);
          b.className = 'u20mi'; if (!(window.__v78 && isPc)) b.textContent = 'Hoạt động'; b.title = 'Hoạt động';
          b.style.display = ''; b.style.visibility = 'visible'; b.style.opacity = '1';
          if (!b.__v77) {
            b.__v77 = true;
            b.addEventListener('click', function (ev) {
              ev.preventDefault(); ev.stopPropagation();
              if (typeof u20Open === 'function') u20Open('quest', 'dt');
              else if (typeof openQuest === 'function') openQuest('dt');
            }, true);
          }
          V77.actBtn = true;
        }
        /* nut Chung cung vao thanh duoi cung ben phai */
        if (bar && !document.getElementById('pcChungBtn')) {
          var cb = document.createElement('button');
          cb.id = 'pcChungBtn'; cb.type = 'button'; cb.className = 'u20mi';
          if (!(window.__v78 && isPc)) cb.textContent = '☰ Chung'; cb.title = 'Bảng chung';
          cb.addEventListener('click', function (ev) {
            ev.preventDefault(); ev.stopPropagation();
            var sh = document.getElementById('minhudSheet');
            if (sh) sh.style.display = sh.style.display === 'none' || !sh.style.display ? 'block' : 'none';
            var bd = document.getElementById('u20r');
            if (bd) bd.classList.toggle('pcClosed');
          });
          bar.insertBefore(cb, bar.children[Math.max(0, bar.children.length - 1)] || null);
        }
        /* nut Hoat Dong trong bang chung cung mo day du */
        var ua = document.getElementById('u20act');
        if (ua && !ua.__v77) {
          ua.__v77 = true;
          ua.addEventListener('click', function (ev) {
            ev.preventDefault(); ev.stopPropagation();
            if (typeof u20Open === 'function') u20Open('quest', 'dt');
          }, true);
        }
        /* khung chung o duoi: ep toa do bang inline important */
        var r = document.getElementById('u20r');
        if (r) {
          r.style.setProperty('top', 'auto', 'important');
          r.style.setProperty('bottom', '58px', 'important');
          r.style.setProperty('right', '6px', 'important');
        }
        var tg = document.getElementById('pcU20Toggle');
        if (tg) {
          tg.style.setProperty('top', 'auto', 'important');
          tg.style.setProperty('bottom', '58px', 'important');
        }
      } catch (e) {}
    }, 800);
  }
})();

/* ===== v78 (1.4.167) — Thanh 18/12 10:19: lam icon bang Chung +
   Hoat dong, sao no cu nhap nhay, bot van tap trung o Ba Lang.
   - Nhap nhay: v76 interval keo actBtn vao #u20r, v77 interval keo
     nguoc ra thanh duoi phai + reset textContent moi 800ms -> nut
     nhay qua lai. Da chan v76 khi __v78, v77 khong reset text nua.
     v78 chi cham DOM khi icon/parent chua dung, khong ghi lai lien tuc.
   - Icon: SVG ve tay kieu VLTK (khien do-vang Chung, song kiem
     Hoat dong), sac net, kem nhan nho duoi icon.
   - Bot Ba Lang: engine giu toi 24 bot/map, o thanh dwell 45-120s
     roi scheduler lai keo bot khac ve thanh nen thanh luon dong.
     v78 giu quota zone: chi 8 bot o town (nhiem vu/Da Tau, luan
     phien moi 3 phut), con lai chia deu stage_1..N di luyen cap;
     bot thua dang hien o thanh thi departT rut ngan roi thanh. */
(function () {
  'use strict';
  var V78 = window.__v78 = { icons: 0, rezoned: 0, departed: 0, zones: {} };
  var isPc = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765');

  /* ---- Icon Chung + Hoat dong (PC, thanh duoi cung ben phai) ---- */
  var ICON_CHUNG = '<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">'
    + '<path d="M24 3 L42 9 V24 C42 35 34 42 24 45 C14 42 6 35 6 24 V9 Z" fill="#7a1010" stroke="#f5c542" stroke-width="3"/>'
    + '<path d="M24 7 L38 12 V24 C38 32 32 38 24 41 C16 38 10 32 10 24 V12 Z" fill="#a31a1a"/>'
    + '<rect x="14" y="15" width="20" height="4.5" rx="1" fill="#ffd968"/>'
    + '<rect x="14" y="22" width="20" height="4.5" rx="1" fill="#ffd968"/>'
    + '<rect x="14" y="29" width="20" height="4.5" rx="1" fill="#ffd968"/></svg>'
    + '<span class="pcIconLbl">Chung</span>';
  var ICON_ACT = '<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">'
    + '<path d="M24 3 L42 9 V24 C42 35 34 42 24 45 C14 42 6 35 6 24 V9 Z" fill="#0d3a5c" stroke="#f5c542" stroke-width="3"/>'
    + '<path d="M24 7 L38 12 V24 C38 32 32 38 24 41 C16 38 10 32 10 24 V12 Z" fill="#14507e"/>'
    + '<g stroke="#e8f4ff" stroke-width="3.4" stroke-linecap="round">'
    + '<path d="M14 12 L33 34"/><path d="M34 12 L15 34"/></g>'
    + '<g stroke="#ffd968" stroke-width="3" stroke-linecap="round">'
    + '<path d="M11 29 L17 35"/><path d="M37 29 L31 35"/></g>'
    + '<circle cx="24" cy="15" r="3.2" fill="#ffdf6b" stroke="#b8860b" stroke-width="1.4"/></svg>'
    + '<span class="pcIconLbl">Hoạt động</span>';
  if (isPc) {
    var css = document.createElement('style'); css.id = 'pcIcon78';
    css.textContent = [
      '#u20menu #actBtn,#u20menu #pcChungBtn{width:42px!important;height:46px!important;padding:1px 0 0!important;background:transparent!important;border:none!important;box-shadow:none!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:0!important;cursor:pointer}',
      '#u20menu #actBtn svg,#u20menu #pcChungBtn svg{filter:drop-shadow(0 1px 2px rgba(0,0,0,.8));flex:0 0 auto}',
      '#u20menu .pcIconLbl{font-size:8.5px;line-height:1;color:#ffe9a8;text-shadow:0 1px 2px #000;font-weight:700;white-space:nowrap}',
      '#u20menu #actBtn:active svg,#u20menu #pcChungBtn:active svg{transform:scale(.92)}',
      /* 2 bang nhan vat + hanh trang khong tran mep phai */
      '#panel,#u2bagw,#u20r,#minhudSheet{max-width:calc(100vw - 16px)!important;box-sizing:border-box!important}',
      '#u20r{right:8px!important}',
      /* bang Vo cong vua man, khong keo qua lai */
      'body.u20[data-u2t="skill"] #panel{width:min(860px,calc(100vw - 16px))!important;overflow-x:hidden!important}',
      '#t-skill{zoom:.8;overflow-x:hidden!important;max-width:100%!important}',
      'body.u2bagon #u2bagw{right:8px!important;left:auto!important}',
      'body.u2bagon.u20win #panel{left:auto!important;right:556px!important;transform:none!important;max-width:calc(100vw - 572px)!important}'
    ].join('\n');
    document.head.appendChild(css);
    var iconTick = function () {
      try {
        var bar = document.getElementById('u20menu');
        if (!bar) return;
        var b = document.getElementById('actBtn');
        if (b) {
          if (b.parentNode !== bar) bar.insertBefore(b, bar.children[Math.max(0, bar.children.length - 1)] || null);
          if (!b.__icon78) { b.innerHTML = ICON_ACT; b.__icon78 = true; V78.icons++; }
          if (b.style.display === 'none') b.style.display = '';
        }
        var cb = document.getElementById('pcChungBtn');
        if (cb && !cb.__icon78) { cb.innerHTML = ICON_CHUNG; cb.__icon78 = true; V78.icons++; }
      } catch (e) {}
    };
    iconTick(); setInterval(iconTick, 1500);
    /* kep panel trong man hinh: chi cham khi tran mep (khong nhap nhay) */
    var fitTick = function () {
      try {
        ['panel', 'u2bagw', 'u20r', 'minhudSheet'].forEach(function (id) {
          var el = document.getElementById(id);
          if (!el || getComputedStyle(el).display === 'none') return;
          var r = el.getBoundingClientRect();
          if (!r.width) return;
          var over = r.right - (window.innerWidth - 8);
          if (over > 2) {
            el.style.setProperty('left', Math.max(8, r.left - over) + 'px', 'important');
            el.style.setProperty('right', 'auto', 'important');
            el.style.setProperty('transform', 'none', 'important');
            V78.panelFit = (V78.panelFit || 0) + 1;
          } else if (r.left < 4) {
            el.style.setProperty('left', '8px', 'important');
            el.style.setProperty('right', 'auto', 'important');
            el.style.setProperty('transform', 'none', 'important');
            V78.panelFit = (V78.panelFit || 0) + 1;
          }
        });
      } catch (e) {}
    };
    fitTick(); setInterval(fitTick, 700); V78.fitTick = fitTick;
  }

  /* ---- Bot tan khoi Ba Lang: quota zone ---- */
  function zoneTick() {
    if (!isPc) return; /* v88 rollback mobile: quota zone chi PC */
    try {
      if (typeof S === 'undefined' || !S || !S.fac || !Array.isArray(S.aiBots)) return;
      if (typeof R !== 'undefined' && R && (R._gbRush || R.dg || R.tk || R.tkBattle || R.phBattle || R.arenaMatch)) return;
      var entries = S.aiBots.filter(function (e) { return e && e.id; });
      if (!entries.length) return;
      /* roster tran 59: lop khac bom lai 96, cat ngay theo pc60keep */
      if ((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') && entries.length > 59 && Array.isArray(S.pc60keep) && S.pc60keep.length === 59) {
        var ks84 = {}; S.pc60keep.forEach(function (id) { ks84[id] = 1; });
        var kept84 = entries.filter(function (e) { return ks84[e.id]; });
        if (kept84.length === 59) {
          S.aiBots = kept84; entries = kept84;
          try {
            var defs84 = (typeof AI_BOT_DEFS !== 'undefined') ? AI_BOT_DEFS : window.AI_BOT_DEFS;
            if (Array.isArray(defs84)) for (var di84 = defs84.length - 1; di84 >= 0; di84--)
              if (!defs84[di84] || !ks84[defs84[di84].id]) defs84.splice(di84, 1);
          } catch (e) {}
          if (Array.isArray(R.aiBotsActive))
            R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && ks84[b.id]; });
        }
      }
      var maxField = Math.max(3, S.stage || 1);
      var sorted = entries.slice().sort(function (a, b) { return String(a.id) < String(b.id) ? -1 : 1; });
      var n = sorted.length;
      var townN = Math.min(8, n);
      var offset = Math.floor(Date.now() / 180000) % n; /* luan phien doi nhiem vu moi 3 phut */
      var townIds = {};
      for (var k = 0; k < townN; k++) townIds[sorted[(offset + k) % n].id] = 1;
      sorted.forEach(function (e, idx) {
        var want = townIds[e.id] ? 'town' : 'stage_' + (1 + (idx % maxField));
        if (e.zone !== want) {
          e.zone = want; e.homeZone = null; V78.rezoned++;
        }
        e._act71 = townIds[e.id] ? 'quest' : 'grind';
        if (e._act71T) e._act71T = Date.now() + 240000; /* khong de v71 keo ve town */
      });
      V78.zones = {};
      entries.forEach(function (e) { V78.zones[e.zone] = (V78.zones[e.zone] || 0) + 1; });
      /* bot thua dang hien o thanh: rut khoi thanh di luyen cap.
         Chi rut departT khong du (engine reset dwell + fill lai toi
         24), nen bot ngoai quota town bi go khoi active, entry da
         o zone stage nen fill khong keo lai Ba Lang. */
      if (typeof R !== 'undefined' && R && R.town && Array.isArray(R.aiBotsActive)) {
        var active = R.aiBotsActive.filter(function (b) { return b && !b.removed && b.hp > 0 && !b._party && !b.hostile; });
        active.sort(function (a, b) { return (townIds[b.id] ? 1 : 0) - (townIds[a.id] ? 1 : 0); });
        V78.townActive = Math.min(active.length, 8);
        if (active.length > 8) {
          var excess = {};
          active.slice(8).forEach(function (bot) { excess[bot.id] = 1; bot.removed = true; V78.departed++; });
          R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && !excess[b.id]; });
        }
      }
    } catch (e) {}
  }
  zoneTick(); setInterval(zoneTick, 2500);
  V78.zoneTick = zoneTick;
})();

/* ===== v79 (1.4.168) — Thanh 18/12: giao dien PC y nhu ban goc
   (jx-offline.pages.dev/play), trong tam cai Hoat dong.
   - Cum nut tron #u20r tro ve goc phai tren canh minimap theo
     ui/vltk_pc_theme.css goc: fixed top:4px right:160px, flex
     column, .u20r-row hang ngang nut tron (Phan thuong/KTC/Tai
     lieu/Ty Vo/Hoat Dong/Thuong Hoi/Giao Dich/Bang Hoi).
   - Bo mui ten pcU20Toggle, board mac dinh hien; nut Chung o
     thanh duoi phai bat/tat board (+ sheet chung nhu cu).
   - Giu icon Chung/Hoat dong thanh duoi phai (v78), clamp panel,
     vo cong vua man, bot tan khoi Ba Lang.
   - Chong nhap nhay: interval v77 van ghi inline bottom:58px moi
     800ms va toggle cu ghi pcClosed moi 1500ms; MutationObserver
     sua lai trong microtask truoc khi ve khung hinh nen khong
     thay board nhay, va chi ghi khi gia tri that su sai. */
(function () {
  'use strict';
  if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
  var V79 = window.__v79 = { enforced: 0, closed: false };
  try { localStorage.removeItem('pcU20Closed'); } catch (e) {}
  var css = document.createElement('style'); css.id = 'pcUiFix79';
  css.textContent = [
    'body.u20 #u20r{position:fixed!important;top:4px!important;right:160px!important;bottom:auto!important;left:auto!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;grid-template-columns:none!important;justify-items:initial!important;align-content:initial!important;gap:5px!important;padding:6px 8px!important;border-radius:18px!important;z-index:15!important;transform:none!important}',
    'body.u20 #u20r.pcClosed{display:none!important}',
    '#u20r .u20r-row{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:5px!important}',
    '#u20r .u20rb{border-radius:50%!important;flex:none!important}',
    '#pcU20Toggle{display:none!important}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);
  var WANT = { top: '4px', right: '160px', bottom: 'auto', left: 'auto' };
  function enforce(el) {
    var dirty = false;
    for (var k in WANT) {
      if (el.style.getPropertyValue(k) !== WANT[k] || el.style.getPropertyPriority(k) !== 'important') {
        el.style.setProperty(k, WANT[k], 'important'); dirty = true;
      }
    }
    if (el.classList.contains('pcClosed') !== V79.closed) {
      el.classList.toggle('pcClosed', V79.closed); dirty = true;
    }
    if (dirty) V79.enforced++;
  }
  var hooked = null;
  function hook() {
    var el = document.getElementById('u20r');
    if (!el) return;
    if (hooked !== el) {
      hooked = el;
      try {
        new MutationObserver(function () { enforce(el); })
          .observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
      } catch (e) {}
    }
    enforce(el);
    var tg = document.getElementById('pcU20Toggle');
    if (tg && tg.style.display !== 'none') tg.style.display = 'none';
  }
  /* Nut le do MOD bom thang vao #u20r (Giang Ho/Suu Tam/Save/Bang
     Hoi/Chien thuat/Cap nhat) xep lai thanh hang 3 nut tron nhu
     cum goc, board khong keo dai che tracker. Chi gom khi con
     nut truc tiep, cac poller bom nut deu check id nen khong
     bom trung sau khi doi cho. */
  function regroup(el) {
    var direct = [];
    for (var i = 0; i < el.children.length; i++) {
      var c = el.children[i];
      if (c.tagName === 'BUTTON') direct.push(c);
    }
    /* game dung lai #u20r dinh ky: nut bi xoa de lai hang rong,
       poller bom lai nut truc tiep. Don hang rong + tai dung
       hang chua du 3 nut, khong de board dai dan/nhap nhay. */
    var rows = el.querySelectorAll('.u20r-row');
    for (var j = rows.length - 1; j >= 0; j--) {
      if (!rows[j].querySelector('button')) rows[j].remove();
    }
    if (!direct.length) return;
    direct.sort(function (a, b) { return (b.id === 'u20guild') - (a.id === 'u20guild'); });
    direct.forEach(function (b) {
      var target = null, rs = el.querySelectorAll('.u20r-row');
      for (var k = 0; k < rs.length; k++) {
        if (rs[k].querySelectorAll('button').length < 3) { target = rs[k]; break; }
      }
      if (!target) { target = document.createElement('div'); target.className = 'u20r-row'; el.appendChild(target); }
      target.appendChild(b);
    });
    V79.regrouped = (V79.regrouped || 0) + direct.length;
  }
  var hook0 = hook, regroupHooked = null;
  hook = function () {
    hook0();
    var el = document.getElementById('u20r');
    if (!el) return;
    if (regroupHooked !== el) {
      regroupHooked = el;
      try {
        new MutationObserver(function () { regroup(el); })
          .observe(el, { childList: true });
      } catch (e) {}
    }
    regroup(el);
  };
  hook(); setInterval(hook, 1200);
  /* Cai Hoat dong: nut cum goc (#u20act, title Su Gia Hoat Dong)
     va icon Hoat dong thanh duoi phai mo panel Su Gia Hoat Dong
     goc actModal() (tab Pho ban/Tong Kim/Phong Hoa/Di thuyen/
     Thap/...), khong mo Chi nam nhiem vu nhu v77 cuop click.
     Capture o window chay truoc handler v77 tren nut. */
  window.addEventListener('click', function (ev) {
    var t = ev.target;
    var btn = t && t.closest ? t.closest('#u20act,#actBtn') : null;
    if (!btn) return;
    ev.preventDefault(); ev.stopPropagation();
    if (typeof actModal === 'function') actModal();
    else if (typeof u20Open === 'function') u20Open('quest', 'dt');
  }, true);
  /* Nut Chung: bat/tat board goc phai tren + sheet chung.
     Capture o window de thay handler v77 (v77 toggle pcClosed
     theo trang thai cu, observer se keo nguoc gay nhap nhay). */
  window.addEventListener('click', function (ev) {
    var t = ev.target;
    var btn = t && t.closest ? t.closest('#pcChungBtn') : null;
    if (!btn) return;
    ev.preventDefault(); ev.stopPropagation();
    V79.closed = !V79.closed;
    var bd = document.getElementById('u20r');
    if (bd) enforce(bd);
    var sh = document.getElementById('minhudSheet');
    if (sh) sh.style.display = (sh.style.display === 'none' || !sh.style.display) ? 'block' : 'none';
  }, true);
  V79.hook = hook;
})();

/* ===== v80 (1.4.169) — Thanh 18/12 10:57: bo Hoat dong + Chung
   khoi thanh icon duoi phai (giu cum nut tron goc phai tren),
   hanh trang sua lai y ban goc vua man khong cuon, het mat o.
   - actBtn/pcChungBtn giu trong DOM nhung display:none !important:
     interval v77/v78 chi ghi inline display='' (khong important)
     nen khong keo lai duoc, khong nhap nhay, khong bom trung.
   - Hanh trang mat o: .u2bag bi theme khoa flex 0 0 244px trong
     khi luoi 10 cot 467px -> cot phai bi cat, khung 540px trong
     rong. Nay khung om dung luoi 10x44, .u2bag gian het khung,
     tien + nut cung be ngang luoi, khong cuon ngang/doc. */
(function () {
  'use strict';
  if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
  var V80 = window.__v80 = { hidden: 0 };
  var css = document.createElement('style'); css.id = 'pcUiFix80';
  css.textContent = [
    '#u20menu #actBtn,#u20menu #pcChungBtn{display:none!important}',
    'body.u20.u2bagon #u2bagw,body.u2s.u2bagon #u2bagw{width:512px!important;max-width:calc(100vw - 16px)!important;right:8px!important;left:auto!important;top:56px!important;max-height:calc(100vh - 64px)!important;overflow:hidden!important;box-sizing:border-box!important}',
    'body.u20.u2bagon.u2rxon #u2bagw,body.u2s.u2bagon.u2rxon #u2bagw{width:min(1024px,calc(100vw - 16px))!important}',
    '#u2bagw .u2bagrow{display:flex!important;gap:10px!important;width:100%!important;box-sizing:border-box!important}',
    '#u2bagw .u2bagrow>.u2bag,#u2bagw .u2bag{flex:1 1 auto!important;width:auto!important;min-width:0!important;max-width:none!important;overflow:hidden!important;box-sizing:border-box!important}',
    '#u2bagw #t-inv{padding:6px 8px 10px!important;overflow:hidden!important;box-sizing:border-box!important}',
    'body.u20.u2bagon #u2bagw .invgrid,body.u2s.u2bagon #u2bagw .invgrid,#u2bagw .invgrid{display:grid!important;grid-template-columns:repeat(10,44px)!important;gap:3px!important;width:467px!important;max-width:467px!important;margin:4px auto!important;justify-content:center!important;overflow:hidden!important}',
    '#u2bagw .invgrid .it{width:44px!important;height:44px!important;display:grid!important;place-items:center!important;box-sizing:border-box!important}',
    '#u2bagw .invgrid .it.empty{display:block!important}',
    '#u2bagw .u2money,#u2bagw #u2invB,#u2bagw #u2invB2{width:467px!important;max-width:100%!important;margin-left:auto!important;margin-right:auto!important;box-sizing:border-box!important}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);
  function tick() {
    ['actBtn', 'pcChungBtn'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b && b.getAttribute('aria-hidden') !== 'true') {
        b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1; V80.hidden++;
      }
    });
    var bd = document.getElementById('u20r');
    if (bd && bd.classList.contains('pcClosed') && window.__v79) window.__v79.closed = false;
  }
  tick(); setInterval(tick, 1200); V80.tick = tick;

  /* Phi phong bot chua hien (Thanh 18/12 11:00): rows.mantle=10
     da dung nhung sprite tong hop cache theo look.key cu (nap
     truoc khi cape san sang) nen cape khong lo ra; hao quang
     phi phong engine chi ve cho hero. Nay: boc lai jxBuildLook
     ep mantle=10 + doi key de ve lai, xoa cache bot 1 lan, boc
     drawAiBot ve hao quang Vo Cuc duoi chan bot nhu hero. */
  function wrapCape80() {
    try {
      if (typeof jxBuildLook === 'function' && !jxBuildLook.__v80) {
        var origLook = jxBuildLook;
        var wrappedLook = function (sex, spec, riding) {
          spec = spec || {}; spec.pp = 10;
          spec.reborn = Math.max(spec.reborn || 0, 50);
          var look = origLook(sex, spec, riding);
          if (look && look.rows) {
            look.rows.mantle = 10;
            if (look.key && look.key.indexOf('|cape80') < 0) look.key += '|cape80';
          }
          return look;
        };
        wrappedLook.__v80 = true; wrappedLook.__v77 = true;
        window.jxBuildLook = wrappedLook;
        try { jxBuildLook = wrappedLook; } catch (e) {}
        V80.capeWrapped = true;
      }
      if (typeof drawAiBot === 'function' && !drawAiBot.__v80) {
        var origDraw = drawAiBot;
        var wrappedDraw = function (ctx, bot) {
          if (bot && !bot._cape80) {
            bot._cape80 = 1; bot._lookCache = null; V80.capeCleared = (V80.capeCleared || 0) + 1;
          }
          /* v85: bo hao quang vang quanh bot (Thanh 18/12), giu phi phong */
          return origDraw(ctx, bot);
        };
        wrappedDraw.__v80 = true;
        window.drawAiBot = wrappedDraw;
        try { drawAiBot = wrappedDraw; } catch (e) {}
      }
    } catch (e) {}
  }
  wrapCape80(); setInterval(wrapCape80, 1500);
})();

/* ===== v81 (1.4.170) — Thanh 18/12 11:14-11:18: bot van ket Ba
   Lang rat nhieu, them bat/tat bang chien, bot chua hien phi
   phong nhu minh, tay tuy kinh van dung 1 lan 1 cuon.
   Root causes: (1) pc60keep khong du 59 (phan bo phai lech) thi
   pc60 return mai, roster PC o lai 100 bot + rush 44; scheduler
   engine keo zone town ve 24 moi 20s, quota v78 2.5s moi rut.
   (2) Bang chien da co S.guildWar trong bang Bang Hoi nhung nut
   bi disable khi chua chon phe + kho thay. (3) rows.mantle=10
   nhung lop cape bi than/ngua che, hao quang chi theo tier hero.
   (4) Wrap u2BagUse chua du: modal dung thang bookUse. */
(function () {
  'use strict';
  var V81 = window.__v81 = { town: 0, departed: 0, cape: 0, aura: 0, book: 0 };
  function warOn() { try { return !S || S.guildWar !== 0; } catch (e) { return true; } }
  V81.warOn = warOn;

  /* ---- v82: Bat/tat bang chien TRONG bang Bang Hoi (Thanh
     18/12 11:31: "bang chien bat tat trong bang hoi", "bo cai
     kia di", "go bo giao dich luon"). Khong con nut tron o cum
     goc phai tren; thanh bat/tat nam tren dau #ghBox trong
     #ghPanel, hien o moi tab Bang Hoi, luon bam duoc (nut cu
     trong guild.js bi disable khi chua chon phe + nam sau).
     Nut Giao Dich trong #u20r bi go bo. ---- */
  function warToggle82() {
    if (typeof S === 'undefined' || !S) return;
    S.guildWar = warOn() ? 0 : 1;
    if (!S.guildWar) {
      try {
        if (typeof R !== 'undefined' && R) {
          R._gbRush = 0;
          (R.aiBotsActive || []).forEach(function (bot) {
            if (!bot) return;
            bot._warHostile = 0; bot._warTarget = null;
            if (!bot._grudgeHostile && !bot._revenge) { bot.hostile = false; bot.pkMode = 0; }
            if (bot.target && (bot.target.type === 'hero' || bot.target.type === 'bot')) bot.target = null;
          });
        }
      } catch (e) {}
    }
    try { if (typeof save === 'function') save(); } catch (e) {}
    try { if (typeof toast === 'function') toast(S.guildWar ? '⚔️ Bang Chiến: ĐANG BẬT' : '🕊️ Bang Chiến: ĐÃ TẮT'); } catch (e) {}
    warBtnTick();
  }
  function warBtnTick() {
    if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return; /* v88: bang chien/giao dich chi PC */
    try {
      /* bo nut bang chien o cum goc phai tren + nut Giao Dich */
      var old = document.getElementById('v81WarBtn');
      if (old) old.remove();
      var bd = document.getElementById('u20r');
      if (bd) bd.querySelectorAll('button').forEach(function (b) {
        var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.replace(/[^A-Za-z\u00C0-\u1EF9]/g, '') === 'GiaoDịch') b.remove();
      });
      /* thanh bat/tat trong bang Bang Hoi */
      var box = document.getElementById('ghBox');
      if (!box) return;
      var bar = document.getElementById('v82WarBar');
      if (!bar) {
        bar = document.createElement('div'); bar.id = 'v82WarBar';
        bar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 0 8px;padding:8px 12px;border:1px solid #8a6d2f;border-radius:10px;background:rgba(75,52,16,.35)';
        bar.innerHTML = '<b id="v82WarLbl" style="font-size:14px"></b>' +
          '<button id="v82WarBtn" type="button" style="padding:8px 16px;font-weight:800;border-radius:8px;border:1px solid #d49b35;background:#7f1d1d;color:#fff;cursor:pointer"></button>';
        box.insertBefore(bar, box.firstChild);
        bar.querySelector('#v82WarBtn').addEventListener('click', function (ev) {
          ev.preventDefault(); ev.stopPropagation(); warToggle82();
        }, true);
      }
      var on = warOn();
      var lbl = bar.querySelector('#v82WarLbl'), btn = bar.querySelector('#v82WarBtn');
      var lt = on ? '⚔️ Bang Chiến: ĐANG BẬT' : '🕊️ Bang Chiến: ĐÃ TẮT';
      if (lbl.textContent !== lt) { lbl.textContent = lt; lbl.style.color = on ? '#f87171' : '#94a3b8'; }
      var bt = on ? '🕊️ Tắt Bang Chiến' : '⚔️ Bật Bang Chiến';
      if (btn.textContent !== bt) btn.textContent = bt;
      btn.style.background = on ? '#7f1d1d' : '#14532d';
      bar.style.borderColor = on ? '#ef4444' : '#8a6d2f';
      /* an nut trung lap trong the cu (giu trang thai + checkbox) */
      box.querySelectorAll('button[data-act="warToggle"]').forEach(function (b) {
        if (b.style.display !== 'none') b.style.display = 'none';
      });
      V81.warInGuild = true;
    } catch (e) {}
  }
  warBtnTick(); setInterval(warBtnTick, 600);

  /* ---- Roster PC tran 59 ke ca khi phan bo phai lech ---- */
  function rosterTick() {
    try {
      if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
      if (typeof S === 'undefined' || !S || !S.fac || !Array.isArray(S.aiBots)) return;
      if (S.aiBots.length <= 59) { V81.roster = S.aiBots.length; return; }
      function score(e) { return (e.lvl || 0) + (e.reborn || 0) * 20 + (e.gearTier || 0) * 5; }
      var keep = [];
      if (Array.isArray(S.pc60keep) && S.pc60keep.length === 59) {
        var ks = {}; S.pc60keep.forEach(function (id) { ks[id] = 1; });
        keep = S.aiBots.filter(function (e) { return e && ks[e.id]; });
      }
      if (keep.length !== 59) {
        var byFac = {};
        S.aiBots.forEach(function (e) { if (e && e.fac) (byFac[e.fac] = byFac[e.fac] || []).push(e); });
        keep = [];
        Object.keys(byFac).forEach(function (fac) {
          byFac[fac].slice().sort(function (a, b) { return score(b) - score(a); })
            .slice(0, fac === S.fac ? 3 : 4).forEach(function (e) { keep.push(e); });
        });
        if (keep.length > 59) keep = keep.slice().sort(function (a, b) { return score(b) - score(a); }).slice(0, 59);
        if (keep.length < 59) {
          var have = {}; keep.forEach(function (e) { have[e.id] = 1; });
          S.aiBots.slice().sort(function (a, b) { return score(b) - score(a); })
            .forEach(function (e) { if (keep.length < 59 && e && !have[e.id]) { keep.push(e); have[e.id] = 1; } });
        }
        S.pc60keep = keep.map(function (e) { return e.id; });
      }
      var keepSet = {}; keep.forEach(function (e) { keepSet[e.id] = 1; });
      S.aiBots = S.aiBots.filter(function (e) { return e && keepSet[e.id]; });
      try {
        var defs = (typeof AI_BOT_DEFS !== 'undefined') ? AI_BOT_DEFS : window.AI_BOT_DEFS;
        if (Array.isArray(defs)) for (var di = defs.length - 1; di >= 0; di--)
          if (!defs[di] || !keepSet[defs[di].id]) defs.splice(di, 1);
      } catch (e) {}
      if (typeof R !== 'undefined' && R && Array.isArray(R.aiBotsActive))
        R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && keepSet[b.id]; });
      V81.roster = S.aiBots.length;
      try { if (typeof save === 'function') save(); } catch (e) {}
    } catch (e) {}
  }

  /* ---- Bot tan khoi Ba Lang: thanh giu 6, con lai bai luyen cap ---- */
  function zoneTick81() {
    if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
    try {
      rosterTick();
      if (typeof S === 'undefined' || !S || !S.fac || !Array.isArray(S.aiBots)) return;
      if (typeof R !== 'undefined' && R && (R.dg || R.tk || R.tkBattle || R.phBattle || R.arenaMatch)) return;
      var bossRush = typeof R !== 'undefined' && R && R._gbRush; /* v85 */
      var entries = S.aiBots.filter(function (e) { return e && e.id; });
      if (!entries.length) return;
      /* roster tran 59: lop khac bom lai 96, cat ngay theo pc60keep */
      if ((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') && entries.length > 59 && Array.isArray(S.pc60keep) && S.pc60keep.length === 59) {
        var ks84 = {}; S.pc60keep.forEach(function (id) { ks84[id] = 1; });
        var kept84 = entries.filter(function (e) { return ks84[e.id]; });
        if (kept84.length === 59) {
          S.aiBots = kept84; entries = kept84;
          try {
            var defs84 = (typeof AI_BOT_DEFS !== 'undefined') ? AI_BOT_DEFS : window.AI_BOT_DEFS;
            if (Array.isArray(defs84)) for (var di84 = defs84.length - 1; di84 >= 0; di84--)
              if (!defs84[di84] || !ks84[defs84[di84].id]) defs84.splice(di84, 1);
          } catch (e) {}
          if (Array.isArray(R.aiBotsActive))
            R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && ks84[b.id]; });
        }
      }
      var maxField = Math.min(12, Math.max(6, S.stage || 1));
      var sorted = entries.slice().sort(function (a, b) { return String(a.id) < String(b.id) ? -1 : 1; });
      var n = sorted.length, townN = Math.min((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') ? 6 : 8, n);
      var offset = Math.floor(Date.now() / 180000) % n;
      var townIds = {};
      for (var k = 0; k < townN; k++) townIds[sorted[(offset + k) % n].id] = 1;
      sorted.forEach(function (e, idx) {
        var want = townIds[e.id] ? 'town' : 'stage_' + (1 + (idx % maxField));
        if (!bossRush && e.zone !== want) { e.zone = want; e.homeZone = null; }
        e._act71 = townIds[e.id] ? 'quest' : 'grind';
        if (e.nextZoneT != null && typeof R !== 'undefined' && R && R._botGameT != null)
          e.nextZoneT = Math.max(e.nextZoneT, R._botGameT + 240);
      });
      V81.zones = {};
      entries.forEach(function (e) { V81.zones[e.zone] = (V81.zones[e.zone] || 0) + 1; });
      if (!bossRush && typeof R !== 'undefined' && R && R.town && Array.isArray(R.aiBotsActive)) {
        var active = R.aiBotsActive.filter(function (b) { return b && !b.removed && b.hp > 0 && !b._party && !b.hostile; });
        active.sort(function (a, b) { return (townIds[b.id] ? 1 : 0) - (townIds[a.id] ? 1 : 0); });
        V81.town = Math.min(active.length, (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') ? 6 : 8);
        var cap81 = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') ? 6 : 8;
        if (active.length > cap81) {
          var excess = {};
          active.slice(cap81).forEach(function (bot) { excess[bot.id] = 1; bot.removed = true; V81.departed++; });
          R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && !excess[b.id]; });
        }
      }
    } catch (e) {}
  }
  zoneTick81(); setInterval(zoneTick81, 700);
  V81.zoneTick = zoneTick81;

  /* ---- Phi phong Vo Cuc ve truc tiep lop cape goc + hao quang ---- */
  function capeUrl(bot) {
    var sx = bot.sex ? 'f' : 'm';
    var act = bot.act || 'st', code;
    if (bot.mounted !== false) code = act === 'run' ? 'hr01' : (act === 'at' ? 'ha01' : 'ha01');
    else code = act === 'run' ? 'rn01' : (act === 'at' ? 'at01' : 'st03');
    var prefix = sx === 'f' ? 'pifeng10_' : '20100607010_';
    return 'spr/jxchar/' + sx + '/' + prefix + code + '.spr';
  }
  function drawCape81(ctx, bot) {
    try {
      var t = performance.now() / 1000 + (bot.x % 7);
      var pulse = 0.5 + 0.5 * Math.sin(t * 3.5);
      /* v85: bo hao quang vang, chi ve lop cape goc */
      var pack = window.JXSPR && window.JXSPR.pack;
      if (pack && pack.drawSheet) {
        var url = capeUrl(bot);
        if (pack.loadSheet && !bot._capeLoad81) { bot._capeLoad81 = url; try { pack.loadSheet(url); } catch (e) {} }
        var sh = pack.getSheet ? pack.getSheet(url) : null;
        var per = sh && sh.per ? sh.per : 8;
        var frame = Math.floor(t * 8) % per;
        var scale = (typeof HERO_SCALE !== 'undefined' ? HERO_SCALE : 0.9) * 0.9 * 0.6;
        if (pack.drawSheet(ctx, url, { dir: bot.dir || 0, frame: frame, per: per, x: bot.x, y: bot.y, scale: scale, cx: 160, cy: 202 })) V81.cape++;
      }
    } catch (e) {}
  }
  function wrapDraw81() {
    if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
      try {
      if (typeof drawAiBot !== 'function' || drawAiBot.__v81) return;
      var orig = drawAiBot;
      var wrapped = function (ctx, bot) {
        if (bot && !bot.removed && bot.hp > 0) {
          if (!bot._cape81) { bot._cape81 = 1; bot._lookCache = null; }
          drawCape81(ctx, bot);
        }
        return orig(ctx, bot);
      };
      wrapped.__v81 = true;
      window.drawAiBot = wrapped;
      try { drawAiBot = wrapped; } catch (e) {}
    } catch (e) {}
  }
  wrapDraw81(); setInterval(wrapDraw81, 1200);

  /* ---- Sach ttk/vlmt: dung mac dinh an 100 o moi duong bam ---- */
  function wrapBook81() {
    if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
      try {
      if (typeof bookUse === 'function' && !bookUse.__v81) {
        var origBook = bookUse;
        var wrappedBook = function (key) {
          if ((key === 'ttk' || key === 'vlmt') && !window.__v81bookGuard &&
              typeof window.__useBook100 === 'function') {
            window.__v81bookGuard = true; V81.book++;
            try { return window.__useBook100(key); }
            finally { window.__v81bookGuard = false; }
          }
          return origBook.apply(null, arguments);
        };
        wrappedBook.__v81 = true;
        window.bookUse = wrappedBook;
        try { bookUse = wrappedBook; } catch (e) {}
      }
      if (typeof u2BagUse === 'function' && !u2BagUse.__v81) {
        var origBag = u2BagUse;
        var wrappedBag = function (key) {
          if ((key === 'ttk' || key === 'vlmt') && !window.__v81bookGuard &&
              typeof window.__useBook100 === 'function') {
            window.__v81bookGuard = true; V81.book++;
            try { return window.__useBook100(key); }
            finally { window.__v81bookGuard = false; }
          }
          return origBag.apply(null, arguments);
        };
        wrappedBag.__v81 = true;
        window.u2BagUse = wrappedBag;
        try { u2BagUse = wrappedBag; } catch (e) {}
      }
    } catch (e) {}
  }
  wrapBook81(); setInterval(wrapBook81, 800);

  /* ---- Bo khung Ba Lang/Cua hang/KTC/Kho chung/Tro lai bai ---- */
  function hideTop81() {
    if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return;
    try {
      var names = ['Ba Lăng huyện', 'Cửa hàng', 'Kỳ Trân Các', 'Kho chung', 'Trở lại bãi'];
      document.querySelectorAll('button,select,div,span,a').forEach(function (b) {
        var t = (b.textContent || '').trim().replace(/\s+/g, ' ');
        if (names.indexOf(t) >= 0 && b.id !== 'v81WarBtn' && b.children.length === 0) {
          b.style.setProperty('display', 'none', 'important');
          b.setAttribute('aria-hidden', 'true');
        }
      });
    } catch (e) {}
  }
  hideTop81(); setInterval(hideTop81, 900);
})();

/* ===== v84 (1.4.173) — Thanh 18/12 11:49-11:50:
   (1) Modal Tay Tuy Kinh x72 tren PC van nut "Dung 1", khong thay
       nut x100: wrap bookUse/u2BagUse + nut phu miUse100 chua du
       tren duong that. Nay doi thang nhan nut chinh thanh
       "Dung 100", chan click capture-phase, goi __useBook100
       dung mot lan (khoa guard chong de quy an >100), an nut
       miUse100 trung lap. Ca ttk lan vlmt, an min(100, co)
       dung o tran (use100 tu dung khi khong tru sach nua).
   (2) Bot van cum o Ba Lang: thanh giu toi da 4 bot active
       (khong party/hostile), thua go ngay; 4 bot o lai duoc
       gan diem den tach xa nhau (dest77/dest76) khi cum lai.
       Entry zone: 4 town luan phien, con lai stage luyen cap.
   (3) "bot dung danh hoi dong, muon thi solo 1vs1": moi luc chi
       MOT bot hostile duoc target/danh hero (moi map thuong:
       thanh/bai/nhiem vu/boss zone), ke ca bang cua challenger
       cung khong duoc vao phu. Bot khac bi go hostile/pkMode/
       target hero lien tuc (engine/guild/social co the re-aggro
       moi 500-1000ms, lop nay quet 120ms) va day ra diem cho
       cach hero. Challenger khoa toi khi chet/chay/mat hostile
       >3s/xa >950px moi toi luot ke tiep. Bang Chien TAT = 0.
       Khong dung party, TK/arena/pho ban (dau doi), DUEL solo. */
(function () {
  'use strict';
  var V84 = window.__v84 = { book: 0, relabel: 0, town: 0, departed: 0,
    spread: 0, soloHeld: 0, champion: null, attackers: 0, maxAttackers: 0 };
  if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return; /* v88 rollback mobile: solo/book/town4 chi PC */
  function warOn84() { try { return !S || S.guildWar !== 0; } catch (e) { return true; } }

  /* ---------- (1) Sach ttk/vlmt: nut chinh "Dung 100" ---------- */
  function bookKeyOf(el) {
    var n = el;
    for (var i = 0; i < 8 && n; i++) {
      var t = n.textContent || '';
      if (t.indexOf('Tẩy Tủy Kinh') >= 0) return 'ttk';
      if (t.indexOf('Võ Lâm Mật Tịch') >= 0) return 'vlmt';
      n = n.parentElement;
    }
    var m = document.getElementById('modal');
    if (m && m.offsetParent !== null) {
      var mt = m.textContent || '';
      if (mt.indexOf('Tẩy Tủy Kinh') >= 0) return 'ttk';
      if (mt.indexOf('Võ Lâm Mật Tịch') >= 0) return 'vlmt';
    }
    return null;
  }
  function bookTick() {
    try {
      var dup = document.getElementById('miUse100');
      if (dup && dup.style.display !== 'none') dup.style.display = 'none';
      document.querySelectorAll('button').forEach(function (b) {
        if (b.id === 'miUse100') return;
        var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
        if (!/^Dùng(\s*(1|100|×\s*100))?$/.test(t) && b.id !== 'miUse') return;
        if (b.offsetParent === null && b.id !== 'miX') return;
        var key = bookKeyOf(b);
        if (!key) return;
        b.__v84bookKey = key;
        if (t !== 'Dùng 100') { b.textContent = 'Dùng 100'; V84.relabel++; }
        b.title = 'Ăn tối đa 100 cuốn một lần';
      });
    } catch (e) {}
  }
  document.addEventListener('click', function (ev) {
    try {
      var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!b) return;
      var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
      var key = b.__v84bookKey || ((/^Dùng(\s*(1|100|×\s*100))?$/.test(t) || b.id === 'miUse') ? bookKeyOf(b) : null);
      if (!key || b.id === 'miUse100') return;
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      if (window.__v84bookGuard || typeof window.__useBook100 !== 'function') return;
      window.__v84bookGuard = true;
      var prevGuard = window.__v81bookGuard;
      window.__v81bookGuard = true; /* use100 goi bookUse: khong de wrap v81 an them 100 nua */
      V84.book++; V84.bookKey = key;
      try { window.__useBook100(key); }
      finally { window.__v81bookGuard = prevGuard; window.__v84bookGuard = false; }
      setTimeout(bookTick, 60); setTimeout(bookTick, 350);
    } catch (e) {}
  }, true);
  bookTick(); setInterval(bookTick, 250);
  V84.bookTick = bookTick;

  /* ---------- dung chung: snap diem den ---------- */
  function snap84(x, y) {
    try { if (typeof inWorld === 'function') { var p = inWorld(x, y); x = p[0]; y = p[1]; } } catch (e) {}
    try { if (typeof obsWalk === 'function' && !obsWalk(x, y) && typeof obsSnap === 'function') { var q = obsSnap(x, y); x = q[0]; y = q[1]; } } catch (e) {}
    return [x, y];
  }
  function assignDest84(bot, x, y) {
    var p = snap84(x, y), path = null;
    try { if (typeof obsPath === 'function') path = obsPath(bot.x, bot.y, p[0], p[1]); } catch (e) {}
    bot._dest77 = { x: p[0], y: p[1], path: path, pi: 0, pauseUntil: 0 };
    bot._dest76 = { x: p[0], y: p[1], path: path, pi: 0, pauseUntil: 0 };
    bot.campX = p[0]; bot.campY = p[1];
    bot.wanderX = p[0]; bot.wanderY = p[1]; bot.wanderT = 30;
    bot._stuck77 = { x: bot.x, y: bot.y, t: Date.now() };
    return p;
  }

  /* ---------- (3) Solo 1vs1: chi mot challenger danh hero ---------- */
  var champId = null, champSeen = 0;
  function wantsHero(bot) {
    return !!(bot && (bot.hostile || (bot.target && bot.target.type === 'hero')));
  }
  function holdOff84(bot, idx) {
    var was = wantsHero(bot);
    bot.hostile = false;
    if (!bot._warTarget) bot.pkMode = 0;
    if (bot.target && bot.target.type === 'hero') bot.target = null;
    bot._solo84Hold = Date.now();
    if (typeof bot.aiTimer === 'number' && bot.aiTimer < 0.4) bot.aiTimer = 0.4;
    if (was) V84.soloHeld++;
    /* day ra diem cho cach hero, walker v77 se tu di toi do */
    try {
      if (typeof H !== 'undefined' && H && Math.hypot(bot.x - H.x, bot.y - H.y) < 420 &&
          Date.now() - (bot._solo84DestT || 0) > 6000) {
        bot._solo84DestT = Date.now();
        var ang = Math.atan2(bot.y - H.y, bot.x - H.x) + (idx % 5 - 2) * 0.55;
        assignDest84(bot, H.x + Math.cos(ang) * 560, H.y + Math.sin(ang) * 560 * 0.78);
      }
    } catch (e) {}
  }
  function soloTick() {
    try {
      if (typeof R === 'undefined' || !R || !Array.isArray(R.aiBotsActive)) return;
      if (R.tk || R.tkBattle || R.phBattle || R.arenaMatch || R.dg) return;
      try { if (typeof DUEL !== 'undefined' && DUEL && DUEL.active) return; } catch (e) {}
      /* v85: vung boss = bang chien, solo 1vs1 khong keo bot khoi boss */
      try {
        var bs85 = [];
        if (R.goldBoss && R.goldBoss.hp > 0) bs85.push(R.goldBoss);
        (R.enemies || []).forEach(function (en) { if (en && (en.goldBoss || en.isWb16 || en.guildBoss) && en.hp > 0 && !en.dead) bs85.push(en); });
        for (var bi85 = 0; bi85 < bs85.length; bi85++)
          if (typeof H === 'undefined' || !H || Math.hypot(H.x - bs85[bi85].x, H.y - bs85[bi85].y) <= 1100) return;
      } catch (e) {}
      var now = Date.now();
      var active = R.aiBotsActive.filter(function (b) {
        return b && !b.removed && b.hp > 0 && !b._party;
      });
      if (!warOn84()) {
        champId = null; V84.champion = null; V84.attackers = 0;
        active.forEach(function (bot, i) { if (wantsHero(bot)) holdOff84(bot, i); });
        return;
      }
      var champ = null;
      if (champId != null) {
        champ = active.filter(function (b) { return b.id === champId; })[0] || null;
        if (champ) {
          var far = false;
          try { far = typeof H !== 'undefined' && H && Math.hypot(champ.x - H.x, champ.y - H.y) > 950; } catch (e) {}
          if (champ.fleeing || champ.departing || far) champ = null;
          else if (wantsHero(champ)) champSeen = now;
          else if (now - champSeen > 3000) champ = null; /* tran da ket thuc */
        }
        if (!champ) champId = null;
      }
      if (!champ) {
        var cands = active.filter(function (b) { return wantsHero(b) && !b.fleeing; });
        if (cands.length) {
          cands.sort(function (a, b) {
            var da = 1e9, db = 1e9;
            try { da = Math.hypot(a.x - H.x, a.y - H.y); db = Math.hypot(b.x - H.x, b.y - H.y); } catch (e) {}
            return da - db;
          });
          champ = cands[0]; champId = champ.id; champSeen = now;
        }
      }
      var attackers = 0;
      active.forEach(function (bot, i) {
        if (champ && bot.id === champ.id) { if (wantsHero(bot)) attackers++; return; }
        if (wantsHero(bot)) holdOff84(bot, i);
      });
      V84.champion = champId; V84.attackers = attackers;
      if (attackers > V84.maxAttackers) V84.maxAttackers = attackers;
    } catch (e) {}
  }
  soloTick(); setInterval(soloTick, 90);
  V84.soloTick = soloTick;

  /* ---------- (2) Ba Lang: toi da 4 bot, tach xa nhau ---------- */
  function townTick84() {
    try {
      if (typeof S === 'undefined' || !S || !S.fac || !Array.isArray(S.aiBots)) return;
      if (typeof R === 'undefined' || !R) return;
      if (R.dg || R.tk || R.tkBattle || R.phBattle || R.arenaMatch) return;
      var bossRush = R._gbRush; /* v85 */
      var entries = S.aiBots.filter(function (e) { return e && e.id; });
      if (!entries.length) return;
      /* roster tran 59: lop khac bom lai 96, cat ngay theo pc60keep */
      if ((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') && entries.length > 59 && Array.isArray(S.pc60keep) && S.pc60keep.length === 59) {
        var ks84 = {}; S.pc60keep.forEach(function (id) { ks84[id] = 1; });
        var kept84 = entries.filter(function (e) { return ks84[e.id]; });
        if (kept84.length === 59) {
          S.aiBots = kept84; entries = kept84;
          try {
            var defs84 = (typeof AI_BOT_DEFS !== 'undefined') ? AI_BOT_DEFS : window.AI_BOT_DEFS;
            if (Array.isArray(defs84)) for (var di84 = defs84.length - 1; di84 >= 0; di84--)
              if (!defs84[di84] || !ks84[defs84[di84].id]) defs84.splice(di84, 1);
          } catch (e) {}
          if (Array.isArray(R.aiBotsActive))
            R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && ks84[b.id]; });
        }
      }
      var maxField = Math.min(12, Math.max(6, S.stage || 1));
      var sorted = entries.slice().sort(function (a, b) { return String(a.id) < String(b.id) ? -1 : 1; });
      var n = sorted.length, townN = Math.min((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') ? 4 : 8, n);
      var offset = Math.floor(Date.now() / 180000) % n;
      var townIds = {};
      for (var k = 0; k < townN; k++) townIds[sorted[(offset + k) % n].id] = 1;
      if (!bossRush) sorted.forEach(function (e, idx) {
        var want = townIds[e.id] ? 'town' : 'stage_' + (1 + (idx % maxField));
        if (e.zone !== want) { e.zone = want; e.homeZone = null; }
        e._act71 = townIds[e.id] ? 'quest' : 'grind';
        if (e._act71T) e._act71T = Date.now() + 240000;
        if (e.nextZoneT != null && R._botGameT != null)
          e.nextZoneT = Math.max(e.nextZoneT, R._botGameT + 240);
      });
      V84.zones = {};
      entries.forEach(function (e) { V84.zones[e.zone] = (V84.zones[e.zone] || 0) + 1; });
      V84.roster = entries.length;
      if (bossRush || !R.town || !Array.isArray(R.aiBotsActive)) return;
      var active = R.aiBotsActive.filter(function (b) {
        return b && !b.removed && b.hp > 0 && !b._party && !b.hostile;
      });
      active.sort(function (a, b) { return (townIds[b.id] ? 1 : 0) - (townIds[a.id] ? 1 : 0); });
      var cap84 = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765') ? 4 : 8;
      if (active.length > cap84) {
        var excess = {};
        active.slice(cap84).forEach(function (bot) {
          excess[bot.id] = 1; bot.removed = true; V84.departed++;
        });
        R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && !excess[b.id]; });
        active = active.slice(0, cap84);
      }
      V84.town = active.length;
      /* tach cum: bot nao dung gan bot khac <200px (hoac diem den
         gan nhau <260px) thi gan diem den vong tron cach xa */
      var cx, cy;
      try { if (typeof W !== 'undefined' && W && W.town && W.town.spawn) { cx = W.town.spawn[0]; cy = W.town.spawn[1]; } } catch (e) {}
      if (cx === undefined) { try { cx = H.x; cy = H.y; } catch (e) { return; } }
      var now = Date.now();
      active.forEach(function (bot, i) {
        var clustered = false;
        active.forEach(function (o) {
          if (o === bot) return;
          if (Math.hypot(bot.x - o.x, bot.y - o.y) < 200) clustered = true;
          if (bot._dest77 && o._dest77 &&
              Math.hypot(bot._dest77.x - o._dest77.x, bot._dest77.y - o._dest77.y) < 260) clustered = true;
        });
        if (!clustered && bot._dest77) return;
        if (now - (bot._spread84T || 0) < 6000 && bot._dest77) return;
        bot._spread84T = now;
        if (bot.target) bot.target = null;
        bot.departing = false; bot.fleeing = false;
        bot._spread84N = (bot._spread84N || 0) + 1;
        var ang = i * (Math.PI * 2 / Math.max(4, active.length)) + 0.6 + (bot._spread84N - 1) * 0.9;
        var rad = 620 + (i % 2) * 260;
        assignDest84(bot, cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.72);
        V84.spread++;
      });
      var minD = 1e9;
      for (var a = 0; a < active.length; a++) for (var b2 = a + 1; b2 < active.length; b2++)
        minD = Math.min(minD, Math.hypot(active[a].x - active[b2].x, active[a].y - active[b2].y));
      V84.townMinDist = active.length > 1 ? Math.round(minD) : null;
      V84.townPos = active.map(function (b) { return [Math.round(b.x), Math.round(b.y)]; });
    } catch (e) {}
  }
  townTick84(); setInterval(townTick84, 90);
  V84.townTick = townTick84;
})();

/* ===== v85 (1.4.174) — Thanh 18/12 12:42-12:44: bo hao quang
   vang quanh bot (giu phi phong); bot khong danh boss, khong
   thay xuat chieu. Root: solo 1vs1 + tran thanh 4 + tản cum keo
   bot khoi boss, FX Giam an chieu bot xa hero >380px. Fix: vung
   boss mien solo/tran thanh, khoa target boss cho bot tren san,
   FX bot danh boss hien day du. ===== */
(function () {
  'use strict';
  var V85 = window.__v85 = { boss: 0, driven: 0, casts: 0 };
  if (!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port)==='8765')) return; /* v88: boss drive chi PC, mobile ve cu */
  function findBoss() {
    try {
      if (typeof R === 'undefined' || !R) return null;
      if (R.goldBoss && R.goldBoss.hp > 0 && !R.goldBoss.dead) return R.goldBoss;
      var list = R.enemies || [];
      for (var i = 0; i < list.length; i++) {
        var en = list[i];
        if (en && (en.goldBoss || en.isWb16 || en.guildBoss) && en.hp > 0 && !en.dead) return en;
      }
    } catch (e) {}
    return null;
  }
  V85.findBoss = findBoss;
  function bossTick() {
    try {
      var boss = findBoss();
      if (!boss) return;
      if (typeof H !== 'undefined' && H && Math.hypot(H.x - boss.x, H.y - boss.y) > 1400) return;
      R._gbRush = 1; V85.boss++;
      (R.aiBotsActive || []).forEach(function (bot) {
        if (!bot || bot.removed || bot.hp <= 0 || bot.fleeing) return;
        if (Math.hypot(bot.x - boss.x, bot.y - boss.y) > 1300) return;
        if (bot.hostile && bot.target && bot.target.type === 'hero') return; /* dang solo/PK hero */
        bot._dest77 = null; bot._dest76 = null;
        bot.departing = false; bot.wanderT = 0;
        bot.target = { type: 'monster', ent: boss, x: boss.x, y: boss.y };
        if (typeof bot.aiTimer === 'number' && bot.aiTimer > 0.15) bot.aiTimer = 0.15;
        V85.driven++;
      });
    } catch (e) {}
  }
  bossTick(); setInterval(bossTick, 400);
  V85.bossTick = bossTick;
})();

/* ===== v88 rollback mobile ve truoc dot sua PC (1.4.166): PC layers
   gated port 8765; mobile chi don save bi tran (roster 44,
   xoa pc60keep, hien lai nut KTC/Kho chung), khong doi hanh vi cu */
(function () {
  'use strict';
  var isPc = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port) === '8765';
  if (isPc) return;
  var V = window.__v87mob = { roster: 0, town: 0, unhidden: 0 };
  function tick() {
    try {
      /* hien lai nut bi hideTop81 an tren mobile */
      var names = ['Ba Lăng huyện', 'Cửa hàng', 'Kỳ Trân Các', 'Kho chung', 'Trở lại bãi'];
      document.querySelectorAll('button,select,div,span,a').forEach(function (b) {
        var t = (b.textContent || '').trim().replace(/\s+/g, ' ');
        if (names.indexOf(t) >= 0 && b.children.length === 0 && b.style.display === 'none') {
          b.style.removeProperty('display'); b.removeAttribute('aria-hidden'); V.unhidden++;
        }
      });
      if (typeof S === 'undefined' || !S || !Array.isArray(S.aiBots)) return;
      if (S.pc60keep) delete S.pc60keep;
      if (S.aiBots.length > 44) {
        var keep = null;
        if (Array.isArray(S.guildV59keep) && S.guildV59keep.length === 44) {
          var ks = {}; S.guildV59keep.forEach(function (id) { ks[id] = 1; });
          keep = S.aiBots.filter(function (e) { return e && ks[e.id]; });
          if (keep.length !== 44) keep = null;
        }
        if (!keep) {
          var byFac = {};
          S.aiBots.forEach(function (e) { if (e && e.fac) (byFac[e.fac] = byFac[e.fac] || []).push(e); });
          keep = [];
          Object.keys(byFac).forEach(function (fac) {
            byFac[fac].slice(0, fac === S.fac ? 2 : 3).forEach(function (e) { keep.push(e); });
          });
          if (keep.length > 44) keep = keep.slice(0, 44);
          if (keep.length === 44) S.guildV59keep = keep.map(function (e) { return e.id; });
        }
        if (keep && keep.length === 44) {
          var kset = {}; keep.forEach(function (e) { kset[e.id] = 1; });
          S.aiBots = keep;
          if (typeof R !== 'undefined' && R && Array.isArray(R.aiBotsActive))
            R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && kset[b.id]; });
          try { if (typeof save === 'function') save(); } catch (e) {}
        }
      }
      V.roster = S.aiBots.length;
    } catch (e) {}
  }
  tick(); setInterval(tick, 900); V.tick = tick;
})();

/* ===== v89 mobile (1.4.178) — Thanh 18/12: Nhiem vu va Hoat dong
   y chang nhau. Nguyen nhan: v77 cuop click #u20act mo
   u20Open('quest','dt') giong nut Nhiem vu. Mobile: Hoat dong
   mo Su Gia Hoat Dong goc actModal(), Nhiem vu giu panel quest.
   Chi mobile (khong cong 8765), kenh mobile rieng. */
(function () {
  'use strict';
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port) === '8765') return;
  var last = 0;
  window.addEventListener('click', function (ev) {
    var t = ev.target;
    var btn = t && t.closest ? t.closest('#u20act,#actBtn,.mtslot[data-k="act"]') : null;
    if (!btn) return;
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    var now = Date.now(); if (now - last < 600) return; last = now;
    if (typeof actModal === 'function') actModal();
    else if (typeof u20Open === 'function') u20Open('quest', 'dt');
  }, true);
  window.__v89 = { mobileAct: true };
})();

/* ===== v90 mobile (1.4.179) — Thanh 18/12: chua day len, bot
   khong danh quai. Walker v77 keo bot di diem xa lien tuc, bot
   khong khoa quai. Mobile ngoai bai: khoa quai song gan nhat
   trong 850px, xoa diem den walker, de engine danh/tung chieu.
   Chi mobile (khong cong 8765), kenh mobile rieng. ===== */
(function () {
  'use strict';
  return; /* v93: tat v90, v91 la lop danh quai duy nhat mobile */
  var V = window.__v90mob = { driven: 0, ticks: 0 };
  function tick() {
    try {
      if (typeof R === 'undefined' || !R || R.town) return;
      if (R.dg || R.tk || R.tkBattle || R.phBattle || R.arenaMatch) return;
      var foes = (R.enemies || []).filter(function (e) { return e && e.hp > 0 && !e.dead; });
      if (!foes.length) return;
      V.ticks++;
      (R.aiBotsActive || []).forEach(function (bot) {
        if (!bot || bot.removed || bot.hp <= 0 || bot._party || bot.hostile || bot.fleeing || bot.departing) return;
        if (bot.target && bot.target.type === 'monster' && bot.target.ent && bot.target.ent.hp > 0 && !bot.target.ent.dead) {
          bot.target.x = bot.target.ent.x; bot.target.y = bot.target.ent.y; return;
        }
        var best = null, bd = 850;
        foes.forEach(function (e) {
          var d = Math.hypot(e.x - bot.x, e.y - bot.y);
          if (d < bd) { bd = d; best = e; }
        });
        if (!best) return;
        bot._dest77 = null; bot._dest76 = null;
        bot.wanderT = 0;
        bot.target = { type: 'monster', ent: best, x: best.x, y: best.y };
        if (typeof bot.aiTimer === 'number' && bot.aiTimer > 0.15) bot.aiTimer = 0.15;
        V.driven++;
      });
    } catch (e) {}
  }
  tick(); setInterval(tick, 350); V.tick = tick;
})();

/* ===== v91 mobile (1.4.180) — Thanh 18/12 14:38: khong thay bot
   danh ra chieu + bot nhap nhay lien tuc.
   Root do staged mobile: roster phinh 63 (getAiBotsState nap lai
   du AI_BOT_DEFS moi lan spawn) roi v88 cat ve 44 + loc active
   moi 900ms -> bot bi thay lien tuc (nhap nhay), khong kip dung
   danh; FX Giam an chieu bot xa hero >380px; v90 khoa quai toi
   850px nen bot chay mai khong vao tam.
   Fix mobile-only: cat AI_BOT_DEFS ve dung 44 keep + guildV59=1
   de roster on dinh; khoa quai gan (<=560px bot, <=760px hero),
   giu target den khi quai chet/qua xa, tick 200ms. ===== */
(function () {
  'use strict';
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port) === '8765') return;
  var V = window.__v91mob = { trimmed: 0, driven: 0, ticks: 0, roster: 0, defs: 0 };
  function keepIds() {
    try {
      if (typeof S === 'undefined' || !S || !Array.isArray(S.aiBots)) return null;
      if (Array.isArray(S.guildV59keep) && S.guildV59keep.length === 44) return S.guildV59keep.slice();
      if (S.aiBots.length <= 44) return S.aiBots.map(function (e) { return e && e.id; }).filter(Boolean);
      var byFac = {};
      S.aiBots.forEach(function (e) { if (e && e.fac) (byFac[e.fac] = byFac[e.fac] || []).push(e); });
      var keep = [];
      Object.keys(byFac).forEach(function (fac) {
        byFac[fac].slice(0, fac === S.fac ? 2 : 3).forEach(function (e) { keep.push(e.id); });
      });
      if (keep.length !== 44) return null;
      S.guildV59keep = keep.slice();
      return keep;
    } catch (e) { return null; }
  }
  function trimTick() {
    try {
      var keep = keepIds(); if (!keep || keep.length !== 44) return;
      var ks = {}; keep.forEach(function (id) { ks[id] = 1; });
      var defs = null;
      try { defs = (typeof AI_BOT_DEFS !== 'undefined') ? AI_BOT_DEFS : window.AI_BOT_DEFS; } catch (e) {}
      if (Array.isArray(defs) && defs.length > 44) {
        for (var i = defs.length - 1; i >= 0; i--) if (!defs[i] || !ks[defs[i].id]) { defs.splice(i, 1); V.trimmed++; }
      }
      if (S.aiBots.length > 44) S.aiBots = S.aiBots.filter(function (e) { return e && ks[e.id]; });
      if (!S.guildV59) S.guildV59 = 1;
      V.roster = S.aiBots.length; V.defs = Array.isArray(defs) ? defs.length : 0;
    } catch (e) {}
  }
  function fightTick() {
    try {
      if (typeof R === 'undefined' || !R || R.town) return;
      if (R.dg || R.tk || R.tkBattle || R.phBattle || R.arenaMatch) return;
      var foes = (R.enemies || []).filter(function (e) { return e && e.hp > 0 && !e.dead; });
      if (!foes.length) return;
      V.ticks++;
      (R.aiBotsActive || []).forEach(function (bot) {
        if (!bot || bot.removed || bot.hp <= 0 || bot._party || bot.hostile || bot.fleeing || bot.departing) return;
        /* chong nhap nhay: bot dang hien khong roi bai/thay bot */
        if (typeof bot.departT !== 'number' || bot.departT < 240) bot.departT = 240 + Math.random() * 120;
        bot.departing = false;
        try {
          var zk = R.town ? 'town' : 'stage_' + ((typeof S !== 'undefined' && S && S.stage) || 1);
          var ent91 = (S.aiBots || []).filter(function (e) { return e && e.id === bot.id; })[0];
          if (ent91) { ent91.zone = zk; ent91.nextZoneT = (R._botGameT || 0) + 600; }
        } catch (e) {}
        var cur = bot.target && bot.target.type === 'monster' && bot.target.ent;
        if (cur && cur.hp > 0 && !cur.dead &&
            Math.hypot(cur.x - bot.x, cur.y - bot.y) <= 560) {
          bot.target.x = cur.x; bot.target.y = cur.y;
          bot._dest77 = null; bot._dest76 = null;
          /* trong tam ma engine chua cast: cast truc tiep de thay chieu + sat thuong */
          var dd91 = Math.hypot(cur.x - bot.x, cur.y - bot.y);
          var range91 = bot.type === 'melee' ? 115 : 265;
          if (dd91 <= range91 && (bot.atkCd || 0) <= 0 && typeof botExecuteAttack === 'function') {
            try { if (typeof botAiFace === 'function') botAiFace(bot, cur.x - bot.x, cur.y - bot.y); } catch (e) {}
            botExecuteAttack(bot, bot.target);
            bot.atkCd = bot.type === 'melee' ? 0.5 : 0.8;
            bot.act = 'at'; V.cast91 = (V.cast91 || 0) + 1;
          }
          /* chua vao tam: lai thang toi quai, khong de walker keo di */
          if (dd91 > range91) {
            var step91 = Math.min(dd91 - range91 * 0.8, (bot.spd || 200) * 0.18);
            var nx91 = bot.x + (cur.x - bot.x) / dd91 * step91;
            var ny91 = bot.y + (cur.y - bot.y) / dd91 * step91;
            var moved91 = false;
            try { if (typeof botAiMove === 'function') moved91 = botAiMove(bot, nx91, ny91); } catch (e) {}
            if (!moved91) { bot.x = nx91; bot.y = ny91; }
            bot.act = 'run';
            try { if (typeof botAiFace === 'function') botAiFace(bot, cur.x - bot.x, cur.y - bot.y); } catch (e) {}
          }
          return;
        }
        var best = null, bd = 560;
        foes.forEach(function (e) {
          var d = Math.hypot(e.x - bot.x, e.y - bot.y);
          var dh = (typeof H !== 'undefined' && H) ? Math.hypot(e.x - H.x, e.y - H.y) : 0;
          if (d < bd && dh <= 760) { bd = d; best = e; }
        });
        if (!best) return;
        bot._dest77 = null; bot._dest76 = null;
        bot.wanderT = 0; bot.lootStepT = 0;
        bot.target = { type: 'monster', ent: best, x: best.x, y: best.y };
        if (typeof bot.aiTimer === 'number' && bot.aiTimer > 0.15) bot.aiTimer = 0.15;
        V.driven++;
      });
    } catch (e) {}
  }
  trimTick(); setInterval(trimTick, 1500);
  fightTick(); setInterval(fightTick, 200);
  V.trimTick = trimTick; V.fightTick = fightTick;
})();

/* ===== v92 mobile (1.4.181) — Thanh 18/12 15:00: xuong 30 bot,
   chia 2 bang, moi bang du 15 phai; chot lai: bang Thanh 14 bot
   + Thanh = 15 (14 phai khac), bang kia 15 bot du 15 phai.
   Tong 29 bot + hero. Chi mobile, kenh mobile rieng, PC khong dung.
   Giu bot dang o bang Thanh lam thanh vien bang Thanh, bot bang 0
   lam doi thu; cat phan con lai (bang 1 cu + thua moi phai). ===== */
(function () {
  'use strict';
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port) === '8765') return;
  var V = window.__v92mob = { roster: 0, heroGuild: 0, rival: 0, sectsHero: 0, sectsRival: 0, ticks: 0 };
  function score(e) {
    return (e.hguild ? 1000 : 0) + (e.guild === 0 ? 500 : 0) +
      (e.lvl || 0) + (e.reborn || 0) * 20 + (e.gearTier || 0) * 5;
  }
  function tick() {
    try {
      if (typeof S === 'undefined' || !S || !Array.isArray(S.aiBots) || !S.fac) return;
      S.guildV92 = 1;
      var byFac = {};
      S.aiBots.forEach(function (e) { if (e && e.fac) (byFac[e.fac] = byFac[e.fac] || []).push(e); });
      var facs = Object.keys(byFac);
      if (facs.length < 15) return; /* cho du 15 phai (Vu Hon) */
      var keep = [], heroBots = [], rivalBots = [];
      /* hero chua vao phai (vo0): phai dau tien chi 1 bot doi thu,
         14 phai con lai 1+1 — van dung 29, bang Thanh 14 */
      var soloFac = byFac[S.fac] ? S.fac : facs.slice().sort()[0];
      facs.forEach(function (fac) {
        var list = byFac[fac].slice().sort(function (a, b) { return score(b) - score(a); });
        if (fac === soloFac) {
          /* phai cua Thanh: 1 bot, vao bang doi thu */
          if (list[0]) { rivalBots.push(list[0]); keep.push(list[0]); }
        } else {
          /* 14 phai khac: 1 bot bang Thanh + 1 bot doi thu */
          var mates = list.filter(function (e) { return e.hguild; });
          var foes = list.filter(function (e) { return !e.hguild; });
          var mate = mates[0] || list[0];
          var foe = foes.filter(function (e) { return e !== mate; })[0] ||
                    list.filter(function (e) { return e !== mate; })[0];
          if (mate) { heroBots.push(mate); keep.push(mate); }
          if (foe) { rivalBots.push(foe); keep.push(foe); }
        }
      });
      if (keep.length !== 29 || heroBots.length !== 14 || rivalBots.length !== 15) return;
      var changed = S.aiBots.length !== 29;
      keep.forEach(function (e) { e.gdraft = 1; });
      heroBots.forEach(function (e) {
        if (!e.hguild || e.guild !== null && e.guild !== undefined || e.glead) changed = true;
        e.hguild = 1; e.guild = null; e.glead = 0;
      });
      rivalBots.forEach(function (e) {
        if (e.hguild || e.guild !== 0) changed = true;
        e.hguild = 0; e.guild = 0; e.glead = 0;
      });
      var lead = rivalBots.slice().sort(function (a, b) { return score(b) - score(a); })[0];
      if (lead) lead.glead = 1;
      var ks = {}; keep.forEach(function (e) { ks[e.id] = 1; });
      S.aiBots = keep;
      S.guildV59keep = keep.map(function (e) { return e.id; });
      S.guildV59 = 1; S.guildV56 = 1;
      if (!S.guildDyn || (S.guildDyn.list && S.guildDyn.list.length)) S.guildDyn = { next: 5, list: [] }; /* v93: khong reset moi tick */
      S.guildGone = [1, 2, 3, 4]; /* chi con 1 bang bot doi thu (gid 0) */
      if (S.pc60keep) delete S.pc60keep;
      var defs = null;
      try { defs = (typeof AI_BOT_DEFS !== 'undefined') ? AI_BOT_DEFS : window.AI_BOT_DEFS; } catch (e) {}
      if (Array.isArray(defs) && defs.length > 29) {
        for (var i = defs.length - 1; i >= 0; i--)
          if (!defs[i] || !ks[defs[i].id]) defs.splice(i, 1);
      }
      if (typeof R !== 'undefined' && R && Array.isArray(R.aiBotsActive))
        R.aiBotsActive = R.aiBotsActive.filter(function (b) { return b && ks[b.id]; });
      V.roster = S.aiBots.length;
      V.heroGuild = heroBots.length; V.rival = rivalBots.length;
      V.sectsHero = Object.keys(heroBots.reduce(function (o, e) { o[e.fac] = 1; return o; }, {})).length;
      V.sectsRival = Object.keys(rivalBots.reduce(function (o, e) { o[e.fac] = 1; return o; }, {})).length;
      V.ticks++;
      if (changed) { try { if (typeof save === 'function') save(); } catch (e) {} }
    } catch (e) {}
  }
  tick(); setInterval(tick, 900); V.tick = tick;
})();

/* ===== v93 mobile (1.4.182) — Thanh 18/12 15:12: bot van nhap
   nhay sau 1.4.181.
   Root do staged mobile: (1) cau hinh thap ve bot xa cach frame
   (v61/v65 trong small.js: >450px ve 1/2 frame, >700px 1/3) =
   nhap nhay dung nghia — da bo trong small.js, chi bo >1400px
   ngoai man. (2) syncBotStats xoa _lookCache moi lan (an Vo Cuc
   + stampBotGear) -> sprite dung lai, chớp hinh khi package
   hero troi/buff doi. (3) active churn khi doi zone/stage:
   scheduler 20s moi fill zone moi, bot pop-in/pop-out.
   Fix mobile-only: giu _lookCache qua sync neu gear look khong
   doi that; pin bot dang hien (departT dai, entry zone hien tai,
   nextZoneT xa); prefill 10 entry vao zone hien tai de doi
   stage spawn ngay khong cho scheduler. PC khong dung. ===== */
(function () {
  'use strict';
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && String(location.port) === '8765') return;
  var V = window.__v93mob = { sync: 0, lookKept: 0, pinned: 0, prefilled: 0, ticks: 0 };
  function lookSig(bot) {
    try {
      var g = bot && bot.gearLook;
      if (!g) return '';
      function r(x) { return x ? (x.d + ':' + x.k + ':' + (x.n || '')) : ''; }
      return r(g.weapon) + '|' + r(g.armor) + '|' + r(g.helm) + '|' +
        (bot.horse || '') + '|' + (bot.sex || 0) + '|' +
        (bot.an ? bot.an.tier + ':' + bot.an.star : '');
    } catch (e) { return ''; }
  }
  function hookSync() {
    try {
      if (typeof syncBotStats !== 'function' || syncBotStats.__v93) return;
      var orig = syncBotStats;
      var wrapped = function (bot) {
        var cache = bot && bot._lookCache, sig = lookSig(bot);
        var r = orig.apply(null, arguments);
        V.sync++;
        try {
          if (bot && cache && !bot._lookCache && lookSig(bot) === sig) {
            bot._lookCache = cache; V.lookKept++;
          }
        } catch (e) {}
        return r;
      };
      wrapped.__v93 = true;
      window.syncBotStats = wrapped;
      try { syncBotStats = wrapped; } catch (e) {}
    } catch (e) {}
  }
  function zoneKey93() {
    try {
      if (typeof botAiZoneKey === 'function') return botAiZoneKey();
    } catch (e) {}
    return (typeof R !== 'undefined' && R && R.town) ? 'town'
      : 'stage_' + ((typeof S !== 'undefined' && S && S.stage) || 1);
  }
  function tick() {
    hookSync();
    try {
      if (typeof S === 'undefined' || !S || !Array.isArray(S.aiBots)) return;
      if (typeof R === 'undefined' || !R) return;
      if (R.dg || R.tk || R.tkBattle || R.phBattle || R.arenaMatch) return;
      V.ticks++;
      var zk = zoneKey93(), nowG = R._botGameT || 0;
      var activeIds = {};
      (R.aiBotsActive || []).forEach(function (bot) {
        if (!bot || bot.removed || bot.hp <= 0) return;
        activeIds[bot.id] = 1;
        if (bot._party || bot.hostile) return;
        /* pin: bot dang hien khong roi bai/thay bot giua chung */
        if (typeof bot.departT !== 'number' || bot.departT < 900) bot.departT = 900;
        if (bot.departing) { bot.departing = false; bot.exitPt = null; }
        var e = null;
        for (var i = 0; i < S.aiBots.length; i++)
          if (S.aiBots[i] && S.aiBots[i].id === bot.id) { e = S.aiBots[i]; break; }
        if (e) {
          if (e.zone !== zk) e.zone = zk;
          e.nextZoneT = nowG + 900;
          e.homeZone = zk;
          if (typeof e.homeX !== 'number') { e.homeX = bot.x; e.homeY = bot.y; }
        }
        V.pinned++;
      });
      /* prefill: du 10 entry o zone hien tai de spawn ngay khi
         doi stage/thanh, khong cho scheduler 20s (pop-in cham) */
      var zoned = 0;
      S.aiBots.forEach(function (e) { if (e && e.zone === zk) zoned++; });
      if (zoned < 10) {
        for (var j = 0; j < S.aiBots.length && zoned < 10; j++) {
          var e2 = S.aiBots[j];
          if (!e2 || activeIds[e2.id] || e2.zone === zk) continue;
          e2.zone = zk; e2.nextZoneT = nowG + 900; e2.homeZone = null;
          zoned++; V.prefilled++;
        }
      }
    } catch (e) {}
  }
  tick(); setInterval(tick, 500); V.tick = tick;
})();

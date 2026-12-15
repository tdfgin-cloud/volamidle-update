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
            if (st.fx === 1) {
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
    var tacBtns = {};
    TAC.forEach(function (t) {
      var b = btn(t[1] + ' ' + t[2]); tacBtns[t[0]] = b;
      b.onclick = function () { st.tactic = t[0]; saveSt(); paint(); toast68(t[1] + ' ' + t[2]); };
    });
    var rallyB = btn('📣 Tập Hợp'); rallyB.onclick = function () { V.rally(); };
    var fxB = btn(FXL[st.fx]); fxB.onclick = function () { st.fx = (st.fx + 1) % 3; saveSt(); paint(); toast68(FXL[st.fx] + ' hiệu ứng bot'); };
    var presetBtns = [];
    [0, 1, 2].forEach(function (i) {
      var b = btn('P' + (i + 1)); presetBtns.push(b);
      b.onclick = function () {
        if (!st.presets[i]) { st.presets[i] = { tactic: st.tactic, fx: st.fx }; saveSt(); paint(); toast68('Đã lưu preset ' + (i + 1)); }
        else { st.tactic = st.presets[i].tactic; st.fx = st.presets[i].fx; saveSt(); paint(); toast68('Preset ' + (i + 1)); }
      };
      b.oncontextmenu = function (ev) { ev.preventDefault(); st.presets[i] = { tactic: st.tactic, fx: st.fx }; saveSt(); paint(); toast68('Đã ghi đè preset ' + (i + 1)); };
    });
    function paint() {
      TAC.forEach(function (t) { tacBtns[t[0]].style.background = st.tactic === t[0] ? 'rgba(146,96,10,.92)' : 'rgba(30,20,8,.72)'; });
      fxB.textContent = FXL[st.fx];
      presetBtns.forEach(function (b, i) { b.style.opacity = st.presets[i] ? '1' : '.55'; });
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
    if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    var css = document.createElement('style');
    css.id = 'pcUiFix';
    css.textContent = [
      '#t-inv{overflow:hidden!important}',
      'body.u20[data-u2t="inv"] #panel{width:478px!important;max-height:calc(100vh - 10px)!important}',
      '#u2bagw .u2bag .invgrid,#t-inv .u2bag .invgrid{grid-template-columns:repeat(10,40px)!important}',
      '#u2bagw .u2bag .it,#t-inv .u2bag .it{width:40px!important;height:40px!important}',
      '#u2bagw{width:478px!important;max-height:calc(100vh - 10px)!important;overflow:hidden!important}',
      '#u20r{display:grid!important;grid-template-columns:repeat(3,40px);justify-items:center;align-content:start;border-radius:14px!important}',
      '#u20r.pcClosed{display:none!important}',
      '#pcU20Toggle{position:fixed;top:4px;z-index:16;width:26px;height:40px;border-radius:8px;background:rgba(14,19,16,.94);border:1px solid #c8a356;color:#ffe9b0;font:700 14px Tahoma;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.85)}'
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
    if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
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

/* =====================================================================
   Võ Lâm Idle MOD — ctc.js (v38): CÔNG THÀNH CHIẾN (Biện Kinh)

   Original implementation in the MOD architecture, system design
   referenced from the official web build 1.4.166 (DESIGN_CTC.md);
   map/structure art is the game's own (harvested from its CDN).
   Thanh's locked rules (2026-12-10): 15-min match, 1 match/day,
   city tax 1M gold/day, 3-day window to answer a siege challenge,
   enemy side x1.5 damage (player-advantage compensation), whole
   guilds field (up to 15v15 + gate guards + Thái Thú).

   Battle model: enemy-side units/structures live in R.enemies so the
   hero's real attack/skill path (heroAttack -> heroHit) hits them;
   arenaBot=true keeps engine enemyAI from double-driving them — this
   file's ctcTick is the only driver. Ally units are simulated here
   and drawn in the draw() wrap. heroDeath/killCheck/spawnWave are
   wrapped during battle (stock heroDeath clears R.enemies and goes
   to town; killCheck would loot/sfx with monster keys).
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------- game access helpers (guild.js patterns) ---------------- */
  function gameS() {
    try { if (typeof S !== 'undefined' && S) return S; } catch (e) {}
    try { if (window.S) return window.S; } catch (e) {}
    try { var v = eval('S'); if (v) return v; } catch (e) {}
    return null;
  }
  function gameR() {
    try { if (typeof R !== 'undefined' && R) return R; } catch (e) {}
    try { if (window.R) return window.R; } catch (e) {}
    try { var v = eval('R'); if (v) return v; } catch (e) {}
    return null;
  }
  function gameH() {
    try { if (typeof H !== 'undefined' && H) return H; } catch (e) {}
    try { if (window.H) return window.H; } catch (e) {}
    try { var v = eval('H'); if (v) return v; } catch (e) {}
    return null;
  }
  function gameFn(name) {
    try { if (typeof window[name] === 'function') return window[name]; } catch (e) {}
    try { var v = eval(name); if (typeof v === 'function') return v; } catch (e) {}
    return null;
  }
  function gameVal(name) {
    try { if (typeof window[name] !== 'undefined') return window[name]; } catch (e) {}
    try { return eval(name); } catch (e) {}
    return undefined;
  }
  function toast(m) { var t = gameFn('toast'); if (t) { try { t(m); } catch (e) {} } }
  function glog(m) { var t = gameFn('log'); if (t) { try { t(m); } catch (e) {} } }
  function saveNow() { var sv = gameFn('save'); if (sv) { try { sv(); } catch (e) {} } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(n) { return (Math.floor(Math.abs(n || 0)) + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function inWorld() {
    var S = gameS();
    if (!S || !S.name) return false;
    if (!document.body || !document.body.classList.contains('u20')) return false;
    var cs = document.getElementById('csel'), cr = document.getElementById('createCharScreen');
    function vis(e) { return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; }
    return !vis(cs) && !vis(cr);
  }
  function entries() {
    var f = gameFn('getAiBotsState');
    if (!f) return [];
    try { return f() || []; } catch (e) { return []; }
  }
  function todayStr(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* ---------------- constants (layout from the official map) ---------------- */
  var WORLD_W = 18688, WORLD_H = 13056; // mini.webp 2336x1632 x8
  var MAP_BG = 'img/z/37/mini.webp';
  var REQ_LVL = 150, PREP = 15, FIGHT = 900;
  var ENEMY_MUL = 1.5;
  var TAX_GOLD = 1000000;
  var SPAWN_ATK = [11850, 12800];
  var ATK_CAMPS = [[11150, 8230], [11650, 12250], [15780, 12360]];
  var SPAWN_DEF = [18350, 8050];
  var DRUM = { x: 14250, y: 10100, r: 44 };
  var GATES = [
    { id: 'gate0', n: 'Thành Môn Tây Bắc', x: 11816, y: 8670, seal: [11560, 8510, 12080, 8820], atkPt: [11350, 8360], defPt: [12220, 8868], hpMul: 1 },
    { id: 'gate1', n: 'Thành Môn Chính Nam', x: 12569, y: 11433, seal: [12320, 11280, 12840, 11580], atkPt: [12020, 11860], defPt: [12980, 11060], hpMul: 1.35 },
    { id: 'gate2', n: 'Thành Môn Đông Nam', x: 15293, y: 11838, seal: [15020, 11680, 15580, 11980], atkPt: [15650, 12220], defPt: [14840, 11430], hpMul: 1 }
  ];
  var PILLARS = [
    { id: 'pil0', n: 'Long Trụ Tây', x: 12600, y: 9150, hpMul: 1, main: false },
    { id: 'pil1', n: 'Long Trụ Nam', x: 15200, y: 9866, hpMul: 1, main: false },
    { id: 'pil2', n: 'Long Trụ Đại Điện', x: 16790, y: 9125, hpMul: 1.5, main: true }
  ];
  var SPR = {
    atkPillar: { src: 'img/a/enemy190_st.webp', w: 184, h: 335, ax: 63, ay: 287 },
    defPillar: { src: 'img/a/enemy191_st.webp', w: 184, h: 335, ax: 64, ay: 294 },
    brkPillar: { src: 'img/a/enemy192_bat.webp', w: 184, h: 335, ax: 64, ay: 299 },
    gateFull: { src: 'img/a/enemy193_st.webp', w: 123, h: 168, ax: 74, ay: 132, scale: 1.32 },
    gateHurt: { src: 'img/a/enemy194_bat.webp', w: 123, h: 168, ax: 74, ay: 128, scale: 1.32 },
    gateDead: { src: 'img/a/enemy194_die.webp', w: 165, h: 93, ax: 102, ay: 75, scale: 1.25 }
  };
  var SHOP = [
    { key: 'ht6', n: 'Huyền Tinh Cấp 6', cost: 120 },
    { key: 'ht7', n: 'Huyền Tinh Cấp 7', cost: 280 },
    { key: 'mys', n: 'Thần Bí Khoáng Thạch ×2', cost: 180 },
    { key: 'gold', n: 'Ngân Phiếu Biện Kinh', cost: 80 }
  ];
  // balance knobs (anchored to hero castDps, tuned in harness)
  var GATE_HP_K = 180, PILLAR_HP_K = 190;
  var BOT_STRUCT_DPS = 0.7, ENEMY_STRUCT_DPS = 0.78;
  var UNIT_TTK_HITS = 60;

  /* ---------------- guild helpers ---------------- */
  function heroGuildKey() {
    var S = gameS();
    if (!S || !S.guild) return null;
    return S.guild.own ? 'hero' : S.guild.gid;
  }
  function heroGuildName() {
    var S = gameS();
    if (!S || !S.guild) return '';
    if (S.guild.name) return S.guild.name;
    var g = guildInfo(S.guild.gid);
    return g ? g.name : '';
  }
  function guildInfo(gid) {
    try {
      if (window.__guild && window.__guild.state) {
        var st = window.__guild.state();
        for (var i = 0; i < st.guilds.length; i++) if (st.guilds[i].gid === gid) return st.guilds[i];
      }
    } catch (e) {}
    return null;
  }
  function allGuilds() {
    try {
      if (window.__guild && window.__guild.state) return window.__guild.state().guilds || [];
    } catch (e) {}
    return [];
  }
  function guildMembers(key) {
    if (key === 'hero') return entries().filter(function (e) { return e && e.hguild; });
    return entries().filter(function (e) { return e && e.guild === key; });
  }
  function guildStrength(key) {
    var ms = guildMembers(key), s = 0;
    ms.forEach(function (e) { s += 100 + (e.off || 0) * 4 + (e.lvl || 0) * 0.2; });
    if (key === heroGuildKey()) s += 130; // the hero himself
    return s;
  }
  function strongestRival() {
    var hk = heroGuildKey(), best = null, bs = -1;
    allGuilds().forEach(function (g) {
      if (g.gid === hk || g.size < 1) return;
      var s = guildStrength(g.gid);
      if (s > bs) { bs = s; best = g; }
    });
    return best;
  }

  /* ---------------- persistent state S.ctc ---------------- */
  function ctcState() {
    var S = gameS();
    if (!S) return null;
    if (!S.ctc || typeof S.ctc !== 'object') {
      var r = strongestRival();
      S.ctc = {
        ownerKey: r ? r.gid : null, ownerName: r ? r.name : 'Huyết Sát Minh',
        occupiedAt: 0, lastDay: '', taxDay: '', botTaxDay: '',
        wins: 0, losses: 0, merit: 0, challengerIdx: 0,
        challenge: null, lastBgAt: Date.now(), lastResult: null
      };
    }
    var st = S.ctc;
    if (st.ownerKey === 'hero') st.ownerName = heroGuildName() || st.ownerName;
    else if (st.ownerKey != null) { var g = guildInfo(st.ownerKey); if (g) st.ownerName = g.name; }
    return st;
  }
  function heroHoldsCity() {
    var st = ctcState(), hk = heroGuildKey();
    return !!(st && hk != null && st.ownerKey === hk);
  }
  function marquee(text) {
    try { if (window.__bcMarquee) window.__bcMarquee(text); } catch (e) {}
    glog('<b>' + esc(text) + '</b>');
  }
  function socialPost(text) {
    try {
      if (window.__social && window.__social.post) { window.__social.post('world', null, text); return; }
    } catch (e) {}
  }

  /* background world: bot-vs-bot city changes, challenges, bot tax */
  function bgTick() {
    if (!inWorld()) return;
    var S = gameS(), st = ctcState();
    if (!S || !st) return;
    var now = Date.now(), hk = heroGuildKey();
    // bot guild holding: daily tax into members' purses
    if (st.ownerKey != null && st.ownerKey !== hk && st.botTaxDay !== todayStr()) {
      st.botTaxDay = todayStr();
      var ms = guildMembers(st.ownerKey);
      if (ms.length) {
        var share = Math.floor(TAX_GOLD / ms.length);
        ms.forEach(function (e) { e.purse = (e.purse || 0) + share; });
      }
    }
    // challenge against hero's city: forfeit after 3 days unanswered
    if (st.challenge && st.ownerKey === hk && now > st.challenge.deadline) {
      var ch = st.challenge;
      st.ownerKey = ch.gid; st.ownerName = ch.name; st.occupiedAt = now; st.challenge = null;
      marquee('🏯 ' + ch.name + ' đã chiếm Biện Kinh — bang của bạn quá hạn 3 ngày không vào thủ!');
      socialPost('🏯 Biện Kinh đổi chủ: ' + ch.name + ' làm Thành Chủ!');
      saveNow();
      return;
    }
    if (now - (st.lastBgAt || 0) < 36 * 3600 * 1000) return;
    st.lastBgAt = now;
    if (st.ownerKey === hk) {
      // issue a challenge instead of stealing the city offline
      if (!st.challenge) {
        var rivals = allGuilds().filter(function (g) { return g.gid !== hk && g.size >= 8; });
        if (rivals.length) {
          var c = rivals[(st.challengerIdx || 0) % rivals.length];
          st.challengerIdx = (st.challengerIdx || 0) + 1;
          st.challenge = { gid: c.gid, name: c.name, deadline: now + 3 * 24 * 3600 * 1000 };
          marquee('⚔️ ' + c.name + ' hẹn công Biện Kinh — bạn có 3 ngày vào thủ thành!');
          saveNow();
        }
      }
      return;
    }
    // bot-vs-bot: a rival challenges the holder
    var holder = st.ownerKey;
    var cands = allGuilds().filter(function (g) { return g.gid !== holder && g.gid !== hk && g.size >= 8; });
    if (!cands.length) { saveNow(); return; }
    var atk = cands[Math.floor(Math.random() * cands.length)];
    var sa = guildStrength(atk.gid), sd = guildStrength(holder) * 1.12; // defender edge
    if (Math.random() < sa / (sa + sd)) {
      st.ownerKey = atk.gid; st.ownerName = atk.name; st.occupiedAt = now;
      marquee('🏯 ' + atk.name + ' công hạ Biện Kinh, trở thành Thành Chủ!');
      socialPost('🏯 Biện Kinh đổi chủ: ' + atk.name + ' làm Thành Chủ!');
    } else {
      glog('🏯 ' + esc(atk.name) + ' công Biện Kinh thất bại, ' + esc(st.ownerName) + ' giữ vững thành.');
    }
    saveNow();
  }

  /* ---------------- city-lord buff (hero via calc wrap) ---------------- */
  var _origCalc = null;
  function installCalcWrap() {
    if (_origCalc) return;
    var c = gameFn('calc');
    if (!c) return;
    _origCalc = c;
    window.calc = function () {
      var P = _origCalc.apply(null, arguments);
      try {
        // skip while botHeroPackage prices the anchor (unbuffed, v37 rule)
        if (P && !window.__gsRawCalc && heroHoldsCity()) {
          P.lucky = (P.lucky || 0) + 10;
          P.expPct = (P.expPct || 0) + 10;
          if (P.wmin) P.wmin *= 1.05;
          if (P.wmax) P.wmax *= 1.05;
          // P.main/P.basic are SHARED objects across calc() calls
          // (v37 bug): tag the applied factor, never compound.
          [P.main, P.basic].forEach(function (so) {
            if (so && so.tot) {
              var prev = so.__ctcF || 1;
              so.tot = so.tot / prev * 1.05;
              so.__ctcF = 1.05;
            }
          });
        }
      } catch (e) {}
      return P;
    };
  }

  /* ---------------- battle ---------------- */
  var B = null; // battle state, also R.ctcBattle
  function heroPackage() {
    var f = gameFn('botHeroPackage');
    if (f) { try { var p = f(); if (p && p.castDps > 0) return p; } catch (e) {} }
    var P = null;
    try { P = (gameFn('calc') || function () { return null; })(); } catch (e) {}
    var tot = P && P.main ? P.main.tot || 0 : 0;
    return { hp: P ? P.life : 100000, def: P ? P.def : 0, dmg: tot, tot: tot, castDps: Math.max(1000, tot * 2.7), arRef: P ? P.ar : 0 };
  }
  function guildSkillBuffs(entry) {
    // v37 guild skills API: window.__gsBuffsForEntry(entry)
    try {
      if (window.__gsBuffsForEntry) {
        var b = window.__gsBuffsForEntry(entry);
        if (b) return { dmg: b.dmg || 1, hp: b.hp || 1 };
      }
    } catch (e) {}
    return { dmg: 1, hp: 1 };
  }
  function makeUnit(entry, side, ally, x, y, pkg, lane) {
    var af = 1 + (((entry.off || 0) + 3) / 6) * 0.3; // v32 band x1.00..1.30
    var gsB = guildSkillBuffs(entry);
    var max = Math.max(1000, Math.round(pkg.castDps * 14 * af * gsB.hp));
    var look = null, animKey = null;
    try {
      var roster = {
        name: entry.name, n: entry.name, fac: entry.fac, sex: entry.sex || 0,
        wcode: entry.wcode || 0, skillId: entry.skId, series: entry.series,
        ranged: entry.type === 'ranged'
      };
      var mk = gameFn('tkCreateBot');
      if (mk) {
        var t = mk(roster, side === 'atk' ? 0 : 1, !ally, x, y);
        if (t) { look = t.look; animKey = t.animKey; }
      }
    } catch (e) {}
    var cityMul = 1;
    var st = ctcState();
    var myKey = ally ? heroGuildKey() : B.enemyKey;
    if (st && st.ownerKey === myKey) cityMul = 1.05;
    return {
      id: 'ctc_' + entry.id, entryId: entry.id, isBot: true, arenaBot: true, ctcUnit: true,
      side: side, ally: ally, lane: lane, role: 'bot',
      n: (ally ? '' : 'Địch · ') + entry.name, botName: entry.name,
      fac: entry.fac, sex: entry.sex || 0, wcode: entry.wcode || 0, look: look, animKey: animKey,
      L: entry.lvl || 150, cls: 'bot', hp: max, max: max,
      dmg: Math.round(pkg.dmg * af * 13), def: Math.round(pkg.def * af),
      ar: Math.round((pkg.arRef || 500) * 1.25), af: af,
      spd: 168, range: entry.type === 'ranged' ? 230 : 95, ranged: entry.type === 'ranged',
      cd: 0.95, atkCd: Math.random() * 0.5, x: x, y: y, r: 35,
      act: 'st', actT: 0, dir: side === 'atk' ? 2 : 6, face: side === 'atk' ? 1 : -1,
      moving: false, hitT: 0, dead: false, respawnT: 0,
      res5: { phys: 55, poison: 55, cold: 55, fire: 55, light: 55 },
      damageCapPct: 0.03, cityMul: cityMul,
      skillMul: gsB.dmg,
      stuckT: 0, lastX: x, lastY: y, healCd: 0, aoeCd: 0
    };
  }
  function makeNpc(kind, side, ally, x, y, pkg, lane) {
    var isTT = kind === 'thaithu';
    var max = Math.round(pkg.castDps * (isTT ? 90 : 6)); /* v58: Thai Thu TTK 3-4 phut trong tran CTC (cong/tru giu nguyen) */
    return {
      id: 'ctc_' + kind + '_' + lane, isBot: false, arenaBot: true, ctcUnit: true, ctcNpc: kind,
      side: side, ally: ally, lane: lane, role: kind,
      n: isTT ? 'Thái Thú Hộ Thành' : 'Lính Gác Cổng', botName: isTT ? 'Thái Thú' : 'Lính Gác',
      L: 160, cls: 'boss', hp: max, max: max,
      dmg: Math.round(pkg.dmg * 13), def: Math.round(pkg.def * 1.1),
      ar: Math.round((pkg.arRef || 500) * 1.3), af: 1.1,
      spd: isTT ? 120 : 150, range: isTT ? 150 : 95, ranged: false,
      cd: isTT ? 1.4 : 1.0, atkCd: 0.5, x: x, y: y, r: isTT ? 70 : 40,
      homeX: x, homeY: y,
      act: 'st', actT: 0, dir: 6, face: -1, moving: false, hitT: 0,
      dead: false, respawnT: 0,
      res5: { phys: isTT ? 68 : 62, poison: isTT ? 68 : 62, cold: isTT ? 68 : 62, fire: isTT ? 68 : 62, light: isTT ? 68 : 62 },
      damageCapPct: isTT ? 0.035 : 0.12, cityMul: 1, skillMul: 1,
      stuckT: 0, lastX: x, lastY: y, healCd: 0, aoeCd: 3
    };
  }
  function makeStruct(def, kind, ownerSide, pkg) {
    var k = kind === 'gate' ? GATE_HP_K : PILLAR_HP_K;
    var max = Math.round(pkg.castDps * k * def.hpMul);
    return {
      id: 'ctc_' + def.id, ctcStruct: kind, structId: def.id, main: !!def.main,
      n: def.n, botName: def.n, x: def.x, y: def.y, seal: def.seal || null,
      atkPt: def.atkPt, defPt: def.defPt, owner: ownerSide,
      hp: max, max: max, dead: false, arenaBot: true, isBot: false,
      cls: 'boss', L: 160, r: kind === 'gate' ? 90 : 70,
      def: 120, res5: { phys: 30, poison: 30, cold: 30, fire: 30, light: 30 },
      act: 'st', actT: 0, dir: 0, face: 1, hitT: 0, lastHitAt: -99
    };
  }

  function canEnter() {
    var S = gameS(), st = ctcState();
    if (!S || !S.fac) return { ok: false, msg: 'Chưa có nhân vật' };
    if ((S.lvl || 0) < REQ_LVL) return { ok: false, msg: 'Yêu cầu đạt cấp ' + REQ_LVL + '+' };
    if (!S.guild) return { ok: false, msg: 'Cần lập Bang Hội trước (tại Bang Hội)' };
    if (B) return { ok: false, msg: 'Đang trong trận Công Thành' };
    var R = gameR();
    if (R && (R.tkBattle || R.tk || R.dg || R.dautruong || R.phBattle)) return { ok: false, msg: 'Đang ở chế độ khác' };
    if (st && st.lastDay === todayStr()) return { ok: false, msg: 'Hôm nay đã đánh Công Thành (1 trận/ngày)' };
    return { ok: true };
  }

  function startBattle(opts) {
    opts = opts || {};
    var S = gameS(), R = gameR(), H = gameH(), st = ctcState();
    if (!S || !R || !H || !st) return false;
    if (!opts.force) {
      var c = canEnter();
      if (!c.ok) { toast('🏯 ' + c.msg); return false; }
    }
    var hk = heroGuildKey();
    var role = opts.role || (st.ownerKey === hk ? 'def' : 'atk');
    var enemyKey, enemyName;
    if (role === 'atk') {
      enemyKey = st.ownerKey; enemyName = st.ownerName;
      if (enemyKey === hk || enemyKey == null) { var r0 = strongestRival(); if (!r0) { toast('🏯 Chưa có bang đối thủ'); return false; } enemyKey = r0.gid; enemyName = r0.name; }
    } else {
      if (st.challenge) { enemyKey = st.challenge.gid; enemyName = st.challenge.name; }
      else {
        var rivals = allGuilds().filter(function (g) { return g.gid !== hk && g.size >= 1; });
        if (!rivals.length) { toast('🏯 Chưa có bang đối thủ'); return false; }
        var c2 = rivals[(st.challengerIdx || 0) % rivals.length];
        st.challengerIdx = (st.challengerIdx || 0) + 1;
        enemyKey = c2.gid; enemyName = c2.name;
      }
    }
    var pkg = heroPackage();
    var allySide = role, enemySide = role === 'atk' ? 'def' : 'atk';
    B = {
      role: role, allySide: allySide, enemySide: enemySide,
      enemyKey: enemyKey, enemyName: enemyName,
      phase: 'prep', t: 0, prepLeft: opts.prep != null ? opts.prep : PREP,
      fightLeft: opts.fight != null ? opts.fight : FIGHT,
      units: [], structs: [], kills: 0, heroDeaths: 0, heroDeadT: 0, guardT: 1,
      drum: { owner: null, buffUntil: -1, cdUntil: -1, prog: 0, progSide: null },
      banner: '', bannerT: 0, gateFallAt: null, finished: false,
      heroIdle: !!opts.heroIdle, heroAuto: !!opts.heroAuto,
      old: {
        x: H.x, y: H.y, bgImg: R.bgImg, enemies: R.enemies, aiBots: R.aiBotsActive,
        town: R.town, life: R.life
      },
      pkg: pkg
    };
    var WORLD = gameVal('WORLD'), OBS = gameVal('OBS');
    if (WORLD) { B.old.ww = WORLD.w; B.old.wh = WORLD.h; WORLD.w = WORLD_W; WORLD.h = WORLD_H; }
    if (OBS) { B.old.obsMap = OBS.mapId; B.old.obsG = OBS.g; OBS.mapId = 37; OBS.g = null; }
    // structures: gates+pillars start owned by defenders
    GATES.forEach(function (g) { B.structs.push(makeStruct(g, 'gate', 'def', pkg)); });
    PILLARS.forEach(function (p) { B.structs.push(makeStruct(p, 'pillar', 'def', pkg)); });
    // units: whole guilds
    var allies = guildMembers(hk).slice(0, 14);
    var enemies = guildMembers(enemyKey).slice(0, 15);
    allies.forEach(function (e, i) {
      var lane = i % 3;
      var sp = allySide === 'atk' ? ATK_CAMPS[lane] : [SPAWN_DEF[0] - lane * 300, SPAWN_DEF[1] + lane * 500];
      B.units.push(makeUnit(e, allySide, true, sp[0] + (i % 5) * 60 - 120, sp[1] + (i % 4) * 60 - 90, pkg, lane));
    });
    enemies.forEach(function (e, i) {
      var lane = i % 3;
      var sp = enemySide === 'atk' ? ATK_CAMPS[lane] : [SPAWN_DEF[0] - lane * 300, SPAWN_DEF[1] + lane * 500];
      B.units.push(makeUnit(e, enemySide, false, sp[0] + (i % 5) * 60 - 120, sp[1] + (i % 4) * 60 - 90, pkg, lane));
    });
    // defender NPCs: gate guards + Thái Thú at main pillar
    GATES.forEach(function (g, i) {
      B.units.push(makeNpc('guard', 'def', allySide === 'def', g.defPt[0], g.defPt[1], pkg, i));
    });
    B.units.push(makeNpc('thaithu', 'def', allySide === 'def', PILLARS[2].x - 350, PILLARS[2].y + 250, pkg, 2));
    // hero placement
    var hsp = allySide === 'atk' ? SPAWN_ATK : SPAWN_DEF;
    H.x = hsp[0]; H.y = hsp[1];
    R.town = false;
    R.bgImg = gameFn('img') ? gameFn('img')((window.__CTC_ASSETS && window.__CTC_ASSETS[MAP_BG]) || MAP_BG) : null;
    R.aiBotsActive = [];
    R.enemies = [];
    syncEnemies();
    R.ctcBattle = B;
    R.life = R.P ? R.P.life : R.life;
    R.deadT = 0;
    var snap = gameFn('snapCamera'); if (snap) try { snap(); } catch (e) {}
    if (!opts.force) { st.lastDay = todayStr(); }
    saveNow();
    banner(role === 'atk' ? '⚔️ CÔNG THÀNH BIỆN KINH — ' + enemyName + ' giữ thành!' : '🛡️ THỦ THÀNH BIỆN KINH — ' + enemyName + ' công thành!');
    showHud(true);
    closePanel();
    var cm = gameFn('closeModal'); if (cm) try { cm(true); } catch (e) {}
    return true;
  }
  function syncEnemies() {
    var R = gameR();
    if (!R || !B) return;
    var list = [];
    B.units.forEach(function (u) { if (!u.ally && !u.dead) list.push(u); });
    B.structs.forEach(function (s) {
      if (s.dead) return;
      if (s.owner !== B.allySide) list.push(s);
    });
    R.enemies = list;
  }
  function banner(text) {
    if (!B) return;
    B.banner = text; B.bannerT = 4;
    var el = document.getElementById('ctcBanner');
    if (el) { el.textContent = text; el.style.display = 'block'; }
  }

  function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }
  function structById(id) { for (var i = 0; i < B.structs.length; i++) if (B.structs[i].structId === id) return B.structs[i]; return null; }
  function gatesAlive() { return B.structs.filter(function (s) { return s.ctcStruct === 'gate' && !s.dead; }).length; }
  function pillarCount(side) { return B.structs.filter(function (s) { return s.ctcStruct === 'pillar' && s.owner === side; }).length; }
  function mainPillar() { return structById('pil2'); }
  function drumMul(side) {
    return (B.drum.owner === side && B.t < B.drum.buffUntil) ? 1.2 : 1;
  }
  function sideMul(u) { return u.ally ? 1 : ENEMY_MUL; }

  function damageUnit(atk, tgt, mul) {
    if (tgt.dead || tgt.hp <= 0) return;
    var hit = (tgt.max / UNIT_TTK_HITS) * (atk.af || 1) * sideMul(atk) *
      drumMul(atk.side) * (atk.cityMul || 1) * (atk.skillMul || 1) * (mul || 1);
    hit *= 0.9 + Math.random() * 0.2;
    tgt.hp -= hit; tgt.hitT = 0.12; tgt.act = 'hurt'; tgt.actT = 0;
    // v39 small bundle: boss damage table (Thái Thú)
    if (tgt.ctcNpc === 'thaithu' && window.__smallDmg) {
      try {
        var _S39 = gameS();
        window.__smallDmg(tgt, {
          key: 'ctc:' + (atk.entryId || atk.id || atk.botName),
          name: atk.botName || atk.n,
          guild: atk.ally ? ((_S39 && _S39.guild && _S39.guild.name) || '') : (B.enemyName || '')
        }, hit);
      } catch (e) {}
    }
    if (tgt.hp <= 0) killUnit(atk, tgt);
  }
  function killUnit(atk, tgt) {
    tgt.hp = 0; tgt.dead = true; tgt.act = 'die'; tgt.actT = 0;
    tgt.respawnT = tgt.ctcNpc === 'thaithu' ? 35 : tgt.ctcNpc === 'guard' ? 22 :
      tgt.side === 'atk' ? 6 : 20;
    if (atk && atk.ally && !tgt.ally) B.kills++;
    syncEnemies();
  }
  function damageStruct(atk, s, dt) {
    if (s.dead) return;
    if (s.main && gatesAlive() >= 3) return; // main pillar locked until a gate falls
    var dps = B.pkg.castDps * (atk.ally ? BOT_STRUCT_DPS : ENEMY_STRUCT_DPS) *
      drumMul(atk.side) * (atk.cityMul || 1) * (atk.skillMul || 1);
    s.hp -= dps * dt; s.hitT = 0.12; s.lastHitAt = B.t;
    if (s.hp <= 0) {
      if (s.ctcStruct === 'gate') {
        s.hp = 0; s.dead = true;
        if (B.gateFallAt == null) B.gateFallAt = B.t;
        banner('💥 ' + s.n + ' ĐÃ VỠ!');
        socialPost('💥 Công Thành Chiến: ' + s.n + ' đã vỡ!');
      } else {
        s.owner = atk.side; s.hp = s.max;
        banner('🚩 ' + s.n + ' đổi chủ — ' + (atk.side === B.allySide ? 'bang ta' : B.enemyName) + ' chiếm giữ!');
        socialPost('🚩 ' + s.n + ' đổi chủ trong trận Công Thành Biện Kinh!');
      }
      syncEnemies();
    }
  }

  function objectiveFor(u) {
    // drum team: first 2 non-healer units of each side contest the drum
    var team = B.units.filter(function (x) { return x.side === u.side && !x.ctcNpc; });
    var idx = team.indexOf(u);
    if (idx >= 0 && idx < 2 && B.drum.owner !== u.side && B.t >= B.drum.cdUntil) {
      return { kind: 'drum', x: DRUM.x, y: DRUM.y };
    }
    if (u.side === 'atk') {
      var gate = B.structs[u.lane];
      if (gate && !gate.dead) return { kind: 'struct', s: gate, x: gate.x, y: gate.y };
      // pillars: lane pillar first, then others, main last (when unlocked)
      var order = [u.lane, 0, 1, 2].filter(function (v, i, a) { return a.indexOf(v) === i; });
      for (var i = 0; i < order.length; i++) {
        var p = B.structs[3 + order[i]];
        if (p.owner !== 'atk') {
          if (p.main && gatesAlive() >= 3) continue;
          return { kind: 'struct', s: p, x: p.x, y: p.y };
        }
      }
      var mp = mainPillar();
      return { kind: 'struct', s: mp, x: mp.x, y: mp.y };
    }
    // defenders: hold lane gate/pillar, react to structures under attack
    var hurt = null;
    B.structs.forEach(function (s) {
      if (!s.dead && s.owner === 'def' && B.t - s.lastHitAt < 6) {
        if (!hurt || dist(u, s) < dist(u, hurt)) hurt = s;
      }
    });
    if (hurt && dist(u, hurt) < 2600) return { kind: 'guard', s: hurt, x: hurt.x, y: hurt.y };
    var g2 = B.structs[u.lane];
    if (g2 && !g2.dead) return { kind: 'guard', s: g2, x: g2.defPt[0], y: g2.defPt[1] };
    var p2 = B.structs[3 + u.lane];
    return { kind: 'guard', s: p2, x: p2.x + 250, y: p2.y + 200 };
  }
  function moveToward(u, x, y, dt, stopDist) {
    var dx = x - u.x, dy = y - u.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d <= (stopDist || 0)) { u.moving = false; return d; }
    var step = Math.min(d - (stopDist || 0), u.spd * dt);
    u.x += dx / d * step; u.y += dy / d * step;
    u.moving = true; u.face = dx >= 0 ? 1 : -1;
    u.dir = Math.abs(dx) > Math.abs(dy) ? (dx >= 0 ? 2 : 6) : (dy >= 0 ? 4 : 0);
    if (u.act !== 'at' && u.act !== 'hurt') u.act = 'run';
    return d;
  }
  function sealClamp(u) {
    if (u.side !== 'atk') return;
    B.structs.forEach(function (s) {
      if (s.ctcStruct !== 'gate' || s.dead || !s.seal) return;
      var x1 = s.seal[0], y1 = s.seal[1], x2 = s.seal[2], y2 = s.seal[3];
      if (u.x > x1 && u.x < x2 && u.y > y1 && u.y < y2) {
        // seal blocks passing through, not attacking the gate itself
        if (Math.hypot(u.x - s.x, u.y - s.y) <= 210) return;
        var ax = s.atkPt[0], ay = s.atkPt[1];
        var dx = u.x - ax, dy = u.y - ay, d = Math.sqrt(dx * dx + dy * dy) || 1;
        u.x = ax + dx / d * 60; u.y = ay + dy / d * 60;
      }
    });
  }
  var HEAL_FACS = { ngamy: 1, thuyyen: 1, emei: 1, nga_my: 1, thuy_yen: 1 };
  function unitTick(u, dt) {
    if (u.dead) {
      u.respawnT -= dt; u.actT += dt;
      if (u.respawnT <= 0) {
        u.dead = false; u.hp = u.max; u.act = 'st';
        if (u.ctcNpc) { u.x = u.homeX; u.y = u.homeY; }
        else if (u.side === 'atk') { var c = ATK_CAMPS[u.lane]; u.x = c[0]; u.y = c[1]; }
        else { u.x = SPAWN_DEF[0] - u.lane * 300; u.y = SPAWN_DEF[1] + u.lane * 500; }
        syncEnemies();
      }
      return;
    }
    u.actT += dt;
    if (u.hitT > 0) u.hitT -= dt;
    u.atkCd -= dt; u.healCd -= dt; u.aoeCd -= dt;
    var H = gameH(), R = gameR();
    var obj = objectiveFor(u);
    // pick combat target: nearest opposing unit near self/objective
    var tgt = null, td = 1e18;
    B.units.forEach(function (v) {
      if (v.side === u.side || v.dead) return;
      var d = dist(u, v);
      var aggro = u.ctcNpc ? 620 : (u.side === 'atk' ? 300 : 680);
      if (d < aggro && d < td) { td = d; tgt = v; }
    });
    // enemy units may focus the hero (cap handled in hero intake)
    var heroDist = (H && !u.ally && B.heroDeadT <= 0 && B.guardT <= 0) ? dist(u, H) : 1e18;
    var fightHero = heroDist < 620 && heroDist <= td + 120;
    // healer behaviour
    if (!u.ctcNpc && HEAL_FACS[u.fac] && u.healCd <= 0) {
      var low = null;
      B.units.forEach(function (v) {
        if (v.side === u.side && !v.dead && v.hp < v.max * 0.65 && dist(u, v) < 460) {
          if (!low || v.hp / v.max < low.hp / low.max) low = v;
        }
      });
      if (low) { low.hp = Math.min(low.max, low.hp + low.max * 0.05); u.healCd = 4; u.act = 'at'; u.actT = 0; }
    }
    // Thái Thú AoE (v39: telegraphed 1.0s, units dodge out at 2.1x)
    if (u.ctcNpc === 'thaithu' && u.aoeTele) {
      u.aoeTele.t += dt; u.act = 'at';
      if (u.aoeTele.t >= u.aoeTele.dur) {
        var _te = u.aoeTele; u.aoeTele = null; u.actT = 0;
        B.units.forEach(function (v) {
          if (v.side !== u.side && !v.dead && Math.hypot(v.x - _te.x, v.y - _te.y) < _te.r) damageUnit(u, v, 0.8);
        });
        if (H && R && !u.ally && B.guardT <= 0 && B.heroDeadT <= 0 && Math.hypot(H.x - _te.x, H.y - _te.y) < _te.r) {
          R.life -= (R.P ? R.P.life : 100000) * 0.015 * ENEMY_MUL;
        }
      }
      return;
    }
    if (u.ctcNpc === 'thaithu' && u.aoeCd <= 0) {
      var anyNear = B.units.some(function (v) { return v.side !== u.side && !v.dead && dist(u, v) < 300; }) ||
        (H && !u.ally && dist(u, H) < 300);
      if (anyNear) {
        u.aoeCd = 5.5; u.act = 'at'; u.actT = 0;
        u.aoeTele = { x: u.x, y: u.y, r: 300, t: 0, dur: 1.0 };
        return;
      }
    }
    // v39: dodge an active Thái Thú telegraph
    if (!u.ctcNpc) {
      var _tt = null;
      B.units.forEach(function (v) { if (v.ctcNpc === 'thaithu' && v.aoeTele && v.side !== u.side && !v.dead) _tt = v; });
      if (_tt && Math.hypot(u.x - _tt.aoeTele.x, u.y - _tt.aoeTele.y) < _tt.aoeTele.r + 30) {
        var _dx = u.x - _tt.aoeTele.x, _dy = u.y - _tt.aoeTele.y;
        var _d = Math.hypot(_dx, _dy) || 1;
        var _spd = u.spd; u.spd = _spd * 2.1;
        moveToward(u, _tt.aoeTele.x + _dx / _d * (_tt.aoeTele.r + 80),
                      _tt.aoeTele.y + _dy / _d * (_tt.aoeTele.r + 80), dt, 0);
        u.spd = _spd;
        sealClamp(u);
        return;
      }
    }
    if (fightHero) {
      var hd = moveToward(u, H.x, H.y, dt, u.range);
      if (hd <= u.range + 30 && u.atkCd <= 0) {
        u.atkCd = u.cd; u.act = 'at'; u.actT = 0;
        if (B.heroAttackers < 3) {
          B.heroAttackers++;
          var frac = u.ctcNpc === 'thaithu' ? 0.018 : u.ctcNpc === 'guard' ? 0.007 : 0.007;
          R.life -= (R.P ? R.P.life : 100000) * frac * ENEMY_MUL * drumMul(u.side);
        }
      }
    } else if (tgt) {
      var d2 = moveToward(u, tgt.x, tgt.y, dt, u.range);
      if (d2 <= u.range + 30 && u.atkCd <= 0) {
        u.atkCd = u.cd; u.act = 'at'; u.actT = 0;
        damageUnit(u, tgt, 1);
      }
    } else if (obj.kind === 'struct') {
      var s = obj.s;
      var sd = dist(u, s);
      if (sd <= 190) {
        u.moving = false; u.act = 'at';
        damageStruct(u, s, dt);
      } else moveToward(u, obj.x, obj.y, dt, 150);
    } else {
      var gd = moveToward(u, obj.x, obj.y, dt, obj.kind === 'drum' ? 60 : 40);
      if (gd <= 90 && u.act !== 'at') u.act = 'st';
    }
    sealClamp(u);
    // separation (cheap)
    B.units.forEach(function (v) {
      if (v === u || v.dead) return;
      var dx = u.x - v.x, dy = u.y - v.y, d2 = dx * dx + dy * dy;
      if (d2 > 0 && d2 < 3600) { var d = Math.sqrt(d2); u.x += dx / d * (60 - d) * 0.3; u.y += dy / d * (60 - d) * 0.3; }
    });
    // watchdog anti-stuck
    if (Math.abs(u.x - u.lastX) + Math.abs(u.y - u.lastY) < 4 && obj.kind !== 'guard') {
      u.stuckT += dt;
      if (u.stuckT > 4) { u.stuckT = 0; moveToward(u, obj.x, obj.y, 1.2, 0); }
    } else u.stuckT = 0;
    u.lastX = u.x; u.lastY = u.y;
    if (!u.moving && u.act === 'run') u.act = 'st';
  }
  function drumTick(dt) {
    var H = gameH();
    var na = 0, nd = 0;
    B.units.forEach(function (u) {
      if (u.dead || u.ctcNpc) return;
      if (Math.hypot(u.x - DRUM.x, u.y - DRUM.y) <= 150) { if (u.side === 'atk') na++; else nd++; }
    });
    if (H && B.heroDeadT <= 0 && Math.hypot(H.x - DRUM.x, H.y - DRUM.y) <= 150) {
      if (B.allySide === 'atk') na++; else nd++;
    }
    var maj = na > nd ? 'atk' : nd > na ? 'def' : null;
    if (maj && maj !== B.drum.owner && B.t >= B.drum.cdUntil) {
      if (B.drum.progSide === maj) B.drum.prog += dt;
      else { B.drum.progSide = maj; B.drum.prog = 0; }
      if (B.drum.prog >= 2) {
        B.drum.owner = maj; B.drum.buffUntil = B.t + 180; B.drum.cdUntil = B.t + 20; B.drum.prog = 0;
        banner('🥁 Trống trận thuộc về ' + (maj === B.allySide ? 'bang ta' : B.enemyName) + ' (+20% sát thương)!');
      }
    } else { B.drum.prog = 0; B.drum.progSide = null; }
  }
  function heroObjective() {
    var u = { side: B.allySide, lane: 1 };
    var team = B.units.filter(function (x) { return x.side === B.allySide && !x.ctcNpc; });
    // hero follows main push: nearest enemy structure objective
    if (B.allySide === 'atk') {
      var gate = null;
      B.structs.forEach(function (s) {
        if (s.ctcStruct === 'gate' && !s.dead && (!gate || s.hp < gate.hp)) gate = s;
      });
      var H = gameH();
      // prefer the gate with most allies near it
      if (gate) return gate;
      var order = [0, 1, 2];
      for (var i = 0; i < 3; i++) {
        var p = B.structs[3 + order[i]];
        if (p.owner !== 'atk' && !(p.main && gatesAlive() >= 3)) return p;
      }
      return mainPillar();
    }
    var hurt = null;
    B.structs.forEach(function (s) {
      if (!s.dead && s.owner === 'def' && B.t - s.lastHitAt < 8) {
        if (!hurt || s.hp / s.max < hurt.hp / hurt.max) hurt = s;
      }
    });
    return hurt || structById('pil2');
  }
  function ctcTick(dt) {
    if (!B || B.finished) return;
    var R = gameR(), H = gameH();
    if (B.bannerT > 0) {
      B.bannerT -= dt;
      if (B.bannerT <= 0) { var el = document.getElementById('ctcBanner'); if (el) el.style.display = 'none'; }
    }
    if (B.phase === 'prep') {
      B.prepLeft -= dt;
      if (B.prepLeft <= 0) { B.phase = 'fight'; banner('⚔️ KHAI CHIẾN!'); }
      updateHud();
      return;
    }
    B.t += dt; B.fightLeft -= dt;
    if (B.guardT > 0) B.guardT -= dt;
    B.heroAttackers = 0;
    // hero respawn
    if (B.heroDeadT > 0) {
      B.heroDeadT -= dt;
      if (R) R.life = Math.max(1, R.life);
      if (B.heroDeadT <= 0 && R && H) {
        var sp = B.allySide === 'atk' ? SPAWN_ATK : SPAWN_DEF;
        H.x = sp[0]; H.y = sp[1];
        R.life = R.P ? R.P.life : R.life; R.deadT = 0; B.guardT = 2;
        var snap = gameFn('snapCamera'); if (snap) try { snap(); } catch (e) {}
        banner('🔥 Bạn đã hồi sinh!');
      }
    } else if (R && R.life <= 0) {
      heroDie();
    }
    // hero auto-objective (harness active mode + auto play assist is engine's job;
    // only steer when heroAuto flag set by probe)
    if (B.heroAuto && H && B.heroDeadT <= 0) {
      var obj = heroObjective();
      if (obj && R) {
        R.moveTo = obj;
        if (dist(H, obj) < 200) R.moveTo = null;
      }
    }
    if (B.heroIdle && H) {
      var sp2 = B.allySide === 'atk' ? SPAWN_ATK : SPAWN_DEF;
      H.x = sp2[0]; H.y = sp2[1];
      if (R) R.moveTo = null;
    }
    if (H) sealClamp({ side: B.allySide, x: H.x, y: H.y, set x(v) { H.x = v; }, set y(v) { H.y = v; }, get x() { return H.x; }, get y() { return H.y; } });
    B.units.forEach(function (u) { unitTick(u, dt); });
    drumTick(dt);
    // structures under hero attack: heroHit already applied by engine;
    // detect death/flip for enemy-owned structures
    B.structs.forEach(function (s) {
      if (s.dead) return;
      if (s.hp <= 0) {
        if (s.ctcStruct === 'gate') {
          s.hp = 0; s.dead = true;
          if (B.gateFallAt == null) B.gateFallAt = B.t;
          banner('💥 ' + s.n + ' ĐÃ VỠ!');
          syncEnemies();
        } else if (s.owner !== B.allySide) {
          s.owner = B.allySide; s.hp = s.max;
          banner('🚩 ' + s.n + ' đổi chủ — bang ta chiếm giữ!');
          syncEnemies();
        }
      }
    });
    updateHud();
    // end conditions
    if (pillarCount('atk') >= 3) { finishBattle(B.allySide === 'atk'); return; }
    if (B.fightLeft <= 0) {
      var pa = pillarCount('atk'), pd = pillarCount('def');
      var atkWin = pa > pd || (pa === pd && mainPillar().owner === 'atk');
      finishBattle(B.allySide === 'atk' ? atkWin : !atkWin);
    }
  }
  function heroDie() {
    if (!B || B.heroDeadT > 0) return;
    B.heroDeadT = 4; B.heroDeaths++;
    var R = gameR();
    if (R) { R.life = 1; R.deadT = 0; R.moveTo = null; }
    banner('💀 Bạn đã ngã xuống — hồi sinh sau 4 giây!');
  }
  function finishBattle(heroWon, left) {
    if (!B || B.finished) return;
    B.finished = true;
    var S = gameS(), R = gameR(), H = gameH(), st = ctcState();
    var hk = heroGuildKey();
    var pa = pillarCount('atk'), pd = pillarCount('def');
    var myPillars = B.allySide === 'atk' ? pa : pd;
    var merit = (heroWon ? 260 : 95) + 50 * myPillars + Math.min(200, Math.floor(B.kills * 0.25));
    var gold = heroWon ? 1200000 + (S.lvl || 150) * 8000 : 250000 + (S.lvl || 150) * 2000;
    st.merit = (st.merit || 0) + merit;
    S.gold = (S.gold || 0) + gold;
    if (S.tk) { var qc = heroWon ? 300 : 100; S.tk.pts = (S.tk.pts || 0) + qc; S.tk.totalPts = (S.tk.totalPts || 0) + qc; }
    if (heroWon) {
      st.wins = (st.wins || 0) + 1;
      var matAdd = gameFn('matAdd');
      if (matAdd) { try { matAdd('ht', 6, 2); matAdd('misc', 'mys', 1); } catch (e) {} }
    } else st.losses = (st.losses || 0) + 1;
    var cityChanged = false;
    if (B.role === 'atk' && heroWon) {
      st.ownerKey = hk; st.ownerName = heroGuildName(); st.occupiedAt = Date.now(); st.challenge = null;
      cityChanged = true;
    } else if (B.role === 'def' && !heroWon) {
      st.ownerKey = B.enemyKey; st.ownerName = B.enemyName; st.occupiedAt = Date.now(); st.challenge = null;
      cityChanged = true;
    } else if (B.role === 'def' && heroWon) {
      st.challenge = null;
    }
    st.lastResult = { win: heroWon, role: B.role, pa: pa, pd: pd, merit: merit, gold: gold, at: Date.now(), t: Math.round(B.t), gateFallAt: B.gateFallAt == null ? null : Math.round(B.gateFallAt), heroDeaths: B.heroDeaths };
    // guild-skill contribution (v37 table spirit): both guilds earn
    try {
      if (window.__gsEarnEntry && window.__gsEarnHero) {
        var allyPts = heroWon ? 120 : 40, enemyPts = heroWon ? 40 : 120;
        guildMembers(hk).forEach(function (e) { window.__gsEarnEntry(e, allyPts, 'ctc'); });
        window.__gsEarnHero(allyPts, 'ctc');
        guildMembers(B.enemyKey).forEach(function (e) { window.__gsEarnEntry(e, enemyPts, 'ctc'); });
      }
    } catch (e) {}
    // restore world
    var old = B.old;
    if (H) { H.x = old.x; H.y = old.y; }
    if (R) {
      R.bgImg = old.bgImg; R.enemies = old.enemies || []; R.aiBotsActive = old.aiBots || [];
      R.town = old.town; R.ctcBattle = null; R.deadT = 0; R.moveTo = null;
      if (R.P) R.life = Math.max(R.life, R.P.life * 0.5);
    }
    var WORLD = gameVal('WORLD'), OBS = gameVal('OBS');
    if (WORLD && old.ww) { WORLD.w = old.ww; WORLD.h = old.wh; }
    if (OBS) {
      var obsLoad = gameFn('obsLoad');
      if (obsLoad && old.obsMap != null) { try { obsLoad(old.obsMap); } catch (e) { OBS.mapId = old.obsMap; OBS.g = old.obsG; } }
      else { OBS.mapId = old.obsMap; OBS.g = old.obsG; }
    }
    var snap = gameFn('snapCamera'); if (snap) try { snap(); } catch (e) {}
    showHud(false);
    var result = { win: heroWon, left: !!left, pa: pa, pd: pd, merit: merit, gold: gold, kills: B.kills, deaths: B.heroDeaths, t: Math.round(B.t), gateFallAt: B.gateFallAt };
    B = null;
    saveNow();
    if (cityChanged) {
      marquee('🏯 Biện Kinh đổi chủ — ' + st.ownerName + ' làm Thành Chủ!');
      socialPost('🏯 Biện Kinh đổi chủ: ' + st.ownerName + ' làm Thành Chủ!');
    }
    showResult(result);
    return result;
  }
  function leaveBattle() {
    if (!B) return;
    finishBattle(false, true);
  }

  /* ---------------- tax + shop ---------------- */
  function claimTax() {
    var S = gameS(), st = ctcState();
    if (!heroHoldsCity()) { toast('🏯 Bang của bạn chưa giữ Biện Kinh'); return false; }
    if (st.taxDay === todayStr()) { toast('🏯 Hôm nay đã nhận thuế rồi'); return false; }
    st.taxDay = todayStr();
    S.gold = (S.gold || 0) + TAX_GOLD;
    var matAdd = gameFn('matAdd');
    if (matAdd) { try { matAdd('ht', 6, 2); matAdd('misc', 'mys', 1); } catch (e) {} }
    toast('🏯 Nhận thuế Biện Kinh: +' + fmt(TAX_GOLD) + ' vàng');
    saveNow();
    renderPanel();
    return true;
  }
  function buyShop(key) {
    var S = gameS(), st = ctcState();
    var item = null;
    SHOP.forEach(function (i) { if (i.key === key) item = i; });
    if (!item) return false;
    if ((st.merit || 0) < item.cost) { toast('🏯 Không đủ Chiến Công'); return false; }
    st.merit -= item.cost;
    var matAdd = gameFn('matAdd');
    try {
      if (key === 'ht6' && matAdd) matAdd('ht', 6, 1);
      else if (key === 'ht7' && matAdd) matAdd('ht', 7, 1);
      else if (key === 'mys' && matAdd) matAdd('misc', 'mys', 2);
      else if (key === 'gold') S.gold = (S.gold || 0) + Math.max(300000, (S.lvl || 1) * 4000);
    } catch (e) {}
    toast('🏯 Đã đổi: ' + item.n);
    saveNow();
    renderPanel();
    return true;
  }

  /* ---------------- UI: entry panel ---------------- */
  var panelOpen = false;
  function ensurePanel() {
    if (document.getElementById('ctcPanel')) return;
    var st = document.createElement('style');
    st.textContent =
      '#ctcPanel{position:fixed;inset:0;z-index:999993;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center}' +
      '#ctcBox{width:min(860px,96vw);max-height:94vh;overflow:auto;background:linear-gradient(180deg,#3a0d0d,#200707);border:2px solid #c9a227;border-radius:12px;color:#f5e6c8;font-family:inherit;padding:14px 16px}' +
      '#ctcBox h2{margin:0 0 8px;text-align:center;color:#ffd24a;font-size:22px}' +
      '.ctcCard{background:rgba(255,210,74,.07);border:1px solid rgba(201,162,39,.5);border-radius:8px;padding:10px 12px;margin:8px 0}' +
      '.ctcBtn{background:linear-gradient(180deg,#8a1a1a,#5c0f0f);color:#ffe9a8;border:1px solid #c9a227;border-radius:8px;padding:9px 18px;font-size:16px;cursor:pointer;margin:4px}' +
      '.ctcBtn:disabled{opacity:.45;cursor:default}' +
      '.ctcShop{display:flex;gap:8px;flex-wrap:wrap}' +
      '.ctcShop .ctcCard{flex:1 1 180px;text-align:center}' +
      '#ctcHud{position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:999990;display:none;background:rgba(20,5,5,.82);border:1px solid #c9a227;border-radius:10px;color:#ffe9a8;padding:5px 12px;font-size:15px;text-align:center;pointer-events:none}' +
      '#ctcHudBtns{position:fixed;top:52px;left:50%;transform:translateX(-50%);z-index:999990;display:none;gap:6px}' +
      '#ctcHudBtns button{background:rgba(92,15,15,.9);color:#ffe9a8;border:1px solid #c9a227;border-radius:8px;padding:6px 10px;font-size:14px;cursor:pointer}' +
      '#ctcBanner{position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:999991;display:none;background:rgba(20,5,5,.85);border:1px solid #ffd24a;border-radius:10px;color:#ffd24a;padding:10px 22px;font-size:20px;font-weight:700;text-align:center;pointer-events:none}';
    document.head.appendChild(st);
    var wrap = document.createElement('div');
    wrap.id = 'ctcPanel';
    wrap.innerHTML = '<div id="ctcBox"></div>';
    wrap.addEventListener('click', function (ev) { if (ev.target === wrap) closePanel(); });
    document.body.appendChild(wrap);
    var hud = document.createElement('div'); hud.id = 'ctcHud'; document.body.appendChild(hud);
    var btns = document.createElement('div'); btns.id = 'ctcHudBtns';
    btns.innerHTML =
      '<button data-tp="gate0">Cổng Tây Bắc</button><button data-tp="gate1">Cổng Chính Nam</button>' +
      '<button data-tp="gate2">Cổng Đông Nam</button><button data-tp="drum">Trống Trận</button>' +
      '<button data-tp="leave" style="border-color:#f87171">Rời Trận</button>';
    btns.addEventListener('click', function (ev) {
      var tp = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-tp');
      if (!tp || !B) return;
      if (tp === 'leave') { leaveBattle(); return; }
      var H = gameH(); if (!H || B.heroDeadT > 0) return;
      if (tp === 'drum') { H.x = DRUM.x; H.y = DRUM.y + 160; }
      else {
        var s = structById(tp);
        if (s) { var pt = B.allySide === 'atk' ? s.atkPt : s.defPt; H.x = pt[0]; H.y = pt[1]; }
      }
      var snap = gameFn('snapCamera'); if (snap) try { snap(); } catch (e) {}
    });
    document.body.appendChild(btns);
    var bn = document.createElement('div'); bn.id = 'ctcBanner'; document.body.appendChild(bn);
  }
  function openPanel() {
    ensurePanel();
    panelOpen = true;
    document.getElementById('ctcPanel').style.display = 'flex';
    renderPanel();
  }
  function closePanel() {
    panelOpen = false;
    var p = document.getElementById('ctcPanel');
    if (p) p.style.display = 'none';
  }
  function renderPanel() {
    if (!panelOpen) return;
    ensurePanel();
    var S = gameS(), st = ctcState();
    var box = document.getElementById('ctcBox');
    if (!box || !S || !st) return;
    var hk = heroGuildKey();
    var role = st.ownerKey === hk && hk != null ? 'THỦ THÀNH' : 'CÔNG THÀNH';
    var c = canEnter();
    var challengeHtml = '';
    if (st.challenge && st.ownerKey === hk) {
      var days = Math.max(0, Math.ceil((st.challenge.deadline - Date.now()) / 86400000));
      challengeHtml = '<div class="ctcCard" style="border-color:#f87171">⚔️ <b>' + esc(st.challenge.name) +
        '</b> hẹn công thành — còn <b>' + days + ' ngày</b> để vào thủ</div>';
    }
    var taxBtn = heroHoldsCity()
      ? '<button class="ctcBtn" id="ctcTax"' + (st.taxDay === todayStr() ? ' disabled' : '') + '>💰 Nhận Thuế (' + fmt(TAX_GOLD) + ' vàng)</button>'
      : '';
    box.innerHTML =
      '<h2>🏯 Công Thành Biện Kinh</h2>' +
      '<div class="ctcCard">Thành Chủ: <b style="color:#ffd24a">' + esc(st.ownerName || '—') + '</b>' +
      (heroHoldsCity() ? ' 👑 <span style="color:#4ade80">Bang của bạn</span>' : '') +
      '<br>Bang của bạn: <b>' + esc(heroGuildName() || 'Chưa có bang') + '</b> · Vai: <b>' + role + '</b>' +
      '<br>Chiến Công: <b>' + fmt(st.merit || 0) + '</b> · Thắng ' + (st.wins || 0) + ' · Thua ' + (st.losses || 0) +
      (heroHoldsCity() ? '<br>Bonus Thành Chủ: +5% sát thương · +10% EXP · +10 may mắn (cả bang)' : '') +
      '</div>' + challengeHtml +
      '<div style="text-align:center">' +
      '<button class="ctcBtn" id="ctcEnter"' + (c.ok ? '' : ' disabled') + '>⚔️ VÀO TRẬN (15 phút)</button>' + taxBtn +
      '<button class="ctcBtn" id="ctcClose">Đóng</button>' +
      (c.ok ? '' : '<div style="color:#fca5a5;margin-top:4px">' + esc(c.msg) + '</div>') +
      '</div>' +
      '<div class="ctcCard"><b>Đổi Chiến Công</b><div class="ctcShop">' +
      SHOP.map(function (i) {
        return '<div class="ctcCard">' + esc(i.n) + '<br><button class="ctcBtn" data-shop="' + i.key + '"' +
          ((st.merit || 0) < i.cost ? ' disabled' : '') + '>' + i.cost + ' Chiến Công</button></div>';
      }).join('') + '</div></div>';
    var enter = document.getElementById('ctcEnter');
    if (enter) enter.onclick = function () { startBattle(); };
    var tax = document.getElementById('ctcTax');
    if (tax) tax.onclick = claimTax;
    var close = document.getElementById('ctcClose');
    if (close) close.onclick = closePanel;
    Array.prototype.forEach.call(box.querySelectorAll('[data-shop]'), function (b) {
      b.onclick = function () { buyShop(b.getAttribute('data-shop')); };
    });
  }
  function showResult(r) {
    ensurePanel();
    panelOpen = true;
    document.getElementById('ctcPanel').style.display = 'flex';
    var box = document.getElementById('ctcBox');
    box.innerHTML =
      '<h2>' + (r.win ? '🏆 CHIẾN THẮNG!' : '💀 THẤT BẠI') + '</h2>' +
      '<div class="ctcCard" style="text-align:center;font-size:17px">' +
      'Long Trụ: Công ' + r.pa + ' — ' + r.pd + ' Thủ<br>' +
      'Hạ địch: ' + r.kills + ' · Ngã xuống: ' + r.deaths + '<br>' +
      'Chiến Công: <b>+' + fmt(r.merit) + '</b> · Vàng: <b>+' + fmt(r.gold) + '</b>' +
      (r.win ? '<br>Huyền Tinh Cấp 6 ×2 · Thần Bí Khoáng Thạch ×1' : '') +
      '</div><div style="text-align:center"><button class="ctcBtn" id="ctcClose2">Đóng</button></div>';
    var c = document.getElementById('ctcClose2');
    if (c) c.onclick = closePanel;
  }
  function showHud(on) {
    ensurePanel();
    document.getElementById('ctcHud').style.display = on ? 'block' : 'none';
    document.getElementById('ctcHudBtns').style.display = on ? 'flex' : 'none';
    if (!on) { var bn = document.getElementById('ctcBanner'); if (bn) bn.style.display = 'none'; }
  }
  function mmss(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function updateHud() {
    if (!B) return;
    var el = document.getElementById('ctcHud');
    if (!el) return;
    var pa = pillarCount('atk'), pd = pillarCount('def');
    var gates = B.structs.slice(0, 3).map(function (s) { return s.dead ? '💥' : '🚪'; }).join(' ');
    var pils = B.structs.slice(3).map(function (s) {
      return '<span style="color:' + (s.owner === B.allySide ? '#4ade80' : '#f87171') + '">🚩</span>';
    }).join(' ');
    var drum = B.drum.owner
      ? '🥁 ' + (B.drum.owner === B.allySide ? 'Bang ta' : esc(B.enemyName)) +
        (B.t < B.drum.buffUntil ? ' +' + mmss(B.drum.buffUntil - B.t) : '')
      : '🥁 —';
    el.innerHTML = (B.phase === 'prep'
      ? '⏳ Chuẩn bị ' + mmss(B.prepLeft)
      : '⏱ ' + mmss(B.fightLeft) + ' · Trụ Công ' + pa + ' — ' + pd + ' Thủ · ' + gates + ' · ' + pils + ' · ' + drum +
        (B.heroDeadT > 0 ? ' · 💀 Hồi sinh ' + Math.ceil(B.heroDeadT) + 's' : ''));
  }

  /* ---------------- drawing (wrap draw + drawTiledBg) ---------------- */
  function drawStructSprite(ctx, s) {
    var imgFn = gameFn('img');
    if (!imgFn) return;
    var spr = s.ctcStruct === 'gate'
      ? (s.dead ? SPR.gateDead : s.hp < s.max * 0.5 ? SPR.gateHurt : SPR.gateFull)
      : (s.owner === 'atk' ? SPR.atkPillar : SPR.defPillar);
    var im = imgFn((window.__CTC_ASSETS && window.__CTC_ASSETS[spr.src]) || spr.src);
    if (!im || !im.complete || !im.naturalWidth) return;
    var scale = spr.scale || 1;
    ctx.drawImage(im, s.x - spr.ax * scale, s.y - spr.ay * scale, spr.w * scale, spr.h * scale);
    // name + hp bar (ally structures; enemy ones get engine nameplate too)
    if (!s.dead) {
      var w = 130, frac = Math.max(0, s.hp / s.max);
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillRect(s.x - w / 2, s.y - spr.ay * scale - 26, w, 9);
      ctx.fillStyle = s.owner === B.allySide ? '#4ade80' : '#f87171';
      ctx.fillRect(s.x - w / 2 + 1, s.y - spr.ay * scale - 25, (w - 2) * frac, 7);
      ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(s.n + (s.main && gatesAlive() >= 3 ? ' 🔒' : ''), s.x, s.y - spr.ay * scale - 32);
    }
  }
  function drawAllyUnit(ctx, u) {
    if (u.dead) return;
    var drawn = false;
    try {
      var djh = gameFn('drawJxHero');
      if (djh && u.look) {
        djh(ctx, u.look, u.act || 'st', u.dir || 0, u.actT || 0, u.x, u.y, gameVal('HERO_SCALE') || 1, 1);
        drawn = true;
      }
    } catch (e) {}
    if (!drawn) {
      try {
        var da = gameFn('drawAnim');
        if (da && u.animKey) drawn = !!da(u.animKey, u.act || 'st', u.dir || 0, u.actT || 0, u.x, u.y, gameVal('MON_SCALE') || 1);
      } catch (e) {}
    }
    if (!drawn) {
      ctx.fillStyle = u.ally ? '#38bdf8' : '#f87171';
      ctx.beginPath(); ctx.arc(u.x, u.y - 20, 16, 0, 7); ctx.fill();
    }
    // nameplate + hp
    var w = 84, frac = Math.max(0, u.hp / u.max);
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = u.ally ? '#a5f3fc' : '#fecaca';
    ctx.fillText(u.botName || u.n, u.x, u.y - 86);
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(u.x - w / 2, u.y - 80, w, 7);
    ctx.fillStyle = u.ally ? '#4ade80' : '#f87171';
    ctx.fillRect(u.x - w / 2 + 1, u.y - 79, (w - 2) * frac, 5);
  }
  var _origDraw = null, _origBg = null;
  function installDrawWraps() {
    if (_origDraw) return;
    var d = gameFn('draw'), bg = gameFn('drawTiledBg');
    if (!d || !bg) return;
    _origDraw = d; _origBg = bg;
    window.drawTiledBg = function (ctx, bgImg) {
      if (B && bgImg && bgImg.complete && bgImg.naturalWidth) {
        ctx.drawImage(bgImg, 0, 0, WORLD_W, WORLD_H);
        // drum
        ctx.strokeStyle = B.drum.owner === B.allySide ? '#4ade80' : B.drum.owner ? '#f87171' : '#ffd24a';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(DRUM.x, DRUM.y, 150, 0, 7); ctx.stroke();
        ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🥁', DRUM.x, DRUM.y + 14);
        B.structs.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (s) { drawStructSprite(ctx, s); });
        return;
      }
      return _origBg.apply(null, arguments);
    };
    window.draw = function () {
      var r = _origDraw.apply(null, arguments);
      if (B) {
        try {
          var ctx = gameVal('CX');
          if (ctx) {
            // v39: Thái Thú AoE telegraph (ground ellipse, no text)
            B.units.forEach(function (u) {
              if (u.ctcNpc === 'thaithu' && u.aoeTele && !u.dead) {
                var _p = Math.min(1, u.aoeTele.t / u.aoeTele.dur);
                ctx.save();
                ctx.fillStyle = 'rgba(255,60,30,' + (0.10 + 0.16 * _p) + ')';
                ctx.strokeStyle = 'rgba(255,90,40,.9)'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.ellipse(u.aoeTele.x, u.aoeTele.y, u.aoeTele.r, u.aoeTele.r * 0.45, 0, 0, 7); ctx.fill(); ctx.stroke();
                ctx.fillStyle = 'rgba(255,60,30,.35)';
                ctx.beginPath(); ctx.ellipse(u.aoeTele.x, u.aoeTele.y, u.aoeTele.r * _p, u.aoeTele.r * 0.45 * _p, 0, 0, 7); ctx.fill();
                ctx.restore();
              }
            });
            B.units.forEach(function (u) { if (u.ally) drawAllyUnit(ctx, u); });
          }
        } catch (e) {}
      }
      return r;
    };
  }

  /* ---------------- engine wraps (tick/death/kill/spawn/actModal) ---------------- */
  var _orig = {};
  function installWraps() {
    installCalcWrap();
    installDrawWraps();
    if (_orig.tick) return;
    var tick = gameFn('tick');
    if (!tick) return;
    _orig.tick = tick;
    window.tick = function (dt) {
      var r = _orig.tick.apply(null, arguments);
      if (B) { try { ctcTick(dt); } catch (e) { if (window.__ctcErr !== String(e)) { window.__ctcErr = String(e); } } }
      return r;
    };
    var hd = gameFn('heroDeath');
    if (hd) {
      _orig.heroDeath = hd;
      window.heroDeath = function () {
        if (B) { heroDie(); return; }
        return _orig.heroDeath.apply(null, arguments);
      };
    }
    var kc = gameFn('killCheck');
    if (kc) {
      _orig.killCheck = kc;
      window.killCheck = function () {
        if (B) {
          // deaths are handled by ctcTick/damageUnit; just mark corpses
          var R = gameR();
          if (R) R.enemies.forEach(function (e) {
            if (e.hp <= 0 && !e.dead && !e.ctcStruct) { e.dead = true; e.act = 'die'; e.actT = 0; if (e.ctcUnit && !e.respawnT) e.respawnT = e.side === 'atk' ? 6 : 20; }
          });
          return;
        }
        return _orig.killCheck.apply(null, arguments);
      };
    }
    var sw = gameFn('spawnWave');
    if (sw) {
      _orig.spawnWave = sw;
      window.spawnWave = function () {
        if (B) return;
        return _orig.spawnWave.apply(null, arguments);
      };
    }
    var so = gameFn('stallOut');
    if (so) {
      _orig.stallOut = so;
      window.stallOut = function () {
        if (B) return;
        return _orig.stallOut.apply(null, arguments);
      };
    }
    var hh = gameFn('heroHit');
    if (hh) {
      _orig.heroHit = hh;
      window.heroHit = function (skill, target) {
        if (B && target && target.ctcStruct) {
          if (target.main && gatesAlive() >= 3) {
            if (!B._lockToastAt || B.t - B._lockToastAt > 3) {
              B._lockToastAt = B.t;
              toast('🔒 Long Trụ Đại Điện được bảo vệ — phá một cổng thành trước!');
            }
            return 0;
          }
          var before = target.hp;
          var r = _orig.heroHit.apply(null, arguments);
          // structures: hero cast damage counts fully (res 30 in data)
          if (target.hp > before) target.hp = before;
          target.lastHitAt = B.t;
          return r;
        }
        return _orig.heroHit.apply(null, arguments);
      };
    }
    var am = gameFn('actModal');
    if (am) {
      _orig.actModal = am;
      window.actModal = function () {
        var r = _orig.actModal.apply(null, arguments);
        try { injectActTab(); } catch (e) {}
        return r;
      };
    }
  }
  function injectActTab() {
    var body = document.getElementById('mBody');
    if (!body || document.getElementById('ctcActBtn')) return;
    var st = ctcState();
    var btn = document.createElement('button');
    btn.id = 'ctcActBtn';
    btn.className = 'ctcBtn';
    btn.style.cssText = 'display:block;width:100%;margin:8px 0;font-size:17px';
    btn.textContent = '🏯 Công Thành Biện Kinh — Thành Chủ: ' + (st ? st.ownerName : '—');
    btn.onclick = function () { openPanel(); };
    ensurePanel();
    body.insertBefore(btn, body.firstChild);
  }

  /* ---------------- boot ---------------- */
  var bootIv = setInterval(function () {
    if (!inWorld()) return;
    installWraps();
    if (_orig.tick) {
      clearInterval(bootIv);
      ensurePanel();
      bgTick();
      setInterval(function () { try { bgTick(); } catch (e) {} }, 60000);
    }
  }, 500);

  /* ---------------- harness hooks ---------------- */
  window.__ctc = {
    state: function () {
      var st = ctcState();
      return {
        ctc: st, holds: heroHoldsCity(), canEnter: canEnter(),
        battle: B ? {
          role: B.role, phase: B.phase, t: Math.round(B.t), fightLeft: Math.round(B.fightLeft),
          pa: pillarCount('atk'), pd: pillarCount('def'), gatesAlive: gatesAlive(),
          gateFallAt: B.gateFallAt, kills: B.kills, heroDeaths: B.heroDeaths,
          drum: B.drum.owner, units: B.units.length,
          thaithu: (function () { var tt = B.units.filter(function (u) { return u.ctcNpc === 'thaithu'; })[0];
            return tt ? { hp: Math.round(tt.hp), max: Math.round(tt.max), ally: tt.ally, dead: tt.dead,
              tele: tt.aoeTele ? { t: +tt.aoeTele.t.toFixed(2), r: tt.aoeTele.r } : null } : null; })(),
          structs: B.structs.map(function (s) { return { id: s.structId, hp: Math.round(s.hp), max: Math.round(s.max), owner: s.owner, dead: s.dead }; })
        } : null
      };
    },
    start: function (opts) { installWraps(); return startBattle(opts || {}); },
    leave: leaveBattle,
    finish: function (win) { return finishBattle(!!win); },
    openPanel: openPanel,
    claimTax: claimTax,
    buyShop: buyShop,
    bgTick: bgTick,
    setOwner: function (key, name) { var st = ctcState(); st.ownerKey = key; if (name) st.ownerName = name; saveNow(); }
  };
})();

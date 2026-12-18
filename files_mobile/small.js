/* =====================================================================
   Võ Lâm Idle MOD — small.js (v39 / payload 1.4.128, PART 1 small bundle)

   Original implementation, Thanh's rules (fair-game, bots at-or-above
   anchored to his account, guilds 10-15, bang-chiến boss rules, no
   explanatory UI text — labels/numbers/icons only, one-board HUD
   uncluttered, offline solo):

   1. BOSS DAMAGE TABLE (bảng sát thương boss): per-attacker damage
      ranking during boss fights — Gold Boss bang chiến (town + field),
      World Boss wb16, guild boss, CTC Thái Thú, field stage bosses.
      Damage is measured as the real HP delta across the actual funnels
      (heroHit / botExecuteAttack / botAiDotTick wraps kept outermost,
      CTC damageUnit hook), so guild-skill / CTC buffs count as dealt.
      Residual HP loss (hero poison DoT, pet) is credited to the hero.
      Compact pill + collapsible panel during the fight; final summary
      card at boss death (top attackers, % share, winning guild =
      killer's guild). Session resets per boss spawn.
   2. BOT AoE DODGE: boss AoE telegraphs (ground ellipse, no text) +
      bots burst out at 2.1x speed to a dodge point. Town Gold Boss
      already telegraphs a hero-targeted AoE — bots now dodge it too
      and take damage if caught (fair: the hero already does). Field /
      wb16 / guild bosses gain a periodic telegraphed AoE (hero 2% of
      bar, bot 7% maxHp if caught). CTC Thái Thú AoE is telegraphed in
      ctc.js with the same dodge. TK / arena untouched (no boss AoEs).
   3. STORAGE QoL: stash 5 pages x 60 (bundle cap 60 -> 300 patched),
      page tabs + sort (locked -> rarity -> level -> name vi), deposit
      lands on the current page; existing items default to page 1.
      Sell protection: Hoàng Kim / Bạch Kim / set / protected items
      need a confirm popup with the item name; locked items stay
      hard-blocked by stock sell(); bulk-sell paths keep excluding
      protected items (temporarily locked during the call).
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------- game access helpers (guild.js/ctc.js patterns) ---------------- */
  function gameS() { try { if (typeof S !== 'undefined' && S) return S; } catch (e) {} try { if (window.S) return window.S; } catch (e) {} try { var v = eval('S'); if (v) return v; } catch (e) {} return null; }
  function gameR() { try { if (typeof R !== 'undefined' && R) return R; } catch (e) {} try { if (window.R) return window.R; } catch (e) {} try { var v = eval('R'); if (v) return v; } catch (e) {} return null; }
  function gameH() { try { if (typeof H !== 'undefined' && H) return H; } catch (e) {} try { if (window.H) return window.H; } catch (e) {} try { var v = eval('H'); if (v) return v; } catch (e) {} return null; }
  function gameFn(name) { try { if (typeof window[name] === 'function') return window[name]; } catch (e) {} try { var v = eval(name); if (typeof v === 'function') return v; } catch (e) {} return null; }
  function gameVal(name) { try { if (typeof window[name] !== 'undefined') return window[name]; } catch (e) {} try { return eval(name); } catch (e) {} return undefined; }
  function toast(m) { var t = gameFn('toast'); if (t) { try { t(m); } catch (e) {} } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmtN(n) { var f = gameFn('fmt'); if (f) { try { return f(Math.round(n)); } catch (e) {} } return (Math.round(Math.abs(n || 0)) + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function inWorld() {
    var S = gameS();
    if (!S || !S.name) return false;
    if (!document.body || !document.body.classList) return false;
    return true;
  }
  function nowT() { var R = gameR(); return (R && R._botGameT) || 0; }

  /* =====================================================================
     1. BOSS DAMAGE TABLE
     ===================================================================== */
  var sessions = [];        // {ent, name, rows:{key:row}, total, hpLost, lastHp, startedAt, lastHitAt, killerKey, done}
  var curSession = null;
  var panelOpen = false;
  var summaryUntil = 0;

  function isBossEnt(ent) {
    if (!ent || typeof ent.hp !== 'number') return false;
    if (ent.ctcStruct) return false;
    if (ent.ctcNpc) return ent.ctcNpc === 'thaithu';
    if (ent.arenaBot) return false;
    var R = gameR();
    if (R && (R.tkBattle || R.arenaMatch)) return false;
    return !!(ent.isWb16 || ent.guildBoss || ent.goldBoss || ent.kind === 'boss' || ent.cls === 'boss');
  }
  function bossName(ent) {
    if (ent.ctcNpc === 'thaithu') return 'Thái Thú Hộ Thành';
    return ent.n || ent.name || ent.botName || 'Boss';
  }
  function heroGuildName() {
    var S = gameS();
    if (S && S.guild && S.guild.name) return S.guild.name;
    var f = gameFn('bcGuildNameForKey');
    if (f) { try { return f('hero') || ''; } catch (e) {} }
    return '';
  }
  function botGuild(bot) {
    try {
      var kFn = gameFn('bcKeyOfBot'), nFn = gameFn('bcGuildNameForKey');
      if (kFn && nFn) { var k = kFn(bot); if (k) return nFn(k) || ''; }
    } catch (e) {}
    return '';
  }
  function sessionFor(ent, create) {
    for (var i = 0; i < sessions.length; i++) if (sessions[i].ent === ent && !sessions[i].done) return sessions[i];
    if (!create) return null;
    var s = {
      ent: ent, name: bossName(ent), rows: {}, total: 0, hpLost: 0,
      lastHp: ent.hp, maxHp: ent.max || ent.maxHp || ent.hp,
      startedAt: nowT(), lastHitAt: nowT(), killerKey: null, done: false,
      kind: ent.ctcNpc === 'thaithu' ? 'ctc' : ent.isWb16 ? 'wb16' : ent.guildBoss ? 'guild' : ent.goldBoss ? 'gold' : 'field'
    };
    sessions.push(s);
    if (sessions.length > 6) sessions.splice(0, sessions.length - 6);
    curSession = s;
    return s;
  }
  function addDamage(ent, key, name, guild, dmg, isHero) {
    if (!ent || !(dmg > 0) || !isBossEnt(ent)) return;
    var s = sessionFor(ent, true);
    var row = s.rows[key];
    if (!row) row = s.rows[key] = { key: key, name: name || key, guild: guild || '', dmg: 0, hero: !!isHero };
    if (name) row.name = name;
    if (guild) row.guild = guild;
    row.dmg += dmg;
    s.total += dmg;
    s.lastHitAt = nowT();
    if (ent.hp <= 0) s.killerKey = key;
    curSession = s;
    renderPanel();
  }
  function heroRow() {
    var S = gameS();
    return { key: 'hero', name: (S && S.name) || 'Bạn', guild: heroGuildName() };
  }
  /* CTC hook (ctc.js damageUnit): atk = {name, guild, key} */
  window.__smallDmg = function (ent, atk, dmg) {
    if (!atk) return;
    addDamage(ent, atk.key || ('ctc:' + atk.name), atk.name, atk.guild, dmg, false);
  };

  function sortedRows(s) {
    return Object.keys(s.rows).map(function (k) { return s.rows[k]; })
      .sort(function (a, b) { return b.dmg - a.dmg; });
  }
  function winningGuild(s) {
    if (s.killerKey && s.rows[s.killerKey] && s.rows[s.killerKey].guild) return s.rows[s.killerKey].guild;
    var rows = sortedRows(s), byGuild = {}, best = '', bestD = -1;
    rows.forEach(function (r) { if (r.guild) byGuild[r.guild] = (byGuild[r.guild] || 0) + r.dmg; });
    Object.keys(byGuild).forEach(function (g) { if (byGuild[g] > bestD) { bestD = byGuild[g]; best = g; } });
    return best;
  }

  /* ---- panel DOM ---- */
  var pillEl = null, panelEl = null, summaryEl = null;
  function ensureDom() {
    if (pillEl || !document.body) return;
    var css = document.createElement('style');
    css.textContent =
      '#smPill{position:fixed;left:6px;top:118px;z-index:60;display:none;background:rgba(20,14,4,.82);' +
      'border:1px solid #b8860b;border-radius:14px;color:#ffd24a;font:700 12px sans-serif;padding:4px 9px;cursor:pointer}' +
      '#smPanel{position:fixed;left:6px;top:148px;z-index:60;display:none;width:230px;max-width:62vw;' +
      'background:rgba(16,12,6,.9);border:1px solid #8a6d1f;border-radius:10px;color:#f5e6c4;' +
      'font:12px sans-serif;padding:7px 9px;box-shadow:0 4px 18px rgba(0,0,0,.5)}' +
      '#smPanel h4,#smSummary h4{margin:0 0 5px;font-size:13px;color:#ffd24a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.smRow{display:flex;gap:5px;align-items:baseline;padding:1.5px 0}' +
      '.smRow .rk{width:16px;color:#c9a84c;font-weight:700}' +
      '.smRow .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.smRow .gd{color:#9fd8a8;font-size:11px}' +
      '.smRow .dm{font-weight:700;color:#fff}' +
      '.smRow .pc{width:42px;text-align:right;color:#ffd24a}' +
      '.smRow.me .nm{color:#7dd3fc;font-weight:700}' +
      '.smBar{height:3px;background:rgba(255,255,255,.14);border-radius:2px;margin:0 0 2px 21px}' +
      '.smBar i{display:block;height:100%;background:#e8b93a;border-radius:2px}' +
      '#smSummary{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:70;display:none;width:300px;max-width:88vw;' +
      'background:rgba(16,12,6,.94);border:1px solid #b8860b;border-radius:12px;color:#f5e6c4;' +
      'font:13px sans-serif;padding:11px 14px;box-shadow:0 6px 24px rgba(0,0,0,.6)}' +
      '#smSummary .win{color:#9fd8a8;font-weight:700;margin:2px 0 6px}' +
      '#smSummary .x{position:absolute;right:8px;top:6px;background:none;border:none;color:#ffd24a;font-size:16px;cursor:pointer}' +
      '.smPgBar{display:flex;gap:5px;align-items:center;margin:6px 0;flex-wrap:wrap}' +
      '.smPgBar button{background:#2a2113;color:#f5e6c4;border:1px solid #8a6d1f;border-radius:7px;' +
      'padding:4px 10px;font:700 13px sans-serif;cursor:pointer}' +
      '.smPgBar button.on{background:#b8860b;color:#1a1206}' +
      '.smPgBar .cnt{font-size:11px;color:#c9a84c}';
    document.head.appendChild(css);
    pillEl = document.createElement('button');
    pillEl.id = 'smPill';
    pillEl.addEventListener('click', function () { panelOpen = !panelOpen; renderPanel(true); });
    document.body.appendChild(pillEl);
    panelEl = document.createElement('div');
    panelEl.id = 'smPanel';
    document.body.appendChild(panelEl);
    summaryEl = document.createElement('div');
    summaryEl.id = 'smSummary';
    document.body.appendChild(summaryEl);
  }
  function rowsHtml(s, limit) {
    var rows = sortedRows(s);
    var top = rows.length ? rows[0].dmg : 1;
    var show = rows.slice(0, limit);
    var heroIn = show.some(function (r) { return r.hero; });
    if (!heroIn) { var hr = rows.filter(function (r) { return r.hero; })[0]; if (hr) show.push(hr); }
    return show.map(function (r) {
      var rank = rows.indexOf(r) + 1;
      var pc = s.total > 0 ? (r.dmg / s.total * 100) : 0;
      return '<div class="smRow' + (r.hero ? ' me' : '') + '"><span class="rk">' + rank + '</span>' +
        '<span class="nm">' + esc(r.name) + (r.guild ? ' <span class="gd">[' + esc(r.guild) + ']</span>' : '') + '</span>' +
        '<span class="dm">' + fmtN(r.dmg) + '</span><span class="pc">' + pc.toFixed(1) + '%</span></div>' +
        '<div class="smBar"><i style="width:' + Math.max(2, r.dmg / top * 100) + '%"></i></div>';
    }).join('');
  }
  var lastRenderAt = 0;
  function renderPanel(force) {
    ensureDom();
    if (!pillEl) return;
    var s = curSession;
    var active = s && !s.done && s.ent.hp > 0 && s.total > 0;
    if (!active) { pillEl.style.display = 'none'; panelEl.style.display = 'none'; return; }
    var t = Date.now();
    if (!force && t - lastRenderAt < 250) return;
    lastRenderAt = t;
    var rows = sortedRows(s);
    var topPc = rows.length && s.total > 0 ? Math.round(rows[0].dmg / s.total * 100) : 0;
    pillEl.textContent = '⚔ ' + (rows.length ? rows[0].name : '') + ' ' + topPc + '%';
    pillEl.style.display = 'block';
    if (panelOpen) {
      panelEl.innerHTML = '<h4>⚔ ' + esc(s.name) + '</h4>' + rowsHtml(s, 8);
      panelEl.style.display = 'block';
    } else panelEl.style.display = 'none';
  }
  function showSummary(s) {
    ensureDom();
    if (!summaryEl || s.total <= 0) return;
    var win = winningGuild(s);
    summaryEl.innerHTML = '<button class="x">✕</button><h4>⚔ ' + esc(s.name) + '</h4>' +
      (win ? '<div class="win">🏆 [' + esc(win) + ']</div>' : '') + rowsHtml(s, 10);
    summaryEl.style.display = 'block';
    summaryUntil = Date.now() + 12000;
    var x = summaryEl.querySelector('.x');
    if (x) x.addEventListener('click', function () { summaryEl.style.display = 'none'; summaryUntil = 0; });
  }
  function finishSession(s, died) {
    if (s.done) return;
    s.done = true;
    if (died && s.total > 0) showSummary(s);
    if (curSession === s) { /* keep for summary; pill hides via hp check */ }
    renderPanel(true);
  }

  /* =====================================================================
     2. BOSS AoE TELEGRAPHS + BOT DODGE
     ===================================================================== */
  var teles = [];           // {x,y,r,t,dur,boss,mine}
  var dodgeOn = true, aoeOn = true;
  var townTele = null;      // remembered town-boss telegraph for bot strike
  var aoeStats = { casts: 0, botHits: 0, botDodged: 0, heroHits: 0 };
  var AOE_R = 150, AOE_DUR = 1.1, AOE_CD = 6.5;

  function activeBosses() {
    var R = gameR(), out = [];
    if (!R) return out;
    if (R.town && R.goldBoss && R.goldBoss.hp > 0) out.push(R.goldBoss);
    (R.enemies || []).forEach(function (e) {
      if (e && e.hp > 0 && !e.dead && isBossEnt(e) && e.ctcNpc !== 'thaithu') out.push(e);
    });
    return out;
  }
  function attackersNear(boss, rad) {
    var R = gameR(), H = gameH(), list = [];
    if (H && R && R.life > 0 && Math.hypot(H.x - boss.x, H.y - boss.y) <= rad) list.push({ hero: true, x: H.x, y: H.y });
    ((R && R.aiBotsActive) || []).forEach(function (b) {
      if (b && b.hp > 0 && !b.removed && b._party !== 'arena' &&
          Math.hypot(b.x - boss.x, b.y - boss.y) <= rad) list.push({ bot: b, x: b.x, y: b.y });
    });
    return list;
  }
  function aoeTick(dt) {
    var R = gameR(), H = gameH();
    if (!R) return;
    /* town boss telegraph: bots dodge it; strike bots caught (hero already priced by stock) */
    var gb = (R.town && R.goldBoss && R.goldBoss.hp > 0) ? R.goldBoss : null;
    if (gb && gb.aoe) {
      townTele = { x: gb.aoe.x, y: gb.aoe.y, r: gb.aoe.r, boss: gb, mine: false, t: gb.aoe.t, dur: gb.aoe.dur };
    } else if (townTele) {
      strikeBots(townTele);
      townTele = null;
    }
    /* my telegraphs */
    for (var i = teles.length - 1; i >= 0; i--) {
      var te = teles[i];
      te.t += dt;
      if (te.t >= te.dur) {
        teles.splice(i, 1);
        strikeBots(te);
        if (H && R.life > 0 && Math.hypot(H.x - te.x, H.y - te.y) <= te.r + 10) {
          var P = R.P || {};
          var dmg = Math.max(1, Math.round((P.life || 100000) * 0.02));
          R.life = Math.max(0, R.life - dmg);
          aoeStats.heroHits++;
          var at = gameFn('addText');
          if (at) { try { at(H.x, H.y - 60, '-' + fmtN(dmg), '#ff5030', 15); } catch (e) {} }
          if (R.life <= 0) { var hd = gameFn('heroDeath'); if (hd) { try { hd(); } catch (e) {} } }
        }
        var bf = gameFn('burst');
        if (bf) { try { bf(te.x, te.y, '#ff9040'); } catch (e) {} }
      }
    }
    if (!aoeOn || R.tkBattle || R.arenaMatch) return;
    /* cast scheduler (field / wb16 / guild / stage bosses; town has its own) */
    activeBosses().forEach(function (boss) {
      if (boss === gb) return;
      if (boss.invulT > 0 || boss.stun > 0) return;
      boss.__aoeCd = (boss.__aoeCd == null ? 4 : boss.__aoeCd) - dt;
      if (boss.__aoeCd > 0) return;
      if (teles.some(function (t2) { return t2.boss === boss; })) return;
      var near = attackersNear(boss, 460);
      if (!near.length) { boss.__aoeCd = 1; return; }
      var heroNear = near.filter(function (a) { return a.hero; })[0];
      var pick = (heroNear && Math.random() < 0.5) ? heroNear : near[Math.floor(Math.random() * near.length)];
      var te2 = { x: pick.x, y: pick.y, r: AOE_R, t: 0, dur: AOE_DUR, boss: boss, mine: true, insideAtCast: {} };
      (R.aiBotsActive || []).forEach(function (b) {
        if (b && b.hp > 0 && Math.hypot(b.x - te2.x, b.y - te2.y) <= te2.r + 30) te2.insideAtCast[b.id] = 1;
      });
      teles.push(te2);
      aoeStats.casts++;
      boss.__aoeCd = AOE_CD;
      boss.act = 'at'; boss.actT = 0;
    });
  }
  function strikeBots(te) {
    var R = gameR();
    if (!R) return;
    (R.aiBotsActive || []).forEach(function (b) {
      if (!b || b.hp <= 0 || b.removed || b._party === 'arena') return;
      var inside = Math.hypot(b.x - te.x, b.y - te.y) <= te.r + 10;
      if (te.insideAtCast && te.insideAtCast[b.id] && !inside) aoeStats.botDodged++;
      if (inside) {
        aoeStats.botHits++;
        var dmg = Math.max(20, Math.round((b.maxHp || b.hp) * 0.07));
        b.hp = Math.max(0, b.hp - dmg);
        b.hitT = 0.12;
        if (R.txt) R.txt.push({ t: '-' + fmtN(dmg), x: b.x + (Math.random() * 30 - 15), y: b.y - 70, color: '#ff9040', size: 13, life: 0.8 });
      }
    });
  }
  function allTeles() {
    var list = teles.slice();
    if (townTele) list.push(townTele);
    return list;
  }
  /* dodge displacement applied after pkBotTick moves bots */
  function dodgeStep(prePos, dt) {
    if (!dodgeOn) return;
    var R = gameR();
    if (!R || R.tkBattle || R.arenaMatch) return;
    var list = allTeles();
    if (!list.length) return;
    (R.aiBotsActive || []).forEach(function (b) {
      if (!b || b.hp <= 0 || b.removed || b._party === 'arena') return;
      for (var i = 0; i < list.length; i++) {
        var te = list[i];
        var dx = b.x - te.x, dy = b.y - te.y;
        var d = Math.hypot(dx, dy);
        if (d > te.r + 30) continue;
        var pre = prePos[b.id] || { x: b.x, y: b.y };
        var ux, uy;
        if (d < 1) {
          var bx = pre.x - te.boss.x, by = pre.y - te.boss.y, bd = Math.hypot(bx, by) || 1;
          ux = bx / bd; uy = by / bd;
        } else { ux = dx / d; uy = dy / d; }
        var step = (b.spd || 150) * 2.1 * dt;
        var nx = pre.x + ux * step, ny = pre.y + uy * step;
        var mv = gameFn('botAiMove');
        var ok = false;
        if (mv) { try { ok = mv(b, nx, ny); } catch (e) {} }
        if (!ok) { b.x = nx; b.y = ny; }
        b.act = 'run';
        b.face = ux >= 0 ? 1 : -1;
        var df = gameFn('botAiFace');
        if (df) { try { df(b, ux, uy); } catch (e) {} }
        if (b.dashTrail && Math.random() < 0.5) b.dashTrail.push({ x: b.x, y: b.y, dir: b.dir, act: 'run', life: 0.18 });
        break;
      }
    });
  }
  function drawTeles() {
    if (!teles.length) return;
    var ctx = gameVal('CX');
    if (!ctx) return;
    teles.forEach(function (te) {
      var p = Math.min(1, te.t / te.dur);
      ctx.save();
      ctx.fillStyle = 'rgba(255,60,30,' + (0.10 + 0.16 * p) + ')';
      ctx.strokeStyle = 'rgba(255,90,40,.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(te.x, te.y, te.r, te.r * 0.45, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,60,30,.35)';
      ctx.beginPath(); ctx.ellipse(te.x, te.y, te.r * p, te.r * 0.45 * p, 0, 0, 7); ctx.fill();
      ctx.restore();
    });
  }

  /* =====================================================================
     3. STASH 5 PAGES + SORT + SELL PROTECTION
     ===================================================================== */
  var STASH_PAGES = 5, PAGE_SIZE = 60;
  var stashPage = 0;
  function itemPage(it) {
    var pg = it && typeof it.pg === 'number' ? Math.floor(it.pg) : 0;
    return Math.max(0, Math.min(STASH_PAGES - 1, pg));
  }
  function stashSortCmp(a, b) {
    var la = a.lock ? 1 : 0, lb = b.lock ? 1 : 0;
    if (la !== lb) return lb - la;
    if ((b.r || 0) !== (a.r || 0)) return (b.r || 0) - (a.r || 0);
    if ((b.lvl || 0) !== (a.lvl || 0)) return (b.lvl || 0) - (a.lvl || 0);
    return String(a.n || '').localeCompare(String(b.n || ''), 'vi');
  }
  function sortStashPage(page) {
    var tx = gameFn('stashTx');
    if (!tx) return false;
    var res = tx(function (st) {
      var idx = [];
      st.items.forEach(function (it, i) { if (itemPage(it) === page) idx.push(i); });
      var sorted = idx.map(function (i) { return st.items[i]; }).sort(stashSortCmp);
      idx.forEach(function (pos, j) { st.items[pos] = sorted[j]; });
      return { ok: true, msg: '' };
    });
    return !!(res && res.ok);
  }
  function pageCounts() {
    var read = gameFn('stashRead');
    var counts = [0, 0, 0, 0, 0];
    if (!read) return counts;
    try {
      var st = read().st;
      (st.items || []).forEach(function (it) { counts[itemPage(it)]++; });
    } catch (e) {}
    return counts;
  }
  function injectStashBar() {
    var cells = document.querySelectorAll('#mBody [data-si]');
    if (!cells.length && !document.querySelector('#mBody .smPgBar')) {
      /* empty stash: still show the bar above the bag grid if present */
    }
    var grid = cells.length ? cells[0].parentNode : null;
    if (!grid || document.querySelector('#mBody .smPgBar')) {
      if (!grid) return;
    }
    var counts = pageCounts();
    if (stashPage > STASH_PAGES - 1) stashPage = 0;
    /* stock header still prints the old /60 cap; cap is 300 now
       (bag count is <=60 and stays untouched) */
    try {
      var walker = document.createTreeWalker(document.getElementById('mBody'), NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        if (/\d+\/60/.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(/(\d+)\/60/g, function (m, n) {
            return (+n > 60) ? n + '/300' : m;
          });
        }
      }
    } catch (e) {}
    var bar = document.createElement('div');
    bar.className = 'smPgBar';
    var html = '';
    for (var p = 0; p < STASH_PAGES; p++) {
      html += '<button data-pg="' + p + '"' + (p === stashPage ? ' class="on"' : '') + '>' + (p + 1) +
        ' <span class="cnt">' + counts[p] + '/' + PAGE_SIZE + '</span></button>';
    }
    html += '<button data-sort="1">⇅ Sắp xếp</button>';
    bar.innerHTML = html;
    grid.parentNode.insertBefore(bar, grid);
    bar.querySelectorAll('[data-pg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stashPage = +btn.getAttribute('data-pg');
        var m = gameFn('stashModal');
        if (m) m('item');
      });
    });
    var sb = bar.querySelector('[data-sort]');
    if (sb) sb.addEventListener('click', function () {
      sortStashPage(stashPage);
      var m = gameFn('stashModal');
      if (m) m('item');
    });
    /* hide cells of other pages (data-si = real index, withdraw unchanged) */
    var read = gameFn('stashRead');
    var items = [];
    try { items = read().st.items || []; } catch (e) {}
    cells.forEach(function (cell) {
      var si = +cell.getAttribute('data-si');
      var it = items[si];
      cell.style.display = (it && itemPage(it) === stashPage) ? '' : 'none';
    });
  }
  function isProtectedItem(it) {
    if (!it) return false;
    if (it.lock) return true;
    if (it.set) return true;
    if ((it.r || 0) >= 4) return true;
    var sp = gameFn('sellProtected');
    if (sp) { try { if (sp(it)) return true; } catch (e) {} }
    return false;
  }

  /* =====================================================================
     WRAPS (kept outermost via periodic re-wrap check)
     ===================================================================== */
  var myHH = null, myBEA = null, myDot = null;
  var measuring = null;   /* re-wrap chains (guild/bc wrap after us) must not double-count */
  function wrapHeroHit() {
    var hh = gameFn('heroHit');
    if (!hh || hh === myHH) return;
    var orig = hh;
    myHH = function (skill, target) {
      if (!target || !isBossEnt(target) || !(target.hp > 0) || measuring === target) return orig.apply(null, arguments);
      var before = target.hp;
      measuring = target;
      var r;
      try { r = orig.apply(null, arguments); } finally { measuring = null; }
      var dealt = before - target.hp;
      if (dealt > 0) { var hr = heroRow(); addDamage(target, hr.key, hr.name, hr.guild, dealt, true); }
      return r;
    };
    window.heroHit = myHH;
  }
  function wrapBotExec() {
    var bea = gameFn('botExecuteAttack');
    if (!bea || bea === myBEA) return;
    var orig = bea;
    myBEA = function (bot, targetObj) {
      var ent = targetObj && targetObj.ent;
      var bossEnt = null;
      if (ent && isBossEnt(ent)) bossEnt = ent;
      else if (targetObj && targetObj.type === 'goldBoss') { var R = gameR(); if (R && R.goldBoss) bossEnt = R.goldBoss; }
      if (!bossEnt || !(bossEnt.hp > 0) || measuring === bossEnt) return orig.apply(null, arguments);
      var before = bossEnt.hp;
      measuring = bossEnt;
      var r;
      try { r = orig.apply(null, arguments); } finally { measuring = null; }
      var dealt = before - bossEnt.hp;
      if (dealt > 0 && bot) addDamage(bossEnt, 'bot:' + (bot.id || bot.name), bot.name, botGuild(bot), dealt, false);
      return r;
    };
    window.botExecuteAttack = myBEA;
  }
  function wrapBotDot() {
    var f = gameFn('botAiDotTick');
    if (!f || f === myDot) return;
    var orig = f;
    myDot = function (bot, dt) {
      var snaps = [];
      if (bot && bot._dots) bot._dots.forEach(function (d) {
        var ent = d.type === 'goldBoss' ? (gameR() && gameR().goldBoss) : d.ent;
        if (ent && isBossEnt(ent)) snaps.push({ ent: ent, hp: ent.hp });
      });
      var r = orig.apply(null, arguments);
      if (measuring) return r;
      snaps.forEach(function (sn) {
        var dealt = sn.hp - sn.ent.hp;
        if (dealt > 0 && bot) addDamage(sn.ent, 'bot:' + (bot.id || bot.name), bot.name, botGuild(bot), dealt, false);
      });
      return r;
    };
    window.botAiDotTick = myDot;
  }
  var installed = {};
  function installOnce(key, name, make) {
    if (installed[key]) return;
    var f = gameFn(name);
    if (!f) return;
    installed[key] = true;
    make(f);
  }
  function installWraps() {
    wrapHeroHit(); wrapBotExec(); wrapBotDot();
    installOnce('tick', 'tick', function (orig) {
      window.tick = function (dt) {
        var r = orig.apply(null, arguments);
        try { smallTick(dt || 0.016); } catch (e) { if (!window.__smallErr) window.__smallErr = String(e && e.stack || e); }
        return r;
      };
    });
    installOnce('draw', 'draw', function (orig) {
      window.draw = function () {
        var r = orig.apply(null, arguments);
        try { drawTeles(); } catch (e) {}
        return r;
      };
    });
    installOnce('pkBotTick', 'pkBotTick', function (orig) {
      window.pkBotTick = function (dt) {
        var R = gameR(), pre = {};
        if (dodgeOn && R && R.aiBotsActive) R.aiBotsActive.forEach(function (b) { if (b) pre[b.id] = { x: b.x, y: b.y }; });
        var r = orig.apply(null, arguments);
        try { dodgeStep(pre, dt || 0.016); } catch (e) {}
        return r;
      };
    });

    /* ===== v49 PERF (Thanh: "vào game vẫn còn giật lag dữ lắm") =====
       Đo profile cảnh đông (10 bot + ~150 quái): getAiBotsState bị
       gọi ~1.094 lần/giây (mỗi vòng lặp theo bot lại dựng toàn bộ
       trạng thái 60 bot), drawMinimap ~10% CPU bận vẽ lại mọi frame,
       save() ghi ~110KB 7-8 lần/10s, DOM log dài vô hạn. */
    installOnce('botsCache', 'getAiBotsState', function (orig) {
      var cache = null, cacheAt = 0;
      window.__perf49 = window.__perf49 || {};
      window.__perf49.botsCalls = 0; window.__perf49.botsCached = 0;
      window.getAiBotsState = function () {
        var now = Date.now();
        window.__perf49.botsCalls++;
        if (cache && now - cacheAt < 120) { window.__perf49.botsCached++; return cache; }
        cache = orig.apply(null, arguments);
        cacheAt = now;
        return cache;
      };
    });
    installOnce('minimap', 'drawMinimap', function (orig) {
      var lastReal = 0, snap = null, snapRect = null;
      window.__perf49 = window.__perf49 || {};
      window.__perf49.mmReal = 0; window.__perf49.mmBlit = 0;
      window.drawMinimap = function (ctx) {
        try {
          var big = false;
          try { var MINI = gameVal('MINI'); big = !!(MINI && MINI.big); } catch (e) {}
          var now = Date.now();
          if (!big && snap && snapRect && now - lastReal < 1600 /* v61 perf: minimap real draw 0.6fps, blit between */ && ctx && ctx.canvas) {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(snap, snapRect.x, snapRect.y);
            ctx.restore();
            window.__perf49.mmBlit++;
            return;
          }
          var r = orig.apply(null, arguments);
          lastReal = now;
          window.__perf49.mmReal++;
          if (!big && ctx && ctx.canvas) {
            var geomFn = gameFn('minimapGeom');
            var g = geomFn ? geomFn(false) : null;
            if (g && g.w > 0 && g.h > 0) {
              var scale = ctx.canvas.width / (ctx.canvas.clientWidth || ctx.canvas.width);
              var rx = Math.max(0, Math.floor(g.x * scale)), ry = Math.max(0, Math.floor(g.y * scale));
              var rw = Math.min(ctx.canvas.width - rx, Math.ceil(g.w * scale));
              var rh = Math.min(ctx.canvas.height - ry, Math.ceil(g.h * scale));
              if (rw > 0 && rh > 0) {
                if (!snap) snap = document.createElement('canvas');
                if (snap.width !== rw || snap.height !== rh) { snap.width = rw; snap.height = rh; }
                snap.getContext('2d').drawImage(ctx.canvas, rx, ry, rw, rh, 0, 0, rw, rh);
                snapRect = { x: rx, y: ry };
              }
            }
          }
          return r;
        } catch (e) { return orig.apply(null, arguments); }
      };
    });
    installOnce('saveDeb', 'save', function (orig) {
      var lastRun = 0, timer = null, pendingArgs = null;
      window.__perf49 = window.__perf49 || {};
      window.__perf49.saveCalls = 0; window.__perf49.saveRuns = 0;
      function run() {
        timer = null;
        lastRun = Date.now();
        window.__perf49.saveRuns++;
        /* v54 perf: save() serialize ~110KB = spike 70ms+ (longtask
           do duoc) — day sang idle time, khong chan frame dang ve.
           Flush khi an tab/beforeunload van chay ngay (flushSave). */
        var args = pendingArgs || [];
        if (window.requestIdleCallback && !window.__perf49.flushNow) {
          window.requestIdleCallback(function () { orig.apply(null, args); }, { timeout: 1500 });
          return;
        }
        return orig.apply(null, args);
      }
      window.save = function () {
        window.__perf49.saveCalls++;
        pendingArgs = arguments;
        var now = Date.now();
        if (now - lastRun >= 2000) return run();
        if (!timer) timer = setTimeout(run, 2000 - (now - lastRun));
      };
      window.__perf49.flushSave = function () { window.__perf49.flushNow = 1; if (timer) { clearTimeout(timer); run(); } else { lastRun = Date.now(); orig.apply(null, pendingArgs || []); } window.__perf49.flushNow = 0; };
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') window.__perf49.flushSave();
      });
      window.addEventListener('beforeunload', function () { window.__perf49.flushSave(); });
    });
    /* ===== v50 PERF round 2 (Thanh 17:03: "van con giat lag lam")
       Profile sau v49: draw la phan nang nhat, ke den tick 90 lan/giay
       (STEP 1/60 x 1.5 toc do game) voi nhieu viec lap lai moi tick
       cho tung bot/quai. Giam tan suat cac viec khong can chay 90/s:
       - checkMapBotsSpawn: 90/s -> 4/s (spawn/scheduler khong can nhanh hon)
       - botLifeApplyBand: moi bot 90/s -> 2/s lech pha (kiem tra band/drift)
       - botAiSyncOut: moi bot 90/s -> 2/s (ghi trang thai persist;
         bot chet/removed thi ghi ngay)
       - enemyAI quai xa (>850px, khong aggro, khong phai boss):
         chay 1/3 tick voi dt x3 (DoT/regen/di chuyen giu nguyen tong)
       Khong giam so bot/quy mo tran. ===== */
    window.__perf50 = window.__perf50 || { spawnSkip: 0, bandSkip: 0, syncSkip: 0, enemySkip: 0 };
    installOnce('spawnThrottle', 'checkMapBotsSpawn', function (orig) {
      var last = 0;
      window.checkMapBotsSpawn = function () {
        var now = Date.now();
        if (now - last < 250) { window.__perf50.spawnSkip++; return; }
        last = now;
        return orig.apply(null, arguments);
      };
    });
    installOnce('bandStagger', 'botLifeApplyBand', function (orig) {
      window.botLifeApplyBand = function (bot, keepHpFrac) {
        try {
          var now = Date.now();
          if (bot && bot._p50BandAt && now - bot._p50BandAt < 1200) {
            window.__perf50.bandSkip++;
            return false;
          }
          if (bot) bot._p50BandAt = now;
        } catch (e) {}
        return orig.apply(null, arguments);
      };
    });
    installOnce('syncStagger', 'botAiSyncOut', function (orig) {
      window.botAiSyncOut = function (bot) {
        try {
          if (bot && bot.hp > 0 && !bot.removed) {
            var now = Date.now();
            if (bot._p50SyncAt && now - bot._p50SyncAt < 1200) {
              window.__perf50.syncSkip++;
              return;
            }
            bot._p50SyncAt = now;
          }
        } catch (e) {}
        return orig.apply(null, arguments);
      };
    });
    installOnce('enemyStagger', 'enemyAI', function (orig) {
      window.enemyAI = function (ent, dt) {
        try {
          if (ent && ent.hp > 0 && !ent.aggro && !ent.goldBoss && !ent.isWb16 &&
              !ent.guildBoss && !ent.arenaBot && ent.kind !== 'boss' && ent.cls !== 'boss') {
            var H = gameH();
            if (H) {
              var dx = ent.x - H.x, dy = ent.y - H.y;
              if (dx * dx + dy * dy > 850 * 850) {
                ent._p50Acc = (ent._p50Acc || 0) + (dt || 0);
                ent._p50N = (ent._p50N || 0) + 1;
                if (ent._p50N % 6 !== 0) { window.__perf50.enemySkip++; return; }
                var acc = ent._p50Acc;
                ent._p50Acc = 0;
                return orig.call(null, ent, acc);
              }
              /* v61: quai gan chua aggro chay 1/2 tick, dt x2 */
              ent._p61Acc = (ent._p61Acc || 0) + (dt || 0);
              ent._p61N = (ent._p61N || 0) + 1;
              if (ent._p61N % 2 !== 0) { window.__perf50.enemySkip++; return; }
              var acc61 = ent._p61Acc;
              ent._p61Acc = 0;
              return orig.call(null, ent, acc61);
            }
          }
        } catch (e) {}
        return orig.apply(null, arguments);
      };
    });
    /* ===== v51 PERF round 3 + GIAM LINH/TANG EXP (Thanh 19:20-19:22:
       cau hinh thap + FPS60 van giat; "giam linh lai nhung bu lai
       tang kinh nghiem nhieu len"; "toc do linh ra van de vay").
       - Field mob dung san giam ~1/2: fieldBuild tao 32 diem x
         4-7 con (~128-160 con); giu boss + moi diem thu hai, bo
         diem con lai (quai cua diem bo bi go). Toc do ra lai
         (respawn 6s/diem) KHONG doi. Boss/TK/CTC khong dung.
       - EXP quai field x3 (expFor) — it linh hon nhung moi con
         nhieu EXP hon han, tong EXP/phut cao hon cu.
       - Bot EXP x2 (botLifeEntryGainExp) giu nhip tien bo.
       - enemyAI quai xa: 1/3 -> 1/6 tick (dt x6, tong giu nguyen). */
    window.__perf51 = window.__perf51 || { mobPtsBefore: 0, mobPtsAfter: 0, enBefore: 0, enAfter: 0, expMul: 6 };
    installOnce('fieldHalve', 'fieldBuild', function (orig) {
      window.fieldBuild = function () {
        var r = orig.apply(null, arguments);
        try {
          var R = gameR();
          var F = R && R.field;
          if (F && Array.isArray(F.pts) && F.pts.length > 8 && !F.__halved51) {
            F.__halved51 = 1;
            window.__perf51.mobPtsBefore = F.pts.length;
            window.__perf51.enBefore = (R.enemies || []).filter(function (e) { return e && !e.dead; }).length;
            var keep = [], drop = {};
            F.pts.forEach(function (pt, i) {
              if (pt.cls === 'boss' || i % 4 === 0) keep.push(pt); /* v56: giam linh tiep, con 1/4 goc */
              else drop[i] = pt;
            });
            var dropSet = new Set(Object.values(drop));
            R.enemies = (R.enemies || []).filter(function (e) { return !e || !dropSet.has(e.home); });
            F.pts = keep;
            window.__perf51.mobPtsAfter = keep.length;
            window.__perf51.enAfter = (R.enemies || []).filter(function (e) { return e && !e.dead; }).length;
          }
        } catch (e) {}
        return r;
      };
    });
    installOnce('expMul51', 'expFor', function (orig) {
      window.expFor = function () { return orig.apply(null, arguments) * 6; }; /* v56 EXP x6 */
    });
    installOnce('botExp51', 'botLifeEntryGainExp', function (orig) {
      window.botLifeEntryGainExp = function (e, amt) { return orig.call(null, e, (amt || 0) * 3); /* v56 bot EXP x3 */ };
    });
    /* ===== v61 PERF round 5 (Thanh 13/12 10:40: "Van con lag ban oi",
       cau hinh thap + FPS60). Profile v60 canh thanh 8 bot: draw
       ~10.9ms/frame (drawAiBot ~3ms, minimap 1.8, drawHeroStates
       spike aura), updateTop DOM ~1.6ms/frame (dung lai HTML buff
       icons moi lan goi), tick ~3.5ms. Dot nay cat manh o cau hinh
       THAP (Thanh choi thap), the gioi van song dong:
       - updateTop: 60/s -> 5/s (buff icon dem giay van dung)
       - draw: cat tran FX 36 / so sat thuong 24 / xac 12 o thap
       - drawAiBot bot xa >700px ve 1/2 frame, >1150px ve 1/3
         (bot gan/boss-zone nguyen 60fps, ten bang van hien khi gan)
       - drawAura + drawWeatherWorld: tat o thap (vong chan/mua)
       - enemyAI quai gan chua aggro: 1/2 tick dt x2
       Khong giam so bot/quy mo tran/do net. ===== */
    window.__perf61 = window.__perf61 || { topSkip: 0, fxTrim: 0, txtTrim: 0, botSkip: 0, auraSkip: 0, frame: 0 };
    function lowQ61() {
      try {
        var R = gameR();
        if (R && R.autoLowFx) return true;
        var up = gameFn('uiPrefs');
        return !!(up && up().quality === 'low');
      } catch (e) { return false; }
    }
    installOnce('topThrottle61', 'updateTop', function (orig) {
      var last = 0;
      window.updateTop = function () {
        var now = Date.now();
        if (now - last < 200) { window.__perf61.topSkip++; return; }
        last = now;
        return orig.apply(null, arguments);
      };
    });
    installOnce('drawCaps61', 'draw', function (orig) {
      window.draw = function () {
        window.__perf61.frame++;
        /* v61 urgent (Thanh 10:58: Gold Boss 340.96M/66.67M 100%,
           "danh khong vao mau"): tran mau ha max nhung hp hien tai
           khong ha theo -> hp >> max, danh mai khong tut thanh.
           Ep hp <= max moi frame cho MOI boss (giu % neu <=100%). */
        try {
          var RB = gameR();
          if (RB) {
            var fixBoss = function (e) {
              if (!e || typeof e.hp !== 'number') return;
              var mx = e.maxHp || e.max;
              if (mx > 0 && e.hp > mx) { e.hp = mx; window.__perf61.bossClamp = (window.__perf61.bossClamp || 0) + 1; }
            };
            if (RB.goldBoss) fixBoss(RB.goldBoss);
            (RB.enemies || []).forEach(function (e) {
              if (e && (e.goldBoss || e.isWb16 || e.guildBoss || e.kind === 'boss' || e.cls === 'boss')) fixBoss(e);
            });
            if (RB.wb16) fixBoss(RB.wb16);
          }
        } catch (e) {}
        try {
          if (lowQ61()) {
            var R = gameR();
            if (R) {
              if (Array.isArray(R.fx) && R.fx.length > 36) { window.__perf61.fxTrim += R.fx.length - 36; R.fx.splice(0, R.fx.length - 36); }
              if (Array.isArray(R.txt) && R.txt.length > 24) { window.__perf61.txtTrim += R.txt.length - 24; R.txt.splice(0, R.txt.length - 24); }
              if (Array.isArray(R.corpses) && R.corpses.length > 12) R.corpses.splice(0, R.corpses.length - 12);
            }
          }
        } catch (e) {}
        return orig.apply(null, arguments);
      };
    });
    installOnce('botFar61', 'drawAiBot', function (orig) {
      window.drawAiBot = function (ctx, bot) {
        try {
          if (bot && lowQ61()) {
            var H = gameH();
            if (H) {
              var dx = bot.x - H.x, dy = bot.y - H.y, d2 = dx * dx + dy * dy;
              var f = window.__perf61.frame;
              /* v93 mobile: bo ve cach frame bot xa (450/700/1150px
                 ve 1/2-1/3 frame = nhap nhay lien tuc o cau hinh
                 thap, Thanh 18/12). Chi bo bot ngoai man >1400px. */
              if (d2 > 1400 * 1400) { window.__perf61.botSkip++; return; }
            }
          }
        } catch (e) {}
        return orig.apply(null, arguments);
      };
    });
    ['drawAura', 'drawWeatherWorld'].forEach(function (nm) {
      installOnce(nm + '61', nm, function (orig) {
        window[nm] = function () {
          if (lowQ61()) { window.__perf61.auraSkip++; return; }
          return orig.apply(null, arguments);
        };
      });
    });
    /* ===== v65 PERF (Thanh duyet 13/12 15:55, audit Gemini):
       (a) FX culling: cau hinh thap hoac FPS thap -> FX bot cat
           manh (giu FX gan nhan vat chinh + moi nhat, tran 18),
           so sat thuong tran 16. FX nhan vat chinh giu day du.
       (b) Tat bong do/lam mo CSS o cau hinh thap.
       (c) Ve bot: do tach lop canh thanh 8 bot: drawAiBot ~59%
           phan ve, drawJxHero (than/vu khi/ngoai trang) ~78% cua
           drawAiBot, bong ~5%, ten con lai. Fix an toan: bot xa
           >450px ve 1/2 frame, >1400px (ngoai man hinh) bo han
           o cau hinh thap. Khong giam bot/do net. ===== */
    window.__perf65 = window.__perf65 || { fxCull: 0, txtCull: 0, botFarSkip: 0, botOffSkip: 0, emaMs: 16, lowFps: false, shadowOff: false };
    (function () {
      try {
        var st = document.createElement('style');
        st.id = 'v65lowfx';
        st.textContent = 'html.v65low *:not(img){box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important}';
        (document.head || document.documentElement).appendChild(st);
        setInterval(function () {
          var low = lowQ61();
          document.documentElement.classList.toggle('v65low', low);
          window.__perf65.shadowOff = low;
        }, 1000);
      } catch (e) {}
    })();
    installOnce('drawFx65', 'draw', function (orig) {
      var lastT = 0;
      window.draw = function () {
        var now = performance.now();
        if (lastT) {
          var dt = now - lastT;
          if (dt > 0 && dt < 1000) window.__perf65.emaMs = window.__perf65.emaMs * 0.92 + dt * 0.08;
          window.__perf65.lowFps = window.__perf65.emaMs > 26;
        }
        lastT = now;
        try {
          if (lowQ61() || window.__perf65.lowFps) {
            var R = gameR(), H = gameH();
            if (R && Array.isArray(R.fx) && R.fx.length > 18) {
              var keep = [], rest = [];
              R.fx.forEach(function (f) {
                var near = H && f && typeof f.x === 'number' && typeof f.y === 'number' &&
                  (f.x - H.x) * (f.x - H.x) + (f.y - H.y) * (f.y - H.y) < 320 * 320;
                (near ? keep : rest).push(f);
              });
              var room = Math.max(0, 18 - keep.length);
              var kept = keep.concat(rest.slice(rest.length - room));
              window.__perf65.fxCull += R.fx.length - kept.length;
              R.fx = kept;
            }
            if (R && Array.isArray(R.txt) && R.txt.length > 16) {
              window.__perf65.txtCull += R.txt.length - 16;
              R.txt.splice(0, R.txt.length - 16);
            }
          }
        } catch (e) {}
        return orig.apply(null, arguments);
      };
    });
    installOnce('botFar65', 'drawAiBot', function (orig) {
      window.drawAiBot = function (ctx, bot) {
        try {
          if (bot && lowQ61()) {
            var H = gameH();
            if (H) {
              var dx = bot.x - H.x, dy = bot.y - H.y, d2 = dx * dx + dy * dy;
              if (d2 > 1400 * 1400) { window.__perf65.botOffSkip++; return; }
              /* v93: khong ve cach frame nua (nhap nhay) */
            }
          }
        } catch (e) {}
        return orig.apply(null, arguments);
      };
    });
    installOnce('stashModal', 'stashModal', function (orig) {
      window.stashModal = function (tab) {
        var r = orig.apply(null, arguments);
        try {
          var cur = tab || 'item';
          if (cur === 'item') injectStashBar();
        } catch (e) {}
        return r;
      };
    });
    installOnce('stashDeposit', 'stashDeposit', function (orig) {
      window.stashDeposit = function (item) {
        var counts = pageCounts();
        var page = stashPage;
        if (counts[page] >= PAGE_SIZE) {
          page = counts.indexOf(Math.min.apply(null, counts));
          if (counts[page] >= PAGE_SIZE) page = stashPage; /* full: stock cap message */
        }
        var r = orig.apply(null, arguments);
        if (r && r.ok && item) {
          var tx = gameFn('stashTx');
          if (tx) {
            try {
              tx(function (st) {
                for (var i = st.items.length - 1; i >= 0; i--) {
                  if (st.items[i] && st.items[i].uid === item.uid && st.items[i].n === item.n) {
                    st.items[i].pg = page;
                    break;
                  }
                }
                return { ok: true, msg: '' };
              });
            } catch (e) {}
          }
          stashPage = page;
        }
        return r;
      };
    });
    installOnce('sell', 'sell', function (orig) {
      window.sell = function (item) {
        if (!item || item.lock || !isProtectedItem(item)) return orig.apply(null, arguments);
        var modal = gameFn('modal');
        if (!modal) return orig.apply(null, arguments);
        var val = 0;
        var iv = gameFn('itemValue');
        if (iv) { try { val = iv(item); } catch (e) {} }
        modal('<h3>⚠️ Bán đồ quý?</h3><p style="font-size:16px"><b>' + esc(item.n || '') + '</b>' +
          (val ? ' · ' + fmtN(val) + ' lượng' : '') + '</p>' +
          '<div style="display:flex;gap:8px;margin-top:10px">' +
          '<button class="btn" id="smSellYes" style="flex:1">Bán</button>' +
          '<button class="btn" id="smSellNo" style="flex:1">Huỷ</button></div>', function () {
          var y = document.getElementById('smSellYes');
          var n = document.getElementById('smSellNo');
          if (y) y.addEventListener('click', function () { orig(item); });
          if (n) n.addEventListener('click', function () { var cm = gameFn('closeModal'); if (cm) cm(); });
        });
      };
    });
    ['sellByFilter', 'sellUnmatched'].forEach(function (name) {
      installOnce(name, name, function (orig) {
        window[name] = function () {
          var S = gameS(), marked = [];
          if (S && S.inv) S.inv.forEach(function (it) {
            if (it && !it.lock && isProtectedItem(it)) { it.lock = 1; it.__smLock = 1; marked.push(it); }
          });
          try { return orig.apply(null, arguments); }
          finally { marked.forEach(function (it) { it.lock = 0; delete it.__smLock; }); }
        };
      });
    });
  }

  /* ---- per-tick housekeeping ---- */
  function smallTick(dt) {
    if (!inWorld()) return;
    wrapHeroHit(); wrapBotExec(); wrapBotDot();   /* stay outermost */
    aoeTick(dt);
    var R = gameR();
    /* session housekeeping: residual attribution + death/despawn */
    sessions.slice().forEach(function (s) {
      if (s.done) return;
      var ent = s.ent;
      var alive = ent.hp > 0 && !ent.dead;
      var present = ent.ctcNpc ? true
        : (R && R.goldBoss === ent) ? true
        : !!(R && (R.enemies || []).indexOf(ent) >= 0);
      if (alive && present) {
        if (ent.hp < s.lastHp) {
          var lost = s.lastHp - ent.hp;
          s.hpLost += lost;
          var attributed = s.total;
          var residual = (s.hpLost) - attributed;
          if (residual > Math.max(1, s.maxHp * 0.0005)) {
            var hr = heroRow();
            addDamage(ent, hr.key, hr.name, hr.guild, residual, true);
          }
        }
        if (ent.hp > s.lastHp) s.hpLost = Math.max(s.total, s.hpLost - (ent.hp - s.lastHp));
        s.lastHp = ent.hp;
      } else if (!alive) {
        /* final residual up to death */
        if (s.lastHp > 0) s.hpLost += s.lastHp;
        var resid2 = s.hpLost - s.total;
        if (resid2 > Math.max(1, s.maxHp * 0.0005)) {
          var hr2 = heroRow();
          var row = s.rows[hr2.key] || (s.rows[hr2.key] = { key: hr2.key, name: hr2.name, guild: hr2.guild, dmg: 0, hero: true });
          row.dmg += resid2; s.total += resid2;
          if (!s.killerKey) s.killerKey = hr2.key;
        }
        s.lastHp = 0;
        finishSession(s, true);
      } else {
        finishSession(s, false);   /* despawned / left map */
      }
    });
    if (summaryEl && summaryUntil && Date.now() > summaryUntil) {
      summaryEl.style.display = 'none'; summaryUntil = 0;
    }
    renderPanel();
  }

  /* ---------------- boot ---------------- */
  var bootIv = setInterval(function () {
    if (!inWorld()) return;
    installWraps();
    /* v49 perf: cắt DOM log — giữ 40 dòng cuối, log dài vô hạn làm
       layout/mutation nặng dần theo thời gian chơi. */
    if (!window.__perf49LogTrim) {
      window.__perf49LogTrim = setInterval(function () {
        try {
          ['log', 'logBox', 'u20Log', 'chatLog'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el && el.children && el.children.length > 40) {
              while (el.children.length > 40) el.removeChild(el.firstChild);
            }
          });
        } catch (e) {}
      }, 3000);
    }
    if (installed.tick && installed.pkBotTick) {
      clearInterval(bootIv);
      ensureDom();
    }
  }, 500);

  /* ---------------- harness hooks ---------------- */
  window.__small = {
    state: function () {
      var s = curSession;
      return {
        installed: Object.keys(installed),
        dodgeOn: dodgeOn, aoeOn: aoeOn,
        teles: teles.map(function (t) { return { x: Math.round(t.x), y: Math.round(t.y), r: t.r, t: +t.t.toFixed(2), dur: t.dur }; }),
        townTele: townTele ? { x: Math.round(townTele.x), y: Math.round(townTele.y), r: townTele.r } : null,
        session: s ? {
          name: s.name, kind: s.kind, total: Math.round(s.total), hpLost: Math.round(s.hpLost),
          bossHp: Math.round(s.ent.hp), bossMax: Math.round(s.maxHp), done: s.done,
          killerKey: s.killerKey, winningGuild: winningGuild(s),
          rows: sortedRows(s).map(function (r) {
            return { key: r.key, name: r.name, guild: r.guild, dmg: Math.round(r.dmg), hero: r.hero,
                     pc: s.total > 0 ? +(r.dmg / s.total * 100).toFixed(1) : 0 };
          })
        } : null,
        pillVisible: !!(pillEl && pillEl.style.display !== 'none'),
        panelOpen: panelOpen,
        summaryVisible: !!(summaryEl && summaryEl.style.display !== 'none'),
        stashPage: stashPage, pageCounts: pageCounts(), aoeStats: aoeStats
      };
    },
    setDodge: function (v) { dodgeOn = !!v; },
    setAoe: function (v) { aoeOn = !!v; if (!v) teles = []; },
    openPanel: function () { panelOpen = true; renderPanel(true); },
    sortPage: function (p) { return sortStashPage(p == null ? stashPage : p); },
    setPage: function (p) { stashPage = p; },
    isProtected: isProtectedItem,
    _castAt: function (x, y) {
      var boss = activeBosses()[0] || { x: x, y: y };
      var te = { x: x, y: y, r: AOE_R, t: 0, dur: AOE_DUR, boss: boss, mine: true, insideAtCast: {} };
      var R = gameR();
      ((R && R.aiBotsActive) || []).forEach(function (b) {
        if (b && b.hp > 0 && Math.hypot(b.x - x, b.y - y) <= AOE_R + 30) te.insideAtCast[b.id] = 1;
      });
      teles.push(te); aoeStats.casts++;
      return Object.keys(te.insideAtCast).length;
    },
    _sessions: sessions
  };
})();

/* ===== v58 BOSS TTK 3-4 PHÚT (Thanh 2026-12-13 00:11-00:12) =====
   "Chỉnh máu boss thế giới giảm nữa" + "Boss nào cũng tầm 3 4 phút
   là xong". Giáp/kháng GIỮ NGUYÊN mọi boss (triết lý của Thanh),
   chỉ neo máu theo castDps của acc Thanh:
   - World Boss wb16: cap castDps x35, trần 500M (v67) (features bundle,
     ép mỗi wb16Tick, boss đang sống hạ tại chỗ giữ % máu).
   - Boss Hoàng Kim field+town: cap x45 (features bundle); boss
     đang sống trên cap mới hạ tại chỗ ở governor dưới.
   - Boss Bang: máu = castDps x90 trần 1,6B (guild.js summon).
   - VIP Lữ Bố (dg vboss, đánh solo): máu = castDps x300 trần 5B
     (governor dưới; hero DPS đo thật ~1,46 castDps/s lên boss
     thường -> TTK ~3,4 phút).
   - CTC Thái Thú: x28 -> x90 castDps (ctc.js); cổng/trụ giữ thiết
     kế CTC. Đua boss tuần DG 75s + boss trấn thủ phó bản (giới hạn
     thời gian phó bản) giữ nguyên. */
(function () {
  'use strict';
  function castDps() {
    try {
      if (typeof botHeroPackage === 'function') {
        var p = botHeroPackage();
        if (p && p.castDps > 0) return p.castDps;
      }
    } catch (e) {}
    return 0;
  }
  function capEnt(ent, cap, maxKey) {
    if (!ent || !(cap > 0)) return 0;
    var cur = ent[maxKey] || ent.max || ent.maxHp || 0;
    if (!(cur > cap)) return 0;
    var f = Math.min(1, Math.max(0, (ent.hp || cur) / cur));
    ent[maxKey] = cap;
    if (ent.max !== undefined) ent.max = cap;
    if (ent.maxHp !== undefined) ent.maxHp = cap;
    ent.hp = Math.max(1, Math.round(cap * f));
    return 1;
  }
  function tick() {
    try {
      if (typeof R === 'undefined' || !R) return;
      var cd = castDps();
      if (!(cd > 0)) return;
      /* v64 (Thanh 13/12 12:59: Gold Boss Ba Lang 2,7B): castDps
         cua Thanh da phinh theo luc tay 25M+ nen x45 ra 2,7B, sat
         thuong thuc len boss (giap/khang + tran 0,2%/hit) khong
         tang tuyen tinh theo. Them TRAN CUNG 100M nhu wb16 (85M),
         governor 1s ha boss dang song tai cho giu % mau. */
      var goldCap = Math.min(100000000, Math.round(cd * 45));
      if (Array.isArray(R.enemies)) {
        for (var i = 0; i < R.enemies.length; i++) {
          var e = R.enemies[i];
          if (e && e.goldBoss && !e.isWb16) capEnt(e, goldCap, 'max');
        }
      }
      if (R.goldBoss && R.goldBoss.hp > 0) capEnt(R.goldBoss, goldCap, 'maxHp');
      try {
        if (typeof getGbState === 'function') {
          var st = getGbState();
          if (st && st.active && st.active.hp > 0) {
            if (capEnt(st.active, goldCap, 'maxHp')) st.active._v16BossMax = st.active.maxHp;
          }
        }
      } catch (e2) {}
      /* VIP Lữ Bố: đặt máu đúng đích 1 lần mỗi spawn (giữ % máu) */
      if (R.dg && R.dg.kind === 'vboss' && R.dg.boss && !R.dg.boss._v58Hp) {
        var b = R.dg.boss;
        var cur = b.max || b.maxHp || b.hp || 0;
        if (cur > 0) {
          var target = Math.min(5000000000, Math.round(cd * 300));
          var f = Math.min(1, Math.max(0, (b.hp || cur) / cur));
          b.max = target; if (b.maxHp !== undefined) b.maxHp = target;
          b.hp = Math.max(1, Math.round(target * f));
          b._v58Hp = 1;
        }
      }
    } catch (e) {}
  }
  setInterval(tick, 1000);
  window.__boss58 = { tick: tick, caps: { wb16: 35, wb16Ceil: 500000000, gold: 45, goldCeil: 100000000, guild: 90, guildCeil: 1600000000, vip: 300, thaithu: 90 } };
})();

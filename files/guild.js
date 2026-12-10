/* =====================================================================
   Võ Lâm Idle MOD — guild.js (v19, panel Phase A v36): BANG HỘI THẬT (real guilds)

   The stock game has NO guild system — only a display layer the bot
   work added (5 bot guilds on S.aiBots entries). This add-on grows
   that layer into a real, persisted guild system (Thanh's rules,
   2026-12-08: "Bang hội thì y như cũ. 1 bang 10 người. Bot cũng
   biết tự lập bang rồi vô bang"):

   - EVERY guild caps at 15 NGƯỜI total (v30; was 10) — the hero's
     own guild is the hero + at most 14 bot members; a bot guild with
     15 bots is full (the hero cannot join it until a slot opens).
   - Hero state: S.guild = null | {own, gid, name, role, since} in
     the save. FOUND his own guild (free, text-input name; he is
     Bang chủ) or JOIN any existing guild with a free slot.
   - DYNAMIC ECOLOGY on a slow cadence (an event every ~50–90s,
     never more): un-guilded bots JOIN guilds with free slots (the
     hero's guild included, same rule), un-guilded bots FOUND new
     guilds (max 8 bot guilds total; names from a fixed pool), and
     non-leader bots occasionally LEAVE a bot guild — that is what
     feeds the pool. Hero-guild members (e.hguild) never randomly
     leave. Bot-founded guilds persist in S.guildDyn
     ({next, list:[{gid, name}]}); membership itself stays on the
     bot entries (e.guild = gid, e.glead, e.hguild).
   - MINIMUM 10 (Thanh, 2026-12-10: "Tối thiểu 10 người"; was 5):
     EVERY guild must hold at least 10 people. Founding a bot guild
     therefore takes a leader + at least 9 followers at once
     (pool >= 10). A guild that falls below 10 is DISSOLVED —
     members return to the pool, dynamic guilds leave the registry,
     starting guilds are marked gone (S.guildGone); NO guild is
     exempt, the 5 starting guilds included (their leaders still
     never leave voluntarily, but a dissolution unseats everyone).
     The hero's own guild gets a forming grace: it is founded at 1
     (him) and bots join over time; once it has reached 10 it is
     "formed" (S.guild.formed) and the min-10 rule applies to it
     too. If a bot guild the hero belongs to dissolves, he becomes
     guildless and can found/join again. v30 MIGRATION (once per
     save, S.guildV30Mig): bot guilds below 10 are topped up from
     the free pool and the hero guild's grace is restored when it
     sits below 10 — nobody is dissolved on load.
   - BANG CHIẾN announcements: the features bundle's bang-chiến
     block calls window.__bcMarquee(text) (defined here) — a
     scrolling banner naming the Gold Boss killer and their guild.
   - Nameplate: the ENGINE already asks for a global
     getMyGuildTitle() when drawing the hero's label (the stock
     game never defined it). Defining it here lights the native
     guild line: '[Tên Bang] · Bang chủ' / '[Tên Bang]'. Bot
     nameplates resolve dynamic guild names through the features
     bundle's guildNameOf() (v19 patch).
   - Entry: minhud's TOP function row carries a "⚜ Bang Hội" slot
     immediately before Cài đặt (v20; it sat in the ☰ grid in
     v19 and rendered wrong — the stock .u20mi is a sprite
     button with no text styling). The slot proxy-clicks the
     hidden #ghBtn kept here; its click opens the panel.
   - GUILD BOSS (weekly): from the panel, in a field stage, a
     boss-template enemy spawns by the hero and the guild's bot
     members are drafted as a _party (the v15 instance-presence
     machinery). Kill it together for a guild-wide reward; the
     weekly gate lives on the save root (S.guildBossWeek) so
     guild-hopping can't farm it.

   Everything mutates the LIVE S and persists through the game's
   own save() — no pack/pending/reload commits. All game access
   goes through typeof/window/eval guards, like the other add-ons.
   ===================================================================== */
(function () {
  'use strict';

  var BOT_GUILDS = ['Thiên Hạ Hội', 'Phong Vân Minh', 'Thiết Huyết Đường', 'Nghĩa Khí Bang', 'Long Hổ Môn'];
  var GUILD_CAP = 15;           // people per guild, hero included (v30: Thanh 10 -> 15)
  var GUILD_MIN = 10;           // below this a guild is dissolved (v30: Thanh 5 -> 10)
  var HERO_BOT_CAP = 14;        // bot members in the hero's guild (hero = the 15th)
  var PARTY_MAX = 14;           // guild-boss party: mates drafted (hero + 14 = 15)
  var MAX_GUILDS = 8;           // bot guilds total (5 starting + up to 3 founded)
  var FOUND_NAMES = ['Hắc Phong Hội', 'Thanh Long Bang', 'Bạch Hổ Đường', 'Huyền Vũ Môn', 'Thiên Ưng Giáo', 'Cự Kình Bang', 'Phi Ưng Hội', 'Thiết Chưởng Bang', 'Kim Tiền Hội', 'Lạc Dương Bang'];
  var GB_HP_MUL = 75;           // guild boss HP = boss template max x 60 (calibrated in the v19 harness)
  var GB_DMG_MUL = 1.6;
  var GB_LIMIT_MS = 8 * 60 * 1000;
  var GB_KNB = 225;

  /* ---------------- game access helpers (lenhbai patterns) ---------------- */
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

  /* ---------------- guild state ---------------- */
  function entries() {
    var f = gameFn('getAiBotsState');
    if (!f) return [];
    try { return f() || []; } catch (e) { return []; }
  }
  function facName(key) {
    var facs = (window.JX && window.JX.factions) || [];
    for (var i = 0; i < facs.length; i++) if (facs[i] && facs[i].key === key) return facs[i].n;
    return key || '';
  }
  function botGuildMembers(gid) {
    return entries().filter(function (e) { return e && e.guild === gid; });
  }
  function botGuildLeader(gid) {
    var ms = botGuildMembers(gid);
    for (var i = 0; i < ms.length; i++) if (ms[i].glead) return ms[i];
    return ms[0] || null;
  }
  function heroMembers() {
    return entries().filter(function (e) { return e && e.hguild; });
  }
  function poolBots() {
    return entries().filter(function (e) {
      return e && (e.guild === null || e.guild === undefined) && !e.hguild;
    });
  }
  /* dynamic (bot-founded) guild registry, persisted in the save */
  function dynReg() {
    var S = gameS();
    if (!S) return null;
    if (!S.guildDyn || !S.guildDyn.list) S.guildDyn = { next: 5, list: [] };
    if (!S.guildDyn.next) S.guildDyn.next = 5;
    return S.guildDyn;
  }
  function guildName(gid) {
    if (gid === null || gid === undefined) return '';
    if (gid < 5) return BOT_GUILDS[gid] || '';
    var reg = dynReg();
    if (reg) for (var i = 0; i < reg.list.length; i++) if (reg.list[i].gid === gid) return reg.list[i].name || '';
    return '';
  }
  /* starting guilds that have been dissolved (persisted) */
  function guildGone() {
    var S = gameS();
    if (!S) return [];
    if (!Array.isArray(S.guildGone)) S.guildGone = [];
    return S.guildGone;
  }
  function guildExists(gid) {
    if (gid < 5) return guildGone().indexOf(gid) < 0;
    var reg = dynReg();
    if (!reg) return false;
    return reg.list.some(function (d) { return d.gid === gid; });
  }
  function allGuildIds() {
    var ids = [0, 1, 2, 3, 4].filter(function (g) { return guildExists(g); });
    var reg = dynReg();
    if (reg) reg.list.forEach(function (d) { ids.push(d.gid); });
    return ids;
  }
  /* people in a bot guild, counting the hero when he belongs to it */
  function guildPeople(gid) {
    var S = gameS();
    return botGuildMembers(gid).length + ((S && S.guild && !S.guild.own && S.guild.gid === gid) ? 1 : 0);
  }

  /* ---------------- dissolution (min-5 rule) ---------------- */
  function dissolveGuild(gid) {
    var S = gameS();
    if (!S) return false;
    var name = guildName(gid);
    entries().forEach(function (e) { if (e && e.guild === gid) { e.guild = null; e.glead = 0; } });
    if (gid >= 5) {
      var reg = dynReg();
      if (reg) reg.list = reg.list.filter(function (d) { return d.gid !== gid; });
    } else if (guildGone().indexOf(gid) < 0) {
      guildGone().push(gid);
    }
    if (S.guild && !S.guild.own && S.guild.gid === gid) {
      S.guild = null;
      toast('⚜ Bang ' + name + ' không đủ ' + GUILD_MIN + ' người nên đã giải tán — bạn đã rời bang.');
    } else if (name) {
      toast('📰 Bang ' + name + ' không đủ ' + GUILD_MIN + ' người nên đã giải tán.');
    }
    saveNow();
    return true;
  }
  function dissolveHeroGuild() {
    var S = gameS();
    if (!S || !S.guild || !S.guild.own) return false;
    var name = S.guild.name;
    entries().forEach(function (e) { if (e && e.hguild) e.hguild = 0; });
    S.guild = null;
    saveNow();
    toast('⚜ Bang ' + name + ' không đủ ' + GUILD_MIN + ' người nên đã giải tán.');
    return true;
  }
  function checkDissolutions() {
    var S = gameS();
    if (!S) return 0;
    var n = 0;
    allGuildIds().slice().forEach(function (gid) {
      var people = guildPeople(gid);
      if (people > 0 && people < GUILD_MIN) { if (dissolveGuild(gid)) n++; }
      else if (people === 0) {
        /* empty shell: clean up quietly */
        if (gid >= 5) { var reg = dynReg(); if (reg) reg.list = reg.list.filter(function (d) { return d.gid !== gid; }); }
        else if (guildGone().indexOf(gid) < 0) guildGone().push(gid);
      }
    });
    if (S.guild && S.guild.own) {
      if (heroMembers().length + 1 >= GUILD_MIN) {
        if (!S.guild.formed) { S.guild.formed = 1; saveNow(); }
      } else if (S.guild.formed) {
        if (dissolveHeroGuild()) n++;
      }
    }
    return n;
  }
  /* free bot slots in a guild: cap GUILD_CAP people — if the hero
     is a member of this guild he takes one of the seats */
  function guildBotLimit(gid) {
    var S = gameS();
    return (S && S.guild && !S.guild.own && S.guild.gid === gid) ? GUILD_CAP - 1 : GUILD_CAP;
  }
  function guildHasSpace(gid) {
    return botGuildMembers(gid).length < guildBotLimit(gid);
  }
  /* bot members of the hero's CURRENT guild (own guild: hguild bots;
     joined guild: that guild's bots) */
  function guildMates() {
    var S = gameS();
    if (!S || !S.guild) return [];
    if (S.guild.own) return heroMembers();
    return botGuildMembers(S.guild.gid);
  }
  function weekKey() {
    var d = new Date();
    var day = (d.getDay() + 6) % 7; // Mon = 0
    d.setDate(d.getDate() - day + 3); // Thursday of this week
    var firstThu = new Date(d.getFullYear(), 0, 4);
    var fday = (firstThu.getDay() + 6) % 7;
    firstThu.setDate(firstThu.getDate() - fday + 3);
    var week = 1 + Math.round((d - firstThu) / (7 * 24 * 3600 * 1000));
    return d.getFullYear() + '-W' + (week < 10 ? '0' : '') + week;
  }
  function bossDoneThisWeek() {
    var S = gameS();
    return !!S && S.guildBossWeek === weekKey();
  }

  /* The engine's native hero-nameplate guild slot (3.engine draw()
     calls getMyGuildTitle() if it exists — the stock game never
     defined it). */
  window.getMyGuildTitle = function () {
    var S = gameS();
    if (!S || !S.guild || !S.guild.name) return null;
    return '[' + S.guild.name + ']' + (S.guild.role === 'leader' ? ' · Bang chủ' : '');
  };

  /* ---------------- membership actions ---------------- */
  function cleanGuildName(raw) {
    var n = String(raw || '').replace(/[<>&"']/g, '').replace(/\s+/g, ' ').trim();
    if (n.length > 20) n = n.slice(0, 20).trim();
    return n;
  }
  function nameTaken(name) {
    var low = name.toLowerCase();
    var ids = allGuildIds();
    for (var i = 0; i < ids.length; i++) if (guildName(ids[i]).toLowerCase() === low) return true;
    var S = gameS();
    if (S && S.guild && S.guild.own && S.guild.name.toLowerCase() === low) return true;
    return false;
  }
  function doFound(rawName) {
    var S = gameS();
    if (!S || S.guild) return 'Bạn đã ở trong một bang rồi.';
    var name = cleanGuildName(rawName);
    if (name.length < 2) return 'Hãy nhập tên bang (ít nhất 2 ký tự).';
    if (nameTaken(name)) return 'Tên này đã có bang dùng — chọn tên khác nhé.';
    S.guild = { own: true, gid: -1, name: name, role: 'leader', since: Date.now() };
    saveNow();
    toast('⚜ Đã lập bang ' + name + '! Bạn là Bang chủ.');
    return null;
  }
  function doJoin(gid) {
    var S = gameS();
    if (!S || S.guild) return 'Bạn đã ở trong một bang rồi.';
    if (allGuildIds().indexOf(gid) < 0) return 'Bang không hợp lệ.';
    if (botGuildMembers(gid).length >= GUILD_CAP) return 'Bang đã đủ ' + GUILD_CAP + ' người — chờ có chỗ trống nhé.';
    S.guild = { own: false, gid: gid, name: guildName(gid), role: 'member', since: Date.now() };
    if (pendingInvite && pendingInvite.gid === gid) pendingInvite = null;
    saveNow();
    var lead = botGuildLeader(gid);
    toast('⚜ Đã gia nhập ' + guildName(gid) + (lead ? ' của ' + lead.name : '') + '!');
    return null;
  }
  function doLeave() {
    var S = gameS();
    if (!S || !S.guild || S.guild.own) return;
    var name = S.guild.name;
    S.guild = null;
    saveNow();
    toast('Đã rời bang ' + name + '.');
    /* his leaving may drop that guild below the minimum */
    try { checkDissolutions(); } catch (e) {}
  }
  function doDisband() {
    var S = gameS();
    if (!S || !S.guild || !S.guild.own) return;
    var name = S.guild.name;
    entries().forEach(function (e) { if (e && e.hguild) e.hguild = 0; });
    S.guild = null;
    saveNow();
    toast('Đã giải tán bang ' + name + '.');
  }

  /* ---------------- dynamic ecology: bots leave / join / found ----------------
     One event per eco step; steps run every ~50–90s of play. */
  var pendingInvite = null;   // {gid, until}
  var inviteNextAt = 0;
  var ecoNextAt = 0;

  function greetActiveBot(e, text) {
    var R = gameR();
    if (R && R.aiBotsActive) {
      for (var i = 0; i < R.aiBotsActive.length; i++) {
        var b = R.aiBotsActive[i];
        if (b && b.id === e.id && b.hp > 0) { b.bubbleText = text; b.bubbleT = 3.5; }
      }
    }
  }
  function ecoFound(pool) {
    var S = gameS();
    var reg = dynReg();
    if (!S || !reg) return 'wait';
    var used = {};
    allGuildIds().forEach(function (g) { used[guildName(g)] = 1; });
    if (S.guild && S.guild.own) used[S.guild.name] = 1;
    var name = null;
    for (var i = 0; i < FOUND_NAMES.length; i++) if (!used[FOUND_NAMES[i]]) { name = FOUND_NAMES[i]; break; }
    if (!name) return 'wait';
    var hash = gameFn('botLifeHash');
    var sorted = pool.slice().sort(function (a, b) {
      var oa = hash ? hash(a.id) % 7 : 0, ob = hash ? hash(b.id) % 7 : 0;
      if (ob !== oa) return ob - oa;
      return (b.lvl || 1) - (a.lvl || 1);
    });
    var founder = sorted[0];
    var gid = reg.next++;
    reg.list.push({ gid: gid, name: name });
    founder.guild = gid;
    founder.glead = 1;
    /* min-10 rule: a founding takes the leader + at least 9
       followers at once (ecoStep only calls this with pool >= 10) */
    var rest = sorted.slice(1);
    for (var j = 0; j < rest.length && j < GUILD_MIN - 1; j++) { rest[j].guild = gid; rest[j].glead = 0; }
    saveNow();
    toast('⚜ Giang hồ biến động: ' + founder.name + ' vừa lập bang ' + name + '!');
    return 'found:' + gid + ':' + name;
  }
  /* Hero-guild recruitment when the pool is empty: transfer one
     non-leader bot out of the largest bot guild. The donor drops
     below the minimum and dissolves by the rule at the next check
     (its members return to the pool), so bot guilds consolidate
     toward fewer, fuller guilds instead of the hero guild stalling
     at the old equilibrium. Never poaches a leader, never poaches
     the guild the hero belongs to. */
  function ecoPoachForHero() {
    var S = gameS();
    if (!S || !S.guild || !S.guild.own) return null;
    if (heroMembers().length >= HERO_BOT_CAP) return null;
    var best = null, bestSize = 0;
    var ids = allGuildIds();
    for (var i = 0; i < ids.length; i++) {
      if (S.guild && !S.guild.own && S.guild.gid === ids[i]) continue;
      var sz = botGuildMembers(ids[i]).length;
      if (sz >= GUILD_MIN && sz > bestSize) { best = ids[i]; bestSize = sz; }
    }
    if (best === null) return null;
    var cands = botGuildMembers(best).filter(function (e) { return !e.glead; });
    if (!cands.length) return null;
    var e = cands[Math.floor(Math.random() * cands.length)];
    e.guild = null;
    e.glead = 0;
    e.hguild = 1;
    saveNow();
    /* settle the donor immediately: if it fell below the minimum it
       dissolves NOW and its members return to the pool, so the next
       recruitment draws from the pool instead of poaching a second
       guild before the first dissolution has fired. */
    try { checkDissolutions(); } catch (err) {}
    toast('⚜ ' + e.name + ' đã gia nhập ' + S.guild.name + '!');
    greetActiveBot(e, 'Xin chào bang chủ! Từ nay ta là người của ' + S.guild.name + '!');
    return 'poach-hero:' + e.name;
  }
  function ecoJoin(pool) {
    var S = gameS();
    if (!S) return null;
    var heroAvail = !!(S.guild && S.guild.own && heroMembers().length < HERO_BOT_CAP);
    var targets = allGuildIds().filter(function (g) { return guildHasSpace(g); });
    if (!heroAvail && !targets.length) return null;
    var toHero = heroAvail && (Math.random() < 0.55 || !targets.length);
    if (toHero && !pool.length) return ecoPoachForHero();
    var e = pool[Math.floor(Math.random() * pool.length)];
    if (toHero) {
      e.hguild = 1;
      saveNow();
      toast('⚜ ' + e.name + ' đã gia nhập ' + S.guild.name + '!');
      greetActiveBot(e, 'Xin chào bang chủ! Từ nay ta là người của ' + S.guild.name + '!');
      return 'join-hero:' + e.name;
    }
    var gid = targets[Math.floor(Math.random() * targets.length)];
    e.guild = gid;
    e.glead = 0;
    saveNow();
    return 'join:' + gid + ':' + e.name;
  }
  function ecoLeave() {
    var cands = entries().filter(function (e) {
      return e && e.guild !== null && e.guild !== undefined && !e.glead && !e.hguild &&
        botGuildMembers(e.guild).length > GUILD_MIN;
    });
    if (!cands.length) return null;
    var e = cands[Math.floor(Math.random() * cands.length)];
    var gname = guildName(e.guild);
    e.guild = null;
    e.glead = 0;
    saveNow();
    if (Math.random() < 0.3) toast('📰 Tin giang hồ: ' + e.name + ' đã rời ' + gname + '.');
    return 'leave:' + e.name;
  }
  function ecoStepInner() {
    var S = gameS();
    if (!S) return 'no-save';
    try { checkDissolutions(); } catch (e) {}
    var pool = poolBots();
    var gcount = allGuildIds().length;
    /* founding gets its chance first once enough bots are free to
       satisfy the min-10 rule — otherwise joins would drain the
       pool forever and no new guild could ever form */
    if (pool.length >= GUILD_MIN && gcount < MAX_GUILDS && Math.random() < 0.45) return ecoFound(pool);
    if (pool.length && Math.random() < 0.7) {
      var joined = ecoJoin(pool);
      if (joined) return joined;
    }
    if (Math.random() < 0.5) {
      var left = ecoLeave();
      if (left) return left;
    }
    if (pool.length) return ecoJoin(pool) || 'wait';
    return 'wait';
  }
  function ecoStep() {
    var ev = ecoStepInner();
    /* a leave inside the step may have dropped a guild below
       the minimum — the min-10 rule fires immediately */
    try { checkDissolutions(); } catch (e) {}
    return ev;
  }
  /* ---------------- v30 migration (once per save) ----------------
     Min rose 5 -> 10: a guild that was legal at 5-9 must not die on
     load. Bot guilds below GUILD_MIN are topped up from the free
     pool (the v30 roster expansion feeds it 10 fresh bots); the
     hero's own guild re-enters its forming grace while below the
     new minimum (formed cleared until it first reaches 10). */
  function v30Migrate() {
    var S = gameS();
    if (!S || S.guildV30Mig) return;
    S.guildV30Mig = 1;
    if (S.guild && S.guild.own && heroMembers().length + 1 < GUILD_MIN) S.guild.formed = 0;
    var pool = poolBots();
    allGuildIds().forEach(function (gid) {
      var people = guildPeople(gid);
      while (people < GUILD_MIN && pool.length) {
        var e = pool.shift();
        e.guild = gid;
        e.glead = 0;
        people++;
      }
    });
    /* pool exhausted but a guild still below the minimum: rebalance
       from donor guilds holding more than the minimum (never below
       GUILD_MIN + 2) instead of letting the guild die on load. */
    allGuildIds().forEach(function (gid) {
      var people = guildPeople(gid);
      while (people < GUILD_MIN) {
        var donor = null, donorSize = 0;
        var ids = allGuildIds();
        for (var i = 0; i < ids.length; i++) {
          if (ids[i] === gid) continue;
          var sz = botGuildMembers(ids[i]).length;
          if (sz > GUILD_MIN + 2 && sz > donorSize) { donor = ids[i]; donorSize = sz; }
        }
        if (donor === null) break;
        var cands = botGuildMembers(donor).filter(function (e) { return !e.glead; });
        if (!cands.length) break;
        cands[0].guild = gid;
        cands[0].glead = 0;
        people++;
      }
    });
    saveNow();
  }
  function lifeTick() {
    if (!inWorld()) return;
    var S = gameS();
    if (!S) return;
    try { v30Migrate(); } catch (e) {}
    try { v36Migrate(); ensureRoles(); } catch (e) {}
    try { checkDissolutions(); } catch (e) {}
    var now = Date.now();
    if (!ecoNextAt) ecoNextAt = now + 25000 + Math.random() * 20000;
    if (now >= ecoNextAt) {
      ecoNextAt = now + 50000 + Math.random() * 40000;
      try { ecoStep(); } catch (e) {}
      if (panelOpen) renderPanel();
    }
    if (!S.guild) {
      if (pendingInvite && now > pendingInvite.until) pendingInvite = null;
      if (!inviteNextAt) inviteNextAt = now + 45000 + Math.random() * 45000;
      if (!pendingInvite && now >= inviteNextAt) {
        inviteNextAt = now + 90000 + Math.random() * 90000;
        var open = allGuildIds().filter(function (g) { return guildHasSpace(g); });
        if (open.length && Math.random() < 0.4) {
          var gid = open[Math.floor(Math.random() * open.length)];
          pendingInvite = { gid: gid, until: now + 5 * 60 * 1000 };
          var lead = botGuildLeader(gid);
          toast('📩 ' + (lead ? lead.name : 'Một bang') + ' (' + guildName(gid) + ') mời bạn gia nhập bang!');
          if (panelOpen) renderPanel();
        }
      }
    }
  }
  /* harness helper: one bot joins the hero's guild right now
     (forces a leave first if the pool is empty) */
  function forceRecruit() {
    var S = gameS();
    if (!S || !S.guild || !S.guild.own) return false;
    if (heroMembers().length >= HERO_BOT_CAP) return false;
    var pool = poolBots();
    if (!pool.length) { ecoLeave(); pool = poolBots(); }
    if (!pool.length) return !!ecoPoachForHero();
    if (!pool.length) return false;
    var e = pool[Math.floor(Math.random() * pool.length)];
    e.hguild = 1;
    saveNow();
    toast('⚜ ' + e.name + ' đã gia nhập ' + S.guild.name + '!');
    greetActiveBot(e, 'Xin chào bang chủ! Từ nay ta là người của ' + S.guild.name + '!');
    return true;
  }
  function forceInvite() {
    if (pendingInvite) return pendingInvite;
    var open = allGuildIds().filter(function (g) { return guildHasSpace(g); });
    if (!open.length) return null;
    var gid = open[Math.floor(Math.random() * open.length)];
    pendingInvite = { gid: gid, until: Date.now() + 5 * 60 * 1000 };
    return pendingInvite;
  }

  /* ---------------- guild boss ---------------- */
  var GB = { ent: null, partyIds: [], drafted: {}, converted: {}, zoneKey: null, deadline: 0, redraftAt: 0 };

  function zoneKey() {
    var R = gameR(), S = gameS();
    if (!R || !S) return '';
    return R.town ? 'town' : 'stage_' + (S.stage || 1);
  }
  function inInstance() {
    var R = gameR();
    return !!(R && (R.dg || R.tower || R.tower2 || R.dautruong || R.tk || R.tkBattle || R.phBattle || R.tyvo));
  }
  function spawnPosNearHero() {
    var R = gameR(), H = gameH();
    var maxW = (gameVal('WORLD') && gameVal('WORLD').w) || 3072;
    var maxH = (gameVal('WORLD') && gameVal('WORLD').h) || 3072;
    var ang = Math.random() * Math.PI * 2;
    var dist = 180 + Math.random() * 180;
    var sx = (H ? H.x : maxW / 2) + Math.cos(ang) * dist;
    var sy = (H ? H.y : maxH / 2) + Math.sin(ang) * dist;
    var iw = gameFn('inWorld');
    if (iw) { try { var p = iw(sx, sy); sx = p[0]; sy = p[1]; } catch (e) {} }
    var ow = gameFn('obsWalk'), os = gameFn('obsSnap');
    if (ow && os) { try { if (!ow(sx, sy)) { var q = os(sx, sy); sx = q[0]; sy = q[1]; } } catch (e) {} }
    return [sx, sy];
  }
  function pickBossTid(L) {
    var zf = gameFn('zoneForLevel');
    if (zf) { try { var z = zf(L); if (z && z.boss) return z.boss; } catch (e) {} }
    var zo = gameFn('zoneOf'), S = gameS();
    if (zo && S) { try { var z2 = zo(S.stage || 1); if (z2 && z2.boss) return z2.boss; } catch (e) {} }
    var defs = gameVal('GOLD_BOSS_DEFS');
    if (defs && defs.length) {
      var d = defs[Math.floor(Math.random() * defs.length)];
      if (d) return d.tid || d.id || null;
    }
    return null;
  }
  function bossBlockReason() {
    var S = gameS(), R = gameR();
    if (!S || !S.guild) return 'Chưa vào bang nào.';
    if (!R) return 'Chưa vào game.';
    if (GB.ent) return 'Boss Bang đang xuất hiện!';
    if (bossDoneThisWeek()) return 'Đã hạ Boss Bang tuần này.';
    if (R.town) return 'Hãy ra bãi ngoài thành để triệu hồi.';
    if (inInstance()) return 'Đang ở phó bản / tháp / đấu trường.';
    if (S.optHideWildBots) return 'Đang bật ẩn bot — tắt ẩn bot mới gọi được.';
    if (!guildMates().length) return 'Bang chưa có thành viên bot.';
    return null;
  }
  function summonBoss() {
    var reason = bossBlockReason();
    if (reason) return reason;
    var S = gameS(), R = gameR();
    var mk = gameFn('makeEnemy');
    if (!mk) return 'Chưa nạp được dữ liệu quái.';
    var L = Math.max(10, S.lvl || 1);
    var tid = pickBossTid(L);
    if (!tid) return 'Chưa tìm được mẫu boss.';
    var pos = spawnPosNearHero();
    var ent;
    try { ent = mk(tid, L, 'boss', pos[0], pos[1]); } catch (e) { return 'Tạo boss thất bại.'; }
    if (!ent) return 'Tạo boss thất bại.';
    ent.hp = ent.max = Math.floor((ent.max || ent.hp || 1000) * GB_HP_MUL);
    ent.dmg = Math.floor((ent.dmg || 10) * GB_DMG_MUL);
    ent.guildBoss = 1;
    ent.n = '👑 Boss Bang Hội · ' + String(ent.n || 'Boss').replace(/^👑\s*/, '');
    if (!R.enemies) R.enemies = [];
    R.enemies.push(ent);
    GB.ent = ent;
    GB.partyIds = [];
    GB.drafted = {};
    GB.converted = {};
    GB.zoneKey = zoneKey();
    GB.deadline = Date.now() + GB_LIMIT_MS;
    GB.redraftAt = 0;
    draftParty();
    toast('👑 Boss Bang Hội xuất hiện! Toàn bang cùng đánh!');
    return null;
  }
  function draftParty() {
    var R = gameR();
    if (!R || !GB.ent) return;
    var mk = gameFn('botLifeMakeBot');
    if (!mk) return;
    if (!R.aiBotsActive) R.aiBotsActive = [];
    var mates = guildMates();
    var activeById = {};
    R.aiBotsActive.forEach(function (b) { if (b) activeById[b.id] = b; });
    var inParty = 0;
    R.aiBotsActive.forEach(function (b) { if (b && b._party === 'guild') inParty++; });
    for (var i = 0; i < mates.length && inParty < PARTY_MAX; i++) {
      var e = mates[i];
      var ex = activeById[e.id];
      if (ex && ex._party === 'guild') continue; // already fighting for the guild
      if (ex) {
        ex._party = 'guild';
        ex.departT = 99999;
        if (GB.partyIds.indexOf(e.id) < 0) GB.partyIds.push(e.id);
        GB.converted[e.id] = 1;
        inParty++;
        continue;
      }
      var pos = spawnPosNearHero();
      var bot;
      try { bot = mk(e, pos[0], pos[1], 'Boss bang kìa, cùng lên nào!'); } catch (err) { continue; }
      if (!bot) continue;
      bot._party = 'guild';
      bot.departT = 99999;
      R.aiBotsActive.push(bot);
      if (GB.partyIds.indexOf(e.id) < 0) GB.partyIds.push(e.id);
      GB.drafted[e.id] = 1;
      inParty++;
      var up = gameFn('botLifeUpgradeTick');
      if (up) { for (var u = 0; u < 3; u++) { try { if (!up(bot, true)) break; } catch (err2) { break; } } }
    }
  }
  function endRun() {
    var R = gameR();
    if (R && R.aiBotsActive) {
      var sync = gameFn('botAiSyncOut');
      R.aiBotsActive = R.aiBotsActive.filter(function (b) {
        if (!b || b._party !== 'guild') return true;
        if (sync) { try { sync(b); } catch (e) {} }
        if (GB.drafted[b.id]) return false; // drafted by the run: leave the stage
        b._party = null;                    // converted wild bot: resume wild life
        b.departT = undefined;
        return true;
      });
    }
    GB.ent = null;
    GB.partyIds = [];
    GB.drafted = {};
    GB.converted = {};
    GB.zoneKey = null;
    GB.deadline = 0;
  }
  function settleBossKill() {
    var S = gameS();
    if (!S) { endRun(); return; }
    S.guildBossWeek = weekKey();
    var gold = 6000 * Math.max(1, S.lvl || 1);
    S.gold = (S.gold || 0) + gold;
    S.knb = (S.knb || 0) + GB_KNB;
    var gain = gameFn('botLifeEntryGainExp');
    var mates = guildMates();
    mates.forEach(function (e) {
      if (gain) { try { gain(e, 450 + (S.lvl || 1) * 30); } catch (err) {} }
      e.purse = (e.purse || 0) + 12 + Math.floor(Math.random() * 34);
      if (e.loot) e.loot.kills = (e.loot.kills || 0) + 1;
    });
    // mirror the credits onto active member bots' runtime purse:
    // botAiSyncOut overwrites e.purse from bot.purse at sync-out
    try {
      var R2 = gameR(), entryFn = gameFn('botLifeEntry');
      if (R2 && R2.aiBotsActive && entryFn) {
        R2.aiBotsActive.forEach(function (b) {
          if (!b) return;
          var be = null;
          try { be = entryFn(b); } catch (err) {}
          if (be && be.hguild) b.purse = be.purse;
        });
      }
    } catch (err) {}
    saveNow();
    toast('🏆 Hạ Boss Bang Hội! +' + fmt(gold) + ' vàng · +' + GB_KNB + ' KNB cho bạn, cả bang cùng hưởng!');
    endRun();
    if (panelOpen) renderPanel();
  }
  function bossTick() {
    if (!GB.ent) return;
    var R = gameR(), S = gameS();
    if (!R || !S) { endRun(); return; }
    var ent = GB.ent;
    if (ent.dead || ent.hp <= 0) { settleBossKill(); return; }
    if (!R.enemies) R.enemies = [];
    if (R.enemies.indexOf(ent) < 0) {
      /* the stage's wave machinery can rebuild R.enemies and drop
         foreign ents — re-assert the boss instead of losing the run
         (zone changes are caught by the zoneKey check below) */
      if (zoneKey() !== GB.zoneKey || inInstance()) { endRun(); return; }
      R.enemies.push(ent);
    }
    if (zoneKey() !== GB.zoneKey || inInstance()) { endRun(); return; }
    if (Date.now() > GB.deadline) {
      var ix = R.enemies.indexOf(ent);
      if (ix >= 0) R.enemies.splice(ix, 1);
      toast('Boss Bang Hội đã rút lui… tuần sau thử lại!');
      endRun();
      if (panelOpen) renderPanel();
      return;
    }
    // keep the party on the boss + re-draft the fallen
    var now = Date.now();
    if (R.aiBotsActive) {
      for (var i = 0; i < R.aiBotsActive.length; i++) {
        var b = R.aiBotsActive[i];
        if (!b || b._party !== 'guild' || b.hp <= 0 || b.removed) continue;
        if (!b.fleeing && !b.hostile) b.target = { type: 'monster', ent: ent, x: ent.x, y: ent.y };
      }
    }
    if (now >= GB.redraftAt) {
      GB.redraftAt = now + 5000;
      var activeById = {};
      if (R.aiBotsActive) R.aiBotsActive.forEach(function (b) { if (b) activeById[b.id] = b; });
      var missing = GB.partyIds.some(function (id) {
        var b = activeById[id];
        return !b || b._party !== 'guild';
      });
      if (missing && !S.optHideWildBots) draftParty();
    }
  }

  /* ---------------- Phase A (v36): chức danh + phe phái ----------------
     Official-style guild interface (preview approved 2026-12-10).
     Roles: Bang Chủ/Phó/Trưởng Lão/Đường Chủ/Bang Chúng, quota
     1/1/2/2/rest, auto-assigned by strength; the hero (as Bang Chủ)
     appoints manually (e.groleManual) and appointments persist.
     Camps: Chánh/Trung/Tà per guild; hero picks first time free,
     changing costs 1,000,000 gold. Bot guilds take a camp from
     their leader's Sims trait. War toggle (S.guildWar, default ON)
     gates the social flame-war drama; boss bang-chiến is Thanh's
     law and is NEVER gated by it. Chat-gắt checkbox is the existing
     S.social.spicy toggle. */
  var ROLES = [
    { k: 'master', n: 'Bang Chủ', c: '#ffd24a', quota: 1 },
    { k: 'vice', n: 'Phó Bang Chủ', c: '#fb923c', quota: 1 },
    { k: 'elder', n: 'Trưởng Lão', c: '#c084fc', quota: 2 },
    { k: 'hall', n: 'Đường Chủ', c: '#38bdf8', quota: 2 },
    { k: 'member', n: 'Bang Chúng', c: '#cbd5e1', quota: 99 }
  ];
  var CAMPS = [
    { k: 'chanh', n: 'Chánh Phái', short: 'Chánh', icon: '🔵', c: '#60a5fa', bd: '#3b82f6', bg: 'rgba(37,99,235,.16)', ds: 'Chính nghĩa võ lâm, hành hiệp trượng nghĩa' },
    { k: 'trung', n: 'Trung Lập', short: 'Trung', icon: '🟡', c: '#facc15', bd: '#eab308', bg: 'rgba(234,179,8,.10)', ds: 'Tiêu dao giang hồ, tự do lập trường' },
    { k: 'ta', n: 'Tà Phái', short: 'Tà', icon: '🔴', c: '#f87171', bd: '#ef4444', bg: 'rgba(220,38,38,.12)', ds: 'Bá đạo giang hồ, cường giả vi tôn' }
  ];
  var CAMP_CHANGE_COST = 1000000;
  var SECT_NAME36 = {
    shaolin: 'Thiếu Lâm', tianwang: 'Thiên Vương', yangmen: 'Dương Môn',
    tangmen: 'Đường Môn', wudu: 'Ngũ Độc', xiaoyao: 'Tiêu Dao',
    emei: 'Nga My', cuiyan: 'Thúy Yên', huashan: 'Hoa Sơn',
    gaibang: 'Cái Bang', tianren: 'Thiên Nhẫn', wudang: 'Võ Đang',
    kunlun: 'Côn Lôn', quanzhen: 'Toàn Chân'
  };
  var SECT_COLOR36 = {
    shaolin: '#ffd24a', tianwang: '#ffd24a', yangmen: '#ffd24a',
    tangmen: '#7ed957', wudu: '#7ed957', xiaoyao: '#7ed957',
    emei: '#6ec3ff', cuiyan: '#6ec3ff', huashan: '#6ec3ff',
    gaibang: '#ff9f43', tianren: '#ff9f43',
    wudang: '#d9a05b', kunlun: '#d9a05b', quanzhen: '#d9a05b'
  };
  function roleOf(k) { for (var i = 0; i < ROLES.length; i++) if (ROLES[i].k === k) return ROLES[i]; return ROLES[4]; }
  function campOf(k) { for (var i = 0; i < CAMPS.length; i++) if (CAMPS[i].k === k) return CAMPS[i]; return null; }
  function sectName36(key) { return SECT_NAME36[key] || facName(key) || key || ''; }
  function strengthCmp(a, b) {
    var d = (b.off || 0) - (a.off || 0); if (d) return d;
    d = (b.lvl || 1) - (a.lvl || 1); if (d) return d;
    return (b.reborn || 0) - (a.reborn || 0);
  }
  function assignRoles(members, leaderEntry) {
    /* members: bot entries of one guild; leaderEntry may be null
       (hero's own guild — hero is master, bots fill the rest) */
    var sorted = members.slice().sort(strengthCmp);
    var used = { master: leaderEntry ? 1 : 1, vice: 0, elder: 0, hall: 0 };
    sorted.forEach(function (e) {
      if (leaderEntry && e === leaderEntry) { e.grole = 'master'; e.groleManual = 0; return; }
      if (e.groleManual && e.grole && e.grole !== 'master' && used[e.grole] < roleOf(e.grole).quota) {
        used[e.grole]++;
      } else if (e.groleManual) { e.groleManual = 0; e.grole = null; }
    });
    sorted.forEach(function (e) {
      if (leaderEntry && e === leaderEntry) return;
      if (e.groleManual && e.grole) return;
      var pick = 'member';
      for (var i = 1; i < 4; i++) if (used[ROLES[i].k] < ROLES[i].quota) { pick = ROLES[i].k; break; }
      if (pick !== 'member') used[pick]++;
      e.grole = pick;
    });
  }
  function ensureRoles() {
    var S = gameS(); if (!S) return;
    entries().forEach(function (e) {
      if (!e) return;
      var inGuild = e.hguild || (e.guild !== null && e.guild !== undefined);
      if (!inGuild) { e.grole = null; e.groleManual = 0; }
    });
    allGuildIds().forEach(function (gid) {
      assignRoles(botGuildMembers(gid), botGuildLeader(gid));
    });
    if (S.guild && S.guild.own) assignRoles(heroMembers(), null);
  }
  function campMap() {
    var S = gameS(); if (!S) return {};
    if (!S.guildCamp || typeof S.guildCamp !== 'object') S.guildCamp = {};
    return S.guildCamp;
  }
  function campForGuild(gid) {
    var m = campMap();
    if (m[gid] && campOf(m[gid])) return m[gid];
    var lead = botGuildLeader(gid);
    var t = lead && lead.trait;
    var pref = (t === 'fierce' || t === 'sly') ? ['ta', 'trung', 'chanh']
      : (t === 'loyal' || t === 'calm') ? ['chanh', 'trung', 'ta']
      : ['trung', 'chanh', 'ta'];
    /* balance the three camps across guilds (official rivals sit in
       different camps); leader trait only breaks the tie */
    var counts = { chanh: 0, trung: 0, ta: 0 };
    for (var k in m) if (counts[m[k]] !== undefined) counts[m[k]]++;
    var camp = pref[0];
    pref.forEach(function (c) { if (counts[c] < counts[camp]) camp = c; });
    m[gid] = camp;
    return camp;
  }
  function heroCamp() {
    var S = gameS(); if (!S || !S.guild) return null;
    if (S.guild.own) return (S.guild.camp && campOf(S.guild.camp)) ? S.guild.camp : null;
    return campForGuild(S.guild.gid);
  }
  function warOn() { var S = gameS(); return !S || S.guildWar !== 0; }
  function spicyOn() { var S = gameS(); return !S || !S.social || S.social.spicy !== 0; }
  function v36Migrate() {
    var S = gameS(); if (!S || S.guildV36Mig) return;
    S.guildV36Mig = 1;
    if (S.guildWar === undefined) S.guildWar = 1;
    allGuildIds().forEach(function (gid) { campForGuild(gid); });
    try { ensureRoles(); } catch (e) {}
    saveNow();
  }
  function setHeroCamp(camp) {
    var S = gameS();
    if (!S || !S.guild || !S.guild.own) return 'Chỉ Bang Chủ mới chọn phe được.';
    if (!campOf(camp)) return 'Phe không hợp lệ.';
    var cur = heroCamp();
    if (cur === camp) return null;
    if (cur) {
      if ((S.gold || 0) < CAMP_CHANGE_COST) return 'Đổi phe cần ' + fmt(CAMP_CHANGE_COST) + ' lượng.';
      S.gold -= CAMP_CHANGE_COST;
    }
    S.guild.camp = camp;
    saveNow();
    toast('🚩 ' + S.guild.name + ' thuộc ' + campOf(camp).n + '!');
    return null;
  }
  function setMemberRole(id, role) {
    var S = gameS();
    if (!S || !S.guild || !S.guild.own) return 'Chỉ Bang Chủ mới đổi chức vụ được.';
    if (!roleOf(role) || role === 'master') return 'Chức vụ không hợp lệ.';
    var e = null;
    heroMembers().forEach(function (x) { if (String(x.id) === String(id)) e = x; });
    if (!e) return 'Không tìm thấy thành viên.';
    e.grole = role; e.groleManual = 1;
    /* quota: demote extra manual holders of the same role */
    var holders = heroMembers().filter(function (x) { return x !== e && x.groleManual && x.grole === role; });
    while (holders.length >= roleOf(role).quota) {
      var h = holders.pop(); h.grole = 'member'; h.groleManual = 0;
    }
    ensureRoles();
    saveNow();
    toast('⚜ ' + e.name + ' lên chức ' + roleOf(role).n + '!');
    return null;
  }
  var expelArmedId = null, expelArmedUntil = 0;
  function expelMember(id) {
    var S = gameS();
    if (!S || !S.guild || !S.guild.own) return 'Chỉ Bang Chủ mới trục xuất được.';
    var e = null;
    heroMembers().forEach(function (x) { if (String(x.id) === String(id)) e = x; });
    if (!e) return 'Không tìm thấy thành viên.';
    var total = heroMembers().length + 1;
    if (S.guild.formed && total - 1 < GUILD_MIN) {
      if (expelArmedId !== id || Date.now() > expelArmedUntil) {
        expelArmedId = id; expelArmedUntil = Date.now() + 4000;
        return 'Trục xuất nữa là bang dưới ' + GUILD_MIN + ' người và sẽ GIẢI TÁN. Chạm Trục xuất lần nữa nếu chắc chắn.';
      }
    }
    expelArmedId = null;
    e.hguild = 0; e.grole = null; e.groleManual = 0;
    saveNow();
    toast('⚜ Đã trục xuất ' + e.name + ' khỏi ' + S.guild.name + '.');
    try { checkDissolutions(); } catch (err) {}
    try { ensureRoles(); } catch (err) {}
    return null;
  }
  function inviteMember(id) {
    var S = gameS();
    if (!S || !S.guild || !S.guild.own) return 'Chỉ Bang Chủ mới mời được.';
    if (heroMembers().length >= HERO_BOT_CAP) return 'Bang đã đủ ' + GUILD_CAP + ' người.';
    var e = null;
    poolBots().forEach(function (x) { if (String(x.id) === String(id)) e = x; });
    if (!e) return 'Hiệp khách này không còn tự do.';
    e.hguild = 1; e.grole = null; e.groleManual = 0;
    ensureRoles();
    saveNow();
    toast('⚜ ' + e.name + ' đã gia nhập ' + S.guild.name + '!');
    greetActiveBot(e, 'Xin chào bang chủ! Từ nay ta là người của ' + S.guild.name + '!');
    return null;
  }
  /* truthful display data */
  function heroLC() {
    var R = gameR();
    try { if (R && R.P && R.P.main && R.P.main.tot > 0) return R.P.main.tot; } catch (e) {}
    return 0;
  }
  function botLC(e) {
    var base = heroLC();
    if (!base) return 0;
    var af = 1 + (((e.off || 0) + 3) / 6) * 0.3;   // v32 band x1.00..x1.30
    return Math.round(base * af);
  }
  function fmtLC(n) {
    if (!n) return '—';
    if (n >= 1000000) return (n / 1000000).toFixed(2).replace('.', ',') + 'tr';
    if (n >= 1000) return Math.round(n / 1000) + 'k';
    return '' + Math.round(n);
  }
  function activeBotIds() {
    var R = gameR(), m = {};
    if (R && R.aiBotsActive) R.aiBotsActive.forEach(function (b) { if (b && !b.removed && b.hp > 0) m[b.id] = 1; });
    return m;
  }
  function heroZoneKey() {
    var R = gameR(), S = gameS();
    if (!R || !S) return '';
    return R.town ? 'town' : 'stage_' + (S.stage || 1);
  }
  function botOnline(e) {
    return !(e.zone === 'town' && e.actKind === 'rest');
  }
  function botLoc(e, actIds) {
    if (!botOnline(e)) return 'Offline';
    if (e.actKind === 'tower') return 'Leo tháp';
    if (e.actKind === 'datao') return 'Dã Tẩu';
    if (e.zone === 'town') return 'Ba Lăng Huyện';
    if (e.zone && e.zone.indexOf('stage_') === 0) {
      var n = +e.zone.slice(6);
      var zo = gameFn('zoneOf');
      if (zo) { try { var z = zo(n); if (z && (z.n || z.name)) return z.n || z.name; } catch (err) {} }
      return 'Bãi luyện';
    }
    return 'Giang hồ';
  }
  function botSameMap(e, actIds) {
    return !!actIds[e.id] || (!!e.zone && e.zone === heroZoneKey());
  }
  function guildTotalLC(members, includeHero) {
    var t = includeHero ? heroLC() : 0;
    members.forEach(function (e) { t += botLC(e); });
    return t;
  }
  function guildOnlineCount(members) {
    return members.filter(botOnline).length;
  }

  /* ---------------- panel (official style) ---------------- */
  var panelOpen = false;
  var disbandArmedUntil = 0;
  var uiTab = 'ov';           // ov | mine | rivals
  var rivalGid = null;
  var selId = null;
  var detailId = null;
  var inviteOpen = false;
  var filt = { q: '', role: '', fac: '', st: '' };

  var CSS = '\
#ghPanel{position:fixed;inset:0;z-index:999992;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center}\
#ghBox{background:linear-gradient(180deg,rgba(58,10,16,.98),rgba(34,6,10,.98));border:2px solid #c8871a;border-radius:10px;width:min(881px,98vw);max-height:96vh;overflow-y:auto;color:#e2e8f0;padding:8px 12px;font-size:13px;box-shadow:0 0 0 2px #2a1503,0 10px 30px rgba(0,0,0,.8)}\
#ghBox *{box-sizing:border-box}\
.ghTitle{display:flex;justify-content:space-between;align-items:center;height:26px}\
.ghTitle h3{color:#ffd24a;font-size:17px;letter-spacing:.5px;text-shadow:0 2px 3px #000;margin:0}\
.ghTitle .gold{color:#fde047;font-size:13px;font-weight:700}\
#ghClose{width:26px;height:26px;border-radius:50%;border:2px solid #c8871a;background:linear-gradient(#7a1020,#42060f);color:#ffe9b0;text-align:center;line-height:20px;font-weight:900;cursor:pointer;padding:0}\
.ghTabs{display:flex;gap:6px;margin:3px 0 8px}\
.ghTabs button{flex:1;padding:7px 4px;font-size:13px;font-weight:700;color:#cbd5e1;background:rgba(10,20,26,.75);border:1px solid #3c5f68;border-radius:6px;cursor:pointer;min-height:36px}\
.ghTabs button.on{color:#1a1002;background:linear-gradient(#ffd24a,#d99a00);border-color:#ffe9b0}\
.ghCard{background:rgba(10,20,26,.65);border:1px solid #334e5a;border-radius:7px;padding:7px 11px}\
.ghBtn{padding:6px 12px;font-size:12px;font-weight:700;color:#e2e8f0;background:rgba(20,40,50,.9);border:1px solid #3c5f68;border-radius:5px;cursor:pointer;white-space:nowrap;min-height:34px}\
.ghBtn.on{color:#1a1002;background:linear-gradient(#ffd24a,#d99a00);border-color:#ffe9b0}\
.ghBtn.red{background:rgba(220,38,38,.25);border-color:#ef4444;color:#fca5a5}\
.ghBtn.sm{padding:4px 9px;font-size:11.5px;min-height:30px}\
.ghBtn:disabled{opacity:.45;cursor:default}\
.ghDim{color:#94a3b8}\
.ghPill{font-size:10px;padding:1px 6px;border-radius:4px;border:1px solid;white-space:nowrap}\
#ghBox select,#ghBox input[type=text]{background:#091317;border:1px solid #3c5f68;border-radius:4px;color:#e2e8f0;font-size:12px;padding:6px 7px;min-height:34px}\
.ghOv{display:flex;gap:10px;align-items:flex-start}\
.ghOvL{width:min(528px,60%);display:flex;flex-direction:column;gap:8px}\
.ghOvR{flex:1;display:flex;flex-direction:column;gap:7px;min-width:0}\
.ghCamps{display:flex;gap:8px}\
.ghCamp{flex:1;text-align:center;padding:7px 6px;border-radius:7px;border:1.5px solid;background:rgba(10,20,26,.75);cursor:pointer;color:#e2e8f0}\
.ghCamp .nm{font-size:15px;font-weight:800;margin-bottom:3px}\
.ghCamp .ds{font-size:11px;color:#cbd5e1;line-height:1.35;margin-bottom:5px}\
.ghCamp .st{font-size:11px;font-weight:700}\
.ghCamp:disabled{cursor:default}\
.ghGcard{padding:6px 10px}\
.ghGcard .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;gap:6px}\
.ghGcard .info{font-size:11.5px;color:#cbd5e1;line-height:1.5}\
.ghRhead{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap}\
.ghFilters{display:flex;gap:6px;margin-bottom:8px}\
.ghFilters input{flex:1 1 150px;min-width:110px}.ghFilters select{flex:0 1 auto;max-width:190px}\
.ghRoster{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 10px;border:1px solid #233a43;border-radius:6px;background:rgba(5,12,15,.65);padding:4px 8px}\
.ghRowM{display:flex;overflow:hidden;align-items:center;gap:5px;padding:4px 4px;min-height:32px;border-bottom:1px solid rgba(51,78,90,.45);font-size:12px;min-width:0;cursor:pointer}\
.ghRowM.hero{background:rgba(255,210,74,.08)}\
.ghRowM.sel{background:rgba(56,189,248,.10);outline:1px solid rgba(56,189,248,.5);border-radius:4px}\
.ghDot{width:7px;height:7px;border-radius:50%;flex-shrink:0}\
.ghRowM .nm{font-weight:700;color:#f1f5f9;white-space:nowrap;font-size:11.5px;overflow:hidden;text-overflow:ellipsis}\
.ghRowM .sub{margin-left:auto;text-align:right;color:#94a3b8;font-size:9.5px;white-space:nowrap}\
.ghRole{font-size:10.5px;font-weight:700;white-space:nowrap}\
.ghSect{font-size:10.5px;white-space:nowrap}\
.ghActbar{display:flex;gap:8px;align-items:center;margin-top:9px;flex-wrap:wrap}\
.ghRivalsel{display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap}\
.ghRivalsel button{flex:1 1 180px;min-width:160px;font-size:11.5px;padding:6px 6px}\
#ghMsg{text-align:center;min-height:18px;color:#9fe08a;font-size:13px;margin-top:6px}\
.ghNote{color:#94a3b8;font-size:12px;margin:3px 0;line-height:1.45}\
@media (max-width:640px){.ghOv{flex-direction:column}.ghOvL{width:100%}.ghRoster{grid-template-columns:minmax(0,1fr)}}\
';
  function buildUI() {
    if (document.getElementById('ghPanel')) return;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    var wrap = document.createElement('div');
    wrap.id = 'ghPanel';
    wrap.innerHTML = '<div id="ghBox"><div id="ghBody"></div><div id="ghMsg"></div></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closePanel(); });
    var body = document.getElementById('ghBody');
    body.addEventListener('click', onPanelClick);
    body.addEventListener('change', onPanelChange);
    body.addEventListener('input', onPanelInput);
  }
  function panelMsg(m) {
    var el = document.getElementById('ghMsg');
    if (el) el.textContent = m || '';
  }
  function openPanel() {
    buildUI();
    try { v36Migrate(); ensureRoles(); } catch (e) {}
    panelOpen = true;
    var p = document.getElementById('ghPanel');
    if (p) p.style.display = 'flex';
    lastSig = '';
    renderPanel(true);
  }
  function closePanel() {
    panelOpen = false;
    var p = document.getElementById('ghPanel');
    if (p) p.style.display = 'none';
  }
  function campPill(campKey, full) {
    var c = campOf(campKey);
    if (!c) return '';
    return '<span class="ghPill" style="color:' + c.c + ';border-color:' + c.c + '">' + c.icon + ' ' + (full ? c.n : c.short) + '</span>';
  }
  function sortedMembers(members) {
    return members.slice().sort(function (a, b) {
      var ra = ROLES.map(function (r) { return r.k; }).indexOf(a.grole || 'member');
      var rb = ROLES.map(function (r) { return r.k; }).indexOf(b.grole || 'member');
      if (ra !== rb) return ra - rb;
      return strengthCmp(a, b);
    });
  }
  function memberRowHtml(e, actIds, selectable) {
    var role = roleOf(e.grole || 'member');
    var on = botOnline(e);
    var same = on && botSameMap(e, actIds);
    var extra = same ? '<span class="ghPill" style="color:#4ade80;border-color:rgba(34,197,94,.4)">Cùng map</span>' : '';
    var sub = (e.lvl || 1) + '·CS' + (e.reborn || 0) + '·' + fmtLC(botLC(e)) +
      (extra ? '' : ' · <span style="color:' + (on ? '#93c5fd' : '#94a3b8') + '">' + esc(botLoc(e, actIds)) + '</span>');
    return '<div class="ghRowM' + (selId === e.id && selectable ? ' sel' : '') + '"' +
      (selectable ? ' data-sel="' + esc(e.id) + '"' : '') + '>' +
      '<span class="ghDot" style="background:' + (on ? '#22c55e' : '#64748b') + '"></span>' +
      '<span class="nm">' + esc(e.name) + '</span>' +
      '<span class="ghRole" style="color:' + role.c + '">[' + role.n + ']</span>' +
      '<span class="ghSect" style="color:' + (SECT_COLOR36[e.fac] || '#cbd5e1') + '">' + esc(sectName36(e.fac)) + '</span>' +
      extra + '<span class="sub">' + sub + '</span></div>';
  }
  function heroRowHtml(S, actIds) {
    var role = S.guild && S.guild.own ? 'Bang Chủ - Bạn' : 'Bang Chúng';
    var rc = S.guild && S.guild.own ? '#ffd24a' : '#cbd5e1';
    return '<div class="ghRowM hero"><span class="ghDot" style="background:#22c55e"></span>' +
      '<span class="nm">👑 ' + esc(S.name) + '</span>' +
      '<span class="ghRole" style="color:' + rc + '">[' + role + ']</span>' +
      '<span class="ghSect" style="color:' + (SECT_COLOR36[S.fac] || '#cbd5e1') + '">' + esc(sectName36(S.fac)) + '</span>' +
      '<span class="ghPill" style="color:#4ade80;border-color:rgba(34,197,94,.4)">Cùng map</span>' +
      '<span class="sub">' + (S.lvl || 1) + '·CS' + ((S.rw && S.rw.stat && S.rw.stat.reborn) || 0) + '·' + fmtLC(heroLC()) + '</span></div>';
  }
  function applyFilters(members, actIds) {
    return members.filter(function (e) {
      if (filt.role && (e.grole || 'member') !== filt.role) return false;
      if (filt.fac && e.fac !== filt.fac) return false;
      if (filt.st === 'online' && !botOnline(e)) return false;
      if (filt.st === 'offline' && botOnline(e)) return false;
      if (filt.st === 'samemap' && !botSameMap(e, actIds)) return false;
      if (filt.q) {
        var hay = (e.name + ' ' + sectName36(e.fac) + ' ' + botLoc(e, actIds)).toLowerCase();
        if (hay.indexOf(filt.q.toLowerCase()) < 0) return false;
      }
      return true;
    });
  }
  function filtersHtml() {
    var roleOpts = '<option value="">Tất cả chức vụ</option>' + ROLES.map(function (r) {
      return '<option value="' + r.k + '"' + (filt.role === r.k ? ' selected' : '') + '>' + r.n + '</option>';
    }).join('');
    var facKeys = Object.keys(SECT_NAME36);
    var facOpts = '<option value="">' + facKeys.length + ' môn phái</option>' + facKeys.map(function (k) {
      return '<option value="' + k + '"' + (filt.fac === k ? ' selected' : '') + '>' + SECT_NAME36[k] + '</option>';
    }).join('');
    var stOpts = [['', 'Mọi trạng thái'], ['samemap', 'Đang ở map này'], ['online', 'Online'], ['offline', 'Offline']].map(function (o) {
      return '<option value="' + o[0] + '"' + (filt.st === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
    return '<div class="ghFilters"><input type="text" id="ghQ" placeholder="Tìm tên / map..." value="' + esc(filt.q) + '">' +
      '<select id="ghFRole">' + roleOpts + '</select><select id="ghFFac">' + facOpts + '</select>' +
      '<select id="ghFSt">' + stOpts + '</select></div>';
  }
  function rosterHtml(members, actIds, selectable, heroFirst) {
    var S = gameS();
    var shown = applyFilters(sortedMembers(members), actIds);
    var h = '<div class="ghRoster" id="ghRoster">';
    if (heroFirst && S) h += heroRowHtml(S, actIds);
    shown.forEach(function (e) { h += memberRowHtml(e, actIds, selectable); });
    if (!shown.length && !heroFirst) h += '<div class="ghNote" style="padding:8px">Không có ai khớp bộ lọc.</div>';
    h += '</div>';
    return { html: h, shown: shown.length };
  }
  function guildCardHtml(name, isMine, campKey, masterName, count, online, totalLC, act, gid) {
    return '<div class="ghCard ghGcard"' + (isMine ? ' style="border-color:#d49b35;background:rgba(75,52,16,.22)"' : '') + '>' +
      '<div class="hd"><b style="color:' + (isMine ? '#ffd24a' : '#e2e8f0') + ';font-size:13.5px">⚔️ ' + esc(name) + '</b>' +
      (isMine ? '<span class="ghPill" style="color:#fde047;border-color:#a16207">Bang mình</span>'
              : '<span class="ghPill" style="color:#94a3b8;border-color:#334155">Đối thủ</span>') + '</div>' +
      '<div class="info">' + campPill(campKey) + ' Bang Chủ: <b style="color:#fff">' + esc(masterName || '?') + '</b>' +
      ' · <b style="color:#7dd3fc">' + count + '/' + GUILD_CAP + '</b> · Online <b style="color:#4ade80">' + online + '</b>' +
      ' · LC <b style="color:#fbbf24">' + fmtLC(totalLC) + '</b></div>' +
      '<button class="ghBtn sm" style="width:100%;margin-top:4px" data-act="' + act + '"' +
      (gid !== null && gid !== undefined ? ' data-gid="' + gid + '"' : '') + '>🔍 Xem thành viên</button></div>';
  }
  function overviewHtml(S, actIds) {
    var G = S.guild;
    var h = '<div class="ghOv"><div class="ghOvL">';
    if (!G) {
      if (pendingInvite) {
        var invLead = botGuildLeader(pendingInvite.gid);
        h += '<div class="ghCard" style="border-color:#8a6d2f"><b style="color:#ffd24a">📩 Lời mời gia nhập</b>' +
          '<div class="ghNote">' + esc(invLead ? invLead.name : '') + ' mời bạn vào <b style="color:#ffd24a">' +
          esc(guildName(pendingInvite.gid)) + '</b>.</div>' +
          '<div style="display:flex;gap:6px"><button class="ghBtn sm" data-act="join" data-gid="' + pendingInvite.gid + '">Gia Nhập</button>' +
          '<button class="ghBtn sm" data-act="dismissInvite">Để Sau</button></div></div>';
      }
      h += '<div class="ghCard"><b style="color:#ffd24a;font-size:13.5px">🏰 Lập Bang Hội</b>' +
        '<div style="display:flex;gap:6px;margin-top:7px"><input type="text" id="ghName" maxlength="20" placeholder="Tên Bang Hội:" style="flex:1;min-width:0">' +
        '<button class="ghBtn on" data-act="found">🏰 Lập Bang</button></div></div>';
      h += '<div class="ghCard"><b style="color:#ffd24a;font-size:13.5px">Các Bang Hiện Có</b>';
      allGuildIds().forEach(function (gid) {
        var ms = botGuildMembers(gid), lead = botGuildLeader(gid), full = ms.length >= GUILD_CAP;
        h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px">' +
          '<span>⚔️ <b>' + esc(guildName(gid)) + '</b> ' + campPill(campForGuild(gid)) +
          ' <span class="ghDim">' + esc(lead ? lead.name : '?') + ' · ' + ms.length + '/' + GUILD_CAP + '</span></span>' +
          '<button class="ghBtn sm" data-act="join" data-gid="' + gid + '"' + (full ? ' disabled' : '') + '>' +
          (full ? 'Đã Đủ ' + GUILD_CAP : 'Gia Nhập') + '</button></div>';
      });
      h += '</div>';
    } else {
      var mates = guildMates();
      var total = mates.length + 1;
      var online = guildOnlineCount(mates) + 1;
      h += '<div class="ghCard" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
        '<div><b style="color:#86efac;font-size:13px">✓ Sĩ số ' + total + '/' + GUILD_CAP + '</b>' +
        '<span class="ghDim" style="font-size:12px"> · Tối thiểu ' + GUILD_MIN + ' · Online <b style="color:#fff">' + online + '</b></span></div>' +
        '<div style="display:flex;gap:6px"><button class="ghBtn sm" data-act="tab" data-tab="mine">👥 Quản lý thành viên</button>' +
        (G.own ? '<button class="ghBtn sm" data-act="inviteOpen">➕ Mời thêm</button>' : '') + '</div></div>';
      /* camps */
      var cur = heroCamp();
      h += '<div class="ghCard"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
        '<b style="color:#ffd24a;font-size:13.5px">🚩 Phe Chánh / Trung / Tà</b>' +
        '<small class="ghDim">' + (cur ? 'Đổi phe: <b style="color:#ffd24a">' + fmt(CAMP_CHANGE_COST) + ' lượng</b>' : 'Chọn lần đầu: <b style="color:#86efac">Miễn phí</b>') + '</small></div>' +
        '<div class="ghCamps">' + CAMPS.map(function (c) {
          var isCur = cur === c.k;
          var st = isCur ? '<span style="color:#86efac">✓ Phe hiện tại</span>'
            : '<span style="color:#ffd24a">' + (cur ? 'Đổi phe (' + fmt(CAMP_CHANGE_COST) + ')' : 'Chọn phe (Miễn phí)') + '</span>';
          return '<button class="ghCamp" data-act="camp" data-camp="' + c.k + '"' +
            (G.own && !isCur ? '' : ' disabled') +
            ' style="border-color:' + c.bd + ';' + (isCur ? 'background:' + c.bg : 'opacity:.75') + '">' +
            '<div class="nm" style="color:' + c.c + '">' + c.icon + ' ' + c.n + '</div>' +
            '<div class="ds">' + c.ds + '</div><div class="st">' + st + '</div></button>';
        }).join('') + '</div></div>';
      /* war card */
      var war = warOn();
      h += '<div class="ghCard" style="' + (war ? 'border-color:#ef4444;background:rgba(220,38,38,.12)' : '') +
        ';display:flex;justify-content:space-between;align-items:center;gap:10px">' +
        '<div><b style="color:#fca5a5;font-size:13.5px">⚔️ Bang Chiến 3 Phe: <span style="color:' + (war ? '#f87171' : '#94a3b8') + '">' +
        (war ? 'ĐANG BẬT' : 'HÒA BÌNH') + '</span></b><br>' +
        '<label style="font-size:11.5px;color:#cbd5e1"><input type="checkbox" id="ghSpicy"' + (spicyOn() ? ' checked' : '') +
        ' style="vertical-align:-2px"> 🔥 Chat gắt &amp; thù dai</label></div>' +
        '<button class="ghBtn red" style="padding:7px 14px;font-weight:800" data-act="warToggle"' + (cur ? '' : ' disabled') + '>' +
        (war ? '🕊️ Tắt Bang Chiến' : '⚔️ Bật Bang Chiến') + '</button></div>';
      /* guild boss + leave/disband */
      var reason = bossBlockReason();
      h += '<div class="ghCard"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
        '<b style="color:#ffd24a;font-size:13.5px">👑 Boss Bang Hội</b>' +
        '<span class="ghDim" style="font-size:11.5px">Tuần này: <b style="color:#ffd24a">' +
        (GB.ent ? 'Boss đang xuất hiện!' : (bossDoneThisWeek() ? 'Đã hạ' : 'Chưa hạ')) + '</b> · Cùng đánh: ' + Math.min(mates.length, PARTY_MAX) + '</span>' +
        '<button class="ghBtn sm on" data-act="summon"' + (reason ? ' disabled' : '') + '>Triệu Hồi Boss Bang</button></div>' +
        (reason ? '<div class="ghNote">' + esc(reason) + '</div>' : '') + '</div>';
      h += '<div style="display:flex;gap:6px">' +
        (G.own
          ? '<button class="ghBtn sm red" data-act="disband" style="flex:1">' +
            (Date.now() < disbandArmedUntil ? 'Chạm Lần Nữa Để Giải Tán Thật!' : 'Giải Tán Bang') + '</button>'
          : '<button class="ghBtn sm" data-act="leave" style="flex:1">Rời Bang</button>') + '</div>';
    }
    h += '</div><div class="ghOvR"><b style="color:#e2d3b3;font-size:13px">⚖️ Cục Diện Giang Hồ</b>';
    if (G) {
      var mates2 = guildMates();
      var masterName = G.own ? S.name : ((botGuildLeader(G.gid) || {}).name || '?');
      h += guildCardHtml(G.name, true, heroCamp(), masterName, mates2.length + 1,
        guildOnlineCount(mates2) + 1, guildTotalLC(mates2, true), 'tabMine', null);
    }
    allGuildIds().forEach(function (gid) {
      if (G && !G.own && G.gid === gid) return;
      var ms = botGuildMembers(gid), lead = botGuildLeader(gid);
      h += guildCardHtml(guildName(gid), false, campForGuild(gid), lead ? lead.name : '?',
        ms.length, guildOnlineCount(ms), guildTotalLC(ms, false), 'viewRival', gid);
    });
    h += '</div></div>';
    return h;
  }
  function detailHtml(e) {
    var plusTot = 0;
    if (e.plus) for (var k in e.plus) plusTot += e.plus[k] || 0;
    var role = roleOf(e.grole || 'member');
    return '<div class="ghCard" style="margin-top:9px"><b style="color:#ffd24a">' + esc(e.name) + '</b> ' +
      '<span class="ghRole" style="color:' + role.c + '">[' + role.n + ']</span> ' +
      '<span style="color:' + (SECT_COLOR36[e.fac] || '#cbd5e1') + '">' + esc(sectName36(e.fac)) + '</span>' +
      '<div class="ghNote" style="color:#cbd5e1">Cấp ' + (e.lvl || 1) + ' · CS ' + (e.reborn || 0) +
      ' · LC ' + fmtLC(botLC(e)) + ' · Cường hóa +' + plusTot +
      ' · Kinh mạch ' + (e.km || 0) + ' · Ấn tầng ' + ((e.an && e.an.tier) || 1) +
      ' · Ngựa Lv' + (e.horseLv || 0) + ' · Pet Lv' + (e.petLv || 0) + ' · Cánh Lv' + (e.wingLv || 0) +
      ' · ' + esc(botLoc(e, activeBotIds())) + '</div></div>';
  }
  function mineHtml(S, actIds) {
    var G = S.guild;
    if (!G) return overviewHtml(S, actIds);
    var mates = guildMates();
    var total = mates.length + 1;
    var sameCount = mates.filter(function (e) { return botSameMap(e, actIds); }).length + 1;
    var r = rosterHtml(mates, actIds, !!G.own, true);
    var h = '<div class="ghRhead"><div><b style="color:#ffd24a;font-size:14px">⚔️ ' + esc(G.name) + '</b>' +
      '<span style="margin-left:6px">' + campPill(heroCamp(), true) + '</span></div>' +
      '<div class="ghDim" style="font-size:11.5px">Hiển thị <b style="color:#e2e8f0" id="ghShown">' + (r.shown + 1) + '</b> / <b style="color:#e2e8f0">' + total + '</b>' +
      ' · Online: <b style="color:#4ade80">' + (guildOnlineCount(mates) + 1) + '</b> · Map này: <b style="color:#7dd3fc">' + sameCount + '</b></div></div>' +
      filtersHtml() + r.html;
    if (G.own) {
      var sel = null;
      mates.forEach(function (e) { if (e.id === selId) sel = e; });
      h += '<div class="ghActbar">';
      if (sel) {
        var roleOpts = ROLES.slice(1).map(function (ro) {
          return '<option value="' + ro.k + '"' + ((sel.grole || 'member') === ro.k ? ' selected' : '') + '>' + ro.n + '</option>';
        }).join('');
        h += '<b style="color:' + roleOf(sel.grole || 'member').c + ';font-size:12.5px">' + esc(sel.name) + '</b>' +
          '<select id="ghRoleSel" style="color:' + roleOf(sel.grole || 'member').c + '">' + roleOpts + '</select>' +
          '<button class="ghBtn sm" data-act="detail" data-id="' + esc(sel.id) + '">Xem trang bị</button>' +
          '<button class="ghBtn sm red" data-act="expel" data-id="' + esc(sel.id) + '">Trục xuất</button>';
      } else {
        h += '<span class="ghDim" style="font-size:11.5px">Chạm một thành viên để đổi chức vụ</span>';
      }
      h += '<span style="flex:1"></span><span class="ghDim" style="font-size:11.5px">Chỗ trống: <b style="color:#7dd3fc">' +
        Math.max(0, GUILD_CAP - total) + '</b></span>' +
        '<button class="ghBtn sm on" data-act="inviteOpen">➕ Mời thành viên</button></div>';
      if (detailId) {
        var de = null;
        mates.forEach(function (e) { if (e.id === detailId) de = e; });
        if (de) h += detailHtml(de);
      }
      if (inviteOpen) {
        var pool = poolBots().slice().sort(strengthCmp);
        h += '<div class="ghCard" style="margin-top:9px"><b style="color:#ffd24a;font-size:13px">➕ Mời thành viên</b>';
        if (!pool.length) {
          h += '<div class="ghNote">Không còn hiệp khách tự do.</div>' +
            '<button class="ghBtn sm" data-act="inviteAuto">Mời tự động</button>';
        } else {
          pool.slice(0, 10).forEach(function (e) {
            h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:5px">' +
              '<span><b>' + esc(e.name) + '</b> <span style="color:' + (SECT_COLOR36[e.fac] || '#cbd5e1') + '">' + esc(sectName36(e.fac)) + '</span>' +
              ' <span class="ghDim">Cấp ' + (e.lvl || 1) + ' · CS ' + (e.reborn || 0) + ' · LC ' + fmtLC(botLC(e)) + '</span></span>' +
              '<button class="ghBtn sm" data-act="invite" data-id="' + esc(e.id) + '">Mời</button></div>';
          });
        }
        h += '</div>';
      }
    }
    return h;
  }
  function rivalsHtml(S, actIds) {
    var ids = allGuildIds().filter(function (gid) { return !(S.guild && !S.guild.own && S.guild.gid === gid); });
    if (!ids.length) return '<div class="ghNote">Giang hồ chưa có bang đối thủ nào.</div>';
    if (rivalGid === null || ids.indexOf(rivalGid) < 0) rivalGid = ids[0];
    var h = '<div class="ghRivalsel">' + ids.map(function (gid) {
      var c = campOf(campForGuild(gid));
      return '<button class="ghBtn' + (gid === rivalGid ? ' on' : '') + '" data-act="viewRival" data-gid="' + gid + '">' +
        '⚔️ ' + esc(guildName(gid)) + ' ' + (c ? c.icon + ' ' + c.short : '') + ' · ' + botGuildMembers(gid).length + '/' + GUILD_CAP + '</button>';
    }).join('') + '</div>';
    var ms = botGuildMembers(rivalGid), lead = botGuildLeader(rivalGid);
    var warPill = warOn() && heroCamp() && campForGuild(rivalGid) !== heroCamp()
      ? '<span class="ghPill" style="color:#f87171;border-color:rgba(239,68,68,.5);background:rgba(239,68,68,.14)">⚔️ Đang tuyên chiến</span>' : '';
    var r = rosterHtml(ms, actIds, false, false);
    h += '<div class="ghRhead"><div><b style="color:#ffd24a;font-size:14px">⚔️ ' + esc(guildName(rivalGid)) + '</b>' +
      '<span style="margin-left:6px">' + campPill(campForGuild(rivalGid), true) + '</span> ' + warPill + '</div>' +
      '<div class="ghDim" style="font-size:11.5px">Bang Chủ: <b style="color:#fff">' + esc(lead ? lead.name : '?') + '</b>' +
      ' · Quân số <b style="color:#7dd3fc">' + ms.length + '/' + GUILD_CAP + '</b> · Online: <b style="color:#4ade80">' + guildOnlineCount(ms) + '</b>' +
      ' · Tổng lực chiến: <b style="color:#fbbf24">' + fmtLC(guildTotalLC(ms, false)) + '</b></div></div>' +
      filtersHtml() + r.html;
    return h;
  }
  var lastSig = '';
  function panelSig(S) {
    try {
      return JSON.stringify({
        g: S.guild, bw: S.guildBossWeek || '', war: S.guildWar, spicy: S.social && S.social.spicy,
        camp: S.guildCamp, tab: uiTab, rival: rivalGid, sel: selId, det: detailId, invOpen: inviteOpen,
        inv: pendingInvite ? pendingInvite.gid : -1,
        hm: heroMembers().length,
        roles: entries().map(function (e) { return (e.grole || '') + (e.groleManual ? '!' : ''); }).join(','),
        sizes: allGuildIds().map(function (g) { return botGuildMembers(g).length; }),
        boss: !!GB.ent, armed: Date.now() < disbandArmedUntil, gold: S.gold || 0
      });
    } catch (e) { return ''; }
  }
  function renderPanel(force) {
    if (!panelOpen) return;
    var S = gameS();
    var body = document.getElementById('ghBody');
    if (!S || !body) return;
    try { v36Migrate(); ensureRoles(); } catch (e) {}
    var sig = panelSig(S);
    if (!force && sig === lastSig) return;
    lastSig = sig;
    var oldInp = document.getElementById('ghName');
    var oldVal = oldInp ? oldInp.value : null;
    var oldFocus = oldInp && document.activeElement === oldInp;
    var G = S.guild;
    if (!G && uiTab === 'mine') uiTab = 'ov';
    var actIds = activeBotIds();
    var tabs = '<div class="ghTabs">' +
      '<button class="' + (uiTab === 'ov' ? 'on' : '') + '" data-act="tab" data-tab="ov">Tổng Quan &amp; Phe</button>' +
      (G ? '<button class="' + (uiTab === 'mine' ? 'on' : '') + '" data-act="tab" data-tab="mine">Bang Mình (' + (guildMates().length + 1) + '/' + GUILD_CAP + ')</button>' : '') +
      '<button class="' + (uiTab === 'rivals' ? 'on' : '') + '" data-act="tab" data-tab="rivals">Bang Đối Thủ</button></div>';
    var h = '<div class="ghTitle"><h3>🏰 Bang Hội</h3>' +
      '<span class="gold">🪙 ' + fmt(S.gold || 0) + ' lượng</span>' +
      '<button id="ghClose" data-act="close">✕</button></div>' + tabs;
    if (uiTab === 'mine') h += mineHtml(S, actIds);
    else if (uiTab === 'rivals') h += rivalsHtml(S, actIds);
    else h += overviewHtml(S, actIds);
    body.innerHTML = h;
    if (oldVal !== null) {
      var inp2 = document.getElementById('ghName');
      if (inp2) { inp2.value = oldVal; if (oldFocus) { try { inp2.focus(); } catch (e) {} } }
    }
  }
  function refreshRosterOnly() {
    /* search/filter typing: swap only the roster grid, keep focus */
    var S = gameS(); if (!S) return;
    var actIds = activeBotIds();
    var members, heroFirst = false, selectable = false;
    if (uiTab === 'mine' && S.guild) { members = guildMates(); heroFirst = true; selectable = !!S.guild.own; }
    else if (uiTab === 'rivals' && rivalGid !== null) { members = botGuildMembers(rivalGid); }
    else return;
    var r = rosterHtml(members, actIds, selectable, heroFirst);
    var el = document.getElementById('ghRoster');
    if (el) {
      var tmp = document.createElement('div');
      tmp.innerHTML = r.html;
      el.replaceWith(tmp.firstChild);
    }
    var shown = document.getElementById('ghShown');
    if (shown) shown.textContent = r.shown + (heroFirst ? 1 : 0);
    lastSig = panelSig(S);
  }
  function onPanelInput(e) {
    if (e.target && e.target.id === 'ghQ') { filt.q = e.target.value; refreshRosterOnly(); }
  }
  function onPanelChange(e) {
    var t = e.target;
    if (!t) return;
    if (t.id === 'ghFRole') { filt.role = t.value; refreshRosterOnly(); }
    else if (t.id === 'ghFFac') { filt.fac = t.value; refreshRosterOnly(); }
    else if (t.id === 'ghFSt') { filt.st = t.value; refreshRosterOnly(); }
    else if (t.id === 'ghRoleSel' && selId) {
      var err = setMemberRole(selId, t.value);
      panelMsg(err || '');
      renderPanel(true);
    } else if (t.id === 'ghSpicy') {
      var S = gameS();
      if (S) {
        if (!S.social || typeof S.social !== 'object') S.social = { spicy: 1, ticker: 0, feed: [] };
        S.social.spicy = t.checked ? 1 : 0;
        saveNow();
      }
      lastSig = '';
    }
  }
  function onPanelClick(e) {
    var selRow = e.target && e.target.closest ? e.target.closest('[data-sel]') : null;
    if (selRow) { selId = selRow.getAttribute('data-sel'); renderPanel(true); return; }
    var btn = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!btn || btn.disabled) return;
    var act = btn.getAttribute('data-act');
    var S = gameS();
    if (act === 'close') closePanel();
    else if (act === 'tab') { uiTab = btn.getAttribute('data-tab'); renderPanel(true); }
    else if (act === 'tabMine') { uiTab = 'mine'; renderPanel(true); }
    else if (act === 'viewRival') { rivalGid = +btn.getAttribute('data-gid'); uiTab = 'rivals'; renderPanel(true); }
    else if (act === 'camp') {
      var errC = setHeroCamp(btn.getAttribute('data-camp'));
      panelMsg(errC || '');
      renderPanel(true);
    } else if (act === 'warToggle') {
      if (S) { S.guildWar = warOn() ? 0 : 1; saveNow(); toast(S.guildWar ? '⚔️ Bang Chiến 3 Phe: ĐANG BẬT' : '🕊️ Bang Chiến 3 Phe: HÒA BÌNH'); }
      renderPanel(true);
    } else if (act === 'inviteOpen') { inviteOpen = !inviteOpen; uiTab = 'mine'; renderPanel(true); }
    else if (act === 'invite') {
      var errI = inviteMember(btn.getAttribute('data-id'));
      panelMsg(errI || '');
      renderPanel(true);
    } else if (act === 'inviteAuto') {
      var got = ecoPoachForHero();
      panelMsg(got ? '' : 'Chưa mời được ai lúc này.');
      renderPanel(true);
    } else if (act === 'expel') {
      var errE = expelMember(btn.getAttribute('data-id'));
      if (!errE) { selId = null; detailId = null; }
      panelMsg(errE || '');
      renderPanel(true);
    } else if (act === 'detail') {
      detailId = detailId === btn.getAttribute('data-id') ? null : btn.getAttribute('data-id');
      renderPanel(true);
    } else if (act === 'found') {
      var inp = document.getElementById('ghName');
      var err = doFound(inp ? inp.value : '');
      panelMsg(err || 'Đã lập bang!');
      if (!err) uiTab = 'ov';
      renderPanel(true);
    } else if (act === 'join') {
      var err2 = doJoin(+btn.getAttribute('data-gid'));
      panelMsg(err2 || 'Đã gia nhập bang!');
      renderPanel(true);
    } else if (act === 'dismissInvite') {
      pendingInvite = null;
      inviteNextAt = Date.now() + 90000 + Math.random() * 90000;
      renderPanel(true);
    } else if (act === 'leave') {
      doLeave();
      panelMsg('Đã rời bang.');
      uiTab = 'ov';
      renderPanel(true);
    } else if (act === 'disband') {
      if (Date.now() < disbandArmedUntil) {
        disbandArmedUntil = 0;
        doDisband();
        panelMsg('Đã giải tán bang.');
        uiTab = 'ov';
      } else {
        disbandArmedUntil = Date.now() + 3000;
        panelMsg('Chạm lần nữa để giải tán thật — các thành viên sẽ rời bang.');
      }
      renderPanel(true);
    } else if (act === 'summon') {
      var err3 = summonBoss();
      if (err3) { panelMsg(err3); renderPanel(true); }
      else closePanel();
    }
  }

  /* ---------------- bang-chiến marquee ----------------
     The features bang-chiến block calls window.__bcMarquee(text)
     when a Gold Boss falls: a gold banner scrolls across the top
     of the screen naming the killer and their guild. */
  var mqQueue = [];
  function runMarquee() {
    var text = mqQueue.shift();
    if (text === undefined) return;
    var old = document.getElementById('bcMarquee');
    if (old) old.remove();
    var bar = document.createElement('div');
    bar.id = 'bcMarquee';
    bar.style.cssText = 'position:fixed;top:34px;left:0;width:100%;height:30px;overflow:hidden;background:rgba(20,12,4,.85);border-top:1px solid #c9a227;border-bottom:1px solid #c9a227;z-index:999980;pointer-events:none';
    var span = document.createElement('div');
    span.textContent = text;
    span.style.cssText = 'position:absolute;white-space:nowrap;line-height:30px;font-size:16px;font-weight:bold;color:#ffd24a;text-shadow:0 1px 2px #000;will-change:transform';
    bar.appendChild(span);
    document.body.appendChild(bar);
    var W = window.innerWidth || 915;
    var sw = Math.max(span.offsetWidth || 0, text.length * 9);
    var start = W, end = -sw - 20, t0 = null, DUR = 11000;
    function frame(ts) {
      if (!document.body.contains(bar)) return;
      if (!t0) t0 = ts;
      var p = (ts - t0) / DUR;
      if (p >= 1) { bar.remove(); runMarquee(); return; }
      span.style.transform = 'translateX(' + (start + (end - start) * p) + 'px)';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  window.__bcMarquee = function (text) {
    mqQueue.push(String(text || ''));
    if (!document.getElementById('bcMarquee')) runMarquee();
  };

  /* ---------------- panel entry button (☰ bảng tổng) ---------------- */
  function ensureEntryButton() {
    if (!inWorld()) return;
    if (document.getElementById('ghBtn')) return;
    var host = document.getElementById('ghBtnHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'ghBtnHost';
      host.style.display = 'none';
      document.body.appendChild(host);
    }
    var b = document.createElement('button');
    b.id = 'ghBtn';
    b.type = 'button';
    b.textContent = 'Bang Hội';
    b.addEventListener('click', function () { openPanel(); });
    host.appendChild(b);
  }

  /* ---------------- main loops ---------------- */
  setInterval(function () {
    try { ensureEntryButton(); } catch (e) {}
    try { lifeTick(); } catch (e) {}
    try { bossTick(); } catch (e) {}
    if (panelOpen) { try { renderPanel(); } catch (e) {} }
  }, 1000);
  setInterval(function () { try { bossTick(); } catch (e) {} }, 400);

  /* ---------------- debug hooks (harness) ---------------- */
  window.__guild = {
    state: function () {
      var S = gameS();
      return {
        guild: S ? S.guild : null,
        bossWeek: S ? S.guildBossWeek : null,
        week: weekKey(),
        pool: poolBots().length,
        heroMembers: heroMembers().length,
        mates: guildMates().length,
        totalGuilds: allGuildIds().length,
        guilds: allGuildIds().map(function (g) {
          var l = botGuildLeader(g);
          return { gid: g, name: guildName(g), size: botGuildMembers(g).length, leader: l ? l.name : null, dyn: g >= 5 };
        }),
        title: window.getMyGuildTitle(),
        bossActive: !!GB.ent,
        bossReason: bossBlockReason(),
        invite: pendingInvite,
        gone: guildGone().slice(),
        formed: S ? !!(S.guild && S.guild.formed) : false,
        min: GUILD_MIN,
        camp: heroCamp(),
        war: warOn(),
        camps: campMap(),
        roles: guildMates().map(function (e) { return { id: e.id, name: e.name, role: e.grole, manual: !!e.groleManual }; })
      };
    },
    found: doFound,
    join: doJoin,
    leave: doLeave,
    disband: doDisband,
    forceRecruit: forceRecruit,
    forceInvite: forceInvite,
    ecoStep: ecoStep,
    checkDissolutions: checkDissolutions,
    migrateV30: v30Migrate,
    dissolveGuild: dissolveGuild,
    marquee: function (t) { window.__bcMarquee(t); },
    summon: summonBoss,
    setCamp: setHeroCamp,
    heroCamp: heroCamp,
    campForGuild: campForGuild,
    setRole: setMemberRole,
    expel: expelMember,
    invite: inviteMember,
    ensureRoles: ensureRoles,
    warOn: warOn,
    tab: function (t) { uiTab = t; renderPanel(true); },
    select: function (id) { selId = id; renderPanel(true); },
    openPanel: openPanel,
    _bossTick: bossTick,
    gb: GB
  };
})();

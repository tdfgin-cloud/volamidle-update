/* =====================================================================
   Võ Lâm Idle MOD — guild.js (v19): BANG HỘI THẬT (real guilds)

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

  /* ---------------- panel ---------------- */
  var panelOpen = false;
  var disbandArmedUntil = 0;

  var CSS = '\
#ghPanel{position:fixed;inset:0;z-index:999992;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center}\
#ghBox{background:#171310;border:2px solid #c9a227;border-radius:14px;width:min(560px,94vw);max-height:92vh;overflow-y:auto;color:#e8dcc0;padding:14px 16px;font-size:15px;box-shadow:0 10px 40px rgba(0,0,0,.8)}\
#ghBox h2{margin:0 0 2px;color:#ffd98a;font-size:20px;text-align:center;letter-spacing:1px}\
#ghBox .sub{text-align:center;color:#b8a888;font-size:13px;margin-bottom:10px}\
#ghClose{float:right;background:none;border:none;color:#ffd98a;font-size:22px;cursor:pointer;line-height:1}\
.ghSec{border:1px solid #4a3a22;border-radius:10px;margin-top:10px;padding:10px 12px}\
.ghSecT{color:#ffd98a;font-size:16px;font-weight:bold;margin-bottom:6px}\
.ghRow{display:flex;align-items:center;gap:8px;margin:7px 0}\
.ghRow label{flex:0 0 118px;color:#ffd98a}\
.ghRow input[type=text]{flex:1;background:#241d16;border:1px solid #6b5836;border-radius:8px;color:#fff;padding:8px;font-size:16px;min-width:0}\
.ghBtn{background:#3a2c17;border:1px solid #6b5836;color:#ffd98a;border-radius:8px;padding:9px 12px;cursor:pointer;font-size:14px;min-height:44px}\
.ghBtn:disabled{opacity:.45;cursor:default}\
.ghBig{width:100%;background:linear-gradient(180deg,#8a1f1f,#5f1212);color:#ffd98a;border:2px solid #c9a227;border-radius:10px;padding:12px;font-size:17px;font-weight:bold;cursor:pointer;margin:8px 0 2px;min-height:48px}\
.ghBig:disabled{opacity:.45;cursor:default}\
.ghMem{display:flex;justify-content:space-between;gap:8px;padding:5px 8px;border:1px solid #33270f;border-radius:8px;margin:3px 0;background:#1d1712;font-size:13.5px}\
.ghMem .who{color:#e8dcc0}\
.ghMem .meta{color:#b8a888;white-space:nowrap}\
.ghMem.me{border-color:#8a6d2f;background:#241a10}\
.ghNote{color:#b8a888;font-size:12.5px;margin:3px 0;line-height:1.45}\
.ghInvite{border:1px solid #8a6d2f;background:#2b2010;border-radius:10px;padding:9px 12px;margin-top:10px}\
#ghMsg{text-align:center;min-height:18px;color:#9fe08a;font-size:13px;margin-top:6px}\
.ghQuote{color:#9fc7e8;font-style:italic;font-size:13px;text-align:center;margin-top:10px}\
';
  function buildUI() {
    if (document.getElementById('ghPanel')) return;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    var wrap = document.createElement('div');
    wrap.id = 'ghPanel';
    wrap.innerHTML = '<div id="ghBox"><button id="ghClose">✕</button><h2>⚜ BANG HỘI ⚜</h2>' +
      '<div class="sub" id="ghInfo">…</div><div id="ghBody"></div><div id="ghMsg"></div></div>';
    document.body.appendChild(wrap);
    document.getElementById('ghClose').addEventListener('click', closePanel);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closePanel(); });
    document.getElementById('ghBody').addEventListener('click', onPanelClick);
  }
  function panelMsg(m) {
    var el = document.getElementById('ghMsg');
    if (el) el.textContent = m || '';
  }
  function openPanel() {
    buildUI();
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
  function memberRow(name, fac, lvl, tag, isMe) {
    return '<div class="ghMem' + (isMe ? ' me' : '') + '"><span class="who">' + esc(name) +
      (tag ? ' · <span style="color:#ffd98a">' + esc(tag) + '</span>' : '') +
      '</span><span class="meta">' + esc(fac) + ' · Lv' + (lvl || 1) + '</span></div>';
  }
  var lastSig = '';
  function panelSig(S) {
    try {
      return JSON.stringify({
        g: S.guild, bw: S.guildBossWeek || '',
        inv: pendingInvite ? pendingInvite.gid : -1,
        hm: heroMembers().length,
        sizes: allGuildIds().map(function (g) { return botGuildMembers(g).length; }),
        boss: !!GB.ent, armed: Date.now() < disbandArmedUntil
      });
    } catch (e) { return ''; }
  }
  function renderPanel(force) {
    if (!panelOpen) return;
    var S = gameS();
    var info = document.getElementById('ghInfo');
    var body = document.getElementById('ghBody');
    if (!S || !body) return;
    var sig = panelSig(S);
    if (!force && sig === lastSig) return;
    lastSig = sig;
    /* preserve a half-typed guild name across re-renders */
    var oldInp = document.getElementById('ghName');
    var oldVal = oldInp ? oldInp.value : null;
    var oldFocus = oldInp && document.activeElement === oldInp;
    info.textContent = S.name + ' · Cấp ' + (S.lvl || 1) + ' · ' + facName(S.fac) +
      (S.guild ? ' · ' + S.guild.name : ' · Chưa có bang');
    var h = '';
    var G = S.guild;
    if (!G) {
      if (pendingInvite) {
        var invLead = botGuildLeader(pendingInvite.gid);
        h += '<div class="ghInvite"><div class="ghSecT">📩 Lời mời gia nhập</div>' +
          '<div class="ghNote">' + esc(invLead ? invLead.name : '') + ' mời bạn vào <b style="color:#ffd98a">' +
          esc(guildName(pendingInvite.gid)) + '</b>.</div>' +
          '<div class="ghRow"><button class="ghBtn" data-act="join" data-gid="' + pendingInvite.gid + '">Gia Nhập</button>' +
          '<button class="ghBtn" data-act="dismissInvite">Để Sau</button></div></div>';
      }
      h += '<div class="ghSec"><div class="ghSecT">Lập Bang Mới</div>' +
        '<div class="ghRow"><label>Tên bang</label><input type="text" id="ghName" maxlength="20" placeholder="Nhập tên bang…"></div>' +
        '<button class="ghBig" data-act="found">Lập Bang — Bạn Là Bang Chủ</button></div>';
      h += '<div class="ghSec"><div class="ghSecT">Các Bang Hiện Có</div>';
      allGuildIds().forEach(function (gid) {
        var ms = botGuildMembers(gid);
        var lead = botGuildLeader(gid);
        var full = ms.length >= GUILD_CAP;
        h += '<div class="ghMem"><span class="who">' + esc(guildName(gid)) + '</span>' +
          '<span class="meta">Bang chủ: ' + esc(lead ? lead.name : '?') + ' · Sĩ số ' + ms.length + '/' + GUILD_CAP + '</span></div>' +
          '<div class="ghRow"><button class="ghBtn" data-act="join" data-gid="' + gid + '"' +
          (full ? ' disabled' : '') + '>' + (full ? 'Đã Đủ ' + GUILD_CAP + ' Người' : 'Gia Nhập ' + esc(guildName(gid))) + '</button></div>';
      });
      h += '</div>';
    } else {
      var mates = guildMates();
      var total = mates.length + 1;
      h += '<div class="ghSec"><div class="ghSecT">' + esc(G.name) + '</div>' +
        '<div class="ghNote">Bang chủ: <b style="color:#ffd98a">' +
        esc(G.own ? (S.name + ' (Bạn)') : ((botGuildLeader(G.gid) || {}).name || '?')) +
        '</b> · Sĩ số: ' + total + '/' + GUILD_CAP + '</div>';
      h += memberRow(S.name, facName(S.fac), S.lvl, G.own ? 'Bang chủ' : '', true);
      mates.forEach(function (e) {
        h += memberRow(e.name, facName(e.fac), e.lvl, e.glead ? 'Bang chủ' : '', false);
      });
      if (G.own) {
        h += '<div class="ghNote">' + (mates.length >= HERO_BOT_CAP
          ? 'Bang đã đủ ' + GUILD_CAP + ' người.'
          : 'Hiệp khách tự do sẽ lần lượt xin vào bang…') + '</div>';
      }
      h += '</div>';
      /* guild boss */
      var reason = bossBlockReason();
      h += '<div class="ghSec"><div class="ghSecT">👑 Boss Bang Hội (mỗi tuần 1 lần)</div>' +
        '<div class="ghNote">Triệu hồi ở bãi ngoài thành: toàn bang cùng đánh, hạ boss nhận vàng + KNB.</div>' +
        '<div class="ghNote">Tuần này: <b style="color:#ffd98a">' +
        (GB.ent ? 'Boss đang xuất hiện!' : (bossDoneThisWeek() ? 'Đã hạ' : 'Chưa hạ')) + '</b>' +
        ' · Thành viên cùng đánh: ' + Math.min(mates.length, PARTY_MAX) + '</div>' +
        '<button class="ghBig" data-act="summon"' + (reason ? ' disabled' : '') + '>Triệu Hồi Boss Bang</button>' +
        (reason ? '<div class="ghNote">' + esc(reason) + '</div>' : '') +
        '</div>';
      /* leave / disband */
      h += '<div class="ghSec">';
      if (G.own) {
        var armed = Date.now() < disbandArmedUntil;
        h += '<button class="ghBtn" data-act="disband" style="width:100%">' +
          (armed ? 'Chạm Lần Nữa Để Giải Tán Thật!' : 'Giải Tán Bang') + '</button>';
      } else {
        h += '<button class="ghBtn" data-act="leave" style="width:100%">Rời Bang</button>';
      }
      h += '</div>';
      /* flavour: a member's greeting line */
      if (mates.length) {
        var q = mates[Math.floor(Math.random() * mates.length)];
        if (q && q.quotePeace) h += '<div class="ghQuote">“' + esc(q.quotePeace) + '” — ' + esc(q.name) + '</div>';
      }
    }
    body.innerHTML = h;
    if (oldVal !== null) {
      var inp2 = document.getElementById('ghName');
      if (inp2) {
        inp2.value = oldVal;
        if (oldFocus) { try { inp2.focus(); } catch (e) {} }
      }
    }
  }
  function onPanelClick(e) {
    var t = e.target;
    var btn = t && t.closest ? t.closest('[data-act]') : null;
    if (!btn || btn.disabled) return;
    var act = btn.getAttribute('data-act');
    if (act === 'found') {
      var inp = document.getElementById('ghName');
      var err = doFound(inp ? inp.value : '');
      panelMsg(err || 'Đã lập bang!');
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
      renderPanel(true);
    } else if (act === 'disband') {
      if (Date.now() < disbandArmedUntil) {
        disbandArmedUntil = 0;
        doDisband();
        panelMsg('Đã giải tán bang.');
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
        min: GUILD_MIN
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
    openPanel: openPanel,
    _bossTick: bossTick,
    gb: GB
  };
})();

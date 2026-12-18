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
  var GUILD_CAP = 15; /* v59: 3 bang x 15 */           // people per guild, hero included (v30: Thanh 10 -> 15)
  var GUILD_MIN = 10;           // below this a guild is dissolved (v30: Thanh 5 -> 10)
  var HERO_BOT_CAP = 14; /* v59 */        // bot members in the hero's guild (hero = the 15th)
  var PARTY_MAX = 14; /* v59: hero + 14 = 15 */           // guild-boss party: mates drafted (hero + 14 = 15)
  var MAX_GUILDS = 2; /* v56 */           // bot guilds total (5 starting + up to 3 founded)
  var FOUND_NAMES = ['Hắc Phong Hội', 'Thanh Long Bang', 'Bạch Hổ Đường', 'Huyền Vũ Môn', 'Thiên Ưng Giáo', 'Cự Kình Bang', 'Phi Ưng Hội', 'Thiết Chưởng Bang', 'Kim Tiền Hội', 'Lạc Dương Bang'];
  var GB_HP_MUL = 15;           // v45: HP /5 (Thanh: giam mau; def x20/res 90/taken 0.2 giu nguyen v44)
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
    var ids = [0, 1].filter(function (g) { return guildExists(g); }); /* v56 */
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
    try { var _st3 = gsStore(); if (_st3) delete _st3.byGid[gid]; } catch (e) {}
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
    try { var _st4 = gsStore(); if (_st4) _st4.hero = null; } catch (e) {}
    saveNow();
    toast('⚜ Bang ' + name + ' không đủ ' + GUILD_MIN + ' người nên đã giải tán.');
    return true;
  }
  function checkDissolutions() {
    var S = gameS();
    if (!S) return 0;
    if (S.guildV56) return 0; /* v56: khong giai tan, 3 bang co dinh */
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
    try { var _st = gsStore(); if (_st) _st.hero = gsFreshState(1); } catch (e) {}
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
    try { var _st5 = gsStore(); if (_st5) _st5.hero = null; } catch (e) {}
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
    try { var _st2 = gsStore(); if (_st2) _st2.byGid[gid] = gsFreshState(1); } catch (e) {}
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
    if (S.guildV56) return 'fixed41'; /* v56: cau truc 3 bang x14 co dinh */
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
    try { gsMigrate(); gsPoll(); gsInstallHooks(); } catch (e) {}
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
    if (GB.ent && (GB.ent.dead || GB.ent.hp <= 0)) { GB.ent = null; GB.partyIds = []; }
    if (GB.ent) return 'Boss Bang đang xuất hiện — ra bãi đánh ngay!';
    if (bossDoneThisWeek()) return 'Đã hạ Boss Bang tuần này — thứ Hai tuần sau triệu hồi tiếp.';
    if (R.town) return 'Đang ở trong thành — ra bãi luyện công ngoài thành rồi bấm Triệu Hồi.';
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
    /* v58 (Thanh: boss nao cung 3-4 phut): mau Boss Bang neo castDps
       x90, tran cung 1,6B — party hero+13 bot DPS do duoc ~1,16
       castDps/s (hero 0,25 + 13 bot K0,07), thuc te PK/di chuyen
       ha con ~0,45-0,6 -> TTK ~2,5-3,5 phut. Giap/khang giu nguyen. */
    try {
      var pkg58 = gameFn('botHeroPackage') ? gameFn('botHeroPackage')() : null;
      if (pkg58 && pkg58.castDps > 0) ent.hp = ent.max = Math.min(1600000000, Math.round(pkg58.castDps * 120)); /* v66 */
    } catch (e) {}
    ent.dmg = Math.floor((ent.dmg || 10) * GB_DMG_MUL);
    /* v44 giap/khang (Thanh: raise armour/resists, not HP): bots now
       deal hero-league boss DPS, so the guild boss carries TTK in
       def/res + taken-mul (features boss44Wrap), HP mul unchanged. */
    ent.def = Math.round((ent.def || 50) * 20);
    if (ent.res) for (var k44 in ent.res) ent.res[k44] = Math.max(ent.res[k44] || 0, 90);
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
    try { gsEarnMembers(mates, true, 150, 'guildboss'); } catch (e) {}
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
    kunlun: 'Côn Lôn', quanzhen: 'Toàn Chân', vuhon: 'Vũ Hồn'
  };
  var SECT_COLOR36 = {
    shaolin: '#ffd24a', tianwang: '#ffd24a', yangmen: '#ffd24a',
    tangmen: '#7ed957', wudu: '#7ed957', xiaoyao: '#7ed957',
    emei: '#6ec3ff', cuiyan: '#6ec3ff', huashan: '#6ec3ff',
    gaibang: '#ff9f43', tianren: '#ff9f43', vuhon: '#ff9f43',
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
    var af = 1 + ((Math.max(-3, Math.min(3, e.off || 0)) + 3) / 6) * 0.3; /* v66: clamp band x1.00..x1.30 */
    /* Part 5: hero LC includes his Đằng Long bậc %; anchor excludes it,
       bot adds its own bậc — display follows the same rule. */
    try {
      if (window.__gear) base = base / window.__gear.heroAxisF() * window.__gear.entryAxisF(e);
    } catch (err) {}
    return Math.round(base * af);
  }
  function fmtLC(n) {
    if (!n) return '—';
    if (n >= 1000000000) return (n / 1000000000).toFixed(2).replace('.', ',') + 'tỷ';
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

  /* ---------------- Kỹ Năng Bang (v37, original design) ----------------
     Thanh approved 2026-12-10 23:32 ("Cứ dùng của bạn dựng đi");
     design ~/workspace/reup_check/DESIGN_GUILD_SKILLS.md. Guild
     skills belong to the GUILD, not the hero: every guild has its
     own tree, rival bots enjoy their guild's buffs exactly like
     Thanh's members. Contribution points (quỹ bang + lifetime
     personal) are earned on ONE table for hero and bots; guild
     level 1-10 from lifetime contribution unlocks skills; 10
     skills x 10 levels. Only Bang Chủ/Phó spend the fund — in
     Thanh's own guild only Thanh spends (bot Phó never touches
     his fund); bot guilds auto-upgrade by camp taste.
     ANCHOR INTEGRITY: botHeroPackage prices bots from the hero
     package WITHOUT guild buffs (window.__gsRawCalc flag around
     its calc() call, patched in features), then each bot adds
     its own guild's buffs in syncBotStats/tkAnchorBot — no
     double-dip. Hero buffs flow through the calc() wrapper
     below so Lực tay/HP/def on the HUD stay truthful. */
  var GS_SKILLS = [
    { k: 'dmg',   n: 'Long Hổ Công',       icon: '🐉', per: 0.6, unit: '%', label: 'Sát thương',          unlock: 1 },
    { k: 'boss',  n: 'Đồng Tâm Hiệp Lực',  icon: '💥', per: 1,   unit: '%', label: 'Sát thương lên Boss', unlock: 7 },
    { k: 'hp',    n: 'Kim Cương Thể',      icon: '🛡️', per: 0.8, unit: '%', label: 'Sinh lực',            unlock: 1 },
    { k: 'def',   n: 'Thiết Bố Sam',       icon: '🧱', per: 0.8, unit: '%', label: 'Phòng thủ',           unlock: 2 },
    { k: 'res',   n: 'Ngũ Hành Kháng',     icon: '☯️', per: 0.5, unit: '',  label: 'Kháng tất cả hệ',     unlock: 4 },
    { k: 'regen', n: 'Tụ Khí Quyết',       icon: '🌿', per: 2,   unit: '%', label: 'Hồi phục HP/MP',      unlock: 3 },
    { k: 'speed', n: 'Thần Hành Bộ',       icon: '🌀', per: 0.5, unit: '%', label: 'Tốc độ di chuyển',    unlock: 3 },
    { k: 'luck',  n: 'Phúc Tinh Cao Chiếu', icon: '🍀', per: 1,  unit: '%', label: 'May mắn / rơi đồ',    unlock: 5 },
    { k: 'exp',   n: 'Tu Luyện Tâm Pháp',  icon: '📿', per: 1.5, unit: '%', label: 'EXP nhận',            unlock: 5 },
    { k: 'gold',  n: 'Tài Nguyên Quảng Tiến', icon: '💰', per: 1.5, unit: '%', label: 'Vàng nhận',        unlock: 6 }
  ];
  var GS_COST = [200, 350, 550, 800, 1150, 1600, 2150, 2800, 3600, 4600];
  var GS_THRESH = [0, 0, 5000, 12000, 25000, 45000, 75000, 115000, 170000, 240000, 330000];
  var GS_DAY_CAP = 900, GS_ARENA_DAY_CAP = 90, GS_DONATE_DAY_CAP = 150; /* v46: Thanh 'nang diem cong hien bang' x3 */
  var GS_PREF = {
    ta:    ['dmg', 'boss', 'hp', 'speed', 'def', 'res', 'regen', 'luck', 'exp', 'gold'],
    chanh: ['hp', 'def', 'res', 'regen', 'dmg', 'boss', 'exp', 'luck', 'gold', 'speed'],
    trung: ['dmg', 'hp', 'exp', 'def', 'gold', 'regen', 'luck', 'res', 'speed', 'boss']
  };
  function gsSkill(k) { for (var i = 0; i < GS_SKILLS.length; i++) if (GS_SKILLS[i].k === k) return GS_SKILLS[i]; return null; }
  function gsFreshState(glvl) {
    return { glvl: glvl || 1, gxp: GS_THRESH[glvl || 1] || 0, fund: 0, skills: {} };
  }
  function gsStore() {
    var S = gameS(); if (!S) return null;
    if (!S.guildSkill || typeof S.guildSkill !== 'object') S.guildSkill = { hero: null, byGid: {} };
    if (!S.guildSkill.byGid) S.guildSkill.byGid = {};
    return S.guildSkill;
  }
  /* key: 'hero' = Thanh's own guild; number = bot guild gid */
  function gsState(key, create) {
    var st = gsStore(); if (!st) return null;
    if (key === 'hero') {
      if (!st.hero && create) st.hero = gsFreshState(1);
      return st.hero;
    }
    if (key === null || key === undefined) return null;
    if (!st.byGid[key] && create) st.byGid[key] = gsFreshState(1);
    return st.byGid[key] || null;
  }
  function gsHeroKey() {
    var S = gameS(); if (!S || !S.guild) return null;
    return S.guild.own ? 'hero' : S.guild.gid;
  }
  function gsEntryKey(e) {
    if (!e) return null;
    if (e.hguild) return 'hero';
    return (e.guild === null || e.guild === undefined) ? null : e.guild;
  }
  function gsLevelFor(gxp) {
    var lv = 1;
    for (var i = 2; i <= 10; i++) if (gxp >= GS_THRESH[i]) lv = i;
    return lv;
  }
  function gsBuffsFromState(state) {
    var sk = (state && state.skills) || {};
    function lv(k) { return Math.max(0, Math.min(10, sk[k] || 0)); }
    return {
      dmg: 1 + 0.006 * lv('dmg'), boss: 1 + 0.01 * lv('boss'),
      hp: 1 + 0.008 * lv('hp'), def: 1 + 0.008 * lv('def'),
      res: 0.5 * lv('res'), regen: 1 + 0.02 * lv('regen'),
      speed: 1 + 0.005 * lv('speed'), luck: lv('luck'),
      exp: 1 + 0.015 * lv('exp'), gold: 1 + 0.015 * lv('gold'),
      lv: lv
    };
  }
  var GS_NEUTRAL = null;
  function gsNeutral() { if (!GS_NEUTRAL) GS_NEUTRAL = gsBuffsFromState(null); return GS_NEUTRAL; }
  function gsBuffsHero() {
    var key = gsHeroKey(); if (key === null) return gsNeutral();
    var st = gsState(key, false);
    return st ? gsBuffsFromState(st) : gsNeutral();
  }
  function gsBuffsForEntry(e) {
    var key = gsEntryKey(e); if (key === null) return gsNeutral();
    var st = gsState(key, false);
    return st ? gsBuffsFromState(st) : gsNeutral();
  }
  function gsDayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function gsPersonalHero() {
    var S = gameS(); if (!S) return null;
    if (!S.guildContrib || typeof S.guildContrib !== 'object')
      S.guildContrib = { total: 0, day: '', amt: 0, arena: 0, donate: 0 };
    return S.guildContrib;
  }
  function gsPersonalEntry(e) {
    if (!e.contrib || typeof e.contrib !== 'object')
      e.contrib = { total: 0, day: '', amt: 0, arena: 0, donate: 0 };
    return e.contrib;
  }
  /* one earning table, hero and bots; soft caps per member/day */
  function gsEarnInto(key, personal, pts, src) {
    if (key === null || !(pts > 0) || !personal) return 0;
    pts = pts * 3; /* v46: moi nguon cong hien x3 (hero + bot, mot bang) */
    var today = gsDayKey();
    if (personal.day !== today) { personal.day = today; personal.amt = 0; personal.arena = 0; personal.donate = 0; }
    var got = pts;
    if (src === 'arena') got = Math.min(got, Math.max(0, GS_ARENA_DAY_CAP - (personal.arena || 0)));
    if (src === 'donate') got = Math.min(got, Math.max(0, GS_DONATE_DAY_CAP - (personal.donate || 0)));
    got = Math.min(got, Math.max(0, GS_DAY_CAP - (personal.amt || 0)));
    if (!(got > 0)) return 0;
    var state = gsState(key, true);
    if (!state) return 0;
    var beforeLv = state.glvl || 1;
    state.fund = (state.fund || 0) + got;
    state.gxp = (state.gxp || 0) + got;
    state.glvl = Math.max(beforeLv, gsLevelFor(state.gxp));
    personal.total = (personal.total || 0) + got;
    personal.amt = (personal.amt || 0) + got;
    if (src === 'arena') personal.arena = (personal.arena || 0) + got;
    if (src === 'donate') personal.donate = (personal.donate || 0) + got;
    if (state.glvl > beforeLv && key === gsHeroKey()) {
      var S = gameS();
      toast('📜 ' + (S && S.guild ? S.guild.name : 'Bang') + ' lên Cấp Bang ' + state.glvl + '!');
    }
    if (key !== 'hero') gsAutoUpgrade(key);
    return got;
  }
  function gsEarnHero(pts, src) {
    var key = gsHeroKey(); if (key === null) return 0;
    return gsEarnInto(key, gsPersonalHero(), pts, src);
  }
  function gsEarnEntry(e, pts, src) {
    var key = gsEntryKey(e); if (key === null) return 0;
    return gsEarnInto(key, gsPersonalEntry(e), pts, src);
  }
  /* award every listed member (bots) + optionally the hero */
  function gsEarnMembers(members, heroToo, pts, src) {
    var total = 0;
    (members || []).forEach(function (e) { total += gsEarnEntry(e, pts, src); });
    if (heroToo) total += gsEarnHero(pts, src);
    if (total > 0) saveNow();
    return total;
  }
  function gsCampOfKey(key) {
    if (key === 'hero') return heroCamp() || 'trung';
    return campForGuild(key) || 'trung';
  }
  function gsUpgradeCost(state, k) {
    var lv = (state.skills && state.skills[k]) || 0;
    return lv >= 10 ? null : GS_COST[lv];
  }
  function gsTryUpgradeState(state, k) {
    var def = gsSkill(k); if (!def || !state) return 'Kỹ năng không hợp lệ.';
    if ((state.glvl || 1) < def.unlock) return def.n + ' mở khóa ở Cấp Bang ' + def.unlock + '.';
    var lv = (state.skills && state.skills[k]) || 0;
    if (lv >= 10) return def.n + ' đã đạt cấp tối đa.';
    var cost = GS_COST[lv];
    if ((state.fund || 0) < cost) return 'Quỹ bang không đủ ' + fmt(cost) + ' điểm cống hiến.';
    state.fund -= cost;
    if (!state.skills) state.skills = {};
    state.skills[k] = lv + 1;
    return null;
  }
  /* bot guilds spend their own fund by camp taste; Thanh's own
     guild is NEVER auto-spent (only he clicks). A bot guild he
     merely belongs to is led by its bot Bang Chủ, who spends. */
  function gsAutoUpgrade(key) {
    if (key === 'hero') return 0;
    var state = gsState(key, false); if (!state) return 0;
    var pref = GS_PREF[gsCampOfKey(key)] || GS_PREF.trung;
    var n = 0, guard = 0;
    while (guard++ < 40) {
      var best = null, bestScore = 1e9;
      for (var i = 0; i < pref.length; i++) {
        var k = pref[i], def = gsSkill(k);
        if ((state.glvl || 1) < def.unlock) continue;
        var lv = (state.skills && state.skills[k]) || 0;
        if (lv >= 10) continue;
        if ((state.fund || 0) < GS_COST[lv]) continue;
        var score = i + lv * 2;
        if (score < bestScore) { bestScore = score; best = k; }
      }
      if (!best) break;
      if (gsTryUpgradeState(state, best)) break;
      n++;
    }
    return n;
  }
  function gsHeroUpgrade(k) {
    var S = gameS();
    if (!S || !S.guild) return 'Chưa vào bang nào.';
    if (!S.guild.own) return 'Chỉ Bang Chủ / Phó Bang Chủ mới nâng kỹ năng bang được.';
    var state = gsState('hero', true);
    var err = gsTryUpgradeState(state, k);
    if (!err) {
      saveNow();
      toast('📜 ' + gsSkill(k).n + ' lên cấp ' + state.skills[k] + '!');
    }
    return err;
  }
  function gsDonate() {
    var S = gameS();
    if (!S || !S.guild) return 'Chưa vào bang nào.';
    var personal = gsPersonalHero();
    var today = gsDayKey();
    if (personal.day !== today) { personal.day = today; personal.amt = 0; personal.arena = 0; personal.donate = 0; }
    if ((personal.donate || 0) >= GS_DONATE_DAY_CAP) return 'Hôm nay đã đóng đủ ' + GS_DONATE_DAY_CAP + ' điểm.';
    if ((S.gold || 0) < 100000) return 'Cần 100.000 lượng để đóng 30 điểm cống hiến.';
    S.gold -= 100000;
    var got = gsEarnHero(10, 'donate');
    saveNow();
    toast('📜 Đóng góp +' + got + ' điểm cống hiến vào quỹ bang.');
    return null;
  }
  /* migration seed: existing guilds start lv3-5 by relative total
     lực chiến, ~60% budget pre-allocated by camp taste; [555]
     uses the SAME formula — no favour. New guilds start lv1. */
  function gsSeedAllocate(state, camp, budget) {
    var pref = GS_PREF[camp] || GS_PREF.trung;
    var guard = 0;
    while (budget > 0 && guard++ < 200) {
      var best = null, bestScore = 1e9, bestCost = 0;
      for (var i = 0; i < pref.length; i++) {
        var k = pref[i], def = gsSkill(k);
        if ((state.glvl || 1) < def.unlock) continue;
        var lv = (state.skills && state.skills[k]) || 0;
        if (lv >= 10 || GS_COST[lv] > budget) continue;
        var score = i + lv * 2;
        if (score < bestScore) { bestScore = score; best = k; bestCost = GS_COST[lv]; }
      }
      if (!best) break;
      state.fund = (state.fund || 0) + bestCost;   // fund then spend
      if (gsTryUpgradeState(state, best)) { state.fund -= bestCost; break; }
      budget -= bestCost;
    }
    state.fund = 0;
  }
  function gsMigrate() {
    var S = gameS();
    if (!S || S.guildSkillMig) return;
    var es = entries();
    if (!es.length) return;   // roster not loaded yet — retry next tick
    S.guildSkillMig = 1;
    var guilds = [];
    if (S.guild && S.guild.own) {
      var mates = heroMembers();
      guilds.push({ key: 'hero', camp: heroCamp() || 'trung', lc: guildTotalLC(mates, true) || (mates.length + 1) });
    }
    allGuildIds().forEach(function (gid) {
      var ms = botGuildMembers(gid);
      if (!ms.length) return;
      guilds.push({ key: gid, camp: campForGuild(gid), lc: guildTotalLC(ms, false) || ms.length });
    });
    guilds.sort(function (a, b) { return b.lc - a.lc; });
    var budgets = { 3: 7000, 4: 14000, 5: 24000 };
    guilds.forEach(function (g, idx) {
      var frac = guilds.length > 1 ? idx / (guilds.length - 1) : 0.5;
      var glvl = Math.max(3, Math.min(5, Math.round(5 - 2 * frac)));
      var st = gsFreshState(glvl);
      var store = gsStore();
      if (g.key === 'hero') store.hero = st; else store.byGid[g.key] = st;
      gsSeedAllocate(st, g.camp, Math.round(budgets[glvl] * 0.6));
    });
    saveNow();
  }
  /* hero Dã Tẩu / tower / phó bản completion poller (earn table:
     Dã Tẩu mỗi 10 nhiệm vụ +10; leo tháp/phó bản +15). Fields
     are read defensively across save shapes. */
  var gsPollPrev = null;
  function gsHeroProgressNums() {
    var S = gameS(); if (!S) return null;
    var dt = 0;
    if (S.dt && typeof S.dt === 'object') dt = S.dt.chain || S.dt.n || S.dt.count || S.dt.done || S.dt.total || 0;
    else if (typeof S.dt === 'number') dt = S.dt;
    var tower = S.towerBest || (S.tower && (S.tower.best || S.tower.floor)) || 0;
    var dg = (S.dg && (S.dg.clears || S.dg.done || S.dg.n)) || S.dgClears || 0;
    return { dt: dt || 0, tower: tower || 0, dg: dg || 0 };
  }
  function gsPoll() {
    var cur = gsHeroProgressNums(); if (!cur) return;
    if (!gsPollPrev) { gsPollPrev = cur; return; }
    var prev = gsPollPrev; gsPollPrev = cur;
    if (cur.dt > prev.dt) {
      var tens = Math.floor(cur.dt / 10) - Math.floor(prev.dt / 10);
      if (tens > 0) gsEarnHero(tens * 10, 'datao');
    }
    if (cur.tower > prev.tower && prev.tower > 0) gsEarnHero(15, 'tower');
    if (cur.dg > prev.dg) gsEarnHero(15 * (cur.dg - prev.dg), 'dg');
  }
  /* ---- hero buff plumbing: calc() wrapper + boss-damage + gold ----
     Installed by poller once the bundles define the globals.
     calc wrapper is skipped while window.__gsRawCalc is set
     (botHeroPackage anchor pricing). */
  function gsIsBossEnt(t) {
    return !!(t && (t.isWb16 || t.guildBoss || t.kind === 'boss' || t.cls === 'boss' || t.boss === true));
  }
  var gsHooksInstalled = false;
  function gsInstallHooks() {
    if (gsHooksInstalled) return;
    var calcFn = gameFn('calc');
    if (!calcFn) return;
    gsHooksInstalled = true;
    var origCalc = calcFn;
    window.calc = function () {
      var P = origCalc.apply(null, arguments);
      try {
        if (P && !window.__gsRawCalc) {
          var b = gsBuffsHero();
          if (b.hp !== 1 && P.life) P.life *= b.hp;
          if (b.def !== 1 && P.def) P.def *= b.def;
          if (b.regen !== 1) { if (P.regen) P.regen *= b.regen; if (P.manaRegen) P.manaRegen *= b.regen; }
          if (b.speed !== 1) { if (P.speed) P.speed *= b.speed; if (P.speedFoot) P.speedFoot *= b.speed; }
          if (P.wmin) P.wmin *= b.dmg;
          if (P.wmax) P.wmax *= b.dmg;
          /* skill objects are SHARED across calc() calls — tag the
             applied factor and re-base instead of multiplying
             cumulatively every call */
          var seen37 = [];
          ['main', 'basic', 'bestAuto'].forEach(function (kk) {
            var so = P[kk];
            if (!so || !so.tot || seen37.indexOf(so) >= 0) return;
            seen37.push(so);
            var prevF = so.__gsDmgF || 1;
            so.tot = so.tot / prevF * b.dmg;
            so.__gsDmgF = b.dmg;
          });
          if (P.res) {
            var prevR = P.res.__gsRes || 0;
            if (prevR !== b.res) {
              for (var rk in P.res) if (rk !== '__gsRes') P.res[rk] = (P.res[rk] || 0) - prevR + b.res;
              P.res.__gsRes = b.res;
            }
          }
          if (b.exp !== 1) P.expPct = (P.expPct || 0) + (b.exp - 1) * 100;
          if (b.luck) P.lucky = (P.lucky || 0) + b.luck;
          P.__gs = b;
        }
      } catch (e) {}
      return P;
    };
    /* Đồng Tâm Hiệp Lực: hero damage vs bosses */
    var hh = gameFn('heroHit');
    if (hh) {
      var origHH = hh;
      window.heroHit = function (skill, target) {
        var mul = 1;
        try { if (gsIsBossEnt(target)) mul = gsBuffsHero().boss; } catch (e) {}
        if (mul === 1 || !target || !(target.hp > 0)) return origHH.apply(null, arguments);
        var before = target.hp;
        var r = origHH.apply(null, arguments);
        var dealt = before - target.hp;
        if (dealt > 0 && target.hp > 0) target.hp -= dealt * (mul - 1);
        return r;
      };
    }
    /* Đồng Tâm Hiệp Lực: bot damage vs bosses (own guild's tree) */
    var bea = gameFn('botExecuteAttack');
    if (bea) {
      var origBEA = bea;
      window.botExecuteAttack = function (bot, targetObj) {
        var ent = targetObj && targetObj.ent;
        var mul = 1;
        try {
          if (gsIsBossEnt(ent)) {
            var eFn = gameFn('botLifeEntry');
            var e = eFn ? eFn(bot) : null;
            if (e) mul = gsBuffsForEntry(e).boss;
          }
        } catch (e2) {}
        if (mul === 1 || !ent || !(ent.hp > 0)) return origBEA.apply(null, arguments);
        var before = ent.hp;
        var r = origBEA.apply(null, arguments);
        var dealt = before - ent.hp;
        if (dealt > 0 && ent.hp > 0) ent.hp -= dealt * (mul - 1);
        return r;
      };
    }
    /* Tài Nguyên Quảng Tiến: hero kill gold funnel */
    var md = gameFn('moneyDrop');
    if (md && !hookDone.md) { hookDone.md = 1;
      var origMD = md;
      window.moneyDrop = function (ent) {
        var v = origMD.apply(null, arguments);
        try { var g = gsBuffsHero().gold; if (g !== 1 && v > 0) v = v * g; } catch (e) {}
        return v;
      };
    }
    /* Boss Thế Giới: winning guild +200/member present */
    var wb = gameFn('wb16OnDefeated');
    if (wb && !hookDone.wb) { hookDone.wb = 1;
      var origWB = wb;
      window.wb16OnDefeated = function (ent) {
        try {
          if (ent && !ent._defeated && !ent.__gsPaid) {
            ent.__gsPaid = 1;
            var killer = null;
            var kf = gameFn('bcKillerFor');
            if (kf) { try { killer = kf(ent); } catch (e) {} }
            var act = activeBotIds();
            if (killer && killer.kind === 'bot' && killer.entry) {
              var key = gsEntryKey(killer.entry);
              var mates = key === 'hero' ? heroMembers()
                : (key !== null ? botGuildMembers(key) : [killer.entry]);
              gsEarnMembers(mates.filter(function (e) { return act[e.id] || e === killer.entry; }), false, 200, 'wb16');
            } else {
              gsEarnMembers(heroMembers().filter(function (e) { return act[e.id]; }), true, 200, 'wb16');
            }
          }
        } catch (e) {}
        return origWB.apply(null, arguments);
      };
    }
  }
  /* hooks the features bundle calls (all optional-chained there) */
  window.__gsBuffsForEntry = gsBuffsForEntry;
  window.__gsBuffsHero = gsBuffsHero;
  window.__gsEarnHero = gsEarnHero;
  window.__gsEarnEntry = gsEarnEntry;
  window.__gsEarnMembers = gsEarnMembers;
  window.__gsHeroSkillLv = function (k) {
    var key = gsHeroKey(); if (key === null) return 0;
    var st = gsState(key, false);
    return (st && st.skills && st.skills[k]) || 0;
  };
  window.__gsGoldAdjust = function (e) {
    /* bot loot tally: moneyDrop already carries the HERO gold
       factor — swap it for the bot's own guild factor */
    try {
      var hf = gsBuffsHero().gold, bf = gsBuffsForEntry(e).gold;
      return hf > 0 ? bf / hf : bf;
    } catch (err) { return 1; }
  };

  /* ---------------- Phase B (v41): báo thù + tuyên chiến ----------------
     Design ~/workspace/reup_check/DESIGN_GUILD_PORT.md §3.3-3.4.
     REVENGE: from the Đối Thủ tab, summon up to 7 real roster members
     of a rival guild (role then strength priority, leader first) to
     the hero's field map as real PK enemies for 3 minutes; 10-minute
     cooldown per target guild. Blocked in town / TK / arena / phó bản
     / leo tháp / CTC / boss đồ-sát zone. Win (whole squad down or the
     enemy leader falls) pays ~half the weekly guild boss + guild
     contribution; hero death or timeout just withdraws the squad, no
     extra penalty. REVERSE: a rival guild whose grudge counter (boss
     losses + PK deaths at the hero guild's hands) runs high can
     auto-revenge the hero in the field, low frequency, with a 10 s
     marquee warning before arrival — same exclusions, same rules.
     WAR DECLARATIONS: pairwise war state between guilds (24 h game
     time or hòa giải 2,000,000 gold). Members of warring guilds PK
     each other in the field through the normal bot PK machinery
     (hostile/pkMode vs the hero, target type 'bot' between bots);
     never in town/TK/arena/instances, and inside a boss zone the
     bang-chiến rules stay supreme (war targeting stands down).
     Bot guilds declare on each other (and, rarely, on the hero's
     guild) from accumulated hostility — boss losses and PK deaths —
     which also feeds the Sims flame-war targeting in social.js.
     Fair-game: revenge/war bots are the real roster bots with their
     anchored stats and their own guild-skill buffs; nothing here
     touches bot strength. Persisted on S.guildPhaseB (wars +
     expiry, hostility, grudge counters, revenge cooldowns);
     migration-safe, pruned when a guild dissolves. */
  var RV_MAX = 7;
  var RV_MS = 3 * 60 * 1000;
  var RV_CD_MS = 10 * 60 * 1000;
  var RV_WARN_MS = 10000;
  var RV_AUTO_CD_MS = 45 * 60 * 1000;
  var RV_GRUDGE_NEED = 6;
  var WAR_MS = 24 * 3600 * 1000;
  var WAR_PEACE_COST = 2000000;
  var WAR_HOSTILITY_NEED = 8;

  var RV_LINES = {
    arrive: ['{guild} tới báo thù đây! {hero}, ra tiếp chiêu!',
      'Ân oán của {guild} hôm nay phải tính cho xong!',
      '{hero}! {guild} kéo quân tới rồi, đừng hòng trốn!'],
    winMate: ['Báo thù thành công! {rival} còn dám tới nữa không?',
      'Đánh tan đội báo thù của {rival} rồi, bang mình đỉnh!',
      '{rival} kéo tới hùng hổ, rút lui thảm hại!'],
    winRival: ['Hôm nay {guild} nhận thua… thù này chưa xong đâu!',
      'Bang chủ ngã rồi, rút! {guild} sẽ quay lại!',
      'Thua trận này, {guild} ghi nhớ món nợ này!'],
    loseRival: ['Báo thù xong! {guild} không phải bang dễ bắt nạt!',
      '{hero} ngã rồi, {guild} rút quân trong vinh quang!',
      'Ân oán đã trả, {guild} đi đây!'],
    timeoutRival: ['Hết giờ, {guild} rút quân. Hẹn ngày tái chiến!',
      '{hero} trốn giỏi đấy, {guild} rút đây!'],
    warDeclare: ['{guild} chính thức tuyên chiến với {rival}! Gặp đâu đánh đó!',
      'Từ hôm nay {guild} và {rival} không đội trời chung!'],
    warPeace: ['{guild} và {rival} hòa giải, ân oán tạm gác lại.',
      'Đánh nữa chỉ thiệt cả hai bang, {guild} đồng ý hòa với {rival}.']
  };
  function rvLine(pool, slots) {
    var arr = RV_LINES[pool] || [];
    if (!arr.length) return '';
    var t = arr[Math.floor(Math.random() * arr.length)];
    return t.replace(/\{(\w+)\}/g, function (m, k) {
      return slots && slots[k] !== undefined ? slots[k] : m;
    });
  }
  function rvSpeak(e, pool, slots) {
    if (!e) return;
    var text = rvLine(pool, slots);
    if (!text) return;
    try {
      if (window.__social && window.__social.speak) {
        window.__social.speak(e, 'guildEvent', { ch: 'w', text: text, kind: 'guildwar' });
        return;
      }
    } catch (err) {}
  }
  function rvMarquee(text) {
    try { if (window.__bcMarquee) window.__bcMarquee(text); } catch (e) {}
  }

  /* guild keys: 'hero' = hero's own guild, 'g<gid>' = bot guild */
  function heroGuildKey() {
    var S = gameS();
    if (!S || !S.guild) return null;
    return S.guild.own ? 'hero' : 'g' + S.guild.gid;
  }
  function keyOfEntry(e) {
    if (!e) return null;
    if (e.hguild) return 'hero';
    return (e.guild === null || e.guild === undefined) ? null : 'g' + e.guild;
  }
  function nameOfKey(key) {
    if (!key) return '';
    if (key === 'hero') {
      var S = gameS();
      return (S && S.guild && S.guild.own) ? (S.guild.name || '') : '';
    }
    return guildName(parseInt(key.slice(1), 10)) || '';
  }
  function keyAlive(key) {
    if (key === 'hero') { var S = gameS(); return !!(S && S.guild && S.guild.own); }
    return guildExists(parseInt(key.slice(1), 10));
  }
  function entryByIdB(id) {
    var es = entries();
    for (var i = 0; i < es.length; i++) if (es[i] && String(es[i].id) === String(id)) return es[i];
    return null;
  }
  function leaderEntryOfKey(key) {
    if (key === 'hero') return null;
    return botGuildLeader(parseInt(key.slice(1), 10));
  }

  function pbState() {
    var S = gameS(); if (!S) return null;
    if (!S.guildPhaseB || typeof S.guildPhaseB !== 'object') S.guildPhaseB = {};
    var st = S.guildPhaseB;
    if (!Array.isArray(st.wars)) st.wars = [];
    if (!st.hostility || typeof st.hostility !== 'object') st.hostility = {};
    if (!st.grudge || typeof st.grudge !== 'object') st.grudge = {};
    if (!st.revengeCd || typeof st.revengeCd !== 'object') st.revengeCd = {};
    if (!st.autoCd) st.autoCd = 0;
    return st;
  }
  function pbPrune() {
    var st = pbState(); if (!st) return;
    var now = Date.now(), changed = false;
    st.wars = st.wars.filter(function (w) {
      var ok = w && w.a && w.b && w.a !== w.b && w.until > now && keyAlive(w.a) && keyAlive(w.b);
      if (!ok) changed = true;
      return ok;
    });
    for (var gid in st.revengeCd) {
      if (!guildExists(+gid) || st.revengeCd[gid] < now - RV_CD_MS) { delete st.revengeCd[gid]; changed = true; }
    }
    for (var g2 in st.grudge) {
      if (!guildExists(+g2)) { delete st.grudge[g2]; changed = true; }
    }
    if (changed) saveNow();
  }
  function addHostility(fromKey, toKey, n) {
    if (!fromKey || !toKey || fromKey === toKey) return;
    var st = pbState(); if (!st) return;
    var k = fromKey + '|' + toKey;
    st.hostility[k] = Math.max(0, Math.min(40, (st.hostility[k] || 0) + n));
  }
  function hostilityOf(fromKey, toKey) {
    var st = pbState(); if (!st) return 0;
    return st.hostility[fromKey + '|' + toKey] || 0;
  }
  function addGrudge(gid, n) {
    var st = pbState(); if (!st || gid === null || gid === undefined) return;
    st.grudge[gid] = Math.max(0, Math.min(40, (st.grudge[gid] || 0) + n));
  }

  /* ---- shared field-context gate (revenge + war PK) ---- */
  function bossZoneNearHero() {
    var R = gameR(), H = gameH();
    if (!R || !H) return false;
    var bosses = [];
    if (R.goldBoss && R.goldBoss.hp > 0) bosses.push(R.goldBoss);
    if (Array.isArray(R.enemies)) R.enemies.forEach(function (en) {
      if (en && (en.goldBoss || en.isWb16 || en.guildBoss) && en.hp > 0 && !en.dead) bosses.push(en);
    });
    for (var i = 0; i < bosses.length; i++) {
      if (bosses[i]._bcEnd) return true; // đồ-sát end phase anywhere on the map
      if (Math.hypot(H.x - bosses[i].x, H.y - bosses[i].y) <= 700) return true;
    }
    return false;
  }
  function fieldBlockReason() {
    var R = gameR();
    if (!R) return 'Chưa vào game.';
    if (R.town) return 'Trong thành không đánh được — hãy ra bãi.';
    if (R.tkBattle || R.tk) return 'Đang trong Tống Kim.';
    if (R.arenaMatch || R.tyvo || R.dautruong) return 'Đang trong đấu trường.';
    if (R.ctcBattle) return 'Đang trong Công Thành Chiến.';
    if (R.dg || R.tower || R.tower2 || R.phBattle) return 'Đang ở phó bản / leo tháp.';
    if (R.guildBase) return 'Đang ở căn cứ bang.';
    if (bossZoneNearHero()) return 'Đang trong vùng boss đồ sát.';
    return null;
  }

  /* ---------------- war declarations ---------------- */
  function warBetween(a, b) {
    var st = pbState(); if (!st || !a || !b) return null;
    var now = Date.now();
    for (var i = 0; i < st.wars.length; i++) {
      var w = st.wars[i];
      if (w.until > now && ((w.a === a && w.b === b) || (w.a === b && w.b === a))) return w;
    }
    return null;
  }
  function warsOf(key) {
    var st = pbState(); if (!st) return [];
    var now = Date.now();
    return st.wars.filter(function (w) { return w.until > now && (w.a === key || w.b === key); });
  }
  function declareWar(a, b, byKey) {
    var st = pbState(); if (!st) return 'Chưa vào game.';
    if (!a || !b || a === b) return 'Bang không hợp lệ.';
    if (!keyAlive(a) || !keyAlive(b)) return 'Bang không còn tồn tại.';
    if (warBetween(a, b)) return 'Hai bang đang tuyên chiến rồi.';
    st.wars.push({ a: a, b: b, until: Date.now() + WAR_MS, by: byKey || a, since: Date.now() });
    saveNow();
    var hk = heroGuildKey();
    var an = nameOfKey(a), bn = nameOfKey(b);
    if (a === hk || b === hk) {
      rvMarquee('⚔️ ' + an + ' tuyên chiến với ' + bn + '!');
      toast('⚔️ ' + an + ' ⚔ ' + bn + ' — Đang tuyên chiến (24 giờ)');
    }
    var lead = leaderEntryOfKey(byKey || a) || leaderEntryOfKey(a);
    rvSpeak(lead, 'warDeclare', { guild: an, rival: bn });
    if (panelOpen) renderPanel(true);
    return null;
  }
  function peaceWar(a, b, payer) {
    var st = pbState(); if (!st) return 'Chưa vào game.';
    var w = warBetween(a, b);
    if (!w) return 'Hai bang không đang tuyên chiến.';
    var S = gameS();
    if (payer === 'hero') {
      if (!S || (S.gold || 0) < WAR_PEACE_COST) return 'Cần ' + fmt(WAR_PEACE_COST) + ' lượng để hòa giải.';
      S.gold -= WAR_PEACE_COST;
    }
    st.wars = st.wars.filter(function (x) { return x !== w; });
    addHostility(a, b, -6); addHostility(b, a, -6);
    saveNow();
    releaseWarTargeting();
    var hk = heroGuildKey();
    if (a === hk || b === hk) {
      rvMarquee('🕊️ ' + nameOfKey(a) + ' và ' + nameOfKey(b) + ' đã hòa giải!');
      toast('🕊️ Hòa giải với ' + nameOfKey(a === hk ? b : a) + ' thành công.');
    }
    rvSpeak(leaderEntryOfKey(a) || leaderEntryOfKey(b), 'warPeace',
      { guild: nameOfKey(a), rival: nameOfKey(b) });
    if (panelOpen) renderPanel(true);
    return null;
  }
  function heroDeclareWar(gid) {
    var hk = heroGuildKey();
    if (!hk) return 'Chưa vào bang nào.';
    if (hk === 'g' + gid) return 'Đây là bang của bạn.';
    return declareWar(hk, 'g' + gid, hk);
  }
  function heroPeaceWar(gid) {
    var hk = heroGuildKey();
    if (!hk) return 'Chưa vào bang nào.';
    return peaceWar(hk, 'g' + gid, 'hero');
  }

  /* war PK: re-assert targets on the normal bot machinery.
     Bot vs hero: hostile + pkMode (decision branch aims at hero).
     Bot vs bot: target {type:'bot'} + hold aiTimer so the grind
     decision does not overwrite it between beats. */
  function releaseWarTargeting() {
    var R = gameR(); if (!R || !R.aiBotsActive) return;
    R.aiBotsActive.forEach(function (bot) {
      if (!bot) return;
      if (bot._warHostile && !bot._grudgeHostile && !bot._revenge) {
        bot._warHostile = 0;
        bot.hostile = false;
        bot.pkMode = 0;
        if (bot.target && bot.target.type === 'hero') bot.target = null;
      }
      if (bot._warTarget) {
        bot._warTarget = null;
        if (bot.target && bot.target.type === 'bot') bot.target = null;
        if (!bot.hostile && !bot._revenge) bot.pkMode = 0;
      }
    });
  }
  function warTick() {
    if (typeof DUEL !== 'undefined' && DUEL.active) { releaseWarTargeting(); return; }
    var R = gameR(), H = gameH(), S = gameS();
    if (!R || !R.aiBotsActive || !H || !S) return;
    var st = pbState(); if (!st || !st.wars.length) return;
    if (fieldBlockReason() || R.life <= 0) { releaseWarTargeting(); return; }
    var hk = heroGuildKey();
    var bots = R.aiBotsActive.filter(function (b) {
      return b && b.hp > 0 && !b.removed && !b._party && !b._revenge;
    });
    if (!bots.length) return;
    var keyByBot = {};
    bots.forEach(function (b) { keyByBot[b.id] = keyOfEntry(entryByIdB(b.id)); });
    bots.forEach(function (bot) {
      var myKey = keyByBot[bot.id];
      if (!myKey) return;
      var myWars = warsOf(myKey);
      if (!myWars.length) {
        if (bot._warHostile || bot._warTarget) {
          if (bot._warHostile && !bot._grudgeHostile) { bot._warHostile = 0; bot.hostile = false; bot.pkMode = 0; }
          if (bot._warTarget) { bot._warTarget = null; if (bot.target && bot.target.type === 'bot') bot.target = null; }
        }
        return;
      }
      var enemyKeys = {};
      myWars.forEach(function (w) { enemyKeys[w.a === myKey ? w.b : w.a] = 1; });
      /* enemy is the hero's guild and the hero is near: fight the hero */
      if (hk && enemyKeys[hk] && myKey !== hk &&
          Math.hypot(H.x - bot.x, H.y - bot.y) < 700 && !bot.fleeing) {
        bot.hostile = true;
        bot.pkMode = 1;
        bot._warHostile = 1;
        if (bot._warTarget) { bot._warTarget = null; }
        bot.target = { type: 'hero', ent: H, x: H.x, y: H.y };
        return;
      }
      if (bot._warHostile && !bot._grudgeHostile) {
        bot._warHostile = 0; bot.hostile = false; bot.pkMode = 0;
        if (bot.target && bot.target.type === 'hero') bot.target = null;
      }
      if (bot.fleeing) return;
      /* nearest enemy-guild bot in range */
      var best = null, bd = 700;
      bots.forEach(function (o) {
        if (o === bot) return;
        var ok = keyByBot[o.id];
        if (!ok || !enemyKeys[ok]) return;
        var d = Math.hypot(o.x - bot.x, o.y - bot.y);
        if (d < bd) { bd = d; best = o; }
      });
      if (best) {
        bot.pkMode = 1;
        bot._warTarget = best.id;
        bot.target = { type: 'bot', ent: best, x: best.x, y: best.y };
        if (bot.aiTimer < 0.35) bot.aiTimer = 0.35;
      } else if (bot._warTarget) {
        bot._warTarget = null;
        if (bot.target && bot.target.type === 'bot') bot.target = null;
        if (!bot.hostile) bot.pkMode = 0;
      }
    });
  }

  /* ---------------- revenge ---------------- */
  var RV = { active: null, pending: null };
  function revengeBlockReason(gid) {
    var S = gameS();
    if (!S || !S.guild) return 'Chưa vào bang nào.';
    if (!guildExists(gid)) return 'Bang không còn tồn tại.';
    if (heroGuildKey() === 'g' + gid) return 'Đây là bang của bạn.';
    if (typeof DUEL !== 'undefined' && DUEL.active) return 'Đang trong kèo solo.';
    if (RV.active) return 'Đang có đội báo thù trên bãi.';
    if (RV.pending) return 'Bang địch đang kéo quân tới…';
    var st = pbState();
    var cd = st && st.revengeCd[gid];
    if (cd && cd > Date.now()) {
      var s = Math.ceil((cd - Date.now()) / 1000);
      return 'Báo thù ' + guildName(gid) + ' còn hồi chiêu ' +
        Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2) + '.';
    }
    var fb = fieldBlockReason();
    if (fb) return fb;
    if (S.optHideWildBots) return 'Đang bật ẩn bot — tắt ẩn bot mới gọi được.';
    if (!botGuildMembers(gid).length) return 'Bang địch không còn thành viên.';
    return null;
  }
  function revengeSquad(gid) {
    var ms = botGuildMembers(gid).slice();
    var roleRank = {};
    ROLES.forEach(function (r, i) { roleRank[r.k] = i; });
    ms.sort(function (a, b) {
      var ra = a.glead ? -1 : (roleRank[a.grole || 'member'] || 4);
      var rb = b.glead ? -1 : (roleRank[b.grole || 'member'] || 4);
      if (ra !== rb) return ra - rb;
      return strengthCmp(a, b);
    });
    return ms.slice(0, RV_MAX);
  }
  function summonRevengeSquad(gid, dir) {
    var R = gameR(), H = gameH(), S = gameS();
    if (!R || !H || !S) return 'Chưa vào game.';
    var mk = gameFn('botLifeMakeBot');
    if (!mk) return 'Chưa nạp được dữ liệu bot.';
    if (!R.aiBotsActive) R.aiBotsActive = [];
    var squad = revengeSquad(gid);
    if (!squad.length) return 'Bang địch không còn thành viên.';
    var activeById = {};
    R.aiBotsActive.forEach(function (b) { if (b) activeById[b.id] = b; });
    var act = { gid: gid, dir: dir, ids: [], drafted: {}, converted: {},
      leaderId: squad[0].id, dead: {}, deadline: Date.now() + RV_MS,
      zoneKey: zoneKey(), settled: false };
    squad.forEach(function (e, idx) {
      var bot = activeById[e.id];
      if (bot && bot.hp > 0 && !bot.removed && !bot._party) {
        act.converted[e.id] = 1;
      } else if (bot && bot._party) {
        return; // busy in a party instance — skip, squad fights short-handed
      } else {
        var pos = spawnPosNearHero();
        try { bot = mk(e, pos[0], pos[1], ''); } catch (err) { bot = null; }
        if (!bot) return;
        act.drafted[e.id] = 1;
        R.aiBotsActive.push(bot);
        var up = gameFn('botLifeUpgradeTick');
        if (up) { for (var u = 0; u < 3; u++) { try { if (!up(bot, true)) break; } catch (err2) { break; } } }
      }
      bot._revenge = 1;
      bot._revengeGid = gid;
      bot.departT = 99999;
      bot.fleeing = false;
      bot.hostile = true;
      bot.pkMode = 1;
      bot.target = { type: 'hero', ent: H, x: H.x, y: H.y };
      if (act.converted[e.id]) {
        /* converted wild bot: pull it to the fight ring */
        var p2 = spawnPosNearHero();
        bot.x = p2[0]; bot.y = p2[1];
      }
      act.ids.push(e.id);
      if (idx === 0) {
        bot.bubbleText = rvLine('arrive', { guild: guildName(gid), hero: S.name || '' }).slice(0, 46);
        bot._socCh = 'w';
        bot.bubbleT = 3.2;
      }
    });
    if (!act.ids.length) return 'Không gọi được đội báo thù.';
    RV.active = act;
    var st = pbState();
    if (dir === 'hero' && st) st.revengeCd[gid] = Date.now() + RV_CD_MS;
    if (dir === 'auto' && st) st.autoCd = Date.now() + RV_AUTO_CD_MS;
    saveNow();
    rvMarquee('⚔️ Đội báo thù của ' + guildName(gid) + ' đã tới bãi!');
    rvSpeak(entryByIdB(act.leaderId), 'arrive',
      { guild: guildName(gid), hero: S.name || '' });
    updateRvPill();
    if (panelOpen) renderPanel(true);
    return null;
  }
  function heroSummonRevenge(gid) {
    var reason = revengeBlockReason(gid);
    if (reason) return reason;
    return summonRevengeSquad(gid, 'hero');
  }
  function withdrawSquad(act, keepDead) {
    var R = gameR();
    if (R && R.aiBotsActive) R.aiBotsActive.forEach(function (b) {
      if (b && b._rvDefTarget) {
        b._rvDefTarget = null;
        if (b.target && b.target.type === 'bot') b.target = null;
        if (!b.hostile && !b._warTarget) b.pkMode = 0;
      }
    });
    if (R && R.aiBotsActive) {
      var sync = gameFn('botAiSyncOut');
      R.aiBotsActive = R.aiBotsActive.filter(function (b) {
        if (!b || !b._revenge || b._revengeGid !== act.gid) return true;
        b._revenge = 0;
        b._revengeGid = null;
        if (!b._grudgeHostile && !b._warHostile) {
          b.hostile = false;
          b.pkMode = 0;
          if (b.target && b.target.type === 'hero') b.target = null;
        }
        if (sync) { try { sync(b); } catch (e) {} }
        if (act.drafted[b.id] && !(keepDead && act.dead[b.id])) return false;
        b.departT = undefined;
        return true;
      });
    }
    if (RV.active === act) RV.active = null;
    updateRvPill();
    if (panelOpen) renderPanel(true);
  }
  function settleRevengeWin(act) {
    if (act.settled) return;
    act.settled = true;
    var S = gameS();
    var gold = 3000 * Math.max(1, (S && S.lvl) || 1);
    var knb = Math.floor(GB_KNB / 2);
    if (S) { S.gold = (S.gold || 0) + gold; S.knb = (S.knb || 0) + knb; }
    try { gsEarnMembers(guildMates(), true, 75, 'revenge'); } catch (e) {}
    addHostility('g' + act.gid, heroGuildKey(), 3);
    addGrudge(act.gid, 2);
    saveNow();
    var myName = nameOfKey(heroGuildKey()) || (S && S.guild && S.guild.name) || '';
    rvMarquee('🏆 ' + myName + ' đánh tan đội báo thù của ' + guildName(act.gid) + '!');
    toast('🏆 Báo thù thắng! +' + fmt(gold) + ' vàng · +' + knb + ' KNB · +225 cống hiến bang.');
    var mates = guildMates();
    if (mates.length) rvSpeak(mates[Math.floor(Math.random() * mates.length)], 'winMate',
      { rival: guildName(act.gid) });
    rvSpeak(entryByIdB(act.leaderId), 'winRival', { guild: guildName(act.gid) });
    withdrawSquad(act, true);
  }
  function settleRevengeLose(act, why) {
    if (act.settled) return;
    act.settled = true;
    addGrudge(act.gid, -3);
    saveNow();
    if (why === 'heroDead') {
      rvMarquee('⚔️ ' + guildName(act.gid) + ' báo thù thành công!');
      rvSpeak(entryByIdB(act.leaderId), 'loseRival', { guild: guildName(act.gid) });
    } else if (why === 'timeout') {
      toast('Đội báo thù của ' + guildName(act.gid) + ' đã rút lui.');
      rvSpeak(entryByIdB(act.leaderId), 'timeoutRival',
        { guild: guildName(act.gid), hero: (gameS() || {}).name || '' });
    }
    withdrawSquad(act, true);
  }
  function revengeTick() {
    var now = Date.now();
    /* pending auto-revenge arrival */
    if (RV.pending && now >= RV.pending.at) {
      var gid = RV.pending.gid;
      RV.pending = null;
      if (!RV.active && !(typeof DUEL !== 'undefined' && DUEL.active) &&
          !fieldBlockReason() && heroGuildKey() &&
          heroGuildKey() !== 'g' + gid && guildExists(gid)) {
        summonRevengeSquad(gid, 'auto');
      } else {
        var st0 = pbState();
        if (st0) st0.autoCd = now + 5 * 60 * 1000; // retry later, grudge kept
        saveNow();
      }
      updateRvPill();
    }
    var act = RV.active;
    if (!act) { updateRvPill(); return; }
    var R = gameR(), H = gameH();
    if (!R || !H) { withdrawSquad(act, true); return; }
    /* track squad deaths (bot death branch revives hp after 3 s);
       a member merely missing from the active list (zone machinery
       culled it) is re-drafted, not counted dead */
    var byId = {};
    (R.aiBotsActive || []).forEach(function (b) { if (b) byId[b.id] = b; });
    act.ids.forEach(function (id) {
      var b = byId[id];
      if (b && (b.hp <= 0 || b.removed)) act.dead[id] = 1;
    });
    if (now >= (act.redraftAt || 0)) {
      act.redraftAt = now + 2000;
      var mk = gameFn('botLifeMakeBot');
      act.ids.forEach(function (id) {
        if (act.dead[id] || byId[id] || !mk) return;
        var e = entryByIdB(id);
        if (!e) { act.dead[id] = 1; return; }
        var pos = spawnPosNearHero();
        var bot = null;
        try { bot = mk(e, pos[0], pos[1], ''); } catch (err) {}
        if (!bot) return;
        act.drafted[id] = 1;
        bot._revenge = 1;
        bot._revengeGid = act.gid;
        bot.departT = 99999;
        bot.hostile = true;
        bot.pkMode = 1;
        bot.target = { type: 'hero', ent: H, x: H.x, y: H.y };
        R.aiBotsActive.push(bot);
        byId[id] = bot;
      });
    }
    var alive = act.ids.filter(function (id) { return !act.dead[id]; });
    if (act.dead[act.leaderId] || !alive.length) { settleRevengeWin(act); return; }
    if (R.life <= 0) { settleRevengeLose(act, 'heroDead'); return; }
    if (zoneKey() !== act.zoneKey || fieldBlockReason()) {
      /* hero left the field / entered a sanctioned zone: squad withdraws */
      act.settled = true;
      toast('Đội báo thù của ' + guildName(act.gid) + ' đã rút lui.');
      withdrawSquad(act, true);
      return;
    }
    if (now > act.deadline) { settleRevengeLose(act, 'timeout'); return; }
    /* hero-guild mates present in the field defend their Bang Chủ:
       nearest squad member becomes their PK target (guild vs guild,
       same machinery as war) */
    var hk = heroGuildKey();
    if (hk && R.aiBotsActive) {
      var squadBots = alive.map(function (id) { return byId[id]; }).filter(Boolean);
      R.aiBotsActive.forEach(function (b) {
        if (!b || b.hp <= 0 || b.removed || b._party || b._revenge || b.fleeing) return;
        if (keyOfEntry(entryByIdB(b.id)) !== hk) return;
        if (Math.hypot(H.x - b.x, H.y - b.y) > 900) return;
        var best = null, bd = 800;
        squadBots.forEach(function (o) {
          var d = Math.hypot(o.x - b.x, o.y - b.y);
          if (d < bd) { bd = d; best = o; }
        });
        if (best) {
          b.pkMode = 1;
          b._rvDefTarget = best.id;
          b.target = { type: 'bot', ent: best, x: best.x, y: best.y };
          if (b.aiTimer < 0.35) b.aiTimer = 0.35;
        }
      });
    }
    /* keep the squad on the hero through the normal PK machinery */
    alive.forEach(function (id) {
      var b = byId[id];
      if (!b) return;
      b._revenge = 1;
      if (!b.fleeing) {
        b.hostile = true;
        b.pkMode = 1;
        if (!b.target || b.target.type !== 'hero') {
          b.target = { type: 'hero', ent: H, x: H.x, y: H.y };
        }
      }
    });
    updateRvPill();
  }
  /* countdown pill — labels only, small, pointer-transparent */
  function updateRvPill() {
    var el = document.getElementById('ghRvPill');
    var now = Date.now();
    var text = null;
    if (RV.pending) {
      var s1 = Math.max(0, Math.ceil((RV.pending.at - now) / 1000));
      text = '⚠️ ' + guildName(RV.pending.gid) + ' báo thù · ' + s1 + 's';
    } else if (RV.active) {
      var act = RV.active;
      var left = Math.max(0, Math.ceil((act.deadline - now) / 1000));
      var alive = act.ids.filter(function (id) { return !act.dead[id]; }).length;
      text = '⚔️ Báo thù ' + guildName(act.gid) + ' · ' +
        Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2) + ' · còn ' + alive;
    }
    if (!text) { if (el) el.style.display = 'none'; return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'ghRvPill';
      el.style.cssText = 'position:fixed;top:70px;left:50%;transform:translateX(-50%);' +
        'z-index:999975;pointer-events:none;background:rgba(40,8,8,.85);' +
        'border:1px solid #c0392b;border-radius:12px;padding:3px 12px;' +
        'color:#ffd9d0;font-size:12px;font-weight:700;white-space:nowrap';
      document.body.appendChild(el);
    }
    if (el.textContent !== text) el.textContent = text;
    el.style.display = 'block';
  }

  /* ---- hostility / grudge accumulation hooks ---- */
  var pbKillWraps = { heroAtk: null, pkExec: null, botAtk: null };
  function noteHeroKillBot(bot) {
    try {
      if (!bot || bot._party || bot._duel) return;
      var e = entryByIdB(bot.id);
      if (!e) return;
      var vk = keyOfEntry(e), hk = heroGuildKey();
      if (!vk || !hk || vk === hk) return;
      if (fieldBlockReason()) return; // sanctioned fights feed nothing
      addHostility(vk, hk, 1);
      if (vk !== 'hero') addGrudge(parseInt(vk.slice(1), 10), 1);
      saveNow();
    } catch (err) {}
  }
  function pbInstallKillHooks() {
    var f = gameFn('handleHeroAttackBot');
    if (f && f !== pbKillWraps.heroAtk) {
      var orig = f;
      pbKillWraps.heroAtk = function (dt) {
        var R = gameR();
        var target = R && R.pkTarget;
        var wasAlive = !!(target && target.hp > 0);
        var r = orig.apply(null, arguments);
        try { if (wasAlive && target && target.hp <= 0) noteHeroKillBot(target); } catch (e) {}
        return r;
      };
      window.handleHeroAttackBot = pbKillWraps.heroAtk;
    }
    var p = gameFn('pkExecuteAttack');
    if (p && p !== pbKillWraps.pkExec) {
      var origP = p;
      pbKillWraps.pkExec = function (target) {
        var wasAlive = !!(target && target.hp > 0);
        var r = origP.apply(null, arguments);
        try { if (wasAlive && target && target.hp <= 0) noteHeroKillBot(target); } catch (e) {}
        return r;
      };
      window.pkExecuteAttack = pbKillWraps.pkExec;
    }
    var ba = gameFn('botExecuteAttack');
    if (ba && ba !== pbKillWraps.botAtk) {
      var origB = ba;
      pbKillWraps.botAtk = function (bot, targetObj) {
        var ent = targetObj && targetObj.ent;
        var isBotTgt = !!(targetObj && targetObj.type === 'bot' && ent);
        var wasAlive = isBotTgt && ent.hp > 0;
        var r = origB.apply(null, arguments);
        try {
          if (wasAlive && ent.hp <= 0 && bot && !bot._party && !ent._party) {
            var ak = keyOfEntry(entryByIdB(bot.id));
            var vk = keyOfEntry(entryByIdB(ent.id));
            if (ak && vk && ak !== vk && !fieldBlockReason()) {
              addHostility(vk, ak, 1);
              if (ak === heroGuildKey() && vk !== 'hero') {
                addGrudge(parseInt(vk.slice(1), 10), 1);
              }
              saveNow();
            }
          }
        } catch (e) {}
        return r;
      };
      window.botExecuteAttack = pbKillWraps.botAtk;
    }
  }
  /* boss losses feed grudge/hostility: poll the bang-chiến settles */
  var pbSettlesSeen = -1;
  function pbBossSettlePoll() {
    var stats = window.__bcStats;
    if (!stats || !Array.isArray(stats.settles)) return;
    if (pbSettlesSeen < 0) { pbSettlesSeen = stats.settles.length; return; }
    if (stats.settles.length <= pbSettlesSeen) return;
    var hk = heroGuildKey();
    for (var i = pbSettlesSeen; i < stats.settles.length; i++) {
      var s = stats.settles[i];
      if (!s || !s.guild) continue;
      var winKey = null;
      if (hk && s.guild === nameOfKey(hk)) winKey = hk;
      else allGuildIds().forEach(function (gid) {
        if (guildName(gid) === s.guild) winKey = 'g' + gid;
      });
      if (!winKey) continue;
      var keys = allGuildIds().map(function (g) { return 'g' + g; });
      if (hk && keys.indexOf(hk) < 0) keys.push(hk);
      keys.forEach(function (k) {
        if (k === winKey) return;
        addHostility(k, winKey, 2);
        if (winKey === hk && k !== 'hero') addGrudge(parseInt(k.slice(1), 10), 2);
      });
    }
    pbSettlesSeen = stats.settles.length;
    saveNow();
  }

  /* ---- ecology: bot war declarations, peace, auto-revenge, decay ---- */
  var pbEcoNextAt = Date.now() + 45000;
  var pbDecayNextAt = Date.now() + 5 * 60 * 1000;
  function pbEcology() {
    var now = Date.now();
    pbPrune();
    pbBossSettlePoll();
    if (now >= pbDecayNextAt) {
      pbDecayNextAt = now + 5 * 60 * 1000;
      var st = pbState();
      if (st) {
        for (var k in st.hostility) {
          st.hostility[k] = Math.max(0, st.hostility[k] - 1);
          if (!st.hostility[k]) delete st.hostility[k];
        }
        saveNow();
      }
    }
    if (now < pbEcoNextAt) return;
    pbEcoNextAt = now + 60000 + Math.random() * 30000;
    if (!inWorld()) return;
    var hk = heroGuildKey();
    var keys = allGuildIds().map(function (g) { return 'g' + g; });
    if (hk && keys.indexOf(hk) < 0) keys.push(hk);
    /* declare: hottest pair over the threshold, caps keep it sane */
    var st2 = pbState();
    if (st2 && st2.wars.length < 5) {
      var best = null, bestScore = 0;
      for (var i = 0; i < keys.length; i++) {
        for (var j = 0; j < keys.length; j++) {
          if (i === j) continue;
          var a = keys[i], b = keys[j];
          if (warBetween(a, b)) continue;
          if (warsOf(a).length >= 2 || warsOf(b).length >= 2) continue;
          var score = hostilityOf(a, b) + hostilityOf(b, a) * 0.5;
          if (hostilityOf(a, b) >= WAR_HOSTILITY_NEED && score > bestScore) {
            bestScore = score; best = { a: a, b: b };
          }
        }
      }
      if (best && Math.random() < 0.6) {
        declareWar(best.a, best.b, best.a);
        return;
      }
    }
    /* peace ecology: a bot guild in a cooled-down war sues for peace */
    if (st2) {
      for (var w = 0; w < st2.wars.length; w++) {
        var war = st2.wars[w];
        if (now - (war.since || 0) < 2 * 3600 * 1000) continue;
        if (hostilityOf(war.a, war.b) + hostilityOf(war.b, war.a) > 4) continue;
        if (Math.random() < 0.35) { peaceWar(war.a, war.b, 'bot'); return; }
      }
    }
    /* auto-revenge: a high-grudge rival comes for the hero in the field */
    if (!hk || RV.active || RV.pending) return;
    if (st2 && st2.autoCd > now) return;
    if (fieldBlockReason()) return;
    var S = gameS();
    if (S && S.optHideWildBots) return;
    var cands = allGuildIds().filter(function (gid) {
      return hk !== 'g' + gid && ((st2 && st2.grudge[gid]) || 0) >= RV_GRUDGE_NEED;
    });
    if (!cands.length) return;
    if (Math.random() > 0.35) return; // low frequency
    var gid2 = cands[Math.floor(Math.random() * cands.length)];
    RV.pending = { gid: gid2, at: now + RV_WARN_MS };
    rvMarquee('⚠️ ' + guildName(gid2) + ' kéo quân báo thù ' +
      nameOfKey(hk) + ' — 10 giây nữa tới bãi!');
    toast('⚠️ ' + guildName(gid2) + ' sắp tới báo thù!');
    updateRvPill();
  }
  /* ---------------- hero auto-retaliation (v63 / payload 1.4.152) ----------------
     Thanh (2026-12-13): "chỉnh có ai bật đồ sát giết mình là mình quay
     lại đánh chứ không bỏ chạy" — when a bot in Đồ Sát (hostile +
     pkMode, target = hero) attacks the hero in the field, the hero
     turns and fights back through the engine's own PK path (the same
     S.pkMode + R.pkTarget lock the 1v1 duel uses: chase + main skill
     by gear), instead of fleeing/ignoring. Rules:
     - Field only: fieldBlockReason() gates town / Tống Kim / arena /
       CTC / phó bản / tháp / guild base / boss bang-chiến zone, so
       those modes keep their own targeting untouched.
     - Guildmates (same guild key, incl. hero's own guild) and party
       bots are never retaliated against; the duel bot is left to the
       duel machinery.
     - Manual control wins: joystick / tap-to-move / skill buttons /
       movement keys cancel retaliation at once and hold it off while
       the input is held (+3 s grace); pressing the PK button cancels
       and suppresses it for 10 s. A live pkTarget the player picked
       himself is never stolen.
     - Chase within reason: engage ≤850 px, drop past 1000 px, past
       1400 px from the engage point, after 60 s, or after 15 s with
       no damage dealt or taken (attacker fled / unreachable). When
       the attacker dies or leaves, the next attacker is taken, else
       the previous pkMode/pkTarget is restored and auto-farm resumes. */
  var RT = {
    bot: null, prevPkMode: 0, prevTarget: null, engageX: 0, engageY: 0,
    since: 0, lastFightAt: 0, lastBotHp: 0, lastHeroLife: 0,
    manualUntil: 0, suppressUntil: 0, held: false, keys: {}, cool: {}
  };
  function rtManual(ms) {
    RT.manualUntil = Math.max(RT.manualUntil, Date.now() + (ms || 3000));
    if (RT.bot) rtEnd('manual');
  }
  try {
    document.addEventListener('pointerdown', function (e) {
      try {
        if (e.__vlSynth) return;
        var t = e.target;
        if (t && t.closest && t.closest('#pkBtn')) {
          RT.suppressUntil = Date.now() + 10000;
          rtManual(3000);
          return;
        }
        if (t && t.closest && t.closest('#arena,#vliJoyPad,#pad')) {
          RT.held = true;
          rtManual(3000);
        }
      } catch (err) {}
    }, true);
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (e.__vlSynth) return;
        if (RT.held) { RT.held = false; RT.manualUntil = Math.max(RT.manualUntil, Date.now() + 3000); }
      }, true);
    });
    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) < 0) return;
      RT.keys[k] = 1;
      rtManual(3000);
    }, true);
    document.addEventListener('keyup', function (e) {
      var k = (e.key || '').toLowerCase();
      if (RT.keys[k]) { delete RT.keys[k]; RT.manualUntil = Math.max(RT.manualUntil, Date.now() + 3000); }
    }, true);
  } catch (e) {}
  function rtManualActive() {
    return RT.held || Object.keys(RT.keys).length > 0 || Date.now() < RT.manualUntil;
  }
  function rtIsGuildmate(bot) {
    try {
      if (bot.hguild) return true;
      var S = gameS();
      if (S && S.guild && !S.guild.own && bot.guild !== null &&
          bot.guild !== undefined && String(bot.guild) === String(S.guild.gid)) return true;
      var e = entryByIdB(bot.id);
      if (!e) return false;
      if (e.hguild) return true;
      var hk = heroGuildKey();
      return !!(hk && keyOfEntry(e) === hk);
    } catch (err) { return false; }
  }
  function rtAttackers() {
    var R = gameR(), H = gameH();
    if (!R || !H || !Array.isArray(R.aiBotsActive)) return [];
    var out = [];
    R.aiBotsActive.forEach(function (b) {
      if (!b || !(b.hp > 0) || b.removed || b._party || b._duel) return;
      if (!b.hostile || b.pkMode !== 1) return;
      if (!b.target || b.target.type !== 'hero') return;
      if (RT.cool[b.id] && RT.cool[b.id] > Date.now()) return;
      var d = Math.hypot(b.x - H.x, b.y - H.y);
      if (d > 850) return;
      if (rtIsGuildmate(b)) return;
      out.push({ bot: b, d: d });
    });
    out.sort(function (a, b) { return a.d - b.d; });
    return out.map(function (o) { return o.bot; });
  }
  function rtEngage(bot) {
    var S = gameS(), R = gameR(), H = gameH();
    if (!S || !R || !H || !bot) return false;
    if (!RT.bot) {
      RT.prevPkMode = S.pkMode === 1 ? 1 : 0;
      RT.prevTarget = (R.pkTarget && R.pkTarget.hp > 0 && R.pkTarget !== bot) ? R.pkTarget : null;
      RT.engageX = H.x; RT.engageY = H.y;
      RT.since = Date.now();
    }
    RT.bot = bot;
    RT.lastBotHp = bot.hp;
    RT.lastHeroLife = R.life;
    RT.lastFightAt = Date.now();
    S.pkMode = 1;
    R.pkTarget = bot;
    toast('⚔️ Phản đòn: ' + (bot.botName || bot.name || bot.n || ''));
    return true;
  }
  function rtEnd(why) {
    var S = gameS(), R = gameR();
    var bot = RT.bot;
    RT.bot = null;
    RT.lastEndWhy = why || '';
    if (!S || !R) return;
    /* only restore what we still own: if the player/engine has since
       picked another live target, leave their choice alone */
    if (!R.pkTarget || R.pkTarget === bot || !(R.pkTarget.hp > 0)) {
      R.pkTarget = (RT.prevTarget && RT.prevTarget.hp > 0 && !RT.prevTarget.removed)
        ? RT.prevTarget : null;
      S.pkMode = RT.prevPkMode;
      if (!R.pkTarget && RT.prevPkMode !== 1) S.pkMode = 0;
    }
    RT.prevTarget = null;
    RT.prevPkMode = 0;
  }
  function rtTick() {
    var S = gameS(), R = gameR(), H = gameH();
    if (!S || !R || !H || !inWorld()) { if (RT.bot) rtEnd('gone'); return; }
    if (typeof DUEL !== 'undefined' && DUEL && DUEL.active) {
      if (RT.bot) rtEnd('duel');
      return;
    }
    if (fieldBlockReason()) { if (RT.bot) rtEnd('blocked'); return; }
    if (!(R.life > 0)) { if (RT.bot) rtEnd('heroDead'); return; }
    if (rtManualActive() || Date.now() < RT.suppressUntil) {
      if (RT.bot) rtEnd('manual');
      return;
    }
    var now = Date.now();
    if (RT.bot) {
      var bot = RT.bot;
      var stillActive = Array.isArray(R.aiBotsActive) &&
        R.aiBotsActive.indexOf(bot) >= 0;
      /* player/engine retargeted to someone else alive: yield */
      if (R.pkTarget && R.pkTarget !== bot && R.pkTarget.hp > 0) {
        RT.bot = null; RT.prevTarget = null; RT.prevPkMode = 0;
        RT.lastEndWhy = 'yield';
        return;
      }
      if (bot.hp < RT.lastBotHp || R.life < RT.lastHeroLife) RT.lastFightAt = now;
      RT.lastBotHp = bot.hp;
      RT.lastHeroLife = R.life;
      var dBot = Math.hypot(bot.x - H.x, bot.y - H.y);
      var dHome = Math.hypot(H.x - RT.engageX, H.y - RT.engageY);
      var done = !(bot.hp > 0) || bot.removed || !stillActive ||
        dBot > 1000 || dHome > 1400 || now - RT.since > 60000 ||
        now - RT.lastFightAt > 15000 ||
        ((!bot.hostile || bot.pkMode !== 1) && !bot.fleeing);
      if (!done) {
        if (S.pkMode !== 1) S.pkMode = 1;
        if (R.pkTarget !== bot) R.pkTarget = bot;
        return;
      }
      /* attacker finished: chain to the next one or stand down */
      if (bot.hp > 0) RT.cool[bot.id] = Date.now() + 15000;
      var next = rtAttackers().filter(function (b) { return b !== bot; })[0];
      if (next) { rtEngage(next); return; }
      rtEnd(!(bot.hp > 0) ? 'kill' : 'gone');
      return;
    }
    /* idle: someone đồ-sát is hitting the hero -> turn and fight */
    var atk = rtAttackers()[0];
    if (!atk) return;
    /* never steal a live target the player picked himself */
    if (S.pkMode === 1 && R.pkTarget && R.pkTarget.hp > 0 && R.pkTarget !== atk) return;
    rtEngage(atk);
  }
  window.__pbRetaliate = {
    state: function () {
      return {
        active: !!RT.bot,
        botId: RT.bot ? RT.bot.id : null,
        botName: RT.bot ? (RT.bot.botName || RT.bot.name || RT.bot.n || '') : null,
        lastEndWhy: RT.lastEndWhy || '',
        manual: rtManualActive(),
        blocked: fieldBlockReason(),
        inWorld: inWorld(),
        attackers: rtAttackers().length
      };
    },
    tick: rtTick
  };
  function pbTick() {
    try { pbInstallKillHooks(); } catch (e) {}
    try { revengeTick(); } catch (e) {}
    try { warTick(); } catch (e) {}
    try { duelTick(); } catch (e) {}
    try { rtTick(); } catch (e) {}
    try { pbEcology(); } catch (e) {}
  }
  /* ---------------- 1v1 solo invites (v42 / payload 1.4.131) ----------------
     Catalog §3.2 + Sims design §6 duel chain. Bots periodically challenge
     the hero (popup: name/guild/sect/level/LC + quote, Nhận/Từ chối), at
     most one invite per 8-12 min, field only, never during TK / arena /
     CTC / phó bản / leo tháp / guild base / boss đồ-sát zone, never while
     a modal is open; fierce/proud and top-of-band bots challenge likelier.
     The hero can challenge back from the Giang Hồ feed ("Thách Đấu" list of
     nearby + strongest bots, labels only) or by calling for a solo in chat
     (a fierce/proud reply may turn into a real invite). The duel itself is
     a clean 1v1 on the field through the normal bot PK machinery
     (hostile + pkMode, anchored at-or-above stats — same path as revenge /
     grudge / war): 3 s countdown, fight to the death or surrender/leave,
     every other bot stands down, hero death carries no extra penalty
     beyond the game's own respawn. Sanctioned fight: no grudge, no guild
     hostility, no war targeting inside it; a boss đồ-sát zone appearing
     mid-duel aborts it unsettled (bang-chiến stays supreme). Rewards settle
     exactly once: gold + Quân Công + small guild contribution, and arena
     Elo through the season system's own botArenaSeasonDuel (K32 zero-sum,
     +5 arena contribution, arena post). Persisted on S.duel (invite cap,
     per-bot reward/decline cooldowns, W/L, last result); migration-safe. */
  var DUEL_INVITE_MIN_MS = 8 * 60 * 1000;
  var DUEL_INVITE_MAX_MS = 12 * 60 * 1000;
  var DUEL_INVITE_TTL_MS = 45 * 1000;
  var DUEL_COUNTDOWN_MS = 3000;
  var DUEL_MAX_MS = 5 * 60 * 1000;
  var DUEL_REWARD_CD_MS = 15 * 60 * 1000;
  var DUEL_DECLINE_CD_MS = 5 * 60 * 1000;
  var DUEL_TRAITS = ['fierce', 'proud', 'calm', 'joker', 'loyal', 'sly'];
  var DUEL_TRAIT_W = { fierce: 6, proud: 3, sly: 1.5, loyal: 1, joker: 0.7, calm: 0.4 };
  var DUEL_ACCEPT_P = { fierce: 0.95, proud: 0.85, sly: 0.7, loyal: 0.6, joker: 0.65, calm: 0.45 };

  var DUEL_LINES = {
    invite: {
      fierce: ['{hero}! Ra đây solo 1v1, ta đợi ngươi lâu rồi!',
        'Nghe danh {hero} đã lâu — hôm nay tỷ thí một trận cho ra lẽ!',
        '{hero}, đừng luyện với quái nữa, đánh với ta một kèo!'],
      proud: ['{hero}, ta muốn xem bản lĩnh thật của ngươi. 1v1, dám không?',
        'Một trận tỷ thí công bằng, {hero}. Ta không nhường đâu.',
        '{hero} — kèo này ta gửi, nhận hay không tùy ngươi.'],
      sly: ['{hero}, làm một kèo solo cho nóng người không?',
        'Tỷ thí nhẹ một trận thôi {hero}, thắng thua tính sau.'],
      loyal: ['{hero}, ta xin được tỷ thí một trận để học hỏi.',
        'Một kèo 1v1 với {hero} — vinh dự cho ta.'],
      joker: ['{hero} ơi, solo không? Thua thì đừng khóc nhé!',
        'Kèo thơm đây {hero}: 1v1, ai nằm trước người đó thua!'],
      calm: ['{hero}, nếu rảnh thì tỷ thí một trận cho vui.',
        'Một trận 1v1 nhẹ nhàng, {hero} thấy sao?']
    },
    decline: ['Hừ, {hero} không dám nhận kèo à? Thôi vậy.',
      'Từ chối rồi sao {hero}? Hẹn lần sau vậy.',
      '{hero} bận thì thôi, kèo này ta giữ lại.'],
    botDecline: ['Hôm nay ta không muốn đánh, {hero} tìm người khác đi.',
      'Kèo này ta xin khất, {hero}.',
      'Ta đang bận luyện công, {hero} thông cảm.'],
    start: ['Tới đây {hero}! Đừng giữ sức!',
      'Kèo bắt đầu! {hero}, tiếp chiêu!',
      '1v1 công bằng — {hero}, ra tay đi!'],
    winBot: ['Ha! {hero} hôm nay còn non lắm!',
      'Thắng rồi! {hero}, lần sau cố hơn nhé.',
      'Kèo này ta lấy. {hero} về luyện thêm đi!'],
    loseBot: ['Ta thua rồi… {hero} quả là cao thủ!',
      'Nhận thua. {hero} đánh hay lắm!',
      'Hôm nay ta kém một chiêu, {hero}. Hẹn tái đấu!'],
    surrenderBot: ['{hero} chịu thua rồi à? Thôi, kèo này ta thắng.',
      'Đầu hàng sớm vậy {hero}? Hẹn kèo khác nhé.'],
    timeoutBot: ['Đánh mãi không phân thắng bại, {hero}. Hòa nhé!',
      'Hết giờ rồi {hero}, kèo này coi như hòa.']
  };
  function duelLine(pool, e, slots) {
    var arr = DUEL_LINES[pool];
    if (arr && !Array.isArray(arr)) arr = arr[duelTrait(e)] || arr.fierce;
    if (!arr || !arr.length) return '';
    var t = arr[Math.floor(Math.random() * arr.length)];
    return t.replace(/\{(\w+)\}/g, function (m, k) {
      return slots && slots[k] !== undefined ? slots[k] : m;
    });
  }
  function duelSpeak(e, pool, slots) {
    if (!e) return;
    var text = duelLine(pool, e, slots || { hero: (gameS() || {}).name || '' });
    if (!text) return;
    try {
      if (window.__social && window.__social.speak) {
        window.__social.speak(e, 'guildEvent', { ch: 'w', text: text, kind: 'duel' });
      }
    } catch (err) {}
  }
  function duelTrait(e) {
    if (!e) return 'calm';
    if (e.trait && DUEL_TRAITS.indexOf(e.trait) >= 0) return e.trait;
    var h = 0, s = String(e.id || '') + '#trait';
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return DUEL_TRAITS[Math.abs(h) % DUEL_TRAITS.length];
  }
  function duelState() {
    var S = gameS(); if (!S) return null;
    if (!S.duel || typeof S.duel !== 'object') S.duel = {};
    var st = S.duel;
    if (!st.rewardCd || typeof st.rewardCd !== 'object') st.rewardCd = {};
    if (!st.declineCd || typeof st.declineCd !== 'object') st.declineCd = {};
    if (typeof st.w !== 'number') st.w = 0;
    if (typeof st.l !== 'number') st.l = 0;
    return st;
  }
  function isMateEntry(e) {
    if (!e) return true;
    if (e.hguild) return true;
    var S = gameS();
    return !!(S && S.guild && !S.guild.own && e.guild !== null &&
      e.guild !== undefined && e.guild === S.guild.gid);
  }
  function duelGuildName(e) {
    if (!e || e.guild === null || e.guild === undefined) return '';
    return guildName(e.guild) || '';
  }
  function duelModalOpen() {
    function vis(el) {
      return !!el && getComputedStyle(el).display !== 'none' &&
        el.getBoundingClientRect().height > 0;
    }
    if (vis(document.getElementById('modal'))) return true;
    var gh = document.getElementById('ghPanel');
    if (gh && gh.style.display === 'flex') return true;
    var soc = document.getElementById('socPanel');
    if (soc && soc.style.display === 'flex') return true;
    var ctc = document.getElementById('ctcPanel');
    if (ctc && ctc.style.display === 'flex') return true;
    return false;
  }
  var DUEL = { invite: null, active: null, listOpen: false, ecoNextAt: 0, worldSince: 0 };
  /* why a duel/invite cannot run right now (null = clear) */
  function duelBlockReason() {
    var S = gameS(), R = gameR();
    if (!S || !R || !inWorld()) return 'Chưa vào game.';
    if (DUEL.active) return 'Đang trong kèo solo.';
    if (RV.active || RV.pending) return 'Đang có đội báo thù trên bãi.';
    var fb = fieldBlockReason();
    if (fb) return fb;
    if (S.optHideWildBots) return 'Đang bật ẩn bot — tắt ẩn bot mới solo được.';
    if (R.life <= 0) return 'Đang chờ hồi sinh.';
    return null;
  }
  function duelCandidates() {
    var st = duelState();
    var now = Date.now();
    return entries().filter(function (e) {
      if (!e || !e.id || isMateEntry(e)) return false;
      if (st && st.declineCd[e.id] && st.declineCd[e.id] > now) return false;
      return true;
    });
  }
  function pickChallenger() {
    var cands = duelCandidates();
    if (!cands.length) return null;
    var total = 0, weights = cands.map(function (e) {
      /* fierce/proud likelier; top of the at-or-above band preferred */
      var w = (DUEL_TRAIT_W[duelTrait(e)] || 1) * (1 + Math.max(0, e.off || 0) * 0.8);
      total += w; return w;
    });
    var r = Math.random() * total;
    for (var i = 0; i < cands.length; i++) { r -= weights[i]; if (r <= 0) return cands[i]; }
    return cands[cands.length - 1];
  }

  /* ---------------- invite popup + challenge list ---------------- */
  function duelCss() {
    if (document.getElementById('duelCss')) return;
    var st = document.createElement('style');
    st.id = 'duelCss';
    st.textContent = [
      '#duelPop{position:fixed;inset:0;z-index:999994;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center}',
      '#duelCard{background:#1d130b;border:2px solid #c0392b;border-radius:14px;width:min(440px,94vw);max-height:92vh;overflow:auto;color:#f5e6c8;padding:16px 18px;box-shadow:0 10px 40px rgba(0,0,0,.85);text-align:center}',
      '#duelCard h2{margin:0 0 8px;color:#ffd98a;font-size:19px;letter-spacing:1px}',
      '.duelWho{font-size:17px;font-weight:700}',
      '.duelMeta{font-size:13.5px;color:#d8c49a;margin:4px 0}',
      '.duelQuote{font-size:15px;font-style:italic;color:#ffe9a8;margin:10px 4px}',
      '.duelBtns{display:flex;gap:10px;justify-content:center;margin-top:12px}',
      '.duelBtn{border-radius:9px;padding:11px 26px;font-size:16px;font-weight:700;cursor:pointer;min-height:46px}',
      '.duelBtn.ok{background:linear-gradient(180deg,#a51f1f,#6d1010);border:2px solid #ffd24a;color:#ffe9a8}',
      '.duelBtn.no{background:#2a2118;border:1px solid #8a6d3b;color:#d8c49a}',
      '.duelRow{display:flex;align-items:center;gap:8px;text-align:left;border:1px solid rgba(201,162,39,.45);border-radius:9px;padding:7px 10px;margin:6px 0;background:rgba(255,210,74,.05)}',
      '.duelRow .grow{flex:1;min-width:0}',
      '.duelRow .nm{font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.duelRow .mt{font-size:12px;color:#d8c49a}',
      '.duelRow button{background:linear-gradient(180deg,#a51f1f,#6d1010);border:1px solid #ffd24a;color:#ffe9a8;border-radius:8px;padding:8px 14px;font-size:14px;font-weight:700;cursor:pointer;min-height:40px}',
      '.duelRow button:disabled{opacity:.45;cursor:default}',
      '#duelPill{position:fixed;top:104px;left:50%;transform:translateX(-50%);z-index:999976;display:none;align-items:center;gap:10px;background:rgba(40,8,8,.88);border:1px solid #c0392b;border-radius:12px;padding:4px 8px 4px 14px;color:#ffd9d0;font-size:12.5px;font-weight:700;white-space:nowrap}',
      '#duelPill button{background:#2a2118;border:1px solid #8a6d3b;color:#ffd9d0;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;min-height:32px}'
    ].join('');
    document.head.appendChild(st);
  }
  function duelPopEl() {
    duelCss();
    var pop = document.getElementById('duelPop');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'duelPop';
      pop.innerHTML = '<div id="duelCard"></div>';
      document.body.appendChild(pop);
    }
    return pop;
  }
  function hideDuelPop() {
    var pop = document.getElementById('duelPop');
    if (pop) pop.style.display = 'none';
    DUEL.listOpen = false;
  }
  function duelMetaText(e) {
    var parts = [];
    var g = duelGuildName(e);
    if (g) parts.push('[' + g + ']');
    parts.push(sectName36(e.fac));
    parts.push('Cấp ' + (e.lvl || 1));
    if (e.reborn) parts.push('CS' + e.reborn);
    parts.push('LC ' + fmtLC(botLC(e)));
    if (typeof e.arenaR === 'number') parts.push('Elo ' + Math.round(e.arenaR));
    return parts.join(' · ');
  }
  function showInvite(e, src) {
    var S = gameS();
    var quote = duelLine('invite', e, { hero: (S && S.name) || '' });
    DUEL.invite = { id: e.id, src: src || 'eco', at: Date.now(),
      expires: Date.now() + DUEL_INVITE_TTL_MS, quote: quote };
    var pop = duelPopEl();
    var card = document.getElementById('duelCard');
    card.innerHTML =
      '<h2>⚔️ THÁCH ĐẤU 1V1</h2>' +
      '<div class="duelWho">' + esc(e.name) + '</div>' +
      '<div class="duelMeta">' + esc(duelMetaText(e)) + '</div>' +
      '<div class="duelQuote">“' + esc(quote) + '”</div>' +
      '<div class="duelBtns">' +
        '<button class="duelBtn ok" id="duelAccept">Nhận</button>' +
        '<button class="duelBtn no" id="duelDecline">Từ chối</button>' +
      '</div>';
    pop.style.display = 'flex';
    document.getElementById('duelAccept').addEventListener('click', function () { acceptInvite(); });
    document.getElementById('duelDecline').addEventListener('click', function () { declineInvite(false); });
    duelSpeak(e, 'invite', { hero: (S && S.name) || '' });
    return DUEL.invite;
  }
  function scheduleNextInvite() {
    var st = duelState(); if (!st) return;
    st.nextInviteAt = Date.now() + DUEL_INVITE_MIN_MS +
      Math.random() * (DUEL_INVITE_MAX_MS - DUEL_INVITE_MIN_MS);
    st.lastInviteAt = Date.now();
    saveNow();
  }
  function declineInvite(expired) {
    var inv = DUEL.invite;
    DUEL.invite = null;
    hideDuelPop();
    scheduleNextInvite();
    if (inv) {
      var e = entryByIdB(inv.id);
      var st = duelState();
      if (st) st.declineCd[inv.id] = Date.now() + DUEL_DECLINE_CD_MS;
      if (e) duelSpeak(e, 'decline');
      saveNow();
    }
    return expired ? 'expired' : 'declined';
  }
  function acceptInvite() {
    var inv = DUEL.invite;
    if (!inv) return 'Không có kèo nào đang chờ.';
    var e = entryByIdB(inv.id);
    DUEL.invite = null;
    hideDuelPop();
    scheduleNextInvite();
    if (!e) return 'Đối thủ đã rời giang hồ.';
    return startDuel(e, inv.src);
  }
  /* hero-initiated: list nearby bots first, then the strongest roster */
  function duelListRows() {
    var R = gameR(), H = gameH();
    var cands = duelCandidates();
    var near = {};
    if (R && H && R.aiBotsActive) R.aiBotsActive.forEach(function (b) {
      if (b && b.hp > 0 && !b.removed && !b._party &&
          Math.hypot(b.x - H.x, b.y - H.y) <= 900) near[b.id] = 1;
    });
    cands.sort(function (a, b) {
      var na = near[a.id] ? 0 : 1, nb = near[b.id] ? 0 : 1;
      if (na !== nb) return na - nb;
      return strengthCmp(a, b);
    });
    return cands.slice(0, 8).map(function (e) {
      return { e: e, near: !!near[e.id] };
    });
  }
  function openDuelList() {
    var reason = duelBlockReason();
    var pop = duelPopEl();
    var card = document.getElementById('duelCard');
    var st = duelState();
    var now = Date.now();
    var html = '<h2>⚔️ THÁCH ĐẤU 1V1</h2>';
    if (st) html += '<div class="duelMeta">Thắng ' + st.w + ' · Thua ' + st.l + '</div>';
    if (reason) {
      html += '<div class="duelQuote">' + esc(reason) + '</div>';
    } else {
      duelListRows().forEach(function (row) {
        var e = row.e;
        var cd = st && st.rewardCd[e.id] && st.rewardCd[e.id] > now;
        html += '<div class="duelRow"><div class="grow">' +
          '<div class="nm">' + esc(e.name) + (row.near ? ' 📍' : '') + '</div>' +
          '<div class="mt">' + esc(duelMetaText(e)) + (cd ? ' · đã nhận thưởng' : '') + '</div></div>' +
          '<button data-duel-id="' + esc(e.id) + '">Thách</button></div>';
      });
    }
    html += '<div class="duelBtns"><button class="duelBtn no" id="duelListClose">Đóng</button></div>';
    card.innerHTML = html;
    pop.style.display = 'flex';
    DUEL.listOpen = true;
    document.getElementById('duelListClose').addEventListener('click', hideDuelPop);
    card.querySelectorAll('button[data-duel-id]').forEach(function (b) {
      b.addEventListener('click', function () {
        hideDuelPop();
        var r = challengeEntry(b.getAttribute('data-duel-id'));
        if (r) toast('⚔️ ' + r);
      });
    });
    return reason;
  }
  /* hero challenges a bot: fierce/proud almost always accept */
  function challengeEntry(id) {
    var reason = duelBlockReason();
    if (reason) return reason;
    if (DUEL.invite) return 'Đang có kèo thách đấu chờ trả lời.';
    var e = entryByIdB(id);
    if (!e || isMateEntry(e)) return 'Đối thủ không hợp lệ.';
    var p = DUEL_ACCEPT_P[duelTrait(e)] || 0.6;
    if (Math.random() > p) {
      var st = duelState();
      if (st) st.declineCd[e.id] = Date.now() + DUEL_DECLINE_CD_MS;
      saveNow();
      duelSpeak(e, 'botDecline');
      return e.name + ' từ chối kèo.';
    }
    return startDuel(e, 'hero');
  }
  /* Giang Hồ duel reply chain: a fierce/proud replier may send a real
     invite shortly after the banter (same caps/exclusions as ecology) */
  function chatInvite(e) {
    if (!e || isMateEntry(e)) return null;
    var tr = duelTrait(e);
    if (tr !== 'fierce' && tr !== 'proud') return null;
    if (DUEL.invite || DUEL.active || DUEL.listOpen) return null;
    if (duelBlockReason() || duelModalOpen()) return null;
    var st = duelState();
    if (st && st.nextInviteAt && st.nextInviteAt > Date.now()) return null;
    if (Math.random() > 0.65) return null;
    return showInvite(e, 'chat');
  }

  /* ---------------- the duel itself ---------------- */
  function startDuel(e, src) {
    var reason = duelBlockReason();
    if (reason) return reason;
    var R = gameR(), H = gameH(), S = gameS();
    var mk = gameFn('botLifeMakeBot');
    if (!mk) return 'Chưa nạp được dữ liệu bot.';
    if (!R.aiBotsActive) R.aiBotsActive = [];
    var bot = null, drafted = false;
    for (var i = 0; i < R.aiBotsActive.length; i++) {
      var b = R.aiBotsActive[i];
      if (b && String(b.id) === String(e.id)) { bot = b; break; }
    }
    if (bot && bot._party) return e.name + ' đang bận trong phó bản.';
    /* ring position opposite the hero, on walkable ground */
    var ang = Math.random() * Math.PI * 2;
    var rx = H.x + Math.cos(ang) * 260, ry = H.y + Math.sin(ang) * 260;
    var iw = gameFn('inWorld');
    if (iw) { try { var p = iw(rx, ry); rx = p[0]; ry = p[1]; } catch (err) {} }
    var ow = gameFn('obsWalk'), os = gameFn('obsSnap');
    if (ow && os) { try { if (!ow(rx, ry)) { var q = os(rx, ry); rx = q[0]; ry = q[1]; } } catch (err2) {} }
    if (bot && bot.hp > 0 && !bot.removed) {
      bot.x = rx; bot.y = ry;
    } else {
      if (bot) R.aiBotsActive = R.aiBotsActive.filter(function (x) { return x !== bot; });
      try { bot = mk(e, rx, ry, ''); } catch (err3) { bot = null; }
      if (!bot) return 'Không gọi được đối thủ.';
      drafted = true;
      R.aiBotsActive.push(bot);
      var up = gameFn('botLifeUpgradeTick');
      if (up) { for (var u = 0; u < 3; u++) { try { if (!up(bot, true)) break; } catch (err4) { break; } } }
    }
    /* sanctioned duel: both sides fresh, bot waits for the countdown */
    if (bot.maxHp > 0) bot.hp = bot.maxHp;
    bot._duel = 1;
    bot._arenaRated = 0;
    bot.departT = 99999;
    bot.fleeing = false;
    bot.hostile = false;
    bot.pkMode = 0;
    bot.target = null;
    bot.bubbleText = duelLine('start', e, { hero: (S && S.name) || '' }).slice(0, 46);
    bot._socCh = 'w';
    bot.bubbleT = 3.2;
    DUEL.active = {
      id: e.id, name: e.name, src: src || 'eco', drafted: drafted,
      phase: 'countdown', startAt: Date.now() + DUEL_COUNTDOWN_MS,
      deadline: Date.now() + DUEL_COUNTDOWN_MS + DUEL_MAX_MS,
      zoneKey: zoneKey(), settled: false, heroDeadSeen: false, bot: bot
    };
    window.__duelActiveId = e.id;
    /* hero side: Đồ Sát target locked on the duelist (sanctioned — the
       grudge/hostility hooks skip _duel bots) */
    S.pkMode = 1;
    R.pkTarget = bot;
    duelSpeak(e, 'start');
    toast('⚔️ Solo 1v1 với ' + e.name + ' — chuẩn bị!');
    updateDuelPill();
    return null;
  }
  function duelBot() {
    var R = gameR();
    if (!DUEL.active) return null;
    if (R && R.aiBotsActive) {
      for (var i = 0; i < R.aiBotsActive.length; i++) {
        var b = R.aiBotsActive[i];
        if (b && String(b.id) === String(DUEL.active.id)) return b;
      }
    }
    return DUEL.active.bot || null; // hero death may clear the stage first
  }
  function updateDuelPill() {
    duelCss();
    var el = document.getElementById('duelPill');
    var act = DUEL.active;
    if (!act) { if (el) el.style.display = 'none'; return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'duelPill';
      el.innerHTML = '<span id="duelPillTxt"></span><button id="duelSurrender">🏳️ Chịu thua</button>';
      document.body.appendChild(el);
      document.getElementById('duelSurrender').addEventListener('click', function () {
        surrenderDuel();
      });
    }
    var now = Date.now(), text;
    if (act.phase === 'countdown') {
      text = '⚔️ Solo ' + act.name + ' · ' + Math.max(1, Math.ceil((act.startAt - now) / 1000));
    } else {
      var left = Math.max(0, Math.ceil((act.deadline - now) / 1000));
      text = '⚔️ Solo ' + act.name + ' · ' +
        Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2);
    }
    var txt = document.getElementById('duelPillTxt');
    if (txt && txt.textContent !== text) txt.textContent = text;
    el.style.display = 'flex';
  }
  /* no interference: every other bot stands down from the hero and from
     the duelist for the whole duel (war/grudge/revenge targeting too) */
  function duelStandDown(bot) {
    var R = gameR();
    if (!R || !R.aiBotsActive) return;
    R.aiBotsActive.forEach(function (o) {
      if (!o || o === bot || o._party) return;
      if (o.hostile || o._warHostile || o._grudgeHostile) {
        o._warHostile = 0;
        o._grudgeHostile = 0;
        o.hostile = false;
        if (!o._revenge) o.pkMode = 0;
      }
      if (o.target && (o.target.type === 'hero' ||
          (o.target.type === 'bot' && o.target.ent === bot))) {
        o.target = null;
        o._warTarget = null;
        if (!o._revenge) o.pkMode = 0;
      }
    });
  }
  function endDuelCleanup(act) {
    var R = gameR(), S = gameS();
    var bot = duelBot();
    if (R && R.aiBotsActive) {
      var sync = gameFn('botAiSyncOut');
      R.aiBotsActive = R.aiBotsActive.filter(function (b) {
        if (!b || String(b.id) !== String(act.id)) return true;
        b._duel = 0;
        b.hostile = false;
        b.pkMode = 0;
        if (b.target && b.target.type === 'hero') b.target = null;
        if (sync) { try { sync(b); } catch (e) {} }
        if (act.drafted) return false; // drafted duelist leaves the stage
        b.departT = undefined;
        return true;
      });
    }
    if (act.bot) { act.bot._duel = 0; act.bot.hostile = false; act.bot.pkMode = 0; }
    if (R && bot && R.pkTarget === bot) R.pkTarget = null;
    if (S && S.pkMode === 1) S.pkMode = 0;
    if (DUEL.active === act) DUEL.active = null;
    window.__duelActiveId = null;
    updateDuelPill();
  }
  function settleDuel(heroWon, why) {
    var act = DUEL.active;
    if (!act || act.settled) return null;
    act.settled = true;
    var S = gameS(), R = gameR();
    var e = entryByIdB(act.id);
    var bot = duelBot();
    var st = duelState();
    var now = Date.now();
    var rewardOk = !(st && st.rewardCd[act.id] && st.rewardCd[act.id] > now);
    var lvl = Math.max(1, (S && S.lvl) || 1);
    var gold = rewardOk ? (heroWon ? 1200 * lvl : 300 * lvl) : 0;
    var qc = rewardOk ? (heroWon ? 60 : 15) : 0;
    if (S) {
      S.gold = (S.gold || 0) + gold;
      if (!S.tk) S.tk = { pts: 0, totalPts: 0 };
      S.tk.pts = (S.tk.pts || 0) + qc;
      S.tk.totalPts = (S.tk.totalPts || 0) + qc;
    }
    if (st) {
      if (heroWon) st.w++; else st.l++;
      if (rewardOk) st.rewardCd[act.id] = now + DUEL_REWARD_CD_MS;
      st.lastResult = { id: act.id, name: act.name, win: !!heroWon, why: why,
        gold: gold, qc: qc, at: now };
    }
    /* arena Elo + arena contribution + arena post, season system's own
       settle (K32 zero-sum; fires once via bot._arenaRated) */
    var eloFn = gameFn('botArenaSeasonDuel');
    if (eloFn && bot) { try { eloFn(bot, heroWon ? 1 : 0); } catch (err) {} }
    /* small guild contribution on top of the arena +5 */
    try {
      if (heroWon) gsEarnHero(15, 'duel');
      else if (e) gsEarnEntry(e, 15, 'duel');
    } catch (err2) {}
    saveNow();
    if (heroWon) {
      toast('🏆 Thắng solo ' + act.name + '!' +
        (gold ? ' +' + fmt(gold) + ' vàng · +' + qc + ' Quân Công' : ''));
      duelSpeak(e, 'loseBot');
    } else if (why === 'surrender' || why === 'leave') {
      toast('🏳️ Thua solo ' + act.name + '.' +
        (gold ? ' +' + fmt(gold) + ' vàng · +' + qc + ' Quân Công' : ''));
      duelSpeak(e, 'surrenderBot');
    } else {
      toast('💀 Thua solo ' + act.name + '.' +
        (gold ? ' +' + fmt(gold) + ' vàng · +' + qc + ' Quân Công' : ''));
      duelSpeak(e, 'winBot');
    }
    var result = { win: !!heroWon, why: why, gold: gold, qc: qc, name: act.name };
    endDuelCleanup(act);
    return result;
  }
  function abortDuel(why) {
    var act = DUEL.active;
    if (!act || act.settled) return null;
    act.settled = true;
    var e = entryByIdB(act.id);
    if (why === 'timeout') {
      toast('⚔️ Solo ' + act.name + ' — hòa!');
      duelSpeak(e, 'timeoutBot');
    } else if (why === 'boss') {
      toast('⚔️ Kèo solo với ' + act.name + ' hủy — boss xuất hiện!');
    }
    var st = duelState();
    if (st) st.lastResult = { id: act.id, name: act.name, win: null, why: why, at: Date.now() };
    saveNow();
    endDuelCleanup(act);
    return { win: null, why: why, name: act.name };
  }
  function surrenderDuel() {
    if (!DUEL.active) return null;
    return settleDuel(false, 'surrender');
  }
  var duelHeroDeathWrap = null;
  function duelInstallDeathHook() {
    var f = gameFn('heroDeath');
    if (!f || f === duelHeroDeathWrap) return;
    var orig = f;
    duelHeroDeathWrap = function () {
      var r = orig.apply(null, arguments);
      try {
        if (DUEL.active && DUEL.active.phase === 'fight') DUEL.active.heroDeadSeen = true;
      } catch (e) {}
      return r;
    };
    window.heroDeath = duelHeroDeathWrap;
  }
  function duelTick() {
    try { duelInstallDeathHook(); } catch (e) {}
    var now = Date.now();
    /* invite expiry */
    if (DUEL.invite && now > DUEL.invite.expires) declineInvite(true);
    var act = DUEL.active;
    if (!act) { duelEcology(); return; }
    var R = gameR(), H = gameH();
    if (!R || !H) { abortDuel('gone'); return; }
    var bot = duelBot();
    /* deaths first: heroDeath teleports to town, which would otherwise
       read as leaving the field */
    if (act.heroDeadSeen || R.life <= 0) { settleDuel(false, 'heroDead'); return; }
    if (bot && (bot.hp <= 0 || bot.removed)) { settleDuel(true, 'kill'); return; }
    if (!bot) { abortDuel('gone'); return; }
    /* boss đồ-sát zone appearing mid-duel: bang-chiến supreme, abort */
    if (bossZoneNearHero()) { abortDuel('boss'); return; }
    /* leaving the field (town/TK/arena/CTC/phó bản/zone change) = surrender */
    if (zoneKey() !== act.zoneKey || R.town || R.tkBattle || R.tk ||
        R.arenaMatch || R.tyvo || R.dautruong || R.ctcBattle ||
        R.dg || R.tower || R.tower2 || R.phBattle || R.guildBase) {
      settleDuel(false, 'leave');
      return;
    }
    if (now > act.deadline) { abortDuel('timeout'); return; }
    duelStandDown(bot);
    bot.fleeing = false; // arena convention: the duelist does not flee
    if (act.phase === 'countdown') {
      bot.hostile = false;
      bot.pkMode = 0;
      bot.target = null;
      if (now >= act.startAt) {
        act.phase = 'fight';
        bot.hostile = true;
        bot.pkMode = 1;
        bot.target = { type: 'hero', ent: H, x: H.x, y: H.y };
        toast('⚔️ ĐÁNH!');
      }
    } else {
      if (!bot.fleeing) {
        bot.hostile = true;
        bot.pkMode = 1;
        if (!bot.target || bot.target.type !== 'hero') {
          bot.target = { type: 'hero', ent: H, x: H.x, y: H.y };
        }
      }
      /* keep the hero's Đồ Sát lock on the duelist */
      var S = gameS();
      if (S && S.pkMode !== 1) S.pkMode = 1;
      if (!R.pkTarget || R.pkTarget.hp <= 0) R.pkTarget = bot;
    }
    updateDuelPill();
  }
  /* invite ecology: one invite per 8-12 min at most, field-safe only */
  function duelEcology() {
    var now = Date.now();
    if (!inWorld()) { DUEL.worldSince = 0; return; }
    if (!DUEL.worldSince) DUEL.worldSince = now;
    if (now < DUEL.ecoNextAt) return;
    DUEL.ecoNextAt = now + 20000 + Math.random() * 20000;
    if (DUEL.invite || DUEL.active || DUEL.listOpen) return;
    if (now - DUEL.worldSince < 4 * 60 * 1000) return; // settle in first
    var st = duelState(); if (!st) return;
    if (st.nextInviteAt && st.nextInviteAt > now) return;
    if (duelBlockReason() || duelModalOpen()) return;
    if (Math.random() > 0.5) return;
    var e = pickChallenger();
    if (e) showInvite(e, 'eco');
  }
  window.__duel = {
    state: function () {
      var st = duelState();
      return {
        invite: DUEL.invite ? { id: DUEL.invite.id, src: DUEL.invite.src,
          expiresIn: Math.max(0, DUEL.invite.expires - Date.now()) } : null,
        active: DUEL.active ? { id: DUEL.active.id, name: DUEL.active.name,
          phase: DUEL.active.phase, src: DUEL.active.src } : null,
        block: duelBlockReason(),
        modal: duelModalOpen(),
        w: st ? st.w : 0, l: st ? st.l : 0,
        nextInviteIn: st && st.nextInviteAt ? Math.max(0, st.nextInviteAt - Date.now()) : 0,
        lastResult: st ? st.lastResult : null
      };
    },
    inviteNow: function (id) {
      if (DUEL.invite || DUEL.active) return null;
      var e = id ? entryByIdB(id) : pickChallenger();
      return e ? showInvite(e, 'force') : null;
    },
    accept: acceptInvite,
    decline: function () { return declineInvite(false); },
    challenge: challengeEntry,
    openList: openDuelList,
    surrender: surrenderDuel,
    chatInvite: chatInvite,
    candidates: function () {
      return duelListRows().map(function (row) {
        return { id: row.e.id, name: row.e.name, near: row.near,
          trait: duelTrait(row.e), off: row.e.off || 0, lvl: row.e.lvl || 1,
          guild: duelGuildName(row.e), sect: sectName36(row.e.fac),
          lc: botLC(row.e), arenaR: row.e.arenaR };
      });
    },
    _tick: duelTick,
    _forceDeadline: function () { if (DUEL.active) DUEL.active.deadline = Date.now() - 1; },
    _eco: function () { DUEL.ecoNextAt = 0; DUEL.worldSince = Date.now() - 10 * 60 * 1000; duelEcology(); }
  };

  /* social.js flame-war targeting reads this (prefer warring pairs,
     then different-camp pairs) */
  window.__guildWarInfo = function () {
    try {
      var st = pbState();
      var pairs = [];
      if (st) st.wars.forEach(function (w) {
        if (w.until > Date.now()) pairs.push([w.a, w.b]);
      });
      var camps = {};
      allGuildIds().forEach(function (gid) { camps[gid] = campForGuild(gid); });
      return { pairs: pairs, heroKey: heroGuildKey(), camps: camps, heroCamp: heroCamp() };
    } catch (e) { return null; }
  };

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
.ghGsHead{display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap}\
.ghGsBar{flex:1;min-width:180px;height:10px;background:#1c2b33;border:1px solid #3c5f68;border-radius:5px;overflow:hidden}\
.ghGsBar i{display:block;height:100%;background:linear-gradient(90deg,#d99a00,#ffd24a)}\
.ghGsGrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7px}\
.ghGsCard{display:flex;gap:9px;align-items:center;background:rgba(10,20,26,.65);border:1px solid #334e5a;border-radius:7px;padding:7px 10px;min-width:0}\
.ghGsCard.lock{opacity:.55}\
.ghGsIco{width:38px;height:38px;flex-shrink:0;border:1px solid #3c5f68;border-radius:6px;background:rgba(5,12,15,.8);display:flex;align-items:center;justify-content:center;font-size:20px}\
.ghGsMain{flex:1;min-width:0}\
.ghGsName{font-weight:800;color:#f1f5f9;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.ghGsName .lv{color:#7dd3fc;font-size:11.5px}\
.ghGsPips{letter-spacing:2px;color:#ffd24a;font-size:9px;line-height:1.2}\
.ghGsPips .off{color:#475569}\
.ghGsEff{font-size:11.5px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.ghGsEff b{color:#4ade80}\
.ghGsSide{text-align:right;flex-shrink:0}\
.ghGsCost{color:#7dd3fc;font-weight:700;font-size:12px;margin-bottom:3px;white-space:nowrap}\
.ghGsMax{color:#ffd24a;font-weight:900;font-size:13px;white-space:nowrap}\
.ghGsFoot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:9px;flex-wrap:wrap;font-size:12px}\
@media (max-width:640px){.ghGsGrid{grid-template-columns:minmax(0,1fr)}}\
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
    try { v36Migrate(); ensureRoles(); gsMigrate(); gsInstallHooks(); } catch (e) {}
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
      ' · Tổng LC cả bang <b style="color:#fbbf24">' + fmtLC(totalLC) + '</b></div>' +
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
        '<button class="ghBtn sm on" data-act="summon">Triệu Hồi Boss Bang</button></div>' +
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
      ' · ' + esc(botLoc(e, activeBotIds())) +
      (window.__gear && typeof e.gearTier === 'number' ? ' · Trang bị ' + esc(window.__gear.gearNameForSteps(e.gearTier)) : '') +
      '</div></div>';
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

  var GS_UI_ORDER = ['dmg', 'hp', 'def', 'res', 'regen', 'speed', 'luck', 'exp', 'gold', 'boss'];
  function gsFmtVal(v, unit) {
    var s = (Math.round(v * 10) / 10).toString().replace('.', ',');
    return '+' + s + unit;
  }
  function skillsHtml(S) {
    var G = S.guild;
    if (!G) return overviewHtml(S, activeBotIds());
    var key = gsHeroKey();
    var state = gsState(key, true);
    var personal = gsPersonalHero();
    var mates = guildMates();
    /* hero contribution rank inside the guild */
    var totals = mates.map(function (e) { return (e.contrib && e.contrib.total) || 0; });
    totals.push(personal.total || 0);
    var rank = 1 + totals.filter(function (t) { return t > (personal.total || 0); }).length;
    var glvl = state.glvl || 1;
    var nextThresh = glvl >= 10 ? null : GS_THRESH[glvl + 1];
    var prevThresh = GS_THRESH[glvl] || 0;
    var pct = nextThresh ? Math.max(0, Math.min(100, ((state.gxp || 0) - prevThresh) / (nextThresh - prevThresh) * 100)) : 100;
    var canSpend = !!G.own;
    var h = '<div class="ghGsHead"><div><b style="color:#ffd24a;font-size:14px">⚔️ ' + esc(G.name) + '</b>' +
      '<span style="margin-left:6px">' + campPill(heroCamp(), true) + '</span>' +
      '<div class="ghDim" style="font-size:11.5px">Cấp Bang <b style="color:#7dd3fc">' + glvl + '</b></div></div>' +
      '<div style="flex:1;min-width:200px"><div class="ghGsBar"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
      '<div class="ghDim" style="font-size:11px;display:flex;justify-content:space-between"><span>Cống hiến: <b style="color:#e2e8f0">' + fmt(state.gxp || 0) + '</b></span>' +
      '<span>' + (nextThresh ? 'Cấp ' + (glvl + 1) + ': ' + fmt(nextThresh) : 'Cấp Bang tối đa') + '</span></div></div>' +
      '<div style="text-align:right"><div style="color:#7dd3fc;font-weight:800;font-size:14px">◆ ' + fmt(state.fund || 0) + '</div>' +
      '<div class="ghDim" style="font-size:11px">Quỹ bang (điểm)</div></div>' +
      '<div style="text-align:right"><div style="color:#ffd24a;font-weight:800;font-size:14px">' + fmt(personal.total || 0) + '</div>' +
      '<div class="ghDim" style="font-size:11px">Cống hiến của bạn · Hạng ' + rank + '</div></div></div>';
    h += '<div class="ghGsGrid">';
    GS_UI_ORDER.forEach(function (k) {
      var def = gsSkill(k);
      var lv = (state.skills && state.skills[k]) || 0;
      var locked = glvl < def.unlock;
      var maxed = lv >= 10;
      var cost = maxed ? null : GS_COST[lv];
      var pips = '';
      for (var i = 0; i < 10; i++) pips += i < lv ? '▰' : '<span class="off">▰</span>';
      var eff = esc(def.label) + ' <b>' + gsFmtVal(def.per * lv, def.unit) + '</b>' +
        (!maxed && !locked ? ' → <b>' + gsFmtVal(def.per * (lv + 1), def.unit) + '</b>' : '');
      var side;
      if (locked) side = '<div class="ghDim" style="font-size:11.5px;white-space:nowrap">🔒 Cấp Bang ' + def.unlock + '</div>';
      else if (maxed) side = '<div class="ghGsMax">★ MAX</div>';
      else side = '<div class="ghGsCost">◆ ' + fmt(cost) + '</div>' +
        '<button class="ghBtn sm on" data-act="gsUpgrade" data-k="' + k + '"' +
        (canSpend && (state.fund || 0) >= cost ? '' : ' disabled') + '>Nâng</button>';
      h += '<div class="ghGsCard' + (locked ? ' lock' : '') + '"><div class="ghGsIco">' + def.icon + '</div>' +
        '<div class="ghGsMain"><div class="ghGsName">' + esc(def.n) + ' <span class="lv">Cấp ' + lv + '/10</span></div>' +
        '<div class="ghGsPips">' + pips + '</div><div class="ghGsEff">' + eff + '</div></div>' +
        '<div class="ghGsSide">' + side + '</div></div>';
    });
    h += '</div>';
    /* footer: top contributors + donate */
    var rows = mates.map(function (e) { return { name: e.name, total: (e.contrib && e.contrib.total) || 0 }; });
    rows.push({ name: S.name, total: personal.total || 0, hero: true });
    rows.sort(function (a, b) { return b.total - a.total; });
    var top = rows.slice(0, 3).map(function (r, i) {
      return (i === 0 ? '👑 ' : '') + '<b style="color:' + (r.hero ? '#ffd24a' : '#e2e8f0') + '">' + esc(r.name) + '</b> ' + fmt(r.total);
    }).join(' · ');
    h += '<div class="ghGsFoot"><span>🏆 Cống hiến cao nhất: ' + top + '</span>' +
      '<span style="display:flex;gap:6px;align-items:center"><span class="ghDim">Nâng kỹ năng: Bang Chủ / Phó</span>' +
      '<button class="ghBtn sm" data-act="gsDonate">Đóng 100.000 lượng → +10 điểm</button></span></div>';
    return h;
  }
  function rivalsHtml(S, actIds) {
    var ids = allGuildIds().filter(function (gid) { return !(S.guild && !S.guild.own && S.guild.gid === gid); });
    if (!ids.length) return '<div class="ghNote">Giang hồ chưa có bang đối thủ nào.</div>';
    if (rivalGid === null || ids.indexOf(rivalGid) < 0) rivalGid = ids[0];
    var h = '<div class="ghRivalsel">' + ids.map(function (gid) {
      var c = campOf(campForGuild(gid));
      var hkS = heroGuildKey();
      var wMark = hkS && warBetween(hkS, 'g' + gid) ? ' 🔥' : '';
      return '<button class="ghBtn' + (gid === rivalGid ? ' on' : '') + '" data-act="viewRival" data-gid="' + gid + '">' +
        '⚔️ ' + esc(guildName(gid)) + wMark + ' ' + (c ? c.icon + ' ' + c.short : '') + ' · ' + botGuildMembers(gid).length + '/' + GUILD_CAP + '</button>';
    }).join('') + '</div>';
    var ms = botGuildMembers(rivalGid), lead = botGuildLeader(rivalGid);
    var hkB = heroGuildKey();
    var atWar = !!(hkB && warBetween(hkB, 'g' + rivalGid));
    var warPill = atWar
      ? '<span class="ghPill" style="color:#f87171;border-color:rgba(239,68,68,.5);background:rgba(239,68,68,.14)">⚔️ Đang tuyên chiến</span>' : '';
    var rvReason = revengeBlockReason(rivalGid);
    var rvCd = pbState() && pbState().revengeCd[rivalGid];
    var rvLabel = '⚔️ Báo Thù';
    if (RV.active && RV.active.gid === rivalGid) {
      var rvLeft = Math.max(0, Math.ceil((RV.active.deadline - Date.now()) / 1000));
      rvLabel = '⚔️ Đang báo thù · ' + Math.floor(rvLeft / 60) + ':' + ('0' + (rvLeft % 60)).slice(-2);
    } else if (rvCd && rvCd > Date.now()) {
      var cdS = Math.ceil((rvCd - Date.now()) / 1000);
      rvLabel = '⚔️ Báo Thù · ' + Math.floor(cdS / 60) + ':' + ('0' + (cdS % 60)).slice(-2);
    }
    var actBar = '<div class="ghActbar" style="margin:0 0 8px">' +
      '<button class="ghBtn red" data-act="revenge" data-gid="' + rivalGid + '"' +
      (rvReason ? ' disabled' : '') + '>' + rvLabel + '</button>' +
      (atWar
        ? '<button class="ghBtn" data-act="warPeace" data-gid="' + rivalGid + '">🕊️ Hòa Giải · ' + fmt(WAR_PEACE_COST) + '</button>'
        : '<button class="ghBtn red" data-act="warDeclare" data-gid="' + rivalGid + '"' +
          (hkB && hkB !== 'g' + rivalGid ? '' : ' disabled') + '>⚔️ Tuyên Chiến</button>') +
      (rvReason && !(RV.active && RV.active.gid === rivalGid)
        ? '<span class="ghDim" style="font-size:11.5px">' + esc(rvReason) + '</span>' : '') +
      '</div>';
    var r = rosterHtml(ms, actIds, false, false);
    h += '<div class="ghRhead"><div><b style="color:#ffd24a;font-size:14px">⚔️ ' + esc(guildName(rivalGid)) + '</b>' +
      '<span style="margin-left:6px">' + campPill(campForGuild(rivalGid), true) + '</span> ' + warPill + '</div>' +
      '<div class="ghDim" style="font-size:11.5px">Bang Chủ: <b style="color:#fff">' + esc(lead ? lead.name : '?') + '</b>' +
      ' · Quân số <b style="color:#7dd3fc">' + ms.length + '/' + GUILD_CAP + '</b> · Online: <b style="color:#4ade80">' + guildOnlineCount(ms) + '</b>' +
      ' · Tổng LC cả bang: <b style="color:#fbbf24">' + fmtLC(guildTotalLC(ms, false)) + '</b></div></div>' +
      actBar + filtersHtml() + r.html;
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
        boss: !!GB.ent, armed: Date.now() < disbandArmedUntil, gold: S.gold || 0,
        gs: S.guildSkill ? JSON.stringify(S.guildSkill) : '', gc: S.guildContrib ? S.guildContrib.total : 0,
        pb: S.guildPhaseB ? JSON.stringify(S.guildPhaseB.wars || []) : '',
        rv: RV.active ? RV.active.gid + ':' + Math.ceil((RV.active.deadline - Date.now()) / 1000) : '',
        rvCd: (S.guildPhaseB && S.guildPhaseB.revengeCd && rivalGid !== null && S.guildPhaseB.revengeCd[rivalGid])
          ? Math.ceil((S.guildPhaseB.revengeCd[rivalGid] - Date.now()) / 5000) : 0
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
    if (!G && (uiTab === 'mine' || uiTab === 'skills')) uiTab = 'ov';
    var actIds = activeBotIds();
    var tabs = '<div class="ghTabs">' +
      '<button class="' + (uiTab === 'ov' ? 'on' : '') + '" data-act="tab" data-tab="ov">Tổng Quan &amp; Phe</button>' +
      (G ? '<button class="' + (uiTab === 'mine' ? 'on' : '') + '" data-act="tab" data-tab="mine">Bang Mình (' + (guildMates().length + 1) + '/' + GUILD_CAP + ')</button>' : '') +
      '<button class="' + (uiTab === 'rivals' ? 'on' : '') + '" data-act="tab" data-tab="rivals">Bang Đối Thủ</button>' +
      (G ? '<button class="' + (uiTab === 'skills' ? 'on' : '') + '" data-act="tab" data-tab="skills">📜 Kỹ Năng Bang</button>' : '') + '</div>';
    var h = '<div class="ghTitle"><h3>🏰 Bang Hội</h3>' +
      '<span class="gold">🪙 ' + fmt(S.gold || 0) + ' lượng</span>' +
      '<button id="ghClose" data-act="close">✕</button></div>' + tabs;
    if (uiTab === 'skills') h += skillsHtml(S);
    else if (uiTab === 'mine') h += mineHtml(S, actIds);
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
    } else if (act === 'gsUpgrade') {
      var errG = gsHeroUpgrade(btn.getAttribute('data-k'));
      panelMsg(errG || '');
      renderPanel(true);
    } else if (act === 'gsDonate') {
      var errD = gsDonate();
      panelMsg(errD || '');
      renderPanel(true);
    } else if (act === 'revenge') {
      var errR = heroSummonRevenge(+btn.getAttribute('data-gid'));
      if (errR) { panelMsg(errR); renderPanel(true); }
      else closePanel();
    } else if (act === 'warDeclare') {
      var errW = heroDeclareWar(+btn.getAttribute('data-gid'));
      panelMsg(errW || '');
      renderPanel(true);
    } else if (act === 'warPeace') {
      var errP = heroPeaceWar(+btn.getAttribute('data-gid'));
      panelMsg(errP || '');
      renderPanel(true);
    } else if (act === 'summon') {
      var err3 = summonBoss();
      if (err3) { panelMsg(err3); toast('⚠️ ' + err3); renderPanel(true); }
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
    /* v49 perf: bossTick đã có vòng 400ms riêng, bỏ bản trùng 1000ms */
    if (panelOpen) { try { renderPanel(); } catch (e) {} }
  }, 1000);
  setInterval(function () { try { bossTick(); } catch (e) {} }, 400);
  setInterval(function () { try { pbTick(); } catch (e) {} }, 500); /* v61 perf */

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
    gsState: function (key) { return gsState(key === undefined ? gsHeroKey() : key, false); },
    gsBuffsHero: gsBuffsHero,
    gsBuffsForEntry: gsBuffsForEntry,
    gsEarnHero: gsEarnHero,
    gsEarnEntry: gsEarnEntry,
    gsUpgrade: gsHeroUpgrade,
    gsDonate: gsDonate,
    gsMigrate: gsMigrate,
    gsAutoUpgrade: gsAutoUpgrade,
    select: function (id) { selId = id; renderPanel(true); },
    openPanel: openPanel,
    _bossTick: bossTick,
    gb: GB,
    revenge: heroSummonRevenge,
    revengeBlock: revengeBlockReason,
    declareWar: heroDeclareWar,
    peaceWar: heroPeaceWar,
    warBetween: function (gid) { return warBetween(heroGuildKey(), 'g' + gid); },
    pbState: pbState,
    pbTick: pbTick,
    pbEcology: function () { pbEcoNextAt = 0; pbEcology(); },
    addHostility: addHostility,
    addGrudge: addGrudge,
    rv: RV
  };
})();

/* =====================================================================
   Võ Lâm Idle MOD — TRỤC TRANG BỊ / ẤN 120–180 (Part 5, payload 1.4.132)
   Design: ~/workspace/reup_check/DESIGN_GEAR_120_180.md (Thanh duyệt
   đem về, gộp một gói chung; mặc định: nhịp ~1 tuần/bậc cả bộ, Đằng
   Long bậc +0,8%/bậc trần +5,6%, icon ấn/mảnh nhuộm màu tái dùng,
   Tinh Sương ngoài chuỗi).

   - Chuỗi 7 bậc Huyền Viên 120 → Tử Mãng 130 → Kim Ô 140 → Bạch Hổ
     150 → Xích Lân 160 → Minh Phượng 170 → Đằng Long 180, bảng chuỗi
     SINH TỪ DỮ LIỆU lúc chạy (JX.sets.gold: họ + req[39]=phái +
     thứ tự nhóm = nhánh; audit trong PART5 record). Phái mới
     Tiêu Dao/Dương Môn/Toàn Chân không có họ bậc trong dữ liệu →
     không có chuỗi (không bịa dòng), bot phái đó vẫn có bậc trục.
   - Hai đường: Hoàng Kim không đòi cường hóa; Bạch Kim đòi plv ≥ 10.
     Kế thừa: mọi trường đầu tư của món cũ (enh, plv, pv*, mf sàn,
     khảm Văn Cương/Tinh Chùy — bất kể tên trường) mang sang món mới;
     dòng mag/ext giữ sàn giá trị cũ theo attr. Trừ vật liệu SAU khi
     món đích tạo thành công; túi đầy/thiếu phôi chặn trước khi trừ.
     Đang mặc mà chưa đủ cấp bậc đích (và itemWearable của game cũng
     không cho mặc — unlock-all thắng qua chính luật mặc của game)
     → món mới vào hành trang.
   - Đằng Long bậc 0→7 tại chỗ (it.dlTier, vắng = 0): +0,8% sát
     thương +0,8% sinh lực theo bậc trung bình 10 món đang mặc,
     qua calc wrapper như kỹ năng bang; __gsRawCalc (neo bot) bỏ qua
     → sức mạnh trục KHÔNG nằm trong mốc neo, bot cộng bậc của chính
     nó sau neo (không ăn hai lần).
   - Ấn an_120..an_180 + mảnh sh_<bậc>_<ô> (70) trong S.mats.misc;
     gộp ấn 3→1; mảnh chế nhảy cóc (cần phôi Hoàng Kim cùng ô) +
     phân giải → ấn; shop Quân Công 240/ấn, 600/mảnh; GM cấp được
     (lenhbai.js). Rơi từ Gold/World/boss bang/CTC/TK/tháp/quái —
     pool bang thắng chia thành viên có mặt (bot nhận vào sim).
   - Bot leo trục thật: entry.gearTier (0 = bộ gốc, 1..7 = bậc chuỗi,
     8..14 = Đằng Long bậc 1..7) cụm quanh bậc của Thanh, leo bằng
     purse + ấn sim; họ bộ đổi nhìn thấy trên người + Xem trang bị.
   - UI: 2 tab Nâng Bậc / Mảnh Boss trong Thợ Rèn (epModal), chỉ nhãn
     + số. Save cũ: trường mới vắng = 0, không migration.
   ===================================================================== */
(function () {
  'use strict';

  var TIERS = [120, 130, 140, 150, 160, 170, 180];
  var FAMS = ['Huyền Viên', 'Tử Mãng', 'Kim Ô', 'Bạch Hổ', 'Xích Lân', 'Minh Phượng', 'Đằng Long'];
  var FAM_COL = ['#a7f3d0', '#c4b5fd', '#fbbf24', '#e2e8f0', '#f87171', '#f0abfc', '#ffd24a'];
  var SEAL_N = ['Huyền Viên Ấn', 'Tử Mãng Ấn', 'Kim Ô Ấn', 'Bạch Hổ Ấn', 'Xích Lân Ấn', 'Minh Phượng Ấn', 'Đằng Long Ấn'];
  /* kinh tế MOD (design §4): mỗi món mỗi bậc; HK vàng = 60% BK */
  var COST = [
    { seal: 3,  shard: 3,  gold: 100000,  ht: 7,  mys: 1, mysHk: 0, disasm: 2 },
    { seal: 3,  shard: 4,  gold: 150000,  ht: 7,  mys: 1, mysHk: 0, disasm: 2 },
    { seal: 4,  shard: 5,  gold: 220000,  ht: 8,  mys: 2, mysHk: 0, disasm: 2 },
    { seal: 5,  shard: 6,  gold: 320000,  ht: 8,  mys: 2, mysHk: 1, disasm: 3 },
    { seal: 6,  shard: 8,  gold: 450000,  ht: 9,  mys: 3, mysHk: 1, disasm: 3 },
    { seal: 8,  shard: 10, gold: 650000,  ht: 9,  mys: 4, mysHk: 2, disasm: 3 },
    { seal: 10, shard: 12, gold: 1000000, ht: 10, mys: 5, mysHk: 3, disasm: 4 }
  ];
  var DL_PER = 0.008, DL_MAX = 7;
  var SLOT_OF_D = { 0: 'weapon', 1: 'weapon', 2: 'armor', 3: 'ring', 4: 'amulet', 5: 'boot', 6: 'belt', 7: 'helm', 8: 'cuff', 9: 'pendant' };
  var SHARD_SLOTS = ['weapon', 'armor', 'helm', 'belt', 'boot', 'cuff', 'amulet', 'ring1', 'ring2', 'pendant'];
  var SHARD_SLOT_N = { weapon: 'Vũ Khí', armor: 'Y Phục', helm: 'Quán', belt: 'Yêu Đái', boot: 'Hài', cuff: 'Hộ Uyển', amulet: 'Hạng Liên', ring1: 'Nhẫn Trên', ring2: 'Nhẫn Dưới', pendant: 'Hương Nang' };

  function gameS() { try { if (typeof S !== 'undefined' && S) return S; } catch (e) {} try { return window.S || null; } catch (e) { return null; } }
  function gameR() { try { if (typeof R !== 'undefined' && R) return R; } catch (e) {} try { return window.R || null; } catch (e) { return null; } }
  function gameFn(n) { try { if (typeof window[n] === 'function') return window[n]; } catch (e) {} try { var v = eval(n); if (typeof v === 'function') return v; } catch (e) {} return null; }
  function toast(m) { var t = gameFn('toast'); if (t) { try { t(m); } catch (e) {} } }
  function saveNow() { var sv = gameFn('save'); if (sv) { try { sv(); } catch (e) {} } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmt(n) { return (Math.floor(Math.abs(n || 0)) + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function inWorld() {
    var S = gameS(); if (!S || !S.name) return false;
    if (!document.body || !document.body.classList.contains('u20')) return false;
    function vis(e) { return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; }
    return !vis(document.getElementById('csel')) && !vis(document.getElementById('createCharScreen'));
  }
  function entries() { var f = gameFn('getAiBotsState'); if (!f) return []; try { return f() || []; } catch (e) { return []; } }
  function heroFacId() {
    var S = gameS(); if (!S || !window.JX || !JX.factions) return null;
    for (var i = 0; i < JX.factions.length; i++) if (JX.factions[i] && JX.factions[i].key === S.fac) return JX.factions[i].id;
    return null;
  }
  function facIdOfKey(key) {
    if (!window.JX || !JX.factions) return null;
    for (var i = 0; i < JX.factions.length; i++) if (JX.factions[i] && JX.factions[i].key === key) return JX.factions[i].id;
    return null;
  }

  /* ---------- materials (S.mats.misc, save-safe: absent = 0) ---------- */
  /* S.mats trực tiếp (không qua matHave/matAdd của game): store mats()
     của game đồng bộ từ S.mats khi save, đọc/ghi thẳng S.mats là
     nguồn bền duy nhất cho khóa mới + chi phí trục; saveNow sau mỗi
     giao dịch đồng bộ ngược cho UI gốc. */
  function matsStore(sub) { var S = gameS(); if (!S) return null; if (!S.mats) S.mats = {}; if (!S.mats[sub]) S.mats[sub] = {}; return S.mats[sub]; }
  function matHave(k) { var m = matsStore('misc'); return (m && m[k]) | 0; }
  function matAdd(k, n) { var m = matsStore('misc'); if (m) m[k] = Math.max(0, (m[k] | 0) + n); }
  function htHave(lv) { var m = matsStore('ht'); return (m && m[lv]) | 0; }
  function htAdd(lv, n) { var m = matsStore('ht'); if (m) m[lv] = Math.max(0, (m[lv] | 0) + n); }
  function sealKey(i) { return 'an_' + TIERS[i]; }
  function shardKey(i, slot) { return 'sh_' + TIERS[i] + '_' + slot; }
  function registerMiscNames() {
    try {
      var m = eval('MISC_N'); if (!m || typeof m !== 'object') return;
      for (var i = 0; i < 7; i++) {
        m[sealKey(i)] = SEAL_N[i] + ' ' + TIERS[i];
        for (var j = 0; j < SHARD_SLOTS.length; j++) m[shardKey(i, SHARD_SLOTS[j])] = 'Mảnh ' + FAMS[i] + ' · ' + SHARD_SLOT_N[SHARD_SLOTS[j]];
      }
    } catch (e) {}
  }

  /* ---------- chain table generated from data ---------- */
  var CHAIN = null; /* {grpInfo:{grp:{fac,tier,branch}}, byFac:{fac:{branches:[[grp x7]..], entry:[grp..]}}, rowsByGrp:{grp:[rows dedup]}} */
  function reqPair(r, id) { var q = r.req || []; for (var i = 0; i < q.length; i++) if (q[i] && q[i][0] === id) return q[i][1]; return null; }
  function buildChain() {
    if (CHAIN) return CHAIN;
    if (!window.JX || !JX.sets || !JX.sets.gold || !JX.sets.gold.length) return null;
    var gold = JX.sets.gold;
    var byGrp = {};
    gold.forEach(function (r) { if (r && typeof r.grp === 'number') (byGrp[r.grp] = byGrp[r.grp] || []).push(r); });
    var grpInfo = {}, byFac = {};
    function facRec(fid) { if (!byFac[fid]) byFac[fid] = { famGrps: [[], [], [], [], [], [], []], entry: [], tsGrps: [] }; return byFac[fid]; }
    Object.keys(byGrp).forEach(function (gk) {
      var grp = +gk, rows = byGrp[grp];
      var fid = reqPair(rows[0], 39), rlvl = reqPair(rows[0], 36) || 0;
      if (fid === null || fid === undefined || fid < 0) return;
      var name0 = String(rows[0].n || '').replace(/^(\[[^\]]*\]\s*)+/, '');
      var famIdx = -1;
      for (var i = 0; i < FAMS.length; i++) if (name0.indexOf(FAMS[i]) === 0) { famIdx = i; break; }
      if (name0.indexOf('Tinh Sương') === 0) { facRec(fid).tsGrps.push(grp); return; } /* v48 parity: Tinh Sương = bậc 6 như Đằng Long */
      if (name0.indexOf('Chiến Hồn') === 0 || name0.indexOf('Trung Hồn') === 0) { facRec(fid).tsGrps.push(grp); return; } /* v58: bộ Vũ Hồn = bậc 6 */
      if (famIdx >= 0) {
        /* Hoa Sơn (fac 10) ghi req đúng bậc; phái khác ghi 120 cho mọi họ
           (Đằng Long 180). Nhóm họ lạ (Minh Phượng 378/379 req120 của
           Hoa Sơn) bị loại bởi luật req của fac 10. */
        var ok = (fid === 10) ? (rlvl === TIERS[famIdx] || (famIdx === 6 && rlvl === 170)) : (rlvl === 120 || (famIdx === 6 && rlvl === 180));
        if (!ok) return;
        facRec(fid).famGrps[famIdx].push(grp);
      } else if (rlvl >= 90 && rlvl <= 120) {
        /* bộ Hoàng Kim gốc của phái (Đồng Cừu/Địch Khái, Thương Lang…) */
        var ds = {}; rows.forEach(function (r) { ds[r.d] = 1; });
        if (Object.keys(ds).length >= 5) facRec(fid).entry.push(grp);
      }
    });
    Object.keys(byFac).forEach(function (fk) {
      var fid = +fk, rec = byFac[fid];
      rec.famGrps.forEach(function (a) { a.sort(function (x, y) { return x - y; }); });
      rec.entry.sort(function (x, y) { return x - y; });
      var nb = 0;
      rec.famGrps.forEach(function (a) { if (a.length > nb) nb = a.length; });
      rec.branches = [];
      for (var b = 0; b < nb; b++) {
        var br = [];
        for (var t = 0; t < 7; t++) br.push(rec.famGrps[t][Math.min(b, rec.famGrps[t].length - 1)] || null);
        rec.branches.push(br);
        br.forEach(function (grp, t) { if (grp !== null && !grpInfo[grp]) grpInfo[grp] = { fac: fid, tier: t, branch: b }; });
      }
      rec.entry.forEach(function (grp, i) {
        if (!grpInfo[grp] && nb > 0) grpInfo[grp] = { fac: fid, tier: -1, branch: i % nb, entry: true };
      });
      rec.tsGrps.sort(function (x, y) { return x - y; });
      rec.tsGrps.forEach(function (grp, i) {
        if (!grpInfo[grp]) grpInfo[grp] = { fac: fid, tier: 6, branch: i, ts: true, vh: fid === 12 };
      });
    });
    /* dedup rows per grp (Kim Ô–Minh Phượng 20 dòng = 2 bản trùng tên) */
    var rowsByGrp = {};
    Object.keys(byGrp).forEach(function (gk) {
      var seen = {}, out = [];
      byGrp[gk].slice().sort(function (a, b) { return (a.sid || 0) - (b.sid || 0); }).forEach(function (r) {
        var k = r.d + '|' + r.n;
        if (seen[k]) return; seen[k] = 1; out.push(r);
      });
      rowsByGrp[gk] = out;
    });
    CHAIN = { grpInfo: grpInfo, byFac: byFac, rowsByGrp: rowsByGrp };
    return CHAIN;
  }
  function auditChain() {
    var c = buildChain(); if (!c) return null;
    var out = {};
    Object.keys(c.byFac).forEach(function (fk) {
      var rec = c.byFac[fk];
      out[fk] = { branches: rec.branches, entry: rec.entry,
        slotsOk: rec.branches.map(function (br) { return br.map(function (grp) {
          if (grp === null) return 0;
          var ds = {}; (c.rowsByGrp[grp] || []).forEach(function (r) { ds[SLOT_OF_D[r.d]] = 1; });
          return Object.keys(ds).length;
        }); }) };
    });
    return out;
  }
  function itemInfo(it) {
    if (!it || !it.set || typeof it.set.grp !== 'number') return null;
    var c = buildChain(); if (!c) return null;
    return c.grpInfo[it.set.grp] || null;
  }
  function pieceSteps(it) { /* 0 gốc, 1..7 bậc chuỗi, 8..14 Đằng Long bậc */
    var info = itemInfo(it); if (!info) return null;
    if (info.tier < 0) return 0;
    if (info.tier === 6) return 7 + Math.min(DL_MAX, Math.max(0, it.dlTier | 0));
    return info.tier + 1;
  }
  function heroSteps() {
    var S = gameS(); if (!S || !S.eq) return 0;
    var sum = 0, n = 0;
    for (var k in S.eq) { var st = pieceSteps(S.eq[k]); if (st !== null && k !== 'horse') { sum += st; n++; } }
    return n ? sum / n : 0;
  }
  function heroDlAvg() {
    /* bậc trung bình của bộ đang mặc (9 ô đồ bộ + ngựa/mặt nạ ngoài
       trục; bộ đủ bậc 7 = +5,6% đúng trần thiết kế) */
    var S = gameS(); if (!S || !S.eq) return 0;
    var sum = 0, worn = 0;
    for (var k in S.eq) {
      var it = S.eq[k]; if (!it || k === 'horse' || k === 'mask') continue;
      if (it.set) worn++;
      var info = itemInfo(it);
      if (info && info.tier === 6) sum += Math.min(DL_MAX, Math.max(0, it.dlTier | 0));
    }
    return worn ? sum / Math.min(10, worn) : 0;
  }
  function axisF(steps) { return 1 + DL_PER * Math.max(0, Math.min(DL_MAX, (steps || 0) - 7)); }
  function heroAxisF() { return 1 + DL_PER * heroDlAvg(); }
  function entryAxisF(e) { return axisF(e && typeof e.gearTier === 'number' ? e.gearTier : 0); }

  /* ---------- row picking / item creation / inheritance ---------- */
  function ringVariant(it) { return /Hạ Giới/.test(it && it.n || '') ? 'ring2' : 'ring1'; }
  function shardSlotOf(it) { var s = SLOT_OF_D[it && it.d]; return s === 'ring' ? ringVariant(it) : s; }
  function pickRow(grp, d, k, variant) {
    var c = buildChain(); if (!c) return null;
    var rows = (c.rowsByGrp[grp] || []).filter(function (r) { return SLOT_OF_D[r.d] === SLOT_OF_D[d]; });
    if (!rows.length) return null;
    if (SLOT_OF_D[d] === 'ring' && rows.length > 1) {
      var want = variant === 'ring2' ? /Hạ Giới/ : /Thượng Giới/;
      var m = rows.filter(function (r) { return want.test(r.n); });
      if (m.length) return m[0];
      return variant === 'ring2' ? rows[rows.length - 1] : rows[0];
    }
    if (SLOT_OF_D[d] === 'weapon') {
      var exact = rows.filter(function (r) { return r.d === d && r.k === k; });
      if (exact.length) return exact[0];
      var samed = rows.filter(function (r) { return r.d === d; });
      if (samed.length) return samed[0];
    }
    return rows[0];
  }
  var IDENTITY = { uid: 1, d: 1, k: 1, n: 1, ic: 1, lvl: 1, s: 1, price: 1, base: 1, req: 1, r: 1, set: 1, mag: 1, ext: 1, dlTier: 1 };
  function inherit(newIt, oldIt) {
    /* mọi trường đầu tư mang sang (enh/plv/pv/mf/khảm/Tinh Chùy/lock…) */
    for (var k in oldIt) {
      if (IDENTITY[k]) continue;
      try { newIt[k] = JSON.parse(JSON.stringify(oldIt[k])); } catch (e) { newIt[k] = oldIt[k]; }
    }
    /* mf sàn theo món cũ (không tụt) */
    if (Array.isArray(oldIt.mf) && Array.isArray(newIt.mf)) {
      for (var i = 0; i < Math.min(oldIt.mf.length, newIt.mf.length); i++)
        if (typeof oldIt.mf[i] === 'number' && typeof newIt.mf[i] === 'number') newIt.mf[i] = Math.max(newIt.mf[i], oldIt.mf[i] * 0.5);
    }
    /* dòng mag/ext: sàn giá trị cũ theo attr — nâng bậc không mất đầu tư */
    ['mag', 'ext'].forEach(function (field) {
      if (!Array.isArray(oldIt[field]) || !Array.isArray(newIt[field])) return;
      oldIt[field].forEach(function (line) {
        if (!line || !Array.isArray(line.p)) return;
        for (var j = 0; j < newIt[field].length; j++) {
          var nl = newIt[field][j];
          if (nl && nl.a === line.a && Array.isArray(nl.p)) { nl.p[0] = Math.max(nl.p[0] || 0, line.p[0] || 0); return; }
        }
      });
    });
    return newIt;
  }
  function createItem(kind, goldRow, oldIt) {
    var mk = gameFn('makeSetItem'); if (!mk || !goldRow) return null;
    var row = goldRow;
    if (kind === 'platina') {
      var pres = gameFn('platResult'); if (!pres) return null;
      row = pres(goldRow.n); if (!row) return null;
    }
    var it = null;
    try { it = mk(kind, row, 10); } catch (e) { return null; }
    if (!it) return null;
    if (kind === 'platina') {
      if (it.n && it.n.indexOf('[Bạch Kim]') < 0) it.n = '[Bạch Kim] ' + it.n; /* v55 */
      it.plv = (oldIt && oldIt.plv) || 0; it.pv3 = 1; it.pv4 = 1;
      var pa = gameFn('platApply'); if (pa) { try { pa(it); } catch (e) {} }
    }
    if (oldIt) inherit(it, oldIt);
    return it;
  }

  /* ---------- costs ---------- */
  function costFor(tierIdx, kind) {
    var c = COST[tierIdx], bk = kind === 'platina';
    return { seal: c.seal, gold: bk ? c.gold : Math.round(c.gold * 0.6), ht: c.ht, mys: bk ? c.mys : c.mysHk, tier: tierIdx };
  }
  function canPay(cost) {
    var S = gameS(); if (!S) return 'Chưa vào game.';
    if (matHave(sealKey(cost.tier)) < cost.seal) return 'Thiếu ' + SEAL_N[cost.tier] + ' ' + TIERS[cost.tier] + ' (' + matHave(sealKey(cost.tier)) + '/' + cost.seal + ').';
    if ((S.gold || 0) < cost.gold) return 'Thiếu vàng (' + fmt(S.gold || 0) + '/' + fmt(cost.gold) + ').';
    if (htHave(cost.ht) < 1) return 'Thiếu Huyền Thiết cấp ' + cost.ht + '.';
    if (cost.mys && matHave('mys') < cost.mys) return 'Thiếu Thần Bí Khoáng Thạch (' + matHave('mys') + '/' + cost.mys + ').';
    return null;
  }
  function pay(cost) {
    var S = gameS();
    matAdd(sealKey(cost.tier), -cost.seal);
    S.gold = (S.gold || 0) - cost.gold;
    htAdd(cost.ht, -1);
    if (cost.mys) matAdd('mys', -cost.mys);
  }
  function invFree() { var S = gameS(); var max = 60; try { if (typeof INV_MAX !== 'undefined') max = INV_MAX; } catch (e) {} return max - ((S && S.inv) || []).length; }

  /* ---------- upgrade one piece (chain or Đằng Long bậc) ---------- */
  function upgradeTarget(it) {
    var info = itemInfo(it); if (!info) return null;
    if (info.tier === 6) {
      var dl = Math.min(DL_MAX, Math.max(0, it.dlTier | 0));
      if (dl >= DL_MAX) return { max: true, info: info };
      var fam58 = /^Chiến Hồn/.test(it.n || '') || /Chiến Hồn/.test(it.n || '') ? 'Chiến Hồn' : /Trung Hồn/.test(it.n || '') ? 'Trung Hồn' : info.ts ? 'Tinh Sương' : 'Đằng Long';
      return { dl: true, from: dl, to: dl + 1, tier: dl, info: info, label: fam58 + ' · Bậc ' + dl + ' → ' + (dl + 1) };
    }
    var toTier = info.tier + 1; /* entry (-1) → 0 */
    var c = buildChain(), rec = c.byFac[info.fac];
    var grp = rec && rec.branches[info.branch] ? rec.branches[info.branch][toTier] : null;
    if (grp === null || grp === undefined) return null;
    var row = pickRow(grp, it.d, it.k, ringVariant(it));
    if (!row) return null;
    return { dl: false, toTier: toTier, grp: grp, row: row, tier: toTier, info: info, label: row.n };
  }
  function upgradePiece(loc) { /* loc {eq:'weapon'} | {inv:idx} — returns null ok | error string */
    var S = gameS(); if (!S) return 'Chưa vào game.';
    var it = loc.eq ? (S.eq || {})[loc.eq] : (S.inv || [])[loc.inv];
    if (!it) return 'Không thấy món đồ.';
    var tgt = upgradeTarget(it);
    if (!tgt) return 'Món này không thuộc chuỗi 120–180.';
    if (tgt.max) return 'Đã bậc tối đa.';
    var kind = it.set.kind === 'platina' ? 'platina' : 'gold';
    if (!tgt.dl && kind === 'platina' && (it.plv || 0) < 10) return 'Bạch Kim cần thăng cấp +10 trước (hiện +' + (it.plv || 0) + ').';
    var cost = costFor(tgt.tier, kind);
    var err = canPay(cost); if (err) return err;
    if (tgt.dl) {
      pay(cost);
      it.dlTier = tgt.to;
      saveNow();
      toast('🐉 ' + it.n + ' · Bậc ' + tgt.to + ' (+' + (DL_PER * heroDlAvg() * 100).toFixed(1).replace('.', ',') + '% cả bộ)');
      return null;
    }
    /* tạo món đích TRƯỚC, trừ vật liệu SAU khi tạo thành công */
    var newIt = createItem(kind, tgt.row, it);
    if (!newIt) return 'Không tạo được món bậc ' + TIERS[tgt.toTier] + ' — chưa trừ vật liệu.';
    var wearable = true;
    if (loc.eq) {
      var iw = gameFn('itemWearable');
      wearable = (S.lvl || 1) >= TIERS[tgt.toTier] || (iw ? !!safeCall(iw, newIt) : false);
      if (!wearable && invFree() < 1) return 'Hành trang đầy — món bậc ' + TIERS[tgt.toTier] + ' cần ô trống (chưa đủ cấp mặc). Chưa trừ vật liệu.';
    }
    pay(cost);
    if (loc.eq) {
      if (wearable) S.eq[loc.eq] = newIt;
      else { delete S.eq[loc.eq]; S.inv.push(newIt); }
    } else S.inv[loc.inv] = newIt;
    saveNow();
    toast('⬆️ ' + newIt.n + (loc.eq && !wearable ? ' (vào hành trang — cần cấp ' + TIERS[tgt.toTier] + ')' : ''));
    return null;
  }
  function safeCall(f, a) { try { return f(a); } catch (e) { return null; } }

  /* ---------- seal merge / shard craft / disasm / shop ---------- */
  function mergeSeal(tierIdx, times) {
    if (tierIdx < 0 || tierIdx >= 6) return 'Ấn bậc cao nhất không gộp tiếp được.';
    var have = matHave(sealKey(tierIdx));
    var n = Math.min(times || 1, Math.floor(have / 3));
    if (n < 1) return 'Cần 3 ' + SEAL_N[tierIdx] + ' ' + TIERS[tierIdx] + ' (đang có ' + have + ').';
    matAdd(sealKey(tierIdx), -3 * n);
    matAdd(sealKey(tierIdx + 1), n);
    saveNow();
    toast('🔮 +' + n + ' ' + SEAL_N[tierIdx + 1] + ' ' + TIERS[tierIdx + 1]);
    return null;
  }
  function findBase(slotKey) { /* phôi Hoàng Kim cùng ô trong túi */
    var S = gameS(); if (!S || !S.inv) return -1;
    for (var i = 0; i < S.inv.length; i++) {
      var it = S.inv[i];
      if (it && it.set && it.set.kind === 'gold' && shardSlotOf(it) === slotKey) return i;
    }
    return -1;
  }
  function craftShard(tierIdx, slotKey) {
    var S = gameS(); if (!S) return 'Chưa vào game.';
    var fid = heroFacId(), c = buildChain();
    var rec = c && fid !== null ? c.byFac[fid] : null;
    if (!rec || !rec.branches.length) return 'Phái này chưa có chuỗi trang bị 120–180 trong dữ liệu.';
    var need = COST[tierIdx].shard, have = matHave(shardKey(tierIdx, slotKey));
    if (have < need) return 'Thiếu mảnh (' + have + '/' + need + ').';
    if ((S.gold || 0) < COST[tierIdx].gold) return 'Thiếu vàng (' + fmt(S.gold || 0) + '/' + fmt(COST[tierIdx].gold) + ').';
    var baseIdx = findBase(slotKey);
    if (baseIdx < 0) return 'Cần 1 món Hoàng Kim ' + SHARD_SLOT_N[slotKey] + ' trong hành trang làm phôi.';
    var base = S.inv[baseIdx];
    var bInfo = itemInfo(base);
    var branch = bInfo && bInfo.fac === fid ? bInfo.branch : 0;
    var grp = (tierIdx === 6 && bInfo && bInfo.ts) ? base.set.grp
      : rec.branches[Math.min(branch, rec.branches.length - 1)][tierIdx];
    if (grp === null || grp === undefined) return 'Không có bộ bậc ' + TIERS[tierIdx] + ' cho phái này.';
    var dGuess = { weapon: 0, armor: 2, helm: 7, belt: 6, boot: 5, cuff: 8, amulet: 4, ring1: 3, ring2: 3, pendant: 9 }[slotKey];
    var row = pickRow(grp, base.d, base.k, slotKey === 'ring2' ? 'ring2' : 'ring1');
    if (!row || SLOT_OF_D[row.d] !== SLOT_OF_D[dGuess]) return 'Không tìm được món đích.';
    var newIt = createItem('gold', row, base);
    if (!newIt) return 'Không chế được — chưa trừ mảnh/vàng/phôi.';
    matAdd(shardKey(tierIdx, slotKey), -need);
    S.gold = (S.gold || 0) - COST[tierIdx].gold;
    S.inv[baseIdx] = newIt;
    saveNow();
    toast('🧩 Chế thành ' + newIt.n);
    return null;
  }
  function disasmShard(tierIdx, slotKey, times) {
    var have = matHave(shardKey(tierIdx, slotKey));
    var n = Math.min(times || 1, have);
    if (n < 1) return 'Không có mảnh này.';
    matAdd(shardKey(tierIdx, slotKey), -n);
    matAdd(sealKey(tierIdx), COST[tierIdx].disasm * n);
    saveNow();
    toast('♻️ +' + (COST[tierIdx].disasm * n) + ' ' + SEAL_N[tierIdx] + ' ' + TIERS[tierIdx]);
    return null;
  }
  function qcHave() { var S = gameS(); return (S && S.tk && S.tk.pts) | 0; }
  function qcSpend(n) { var S = gameS(); if (!S) return false; if (!S.tk) S.tk = { pts: 0, totalPts: 0 }; if ((S.tk.pts | 0) < n) return false; S.tk.pts -= n; return true; }
  function rollTierIdx() {
    var S = gameS(), lvl = (S && S.lvl) || 120;
    var cap = Math.max(0, Math.min(6, Math.floor(Math.min(lvl, 180) / 10) - 12));
    var r = Math.random();
    if (r < 0.55) return cap;
    if (r < 0.85) return Math.max(0, cap - 1);
    return Math.floor(Math.random() * (cap + 1));
  }
  function buySealQC() {
    if (!qcSpend(240)) return 'Thiếu Quân Công (' + fmt(qcHave()) + '/240).';
    var i = rollTierIdx();
    matAdd(sealKey(i), 1); saveNow();
    toast('🔮 +' + SEAL_N[i] + ' ' + TIERS[i] + ' (−240 Quân Công)');
    return null;
  }
  function buyShardQC() {
    if (!qcSpend(600)) return 'Thiếu Quân Công (' + fmt(qcHave()) + '/600).';
    var i = rollTierIdx(), slot = SHARD_SLOTS[Math.floor(Math.random() * SHARD_SLOTS.length)];
    matAdd(shardKey(i, slot), 1); saveNow();
    toast('🧩 +Mảnh ' + FAMS[i] + ' · ' + SHARD_SLOT_N[slot] + ' (−600 Quân Công)');
    return null;
  }

  /* ---------- drops: hero + guild pool split to present mates ---------- */
  function presentMates() {
    var R = gameR(), act = {};
    if (R && R.aiBotsActive) R.aiBotsActive.forEach(function (b) { if (b && !b.removed && b.hp > 0) act[b.id] = 1; });
    return entries().filter(function (e) { return e && e.hguild && act[e.id]; });
  }
  function botSimGrant(list, seals, shards) {
    list.forEach(function (e) {
      if (!e.gmats) e.gmats = { seal: 0, shard: 0 };
      e.gmats.seal = (e.gmats.seal || 0) + seals;
      e.gmats.shard = (e.gmats.shard || 0) + shards;
    });
  }
  function grantDrop(source, nSeal, nShard, heroGets) {
    var got = [];
    if (heroGets !== false) {
      for (var i = 0; i < nSeal; i++) { var ti = rollTierIdx(); matAdd(sealKey(ti), 1); got.push(SEAL_N[ti] + ' ' + TIERS[ti]); }
      for (var j = 0; j < nShard; j++) {
        var tj = rollTierIdx(), slot = SHARD_SLOTS[Math.floor(Math.random() * SHARD_SLOTS.length)];
        matAdd(shardKey(tj, slot), 1); got.push('Mảnh ' + FAMS[tj] + ' · ' + SHARD_SLOT_N[slot]);
      }
      if (got.length) toast('🔮 ' + got.join(' · '));
    }
    botSimGrant(presentMates(), nSeal, nShard);
    saveNow();
    return got;
  }
  function killerGuildKey(ent) {
    var kf = gameFn('bcKillerFor');
    if (!kf || !ent) return null;
    try {
      var k = kf(ent);
      if (!k) return null;
      if (k.kind === 'bot' && k.entry) return k.entry.hguild ? 'hero' : ('g' + k.entry.guild);
      return 'hero';
    } catch (e) { return null; }
  }
  function bossDrop(ent, nSeal, nShard, source) {
    var key = killerGuildKey(ent);
    if (key && key !== 'hero') {
      /* bang địch thắng: pool của họ, bot địch nhận sim; Thanh không nhận */
      var mates = entries().filter(function (e) { return e && ('g' + e.guild) === key; });
      botSimGrant(mates, nSeal, nShard);
      saveNow();
      return [];
    }
    return grantDrop(source, nSeal, nShard, true);
  }

  /* ---------- bot climbing ---------- */
  function botTargetSteps(e) {
    var hs = heroSteps();
    var h = 0, nm = (e && e.name) || '';
    for (var i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) >>> 0;
    var off = (h % 4 === 0) ? -1 : ((h % 7 === 0) ? 1 : 0); /* ~1/4 thấp hơn, vài bot cao hơn */
    return Math.max(0, Math.min(14, Math.round(hs) + off));
  }
  function stepCost(steps) { /* chi phí leo từ steps → steps+1 (vàng BK + ấn) */
    var idx = steps < 7 ? steps : steps - 7;
    if (idx < 0 || idx > 6) return null;
    return { gold: COST[idx].gold, seal: COST[idx].seal };
  }
  function botClimbTick() {
    if (!inWorld()) return;
    var list = entries();
    for (var i = 0; i < list.length; i++) {
      var e = list[i]; if (!e || !e.id) continue;
      if (typeof e.gearTier !== 'number') { e.gearTier = botTargetSteps(e); stampEntryGear(e); continue; } /* seed quanh Thanh */
      var target = botTargetSteps(e);
      /* tụt quá xa cụm (seed lúc Thanh còn thấp / Thanh nhảy bậc):
         kéo về sát cụm, bước cuối vẫn phải tự leo bằng purse+ấn */
      if (target - e.gearTier > 2) { e.gearTier = target - 1; stampEntryGear(e); }
      if (e.gearTier >= target || e.gearTier >= 14) continue;
      var cost = stepCost(e.gearTier); if (!cost) continue;
      if (!e.gmats) e.gmats = { seal: 0, shard: 0 };
      /* bot đi boss/TK/CTC nhận ấn sim; thiếu thì mua bằng purse như người chơi đổi Quân Công */
      if (e.gmats.seal < cost.seal && (e.purse || 0) > cost.gold * 3) { e.purse -= 240000; e.gmats.seal += cost.seal; }
      if (e.gmats.seal >= cost.seal && (e.purse || 0) >= cost.gold) {
        e.gmats.seal -= cost.seal;
        e.purse -= cost.gold;
        e.gearTier += 1;
        stampEntryGear(e);
        if (Math.random() < 0.3 && window.__social && window.__social.speak) {
          try { window.__social.speak(e, 'loot', { ch: 'w', item: gearNameForSteps(e.gearTier), slots: { item: gearNameForSteps(e.gearTier) } }); } catch (err) {}
        }
      }
    }
  }
  function gearNameForSteps(steps) {
    if (steps <= 0) return 'Hoàng Kim';
    if (steps <= 7) return FAMS[steps - 1] + ' ' + TIERS[steps - 1];
    return 'Đằng Long · Bậc ' + (steps - 7);
  }
  function grpForEntryTier(e) {
    var fid = facIdOfKey(e.fac), c = buildChain();
    if (!c || fid === null || !c.byFac[fid] || !c.byFac[fid].branches.length) return null;
    var steps = typeof e.gearTier === 'number' ? e.gearTier : 0;
    var tier = Math.max(0, Math.min(6, steps - 1));
    var br = c.byFac[fid].branches[0];
    return br[tier];
  }
  function stampEntryGear(e) {
    var steps = typeof e.gearTier === 'number' ? e.gearTier : 0;
    var grp = grpForEntryTier(e);
    e.gear = { t: 3, g: grp || (e.gear && e.gear.g) || 0, n: gearNameForSteps(steps), p: Math.max(0, steps - 7) };
  }
  function stampBotGear(bot) {
    var ef = gameFn('botLifeEntry'); if (!ef) return;
    var e = null; try { e = ef(bot); } catch (err) {}
    if (!e) return;
    if (typeof e.gearTier !== 'number') e.gearTier = botTargetSteps(e);
    stampEntryGear(e);
    bot.gear = e.gear;
    /* ngoại trang theo họ bậc: vũ khí/áo/nón của nhóm bậc */
    var grp = grpForEntryTier(e), c = buildChain();
    if (grp && c) {
      var rows = c.rowsByGrp[grp] || [];
      function lookFor(d) {
        var r = rows.filter(function (x) { return x.d === d; })[0];
        if (!r) return null;
        return { d: r.d, k: r.k, n: '[Bạch Kim] ' + r.n, lvl: r.lvl, s: r.s, set: { kind: 'platina', grp: grp, sid: r.sid } };
      }
      var w = lookFor(bot.weapon && bot.weapon.d === 1 ? 1 : 0) || lookFor(0) || lookFor(1);
      var a = lookFor(2), hm = lookFor(7);
      if (w || a || hm) {
        bot.gearLook = bot.gearLook || {};
        if (w) bot.gearLook.weapon = w;
        if (a) bot.gearLook.armor = a;
        if (hm) bot.gearLook.helm = hm;
        bot._lookCache = null;
      }
    }
  }

  /* ---------- hooks ---------- */
  var installed = false;
  var hookDone = {};
  var poll = { ctcAt: 0, tkWin: null, tkN: null, tower: null, gbEnt: null };
  function installHooks() {
    /* mỗi hook cài độc lập: calc (bundle 2) xuất hiện trước
       syncBotStats/epModal/onGoldBossDefeated (bundle 4) — cài một
       lần rồi thôi sẽ hụt các hook sau. */
    var calcFn = gameFn('calc');
    if (!calcFn) return;
    if (!installed) { installed = true; registerMiscNames(); }
    if (hookDone.calc) { installLateHooks(); return; }
    hookDone.calc = 1;
    /* hero Đằng Long bậc % — bỏ qua khi neo bot (__gsRawCalc) */
    var origCalc = calcFn;
    window.calc = function () {
      var P = origCalc.apply(null, arguments);
      try {
        if (P && !window.__gsRawCalc) {
          var f = heroAxisF();
          if (f !== 1) {
            if (P.life) P.life *= f;
            if (P.wmin) P.wmin *= f;
            if (P.wmax) P.wmax *= f;
            var seen = [];
            ['main', 'basic', 'bestAuto'].forEach(function (kk) {
              var so = P[kk];
              if (!so || !so.tot || seen.indexOf(so) >= 0) return;
              seen.push(so);
              var prevF = so.__gearF || 1;
              so.tot = so.tot / prevF * f;
              so.__gearF = f;
            });
          }
          P.__gear = { f: f, dlAvg: heroDlAvg(), steps: heroSteps() };
        }
      } catch (e) {}
      return P;
    };
    installLateHooks();
  }
  function installLateHooks() {
    /* bot: bậc của chính nó sau neo + ngoại trang họ bậc */
    var sbs = gameFn('syncBotStats');
    if (sbs && !hookDone.sbs) { hookDone.sbs = 1;
      var origSbs = sbs;
      window.syncBotStats = function (bot) {
        var r = origSbs.apply(null, arguments);
        try {
          stampBotGear(bot);
          var ef = gameFn('botLifeEntry'), e = ef ? ef(bot) : null;
          var f = entryAxisF(e);
          if (f !== 1 && bot) {
            bot.dmg = Math.max(1, Math.round(bot.dmg * f));
            bot.maxHp = Math.max(1, Math.round(bot.maxHp * f));
          }
        } catch (err) {}
        return r;
      };
    }
    var tkA = gameFn('tkAnchorBot');
    if (tkA && !hookDone.tkA) { hookDone.tkA = 1;
      var origTkA = tkA;
      window.tkAnchorBot = function (b, botId) {
        var r = origTkA.apply(null, arguments);
        try {
          var e = entries().filter(function (x) { return x && String(x.id) === String(botId); })[0];
          var f = entryAxisF(e);
          if (f !== 1 && b) {
            b.dmg = Math.max(1, Math.round(b.dmg * f));
            b.max = Math.max(1, Math.round(b.max * f));
            b.hp = b.max;
          }
        } catch (err) {}
        return r;
      };
    }
    /* drops */
    var ogb = gameFn('onGoldBossDefeated');
    if (ogb && !hookDone.ogb) { hookDone.ogb = 1;
      var origOgb = ogb;
      window.onGoldBossDefeated = function (ent) {
        var r = origOgb.apply(null, arguments);
        try {
          if (ent && !ent.__gearPaid) {
            ent.__gearPaid = 1;
            bossDrop(ent, 1 + (Math.random() < 0.35 ? 1 : 0), Math.random() < 0.25 ? 1 : 0, 'goldboss');
          }
        } catch (e) {}
        return r;
      };
    }
    var wb = gameFn('wb16OnDefeated');
    if (wb && !hookDone.wb) { hookDone.wb = 1;
      var origWb = wb;
      window.wb16OnDefeated = function (ent) {
        var r = origWb.apply(null, arguments);
        try {
          if (ent && !ent.__gearPaid) { ent.__gearPaid = 1; bossDrop(ent, 2, 1, 'worldboss'); }
        } catch (e) {}
        return r;
      };
    }
    var md = gameFn('moneyDrop');
    if (md && !hookDone.md) { hookDone.md = 1;
      var origMd = md;
      window.moneyDrop = function (ent) {
        var v = origMd.apply(null, arguments);
        try {
          var S = gameS(), R = gameR();
          if (S && (S.lvl || 0) >= 110 && !(R && (R.tk || R.tkBattle)) && Math.random() < 0.0014) {
            var ti = rollTierIdx();
            matAdd(sealKey(ti), 1);
            toast('🔮 +' + SEAL_N[ti] + ' ' + TIERS[ti]);
          }
        } catch (e) {}
        return v;
      };
    }
    /* epModal tabs */
    var ep = gameFn('epModal');
    if (ep && !hookDone.ep) { hookDone.ep = 1;
      var origEp = ep;
      window.epModal = function () {
        var r = origEp.apply(null, arguments);
        try { injectTabs(); } catch (e) {}
        return r;
      };
    }
  }
  function pollDrops() {
    if (!inWorld()) return;
    var S = gameS(); if (!S) return;
    /* CTC: lastResult mới */
    try {
      var lr = S.ctc && S.ctc.lastResult;
      if (!poll.ctcInit) { poll.ctcInit = 1; poll.ctcAt = (lr && lr.at) || 0; }
      else if (lr && lr.at && lr.at !== poll.ctcAt) {
        grantDrop('ctc', lr.win ? 2 : 1, lr.win ? 1 : 0, true);
        poll.ctcAt = lr.at;
      }
    } catch (e) {}
    /* TK: win/n tăng */
    try {
      var tk = S.tk || {};
      if (poll.tkWin === null) { poll.tkWin = tk.win || 0; poll.tkN = tk.n || 0; }
      else {
        if ((tk.win || 0) > poll.tkWin) grantDrop('tk', 1, 0, true);
        else if ((tk.n || 0) > poll.tkN && Math.random() < 0.25) grantDrop('tk', 1, 0, true);
        poll.tkWin = tk.win || 0; poll.tkN = tk.n || 0;
      }
    } catch (e) {}
    /* tháp: mốc tầng %5 */
    try {
      var tw = S.towerBest || (S.tower && (S.tower.best || S.tower.floor)) || 0;
      if (poll.tower === null) poll.tower = tw;
      else if (tw > poll.tower) {
        if (Math.floor(tw / 5) > Math.floor(poll.tower / 5)) grantDrop('tower', 1, Math.random() < 0.10 ? 1 : 0, true);
        poll.tower = tw;
      }
    } catch (e) {}
    /* boss bang: GB.ent chết */
    try {
      var gb = window.__guild && window.__guild.gb;
      var ent = gb && gb.ent;
      if (ent && ent !== poll.gbEnt) poll.gbEnt = ent;
      if (poll.gbEnt && poll.gbEnt.hp <= 0 && !poll.gbEnt.__gearPaid) {
        poll.gbEnt.__gearPaid = 1;
        grantDrop('guildboss', 2, 1, true);
      }
    } catch (e) {}
  }

  /* ---------- UI: 2 tab trong Thợ Rèn ---------- */
  var uiTab = null; /* null = tab gốc | 'nangbac' | 'manh' */
  function injectTabs() {
    var modal = document.getElementById('modal');
    if (!modal) return;
    var tabs = modal.querySelector('.dtabs');
    if (!tabs) return;
    if (!tabs.querySelector('[data-et="nangbac"]')) {
      var b1 = document.createElement('button');
      b1.setAttribute('data-et', 'nangbac'); b1.textContent = '⬆️ Nâng Bậc';
      b1.addEventListener('click', function () { uiTab = 'nangbac'; renderGearTab(); });
      var b2 = document.createElement('button');
      b2.setAttribute('data-et', 'manh'); b2.textContent = '🧩 Mảnh Boss';
      b2.addEventListener('click', function () { uiTab = 'manh'; renderGearTab(); });
      tabs.appendChild(b1); tabs.appendChild(b2);
      if (!modal.__gearDeleg) {
        modal.__gearDeleg = 1;
        modal.addEventListener('click', function (ev) {
          var b = ev.target.closest ? ev.target.closest('.dtabs button') : null;
          if (!b) return;
          var et = b.getAttribute('data-et');
          if (et !== 'nangbac' && et !== 'manh') {
            uiTab = null;
            var p = document.getElementById('gearPanel');
            if (p) p.style.display = 'none';
          }
        }, true);
      }
    }
    if (uiTab) renderGearTab();
  }
  function sealBarHtml() {
    var h = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">';
    for (var i = 0; i < 7; i++) {
      var n = matHave(sealKey(i));
      h += '<div style="text-align:center;min-width:64px;background:rgba(255,255,255,.05);border:1px solid ' + FAM_COL[i] + '55;border-radius:8px;padding:4px 2px">' +
        '<img src="img/ep/nha.png" style="width:26px;height:26px;filter:drop-shadow(0 0 4px ' + FAM_COL[i] + ') hue-rotate(' + (i * 45) + 'deg)">' +
        '<div style="font-size:11px;color:' + FAM_COL[i] + ';font-weight:700">' + TIERS[i] + ' · ' + n + '</div>' +
        (i < 6 ? '<button class="gearBtn" data-gear="merge:' + i + ':1"' + (n >= 3 ? '' : ' disabled') + '>Gộp 3→1</button>' +
                 '<button class="gearBtn" data-gear="merge:' + i + ':10"' + (n >= 30 ? '' : ' disabled') + '>×10</button>' : '<div style="font-size:11px;color:#ffd24a">MAX</div>') +
        '</div>';
    }
    return h + '</div>';
  }
  function costChips(cost) {
    var S = gameS();
    function chip(ok, txt) { return '<span style="color:' + (ok ? '#a7f3d0' : '#f87171') + ';font-size:11.5px;margin-right:8px">' + txt + '</span>'; }
    return chip(matHave(sealKey(cost.tier)) >= cost.seal, '🔮 ' + matHave(sealKey(cost.tier)) + '/' + cost.seal) +
      chip(htHave(cost.ht) >= 1, '⛏️ HT' + cost.ht + ' ' + htHave(cost.ht) + '/1') +
      (cost.mys ? chip(matHave('mys') >= cost.mys, '◆ Thần Bí ' + matHave('mys') + '/' + cost.mys) : '') +
      chip((S && S.gold || 0) >= cost.gold, '💰 ' + fmt(cost.gold));
  }
  function pieceRowHtml(it, locKey, worn) {
    var tgt = upgradeTarget(it);
    var info = itemInfo(it);
    var dl = info && info.tier === 6 ? Math.min(DL_MAX, Math.max(0, it.dlTier | 0)) : null;
    var name = esc(it.n) + (dl !== null && dl > 0 ? ' <span style="color:#ffd24a">· Bậc ' + dl + '</span>' : '');
    var h = '<div style="display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.04);border-radius:8px;padding:5px 8px;margin:4px 0">' +
      '<img src="' + esc(it.ic || 'img/ep/nha.png') + '" style="width:34px;height:34px">' +
      '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + name +
      (worn ? ' <span style="color:#7dd3fc;font-size:10.5px">ĐANG MẶC</span>' : '') + '</div>';
    if (!tgt) h += '<div style="font-size:11.5px;color:#94a3b8">—</div></div></div>';
    else if (tgt.max) h += '<div style="font-size:11.5px;color:#ffd24a">★ MAX · +' + (DL_PER * heroDlAvg() * 100).toFixed(1).replace('.', ',') + '%</div></div></div>';
    else {
      var kind = it.set.kind === 'platina' ? 'platina' : 'gold';
      var cost = costFor(tgt.tier, kind);
      var plvBlock = !tgt.dl && kind === 'platina' && (it.plv || 0) < 10;
      h += '<div style="font-size:11.5px;color:#cbd5e1">→ ' + esc(tgt.label) + (plvBlock ? ' <span style="color:#f87171">· Bạch Kim +' + (it.plv || 0) + '/10</span>' : '') + '</div>' +
        '<div>' + costChips(cost) + '</div></div>' +
        '<button class="gearBtn big" data-gear="up:' + locKey + '"' + (plvBlock || canPay(cost) ? ' disabled' : '') + '>Nâng</button></div>';
    }
    return h;
  }
  function nangBacHtml() {
    var S = gameS();
    var h = sealBarHtml();
    h += '<div style="font-size:12px;color:#ffd24a;margin:4px 0">Bậc trang bị +' +
      (DL_PER * heroDlAvg() * 100).toFixed(1).replace('.', ',') + '% sát thương · +' +
      (DL_PER * heroDlAvg() * 100).toFixed(1).replace('.', ',') + '% sinh lực</div>';
    var rows = [];
    if (S && S.eq) for (var k in S.eq) { if (k !== 'horse' && itemInfo(S.eq[k])) rows.push(pieceRowHtml(S.eq[k], 'eq:' + k, true)); }
    if (S && S.inv) S.inv.forEach(function (it, i) { if (itemInfo(it)) rows.push(pieceRowHtml(it, 'inv:' + i, false)); });
    if (!rows.length) h += '<p class="dim small">Chưa có món thuộc chuỗi 120–180.</p>';
    return h + rows.join('');
  }
  function manhHtml() {
    var h = sealBarHtml();
    var any = false;
    for (var i = 6; i >= 0; i--) {
      var cells = '';
      for (var j = 0; j < SHARD_SLOTS.length; j++) {
        var slot = SHARD_SLOTS[j], n = matHave(shardKey(i, slot));
        if (!n) continue;
        any = true;
        var need = COST[i].shard, baseOk = findBase(slot) >= 0;
        cells += '<div style="display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.04);border-radius:8px;padding:5px 8px;margin:4px 0">' +
          '<img src="img/ep/manh_danglong.png" style="width:32px;height:32px;filter:drop-shadow(0 0 4px ' + FAM_COL[i] + ') hue-rotate(' + (i * 45) + 'deg)">' +
          '<div style="flex:1"><div style="font-size:12.5px;font-weight:700;color:' + FAM_COL[i] + '">Mảnh ' + FAMS[i] + ' ' + TIERS[i] + ' · ' + SHARD_SLOT_N[slot] + '</div>' +
          '<div style="font-size:11.5px"><span style="color:' + (n >= need ? '#a7f3d0' : '#f87171') + '">' + n + '/' + need + ' mảnh</span>' +
          ' <span style="color:' + (baseOk ? '#a7f3d0' : '#f87171') + '">· phôi HK ' + (baseOk ? '✓' : '✗') + '</span>' +
          ' <span style="color:#cbd5e1">· 💰 ' + fmt(COST[i].gold) + '</span></div></div>' +
          '<button class="gearBtn big" data-gear="craft:' + i + ':' + slot + '"' + (n >= need && baseOk ? '' : ' disabled') + '>Chế</button>' +
          '<button class="gearBtn" data-gear="disasm:' + i + ':' + slot + ':1">Phân Giải</button>' +
          '<button class="gearBtn" data-gear="disasm:' + i + ':' + slot + ':10"' + (n >= 10 ? '' : ' disabled') + '>×10</button></div>';
      }
      if (cells) h += cells;
    }
    if (!any) h += '<p class="dim small">Chưa có mảnh boss.</p>';
    h += '<div style="display:flex;gap:8px;align-items:center;margin-top:10px;background:rgba(255,210,74,.07);border-radius:8px;padding:7px 9px">' +
      '<b style="color:#ffd24a;font-size:12.5px">🎖️ Quân Công: ' + fmt(qcHave()) + '</b>' +
      '<button class="gearBtn big" data-gear="shopSeal"' + (qcHave() >= 240 ? '' : ' disabled') + '>Ấn · 240</button>' +
      '<button class="gearBtn big" data-gear="shopShard"' + (qcHave() >= 600 ? '' : ' disabled') + '>Mảnh · 600</button></div>';
    return h;
  }
  function renderGearTab() {
    var modal = document.getElementById('modal');
    if (!modal) return;
    var body = modal.querySelector('#mBody');
    if (!body) return;
    var tabs = body.querySelector('.dtabs');
    if (!tabs) return;
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-et') === uiTab);
    });
    /* ẩn nội dung tab gốc, hiện panel trục */
    var h3Seen = 0;
    Array.prototype.forEach.call(body.children, function (ch) {
      if (ch === tabs || ch.id === 'gearPanel') return;
      if (ch.tagName === 'H3' && ++h3Seen === 1) return; /* giữ tiêu đề Lò Ép Đồ */
      ch.style.display = 'none';
    });
    var panel = body.querySelector('#gearPanel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'gearPanel';
      panel.style.cssText = 'max-height:62vh;overflow-y:auto;padding-right:2px';
      body.appendChild(panel);
      if (!document.getElementById('gearCss')) {
        var st = document.createElement('style');
        st.id = 'gearCss';
        st.textContent = '.gearBtn{background:#3b2f16;color:#ffd24a;border:1px solid #8a6d2f;border-radius:6px;padding:3px 8px;font-size:11px;margin:2px 1px;cursor:pointer}' +
          '.gearBtn.big{padding:7px 14px;font-size:12.5px;font-weight:800}' +
          '.gearBtn:disabled{opacity:.38;cursor:default}';
        document.head.appendChild(st);
      }
      panel.addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('[data-gear]') : null;
        if (!b || b.disabled) return;
        var p = b.getAttribute('data-gear').split(':');
        var err = null;
        if (p[0] === 'merge') err = mergeSeal(+p[1], +p[2]);
        else if (p[0] === 'up') err = upgradePiece(p[1] === 'eq' ? { eq: p[2] } : { inv: +p[2] });
        else if (p[0] === 'craft') err = craftShard(+p[1], p[2]);
        else if (p[0] === 'disasm') err = disasmShard(+p[1], p[2], +p[3]);
        else if (p[0] === 'shopSeal') err = buySealQC();
        else if (p[0] === 'shopShard') err = buyShardQC();
        if (err) toast('⚠️ ' + err);
        renderGearTab();
      });
    }
    panel.style.display = 'block';
    panel.innerHTML = uiTab === 'manh' ? manhHtml() : nangBacHtml();
  }
  function openTab(tab) {
    uiTab = tab || 'nangbac';
    var ep = gameFn('epModal');
    if (ep) { try { ep(); } catch (e) {} }
    /* epModal gốc vẽ nội dung bất đồng bộ — thử lại vài nhịp */
    [0, 250, 700, 1400].forEach(function (ms) {
      setTimeout(function () { try { if (uiTab) { injectTabs(); renderGearTab(); } } catch (e) {} }, ms);
    });
  }

  /* ---------- GM grants (lenhbai gọi qua window.__gear) ---------- */
  function gmGrantSeals(n) { for (var i = 0; i < 7; i++) matAdd(sealKey(i), n); saveNow(); }
  function gmGrantShards(n) { for (var i = 0; i < 7; i++) for (var j = 0; j < SHARD_SLOTS.length; j++) matAdd(shardKey(i, SHARD_SLOTS[j]), n); saveNow(); }


  /* ---------- v45: đổi phái giữ Văn Cương + Bạch Kim +16 ----------
     Stock changeFaction không chuyển/tháo đồ: bộ BK phái cũ nằm
     nguyên trên người nhưng reqOk=false (calc bỏ qua), vũ khí BK bị
     đẩy xuống túi. Wrapper: snapshot món set đang mặc, gọi gốc, nếu
     phái đổi thật thì chuyển từng món sang bộ tương ứng của phái mới
     (cùng nhánh/bậc qua chain v43) qua createItem+inherit — giữ
     enh/vc/vcSockets/plv/bậc dlTier. Không tìm được món đích thì
     giữ nguyên món cũ (không mất đồ). */
  function convertPieceForFaction(it, newFid) {
    var c = buildChain(); if (!c || !it || !it.set) return null;
    var info = c.grpInfo[it.set.grp];
    var rec = c.byFac[newFid];
    if (!info || !rec) return null;
    var grp = null;
    if (info.vh && rec.branches && rec.branches.length && !rec.tsGrps.length) {
      grp = rec.branches[Math.min(info.branch, rec.branches.length - 1)][6];
    } else if (info.vh && rec.branches && rec.branches.length && newFid !== 12) {
      grp = rec.branches[Math.min(info.branch, rec.branches.length - 1)][6]; /* v58: Chiến/Trung -> Đằng Long cùng nhánh */
    } else if (info.tier === 6 && rec.tsGrps && rec.tsGrps.length) {
      grp = rec.tsGrps[Math.min(info.branch, rec.tsGrps.length - 1)]; /* ĐL/TS -> Chiến/Trung hoặc TS */
    } else if (rec.branches && rec.branches.length) {
      var br = rec.branches[Math.min(info.branch, rec.branches.length - 1)];
      grp = br[Math.max(0, Math.min(6, info.tier))];
    } else if (rec.entry && rec.entry.length) {
      grp = rec.entry[Math.min(info.branch, rec.entry.length - 1)];
    }
    if (grp === null || grp === undefined) return null;
    var row = pickRow(grp, it.d, it.k, ringVariant(it));
    if (!row) return null;
    var newIt = createItem(it.set.kind || 'platina', row, it);
    if (!newIt) return null;
    newIt.dlTier = it.dlTier | 0;
    var reqOkFn = gameFn('reqOk');
    if (reqOkFn) { try { if (!reqOkFn(newIt)) return null; } catch (e) {} }
    return newIt;
  }
  function convertEquippedForFaction(oldFacKey, newFacKey, snapshot) {
    var S = gameS(); if (!S || !S.eq) return 0;
    var newFid = facIdOfKey(newFacKey);
    if (newFid === null || newFid === undefined) return 0;
    var converted = 0;
    /* v58: snapshot tung o truoc khi doi phai — stock co the tu mac
       do thuong trong tui de len vai o (vu khi khoi dau, mon Trung
       Hon thuong...) nen phai tim lai dung mon cu theo uid o eq/inv,
       chuyen no sang bo phai moi roi dat lai dung o; mon bi day ra
       ve tui. Khong snapshot thi duong cu (chuyen mon dang mac). */
    if (snapshot && snapshot.slots) {
      Object.keys(snapshot.slots).forEach(function (slot) {
        var uid = snapshot.slots[slot];
        var src = null, srcInv = -1;
        if (S.eq[slot] && S.eq[slot].uid === uid) src = S.eq[slot];
        else if (Array.isArray(S.inv)) {
          for (var i = 0; i < S.inv.length; i++)
            if (S.inv[i] && S.inv[i].uid === uid) { src = S.inv[i]; srcInv = i; break; }
        }
        if (!src || !src.set) return;
        var conv = convertPieceForFaction(src, newFid);
        if (!conv) return;
        var displaced = S.eq[slot];
        if (srcInv >= 0) S.inv.splice(srcInv, 1);
        S.eq[slot] = conv;
        if (displaced && displaced !== src && Array.isArray(S.inv)) S.inv.unshift(displaced);
        converted++;
      });
    } else {
      Object.keys(S.eq).forEach(function (slot) {
        var it = S.eq[slot];
        if (!it || !it.set || slot === 'horse' || slot === 'mask') return;
        var newIt = convertPieceForFaction(it, newFid);
        if (newIt) { S.eq[slot] = newIt; converted++; }
      });
    }
    if (converted) {
      var rc = gameFn('recalc'); if (rc) { try { rc(); } catch (e) {} }
      var rf = gameFn('refresh'); if (rf) { try { rf(); } catch (e) {} }
      saveNow();
      toast('⚜ Đã chuyển bộ trang bị sang phái mới — giữ nguyên +16 và Văn Cương.');
    }
    return converted;
  }
  var doiPhaiHookDone = false;
  function installDoiPhaiHook() {
    if (doiPhaiHookDone) return;
    var orig = gameFn('changeFaction');
    if (!orig || !window.__gear) return;
    doiPhaiHookDone = true;
    window.changeFaction = function (newFacKey) {
      var S = gameS();
      var oldFacKey = S && S.fac;
      var snapshot = null;
      try {
        if (S && S.eq) {
          snapshot = { slots: {} };
          for (var sk in S.eq) {
            var sit = S.eq[sk];
            if (sit && sit.set && sk !== 'horse' && sk !== 'mask') snapshot.slots[sk] = sit.uid;
          }
          if (S.eq.weapon && S.eq.weapon.set) snapshot.weaponUid = S.eq.weapon.uid;
        }
      } catch (e) {}
      window.__noEquipTransfer = (window.__noEquipTransfer || 0) + 1;
      var r;
      try { r = orig.apply(null, arguments); } finally { window.__noEquipTransfer--; }
      try {
        var S2 = gameS();
        if (S2 && oldFacKey && S2.fac && S2.fac !== oldFacKey) {
          window.__noEquipTransfer = (window.__noEquipTransfer || 0) + 1;
          try { convertEquippedForFaction(oldFacKey, S2.fac, snapshot); }
          finally { window.__noEquipTransfer--; }
        }
      } catch (e) {}
      return r;
    };
  }


  /* ---------- v49: tự ép bộ Tinh Sương ĐANG MẶC lên Bạch Kim ----------
     Thanh 2026-12-12 15:34: "Bộ tinh sương mình đang mặc bạn ép lên
     bạch kim dùm mình luôn đi". Poller idempotent: món Tinh Sương
     Hoàng Kim đang mặc -> bản Bạch Kim cùng grp qua createItem+
     inherit (giữ enh/vc/vcSockets/plv/mf/lock), dlTier chép tay
     (IDENTITY loại dlTier). Chỉ đồ đang mặc — đồ trong túi để
     Thanh tự ép. Đã Bạch Kim thì bỏ qua, reload không ép lại. */
  var autoPlatTsToasted = false;
  function autoPlatTinhSuong() {
    /* v55: mo rong - Dang Long + Tinh Suong Hoang Kim (dang mac
       LAN trong tui, gom bo mua KTC) tu ep len Bach Kim, giu
       MOI thu mon cu co (+16/Van Cuong/lo kham/Bac/plv/lock)
       qua createItem+inherit, dlTier chep tay, plv san 10. */
    var S = gameS(); if (!S) return 0;
    var converted = 0;
    function conv(it) {
      if (it && it.set && it.set.kind === 'platina' && it.n && it.n.indexOf('[Bạch Kim]') < 0) {
        var inf0 = itemInfo(it);
        if (inf0 && inf0.tier === 6) { it.n = '[Bạch Kim] ' + it.n; converted++; }
        return null;
      }
      if (!it || !it.set || it.set.kind === 'platina') return null;
      var info = itemInfo(it);
      if (!info || info.tier !== 6) return null;
      var row = pickRow(it.set.grp, it.d, it.k, ringVariant(it));
      if (!row) return null;
      var newIt = createItem('platina', row, it);
      if (!newIt || !newIt.set || newIt.set.kind !== 'platina') return null;
      newIt.dlTier = it.dlTier | 0;
      newIt.plv = Math.max(10, it.plv | 0);
      if (it.uid !== undefined) newIt.uid = it.uid;
      return newIt;
    }
    if (S.eq) Object.keys(S.eq).forEach(function (slot) {
      if (slot === 'horse' || slot === 'mask') return;
      var newIt = conv(S.eq[slot]); if (!newIt) return;
      var reqOkFn = gameFn('reqOk');
      if (reqOkFn) { try { if (!reqOkFn(newIt)) return; } catch (e) {} }
      S.eq[slot] = newIt; converted++;
    });
    if (Array.isArray(S.inv)) for (var i = 0; i < S.inv.length; i++) {
      var nIt = conv(S.inv[i]); if (!nIt) continue;
      S.inv[i] = nIt; converted++;
    }
    if (converted) {
      var rc = gameFn('recalc'); if (rc) { try { rc(); } catch (e) {} }
      var rf = gameFn('refresh'); if (rf) { try { rf(); } catch (e) {} }
      saveNow();
      if (!autoPlatTsToasted) {
        autoPlatTsToasted = true;
        toast('⚜ Đồ Đằng Long/Tinh Sương/Chiến Hồn/Trung Hồn đã ép lên Bạch Kim — giữ nguyên +16, Văn Cương và Bậc.');
      }
    }
    return converted;
  }


  /* ---------- v58 (Thanh 2026-12-13): mặc món mới tự chuyển đầu tư ----------
     "sửa vụ mặc đồ khác vào vẫn phải đi đập từng món lâu quá": mặc món
     mới vào ô nào thì toàn bộ đầu tư của món cũ cùng ô chuyển sang
     món mới (+16 enh, Văn Cương + lỗ khảm, Bậc dlTier, plv Bạch Kim,
     khóa/giữ, mf, Tinh Chùy...) — đổi nguyên bộ nội<->ngoại là mạnh
     như cũ ngay, không đập lại từng món. QUY TẮC CHỐNG NHÂN ĐÔI:
     đầu tư CHUYỂN HẲN sang món mới (món mới nhận mức cao hơn trong
     hai món), món cũ về túi thành món thường (enh/plv/Bậc 0, gỡ Văn
     Cương) — đổi ngược lại thì đầu tư chuyển ngược, không sinh thêm
     ngọc/+16. Chỉ áp khi mặc thật (equip gốc thành công, món mới
     nằm trong S.eq), kể cả auto-mặc. */
  var equipHookDone = false;
  function investmentOf(it) {
    if (!it) return 0;
    var v = (it.enh | 0) + (it.plv | 0) + (it.dlTier | 0);
    if (Array.isArray(it.vc)) v += it.vc.filter(Boolean).length * 10;
    if (it.vcs) v += 10;
    if (it.tinhchuy) v += 5;
    return v;
  }
  function stripInvestment(it) {
    if (!it) return;
    it.enh = 0; it.plv = 0; it.dlTier = 0;
    delete it.vc; delete it.vcs; delete it.vcSockets;
    delete it.lock; delete it.keep; delete it.tinhchuy;
    delete it.pv3; delete it.pv4;
    if (Array.isArray(it.mf)) it.mf = it.mf.map(function () { return 0; });
  }
  function installEquipHook() {
    if (equipHookDone) return;
    var orig = gameFn('equip');
    if (!orig) return;
    equipHookDone = true;
    window.equip = function (newIt) {
      var S = gameS();
      var before = {};
      try { if (S && S.eq) for (var k in S.eq) before[k] = S.eq[k]; } catch (e) {}
      /* v58 nhan: equip() goc thay ring1 lien tuc khi doi nguyen bo —
         don truoc o nhan thuoc bo khac de mon moi vao dung o con lai */
      var ringTarget = null;
      try {
        if (S && S.eq && newIt && newIt.d === 3 && newIt.set && !window.__noEquipTransfer) {
          var r1 = S.eq.ring1, r2 = S.eq.ring2;
          if (r1 && r2) {
            if (r1.set && r1.set.grp === newIt.set.grp && !(r2.set && r2.set.grp === newIt.set.grp)) ringTarget = 'ring2';
            else if (r2.set && r2.set.grp === newIt.set.grp && !(r1.set && r1.set.grp === newIt.set.grp)) ringTarget = 'ring1';
            if (ringTarget) {
              var displacedRing = S.eq[ringTarget];
              delete S.eq[ringTarget];
              if (Array.isArray(S.inv)) S.inv.unshift(displacedRing);
            }
          }
        }
      } catch (e) {}
      var r = orig.apply(null, arguments);
      try {
        var S2 = gameS();
        if (!S2 || !S2.eq || !newIt) return r;
        var slot = null;
        for (var k2 in S2.eq) if (S2.eq[k2] === newIt && k2 !== 'horse' && k2 !== 'mask') slot = k2;
        if (!slot) return r;
        var oldIt = before[slot];
        if (!oldIt || oldIt === newIt) return r;
        if (window.__noEquipTransfer) return r; /* dang doi phai: stock tu equip vu khi khoi dau, khong chuyen dau tu */
        if (!oldIt.set || !newIt.set) return r; /* chi chuyen giua 2 mon do bo */
        if (investmentOf(oldIt) <= 0) return r;
        var keepDl = Math.max(oldIt.dlTier | 0, newIt.dlTier | 0);
        var keepEnh = Math.max(oldIt.enh | 0, newIt.enh | 0);
        var keepPlv = Math.max(oldIt.plv | 0, newIt.plv | 0);
        inherit(newIt, oldIt); /* vc/vcs/lock/keep/mf/tinhchuy/pv... */
        newIt.dlTier = keepDl; newIt.enh = keepEnh; newIt.plv = keepPlv;
        stripInvestment(oldIt);
        var rc = gameFn('recalc'); if (rc) { try { rc(); } catch (e) {} }
        var rf = gameFn('refresh'); if (rf) { try { rf(); } catch (e) {} }
        saveNow();
        if (!window.__fullSetBusy) toast('⚜ Đã chuyển +16, Văn Cương và Bậc sang món mới — món cũ về túi thành món thường.');
      } catch (e) {}
      return r;
    };
  }

  /* ---------- v59: 44 bot / 3 bang x 15 (Vu Hon part 4) ----------
     15 phai x3 = 45 nguoi gom hero; phai cua hero 2 bot, 14 phai
     kia 3 bot = 44 bot. Bang hero 15 (hero + 14 bot, moi phai khac
     1), 2 bang bot 15 moi bang (moi phai 1). Migration tu cau truc
     v56 (41 bot giu nguyen + 3 bot Vu Hon bot_61..63 factory tu
     them vao S.aiBots), save moi trim tu 63 def. Tu sua neu lech. */
  function v59Assign(keep, S) {
    function score(e) { return (e.lvl || 0) + (e.reborn || 0) * 20 + (e.gearTier || 0) * 5 + (e.hguild ? 3 : 0); }
    keep.forEach(function (e) { e.guild = null; e.hguild = 0; e.glead = 0; e.gdraft = 1; });
    var byFac = {};
    keep.forEach(function (e) { (byFac[e.fac] = byFac[e.fac] || []).push(e); });
    var counts = { hero: 0, 0: 0, 1: 0 };
    Object.keys(byFac).forEach(function (fac) {
      var list = byFac[fac].slice().sort(function (a, b) { return score(b) - score(a); });
      list.forEach(function (e) {
        /* bang nao con thieu phai nay va con cho: hero truoc (neu
           khong phai phai hero), roi bang 0, bang 1 */
        var placed = false;
        var order = fac === S.fac ? [0, 1] : ['hero', 0, 1];
        for (var i = 0; i < order.length && !placed; i++) {
          var g = order[i];
          var cap = g === 'hero' ? 14 : 15;
          var hasFac = keep.some(function (x) {
            return x.fac === fac && (g === 'hero' ? x.hguild : x.guild === g);
          });
          if (!hasFac && counts[g] < cap) {
            if (g === 'hero') e.hguild = 1; else e.guild = g;
            counts[g]++; placed = true;
          }
        }
        if (!placed) { /* phai thua/thieu lech: cho vao bang con trong nhat */
          var g2 = counts[0] <= counts[1] ? 0 : 1;
          if (counts.hero < 14 && fac !== S.fac) { e.hguild = 1; counts.hero++; }
          else { e.guild = g2; counts[g2]++; }
        }
      });
    });
    [0, 1].forEach(function (gid) {
      var ms = keep.filter(function (e) { return e.guild === gid; })
                   .sort(function (a, b) { return score(b) - score(a); });
      if (ms[0]) ms[0].glead = 1;
    });
    return counts;
  }
  function v59Roster() {
    var S = gameS(); if (!S || !Array.isArray(S.aiBots) || !S.fac) return 0;
    /* v92 mobile: 29 bot / 2 bang (bang Thanh 14 bot + hero, doi thu
       15 bot du 15 phai) — tactics v92 quan roster, khong dung lai 44 */
    if (S.guildV92) {
      var defs92 = null; try { defs92 = eval('AI_BOT_DEFS'); } catch (e) { defs92 = window.AI_BOT_DEFS || null; }
      if (Array.isArray(S.guildV59keep) && S.guildV59keep.length === 29 && Array.isArray(defs92) && defs92.length > 29) {
        var ks92 = {}; S.guildV59keep.forEach(function (id) { ks92[id] = 1; });
        for (var i92 = defs92.length - 1; i92 >= 0; i92--) if (!ks92[defs92[i92].id]) defs92.splice(i92, 1);
      }
      return 0;
    }
    var defs = null; try { defs = eval('AI_BOT_DEFS'); } catch (e) { defs = window.AI_BOT_DEFS || null; }
    function trimDefs(keepIds) {
      if (!Array.isArray(defs)) return;
      var ks = {}; keepIds.forEach(function (id) { ks[id] = 1; });
      for (var i = defs.length - 1; i >= 0; i--) if (!ks[defs[i].id]) defs.splice(i, 1);
    }
    if (S.guildV59 && Array.isArray(S.guildV59keep)) {
      var keepSet = {};
      S.guildV59keep.forEach(function (id) { keepSet[id] = 1; });
      if (Array.isArray(defs) && defs.length > 44) trimDefs(S.guildV59keep);
      if (S.aiBots.length > 44)
        S.aiBots = S.aiBots.filter(function (e) { return e && keepSet[e.id]; });
      var cH = 0, c0 = 0, c1 = 0;
      S.aiBots.forEach(function (e) { if (e.hguild) cH++; else if (e.guild === 0) c0++; else if (e.guild === 1) c1++; });
      if (S.aiBots.length === 44 && (cH !== 14 || c0 !== 15 || c1 !== 15)) {
        v59Assign(S.aiBots, S);
        saveNow();
      }
      return 0;
    }
    /* cho roster nap du: save v56 co 41 + 3 Vu Hon factory them = 44;
       save moi 63 def; save cu hon chua qua v56 thi cho v56 xong
       truoc (guildV56) de khong cat mat bot da gan bo */
    if (!S.guildV56 && S.aiBots.length < 60) return 0;
    /* factory cua game them def thieu vao ban copy, khong ghi S.aiBots:
       tu them bot Vu Hon con thieu truoc khi dem (migration v56) */
    if (Array.isArray(defs)) {
      var have59 = {};
      S.aiBots.forEach(function (e) { if (e) have59[e.id] = 1; });
      defs.forEach(function (d) {
        if (d && !have59[d.id]) S.aiBots.push({
          id: d.id, name: d.name, fac: d.fac, type: d.type, sex: d.sex,
          weapon: d.weapon, skId: d.skId, horse: d.horse, mounted: true,
          wcode: d.wcode, title: d.title, quotePeace: d.quotePeace,
          quoteAggro: d.quoteAggro, quotePvp: d.quotePvp,
          lvl: S.lvl || 1, exp: 0, pkValue: 0
        });
      });
    }
    if (S.aiBots.length < 44) return 0;
    var byFac = {};
    S.aiBots.forEach(function (e) { if (e && e.fac) (byFac[e.fac] = byFac[e.fac] || []).push(e); });
    var facs = Object.keys(byFac);
    if (facs.length < 15) return 0; /* cho bot Vu Hon vao roster */
    function score(e) { return (e.lvl || 0) + (e.reborn || 0) * 20 + (e.gearTier || 0) * 5 + (e.hguild ? 3 : 0); }
    var keep = [];
    facs.forEach(function (fac) {
      var list = byFac[fac].slice().sort(function (a, b) { return score(b) - score(a); });
      var n = (fac === S.fac) ? 2 : 3;
      /* save v56: phai hero chi co 2 bot san, Vu Hon co 3 — giu het;
         neu hero da doi sang Vu Hon thi gaibang 2 + vuhon 3 van du 44 */
      if (S.guildV56 && list.length <= 3) n = list.length;
      list.slice(0, n).forEach(function (e) { keep.push(e); });
    });
    if (keep.length !== 44) return 0; /* hero chua vao phai thi cho */
    if (!S.guild || !S.guild.own) {
      var gname = (S.guild && S.guild.gid !== undefined && guildName(S.guild.gid)) || 'Vô Danh Bang';
      S.guild = { own: true, gid: -1, name: gname, role: 'leader', since: Date.now(), formed: 1 };
    }
    S.guild.formed = 1;
    v59Assign(keep, S);
    S.aiBots = keep;
    S.guildV59keep = keep.map(function (e) { return e.id; });
    S.guildV59 = 1;
    S.guildV56 = 1; /* eco/dissolve van tat theo co v56 */
    S.guildDyn = { next: 5, list: [] };
    S.guildGone = [2, 3, 4];
    trimDefs(S.guildV59keep);
    saveNow();
    toast('⚜ Vũ Hồn Đường nhập giang hồ: 44 cao thủ, 3 bang mỗi bang 15 người, 15 phái đủ mặt.');
    return 44;
  }

  window.__gear = {
    openTab: openTab,
    upgradePiece: upgradePiece,
    upgradeTarget: upgradeTarget,
    mergeSeal: mergeSeal,
    craftShard: craftShard,
    disasmShard: disasmShard,
    buySealQC: buySealQC,
    buyShardQC: buyShardQC,
    grantDrop: grantDrop,
    bossDrop: bossDrop,
    gmGrantSeals: gmGrantSeals,
    gmGrantShards: gmGrantShards,
    heroAxisF: heroAxisF,
    heroSteps: heroSteps,
    heroDlAvg: heroDlAvg,
    entryAxisF: entryAxisF,
    gearNameForSteps: gearNameForSteps,
    audit: auditChain,
    chain: buildChain,
    botClimbTick: botClimbTick,
    convertEquippedForFaction: convertEquippedForFaction,
    autoPlatTinhSuong: autoPlatTinhSuong,
    v56Roster: v59Roster, v59Roster: v59Roster,
    _poll: pollDrops,
    COST: COST, TIERS: TIERS, FAMS: FAMS
  };

  var tickN = 0;
  setInterval(function () {
    try {
      installHooks();
      installDoiPhaiHook();
      installEquipHook(); /* v58 */
      if (!installed) return;
      try { v59Roster(); } catch (e) {}
      try { autoPlatTinhSuong(); } catch (e) {}
      tickN++;
      pollDrops();
      try {
        var modal = document.getElementById('modal');
        if (modal && modal.querySelector('.dtabs') && !modal.querySelector('[data-et="nangbac"]')) injectTabs();
      } catch (e) {}
      if (tickN % 20 === 0) botClimbTick(); /* ~10s */
    } catch (e) {}
  }, 1000); /* v56 perf */
})();

/* ===== v46 FULL NGỰA (Thanh 2026-12-12: "Chỉnh cho mình full ngựa
   với full cấp ngựa luôn") — ngựa đang cưỡi lên cấp tối đa 20
   (HORSE_MAX/THAN_MA_MAX đều 20) bằng chính hàm cộng EXP của game,
   idempotent mỗi lần load; chưa có ngựa thì mở rương ngựa, mặc con
   tốt nhất trong túi rồi max cấp. Bot tự mirror ngựa của hero qua
   botHeroHorseSpec (đọc live S.eq.horse) nên đi theo bản max. */
(function () {
  'use strict';
  var done = false, boxTried = false;
  function horseLvOf(it) {
    try { if (typeof horseLv === 'function') return horseLv(it) | 0; } catch (e) {}
    try { if (typeof horseLevel === 'function') return horseLevel(it) | 0; } catch (e) {}
    return 0;
  }
  function tick() {
    try {
      if (typeof S === 'undefined' || !S || !S.eq) return;
      if (!S.eq.horse) {
        /* chưa có ngựa: mở rương một lần, mặc con ngựa trong túi;
           chưa được thì chờ tiếp (Thanh mặc ngựa sau vẫn max) */
        try {
          if (!boxTried && typeof horseBoxGive === 'function' && typeof horseBoxUse === 'function') {
            boxTried = true;
            horseBoxGive(1); horseBoxUse(1);
          }
        } catch (e) {}
        var inv = S.inv || [];
        var best = null;
        for (var i = 0; i < inv.length; i++) {
          var it = inv[i];
          if (it && it.d === 10 && (!best || (it.lvl || 0) > (best.lvl || 0))) best = it;
        }
        if (best) {
          S.eq.horse = best;
          S.inv = inv.filter(function (x) { return x !== best; });
        } else { return; }
      }
      if (horseLvOf(S.eq.horse) >= 20) { done = true; return; }
      if (typeof horseGainXp === 'function') horseGainXp(100000000);
      else if (typeof tmGainXp === 'function') tmGainXp(100000000);
      if (horseLvOf(S.eq.horse) >= 20) {
        done = true;
        try { if (typeof recalc === 'function') recalc(); } catch (e) {}
        try { if (typeof save === 'function') save(); } catch (e) {}
        try { if (typeof toast === 'function') toast('🐎 Ngựa đã đạt cấp tối đa 20!'); } catch (e) {}
      }
    } catch (e) {}
  }
  var iv = setInterval(function () { tick(); if (done) clearInterval(iv); }, 1000);
  setTimeout(function () { clearInterval(iv); }, 600000);
  window.__v46Horse = function () {
    try { return { horse: S && S.eq && S.eq.horse ? S.eq.horse.n : null, lv: S && S.eq && S.eq.horse ? horseLvOf(S.eq.horse) : null, done: done }; }
    catch (e) { return null; }
  };
})();

/* ===== v60 (Thanh 2026-12-13): 1 bấm mặc full bộ / gỡ full bộ =====
   "Bạn làm 1 bấm là mặc vào full bộ và gỡ full bộ luôn".
   - Món đồ bộ trong túi: nút "⚜ Mặc full bộ" trong modal chi tiết
     (cạnh nút Trang bị) — mặc mọi món cùng bộ (set.grp) trong túi,
     thiếu món nào mặc món đó, nhẫn đủ 2 chiếc, trùng ô lấy món
     Bạch Kim/đầu tư cao hơn, ô đã mặc đúng bộ thì giữ nguyên.
     Đi qua equip() đã hook v58 nên đầu tư (+16/Văn Cương/Bậc/plv/
     khóa) tự chuyển từng món như mặc tay.
   - Món đồ bộ đang mặc: nút "⚜ Gỡ full bộ" (cạnh nút Tháo) — gỡ
     mọi món cùng bộ đang mặc về túi, giữ nguyên đầu tư. Túi không
     đủ ô trống thì chặn hẳn + báo, không gỡ lẻ, không mất món. */
(function () {
  'use strict';
  var SLOT_OF_D60 = { 0: 'weapon', 1: 'weapon', 2: 'armor', 3: 'ring', 4: 'amulet', 5: 'boot', 6: 'belt', 7: 'helm', 8: 'cuff', 9: 'pendant' };
  function gS() { try { if (typeof S !== 'undefined' && S) return S; } catch (e) {} return window.S || null; }
  function gFn(n) { try { if (typeof window[n] === 'function') return window[n]; } catch (e) {} try { var v = eval(n); if (typeof v === 'function') return v; } catch (e) {} return null; }
  function toast60(m) { var t = gFn('toast'); if (t) { try { t(m); } catch (e) {} } }
  function invMax() { try { if (typeof INV_MAX === 'number') return INV_MAX; } catch (e) {} return window.INV_MAX || 60; }
  function kindRank(it) { return (it && it.set && it.set.kind === 'platina') ? 2 : ((it && it.plv) ? 1 : 0); }
  function investScore(it) {
    if (!it) return 0;
    var v = (it.enh | 0) + (it.plv | 0) + (it.dlTier | 0);
    if (Array.isArray(it.vc)) v += it.vc.filter(Boolean).length * 10;
    if (it.vcs) v += 10;
    return v;
  }
  function wornOfGrp(S, grp) {
    var out = [];
    if (!S || !S.eq) return out;
    Object.keys(S.eq).forEach(function (slot) {
      if (slot === 'horse' || slot === 'mask') return;
      var it = S.eq[slot];
      if (it && it.set && it.set.grp === grp) out.push({ slot: slot, it: it });
    });
    return out;
  }
  function afterChange() {
    var rc = gFn('recalc'); if (rc) { try { rc(); } catch (e) {} }
    var rf = gFn('refresh'); if (rf) { try { rf(); } catch (e) {} }
    var sv = gFn('save'); if (sv) { try { sv(); } catch (e) {} }
  }
  function equipFullSet(anchor) {
    var S = gS();
    if (!S || !anchor || !anchor.set || typeof anchor.set.grp !== 'number')
      return { ok: false, equipped: 0, skipped: 0, worn: 0 };
    var grp = anchor.set.grp;
    var worn = wornOfGrp(S, grp);
    /* ô đã mặc đúng bộ (và không thua bậc Bạch Kim của món trong túi) thì giữ */
    var bagBySlot = {};
    (S.inv || []).forEach(function (it) {
      if (!it || !it.set || it.set.grp !== grp) return;
      var sk = SLOT_OF_D60[it.d]; if (!sk) return;
      (bagBySlot[sk] = bagBySlot[sk] || []).push(it);
    });
    Object.keys(bagBySlot).forEach(function (sk) {
      bagBySlot[sk].sort(function (a, b) {
        return (kindRank(b) - kindRank(a)) || (investScore(b) - investScore(a));
      });
    });
    var wornBySlot = {};
    worn.forEach(function (w) {
      var sk = SLOT_OF_D60[w.it.d]; if (!sk) return;
      (wornBySlot[sk] = wornBySlot[sk] || []).push(w.it);
    });
    var queue = [];
    Object.keys(bagBySlot).forEach(function (sk) {
      var want = (sk === 'ring') ? 2 : 1;
      var have = (wornBySlot[sk] || []).slice();
      bagBySlot[sk].forEach(function (cand) {
        if (want <= 0) return;
        /* còn ô trống cho loại này, hoặc món đang mặc thua bậc Bạch Kim */
        var idx = -1;
        for (var i = 0; i < have.length; i++)
          if (kindRank(have[i]) < kindRank(cand)) { idx = i; break; }
        if (have.length < want) { queue.push(cand); have.push(cand); }
        else if (idx >= 0) { queue.push(cand); have[idx] = cand; }
      });
    });
    /* nhẫn mặc sau cùng để hook v58 xếp đúng 2 ô nhẫn */
    queue.sort(function (a, b) { return (a.d === 3 ? 1 : 0) - (b.d === 3 ? 1 : 0); });
    var reqOkFn = gFn('reqOk');
    var equipped = 0, skipped = 0;
    window.__fullSetBusy = 1;
    try {
      queue.forEach(function (it) {
        if (reqOkFn) { try { if (!reqOkFn(it)) { skipped++; return; } } catch (e) {} }
        try { window.equip(it, true); } catch (e) {}
        var nowWorn = Object.keys(S.eq || {}).some(function (k) { return S.eq[k] === it; });
        if (nowWorn) equipped++; else skipped++;
      });
    } finally { delete window.__fullSetBusy; }
    var wornNow = wornOfGrp(S, grp).length;
    var cm = gFn('closeModal'); if (cm) { try { cm(); } catch (e) {} }
    afterChange();
    if (equipped > 0 && wornNow >= 10)
      toast60('⚜ Đã mặc full bộ 10/10 món.');
    else if (equipped > 0)
      toast60('⚜ Đã mặc ' + equipped + ' món của bộ — đang mặc ' + wornNow + '/10.' +
        (skipped ? ' ' + skipped + ' món chưa mặc được.' : ''));
    else if (wornNow >= 10)
      toast60('⚜ Đang mặc full bộ 10/10 món rồi.');
    else
      toast60('⚜ Chưa mặc được món nào của bộ này.' +
        (skipped ? ' ' + skipped + ' món chưa đủ điều kiện.' : ''));
    return { ok: equipped > 0, equipped: equipped, skipped: skipped, worn: wornNow, grp: grp };
  }
  function unequipFullSet(anchor) {
    var S = gS();
    if (!S || !anchor || !anchor.set || typeof anchor.set.grp !== 'number')
      return { ok: false, removed: 0 };
    var grp = anchor.set.grp;
    var worn = wornOfGrp(S, grp);
    if (!worn.length) { toast60('⚜ Không có món nào của bộ này đang mặc.'); return { ok: false, removed: 0, grp: grp }; }
    var free = invMax() - (S.inv || []).length;
    if (free < worn.length) {
      toast60('Túi không đủ chỗ: cần ' + worn.length + ' ô trống, túi còn ' +
        Math.max(0, free) + ' ô — chưa gỡ món nào.');
      return { ok: false, removed: 0, need: worn.length, free: free, grp: grp };
    }
    worn.forEach(function (w) {
      delete S.eq[w.slot];
      S.inv.unshift(w.it);
    });
    try { if (typeof invDirty !== 'undefined') invDirty = true; } catch (e) {}
    var cm = gFn('closeModal'); if (cm) { try { cm(); } catch (e) {} }
    afterChange();
    toast60('⚜ Đã gỡ full bộ ' + worn.length + ' món về túi.');
    return { ok: true, removed: worn.length, grp: grp };
  }
  function injectBtn(it, slot, viewMode) {
    try {
      var S = gS(); if (!S || !it || !it.set || typeof it.set.grp !== 'number') return;
      if (viewMode === 'worn') return;
      var row = document.querySelector('#mBody .btnrow');
      if (!row || row.querySelector('[data-fullset]')) return;
      var worn = !!(slot && S.eq && S.eq[slot] === it);
      var inBag = !slot && Array.isArray(S.inv) && S.inv.indexOf(it) >= 0;
      if (!worn && !inBag) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn sm detail-count-btn';
      btn.setAttribute('data-fullset', worn ? 'unequip' : 'equip');
      btn.style.cssText = 'border-color:#f5c542;color:#ffd76a;font-weight:700;';
      if (worn) {
        var n = wornOfGrp(S, it.set.grp).length;
        btn.textContent = '⚜ Gỡ full bộ (' + n + ')';
        btn.onclick = function () { unequipFullSet(it); };
      } else {
        var bagN = (S.inv || []).filter(function (x) { return x && x.set && x.set.grp === it.set.grp; }).length;
        var wornN = wornOfGrp(S, it.set.grp).length;
        btn.textContent = '⚜ Mặc full bộ (' + Math.min(10, bagN + wornN) + '/10)';
        btn.onclick = function () { equipFullSet(it); };
      }
      /* ngay sau nut Trang bi/Thao de thay lien, khong phai tim cuoi hang */
      if (row.firstChild && row.firstChild.nextSibling) row.insertBefore(btn, row.firstChild.nextSibling);
      else row.appendChild(btn);
    } catch (e) {}
  }
  var hooked = false;
  function install() {
    if (hooked) return;
    var orig = gFn('itemModal');
    if (!orig) return;
    hooked = true;
    window.itemModal = function (it, slot, viewMode) {
      var r = orig.apply(null, arguments);
      injectBtn(it, slot, viewMode);
      return r;
    };
  }
  var iv = setInterval(function () { install(); if (hooked) clearInterval(iv); }, 500);
  setTimeout(function () { clearInterval(iv); }, 120000);
  window.__fullSet = { equipFullSet: equipFullSet, unequipFullSet: unequipFullSet, wornOfGrp: wornOfGrp };
})();

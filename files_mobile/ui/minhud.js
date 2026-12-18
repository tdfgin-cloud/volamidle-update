/* Võ Lâm Idle mod — minimal HUD ("gom tất cả lại một bảng").
 *
 * Thanh's design order: on the play screen keep only what the
 * fight needs; everything else gathers into ONE panel behind a
 * single button. The visual half is minhud.css; this script
 * does the gathering. v9 is the "one board" redesign Thanh
 * approved from the reference Võ Lâm mobile layout.
 *
 *  1. It creates the layer's own elements: #minhudSheet (the
 *     one panel), #minhudGrid and #minhudTrk (the grid and the
 *     tracker block inside the sheet), #minhudBtn (the ☰ toggle,
 *     fixed by CSS at the top-right flush beside the minimap),
 *     #minhudAuto (the dock holding the real Auto chip, fixed by
 *     CSS on the same top row, left of the ☰), #minhudPots (the
 *     HIDDEN home the real potion row is parked in — v9 removed
 *     the dock from the screen; potions are auto-pumped, and the
 *     row only needs a DOM home so the game's id lookups and
 *     counters keep working) and #minhudTop (the top row of
 *     seven function slots, §6 below). Auto/Btn placement is
 *     pure CSS in v9 — the old syncAutoPos/syncBtnPos anchoring
 *     to #hud is gone.
 *  2. Inside the sheet, the layout is a GRID (Thanh: "Cái bảng
 *     bạn cho hàng ngang 6 7 thôi. Dư thì xuống hàng tiếp
 *     bạn"): the toggle chips (#topCtl) and the town tabs
 *     (#townBar) keep their own tidy full-width rows on top;
 *     below them every icon-style button — the round menu
 *     buttons out of #u20r, the icon buttons out of #u20rc, the
 *     side squares out of #u20side and the menu tiles out of
 *     #u20menu — is MOVED (never cloned) into #minhudGrid,
 *     where minhud.css lays them out as uniform 56px cells,
 *     seven per row, wrapping to the next row. The source
 *     containers stay parked (hidden) in the sheet: the game
 *     only ever looks the buttons up by id, so every handler,
 *     cooldown renderer and state mirror keeps working. A grid
 *     item whose source container is zone-hidden (the game's
 *     .hidden class) is hidden with it (.mh-off). The quest
 *     tracker (#u20trk) cannot be a grid cell — it moves into
 *     #minhudTrk, a compact full-width block below the grid,
 *     header + detail together; its native collapse (header
 *     tap flips S.u20trkMin) works there unchanged. #ctrlBtn
 *     (Auto) moves into #minhudAuto instead of the sheet, and
 *     the potion row out of #pad moves into #minhudPots.
 *     The grid cells are drag-to-rearrange — press and move
 *     past a 10px slop and the cell follows the finger while
 *     the others shift; the order persists in localStorage
 *     ("vliMinHudOrder", item keys) and syncGrid() lays the
 *     grid out by it. A press that stays a tap fires the button
 *     exactly as before. (Verified by probe: node identity of
 *     all of these is stable across town<->field zone changes —
 *     the game toggles classes, it does not rebuild the
 *     containers.)
 *  3. A guard poller re-asserts the layout: if the game ever
 *     does rebuild a container or a button (full UI refresh,
 *     reload), the fresh copy is adopted (grid items are keyed
 *     and a fresh copy replaces the stale one) and the layout
 *     re-sorted. Panel open/closed persists in localStorage
 *     ("vliMinHud", default CLOSED) and survives zone changes
 *     and reloads.
 *  4. The panel auto-closes when a navigation control inside
 *     it is used (town tabs, round menu buttons, menu tiles,
 *     mail) — those open a game window or move the hero — and
 *     whenever a game window opens by any route (body.u20win).
 *     Toggle chips (PK, Xoay chiêu, Chế độ) and the tracker
 *     icons leave the panel open.
 *  5. The stock skill picker (#skPick — opened from a slot's
 *     ▾, a tap on an empty slot, or a long-press) computes its
 *     position from the stock pad's geometry; with the cluster
 *     pad moved it landed off-screen (measured x=895 in a 915px
 *     viewport). fixSkPick() below shifts it back over the
 *     cluster with a CSS transform when it appears; the game's
 *     left/bottom and its assignSlot() flow (writes S.slots,
 *     re-renders the pad, saves) are untouched.
 *  6. v9 additions (bottom of this file):
 *     - The top row (#minhudTop): seven function slots (Nhân
 *       vật · Hành trang · Võ công · Nhiệm vụ · Hoạt động · Cài
 *       đặt · Kỳ Trân Các) that PROXY-CLICK the same real game
 *       buttons the panel grid holds — no behaviour is
 *       reimplemented. Cài đặt has no dedicated button in this
 *       build; the slot proxies the "Hệ thống" menu tile, where
 *       the game's settings live (the panel's own mapping).
 *       Notification dots and the .on icon state mirror the
 *       source tiles. The seven no longer render as grid cells
 *       (minhud.css §9) — the top row is their visible home.
 *     - The big skill slot defaults (once per page load) to the
 *       hero's first learned tier-90 trấn phái skill of his own
 *       sect, through the game's own assignSlot() — "1 ô to để
 *       skil 9". After that one default the ▾ picker rules the
 *       slot for the session.
 *     - Thổ Địa Phù (#minhudTp): a surface button in the skill
 *       cluster, above khinh-cong, firing the stock #bTp
 *       dispatch (R.town ? backFromTown() : goTown()) and
 *       mirroring the 20s cooldown sweep from R.tpCd.
 *     - Khinh-cong is NOT gathered any more: the real
 *       #bKhinhCong node stays in #pad (its stock home) as the
 *       cluster's corner button; adoptKC() only dedupes and
 *       re-homes it if anything ever moves it out.
 *     - Fit-to-screen helpers: body.mhchar flags the open
 *       Nhân vật window (CSS widens + zooms it to fit), and
 *       the Hành trang drawer's width is imposed inline at
 *       505px while open (the game pins it with an inline
 *       !important, so no stylesheet rule can win) and handed
 *       back on close.
 *
 * The layer only engages in-world (body.u20 + a live character
 * + no character-select/creation screen), mirrored into
 * body.minhud-on for the CSS. Joystick, hold-to-cast, log
 * collapse, the tracker collapse (compact.js) and bot
 * rendering are untouched.
 */
(function () {
  "use strict";
  var KEY = "vliMinHud";
  var ORDER = ["topCtl", "townBar", "u20r", "u20rc", "u20side", "u20menu"];
  /* grid sources in flow order: container id + the button selector
     inside it. Khinh-cong (src "kc") sits between u20side and
     u20menu, where it sat in the old stacked layout. */
  var GSRC = [
    { id: "u20r", sel: ".u20rb" },
    { id: "u20rc", sel: "button" },
    { id: "u20side", sel: "button, .u20sq" },
    { id: "u20menu", sel: "button, .u20mi" }
  ];
  var sheet = null, btn = null, autoWrap = null, potWrap = null, grid = null, trkWrap = null;

  /* ---------- grid drag-to-rearrange (rev6) ----------
     Thanh: the icons in the panel must be draggable to arrange
     them as he likes. The order lives HERE, in the layer, as an
     array of item keys (dataset.mhkey — the same identity the
     grid sync already uses) persisted in localStorage; the game
     never knows. syncGrid() sorts by it: saved keys first, in
     saved order; keys the game adds later (not in the list)
     append after them in canonical source order; keys whose
     items vanished are ignored. A drag ends by saving the
     grid's live DOM order back to the list. */
  var ORDER_KEY = "vliMinHudOrder";
  var savedOrder = null;
  try {
    var so = JSON.parse(localStorage.getItem(ORDER_KEY) || "null");
    if (Array.isArray(so)) savedOrder = so.filter(function (k) { return typeof k === "string"; });
  } catch (e) {}
  function persistOrder() {
    if (!grid) return;
    savedOrder = Array.prototype.map.call(grid.children, function (c) { return c.dataset.mhkey; });
    try { localStorage.setItem(ORDER_KEY, JSON.stringify(savedOrder)); } catch (e) {}
  }
  function orderRank(el) {
    if (savedOrder) {
      var i = savedOrder.indexOf(el.dataset.mhkey);
      if (i >= 0) return i;
    }
    return 10000 + srcOrder(el.dataset.mhsrc) * 10;
  }
  /* drag gesture state; suppressNavUntil / suppressClickUntil
     are timestamps the panel's own tap handlers consult so a
     drag is never mistaken for a tap (see build() + drag code).
     refiring marks the synthetic khinh-cong pointerdown while
     it is being dispatched, so dragDown lets it through to the
     button instead of adopting it as a new gesture (which
     would leave a stale candidate behind that blocks every
     later press). */
  var drag = null;
  var suppressNavUntil = 0, suppressClickUntil = 0;
  var refiring = false;

  function storedOpen() {
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function store(o) {
    try { localStorage.setItem(KEY, o ? "1" : "0"); } catch (e) {}
  }
  function isOpen() { return document.body.classList.contains("minhud-open"); }
  function setOpen(o) {
    document.body.classList.toggle("minhud-open", !!o);
    store(!!o);
    if (btn) btn.textContent = o ? "✕" : "☰";
  }

  function vis(e) {
    return !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0;
  }
  function inWorld() {
    if (!document.body || !document.body.classList.contains("u20")) return false;
    if (typeof S === "undefined" || !S || !S.name) return false;
    if (vis(document.getElementById("csel"))) return false;
    if (vis(document.getElementById("createCharScreen"))) return false;
    return true;
  }

  function build() {
    sheet = document.getElementById("minhudSheet");
    btn = document.getElementById("minhudBtn");
    autoWrap = document.getElementById("minhudAuto");
    grid = document.getElementById("minhudGrid");
    trkWrap = document.getElementById("minhudTrk");
    if (!sheet) {
      sheet = document.createElement("div");
      sheet.id = "minhudSheet";
      document.body.appendChild(sheet);
      sheet.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });
      var NAVSEL = "#bShop,#bKtcT,#bStashT,#bBack,.u20rb,.u20mi,#u20mail,#bKhinhCong";
      sheet.addEventListener("click", function (ev) {
        var t = ev.target && ev.target.closest ? ev.target.closest(NAVSEL) : null;
        if (t) setTimeout(function () { setOpen(false); }, 60);
      });
      /* Some buttons (khinh-cong) swallow the click in their own
         pointerdown handler, so the click listener above never
         sees the tap; a capture-phase pointerdown on the sheet
         sees every tap first. The close itself must wait for the
         tap to finish: hiding the sheet while the finger is still
         down steals the tap's own click (it retargets away from
         the now-hidden button, and click-handled buttons like the
         menu tiles never fire). So: arm on pointerdown, close
         80ms after pointerup, with a fallback timer. The event is
         never stopped — the game's handlers still run. */
      var navCloseArmed = false;
      sheet.addEventListener("pointerdown", function (ev) {
        var t = ev.target && ev.target.closest ? ev.target.closest(NAVSEL) : null;
        if (!t || navCloseArmed) return;
        navCloseArmed = true;
        var done = false;
        var finish = function () {
          if (done) return;
          done = true;
          navCloseArmed = false;
          document.removeEventListener("pointerup", onUp, true);
          /* a grid drag that started on this very button must not
             close the panel — neither when the finger lifts nor
             via this 1500ms fallback while the drag is still
             running (rev6) */
          if (Date.now() < suppressNavUntil || (drag && drag.active)) return;
          setOpen(false);
        };
        var onUp = function () { setTimeout(finish, 80); };
        document.addEventListener("pointerup", onUp, true);
        setTimeout(finish, 1500);
      }, true);
    }
    if (!grid) {
      grid = document.createElement("div");
      grid.id = "minhudGrid";
      sheet.appendChild(grid);
      /* drag-to-rearrange (rev6): the pointerdown is taken in
         the capture phase so it can be held back from the one
         grid item that activates on pointerdown (#bKhinhCong)
         until the gesture proves to be a tap; click-activated
         items never see it anyway. The click suppressor eats
         the one click a finished drag still produces, so a drag
         never fires the button it started on. */
      grid.addEventListener("pointerdown", dragDown, true);
      grid.addEventListener("click", function (ev) {
        if (Date.now() < suppressClickUntil) {
          suppressClickUntil = 0;
          ev.stopPropagation();
          ev.preventDefault();
        }
      }, true);
      grid.addEventListener("dragstart", function (ev) { ev.preventDefault(); });
    }
    if (!trkWrap) {
      trkWrap = document.createElement("div");
      trkWrap.id = "minhudTrk";
      sheet.appendChild(trkWrap);
    }
    if (!autoWrap) {
      autoWrap = document.createElement("div");
      autoWrap.id = "minhudAuto";
      document.body.appendChild(autoWrap);
    }
    if (!potWrap) {
      potWrap = document.createElement("div");
      potWrap.id = "minhudPots";
      document.body.appendChild(potWrap);
      /* The potion picker modal opens on the arrow's pointerdown.
         If the press is still held when the modal paints (slow
         taps), the release click retargets to the fullscreen
         modal backdrop and the game's backdrop handler closes
         the picker instantly. Swallow that one retargeted click:
         the first #modal-targeted click within 700ms of a dock
         arrow pointerdown. The modal's own close button is a
         child of #modal, never the target itself, and later
         backdrop taps still close as stock. */
      var pkTapAt = 0;
      potWrap.addEventListener("pointerdown", function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest(".pk")) pkTapAt = Date.now();
      }, true);
      document.addEventListener("click", function (ev) {
        if (pkTapAt && Date.now() - pkTapAt < 700 && ev.target && ev.target.id === "modal") {
          pkTapAt = 0;
          ev.stopPropagation();
          ev.preventDefault();
        }
      }, true);
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "minhudBtn";
      btn.type = "button";
      btn.title = "Bảng điều khiển";
      btn.textContent = isOpen() ? "✕" : "☰";
      document.body.appendChild(btn);
      btn.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        setOpen(!isOpen());
      });
    }
  }

  function inSheet(el) { return !!el && sheet && sheet.contains(el); }
  function inDock(el) { return !!el && potWrap && potWrap.contains(el); }

  /* Adopt one id-bearing container: prefer the game's live copy
     (outside the sheet) when duplicates exist, drop stale copies,
     move the keeper into the sheet. The icon-source containers
     (u20r/u20rc/u20side/u20menu) are parked: they stay in the
     sheet as hidden button sources (their buttons live in the
     grid); topCtl/townBar stay visible as their own rows. */
  function adoptId(id) {
    var els = document.querySelectorAll("#" + id);
    if (!els.length) return;
    var keeper = null, i, el;
    for (i = 0; i < els.length; i++) { if (!inSheet(els[i])) { keeper = els[i]; break; } }
    if (!keeper) keeper = els[0];
    for (i = 0; i < els.length; i++) {
      if (els[i] !== keeper && els[i].parentNode) els[i].parentNode.removeChild(els[i]);
    }
    if (!inSheet(keeper)) sheet.appendChild(keeper);
    var parked = id !== "topCtl" && id !== "townBar";
    if (parked && !keeper.classList.contains("mh-park")) keeper.classList.add("mh-park");
    if (!parked && keeper.classList.contains("mh-park")) keeper.classList.remove("mh-park");
  }

  /* Sheet order: topCtl, townBar, grid, tracker block, then the
     parked sources (invisible, order-free). Re-append the four
     visible parts in sequence only when their relative order is
     wrong, so the common case costs no DOM churn. */
  function ensureSheetOrder() {
    var want = [document.getElementById("topCtl"), document.getElementById("townBar"), grid, trkWrap];
    var seq = [];
    for (var i = 0; i < sheet.children.length; i++) {
      if (want.indexOf(sheet.children[i]) >= 0) seq.push(sheet.children[i]);
    }
    var ok = seq.length === want.length;
    if (ok) for (var j = 0; j < want.length; j++) if (seq[j] !== want[j]) { ok = false; break; }
    if (ok) return;
    for (var k = 0; k < want.length; k++) if (want[k]) sheet.appendChild(want[k]);
  }

  /* ---------- the icon grid ---------- */
  function srcOrder(src) {
    for (var i = 0; i < GSRC.length; i++) if (GSRC[i].id === src) return i;
    return src === "kc" ? 2.5 : 9;
  }
  function keyFor(el, src) {
    if (el.id) return "id:" + el.id;
    var u = el.getAttribute && el.getAttribute("data-u");
    if (u) return "u:" + src + ":" + u;
    return "t:" + src + ":" + (el.className || "") + ":" + (el.textContent || "").trim();
  }
  function gridItemByKey(key) {
    var kids = grid.children;
    for (var i = 0; i < kids.length; i++) if (kids[i].dataset.mhkey === key) return kids[i];
    return null;
  }
  /* Move one live button into the grid. A fresh copy (the game
     rebuilt its container) replaces the stale grid copy of the
     same key; the keeper is the one still in the source. */
  function adoptGridBtn(el, src) {
    var key = keyFor(el, src);
    var old = gridItemByKey(key);
    if (old === el) return;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    el.dataset.mhsrc = src;
    el.dataset.mhkey = key;
    grid.appendChild(el);
  }
  function adoptGridSrc(g) {
    var c = document.getElementById(g.id);
    if (!c || grid.contains(c)) return;
    var els = c.querySelectorAll(g.sel);
    for (var i = 0; i < els.length; i++) {
      if (!grid.contains(els[i])) adoptGridBtn(els[i], g.id);
    }
  }
  /* Khinh-cong (v9): the real node STAYS in #pad — the
     cluster's corner button is the stock node restyled by
     minhud.css. This only dedupes (a game rebuild can leave a
     stale copy behind) and re-homes the keeper into #pad if
     anything ever moved it out; it is never a grid cell now,
     so any grid bookkeeping on it is stripped. */
  function adoptKC() {
    var els = document.querySelectorAll("#bKhinhCong");
    if (!els.length) return;
    var pad = document.getElementById("pad");
    var keeper = null, i;
    for (i = 0; i < els.length; i++) { if (pad && pad.contains(els[i])) { keeper = els[i]; break; } }
    if (!keeper) keeper = els[0];
    for (i = 0; i < els.length; i++) {
      if (els[i] !== keeper && els[i].parentNode) els[i].parentNode.removeChild(els[i]);
    }
    if (pad && !pad.contains(keeper)) pad.appendChild(keeper);
    if (keeper.dataset) { delete keeper.dataset.mhkey; delete keeper.dataset.mhsrc; }
  }
  /* Keep the grid in the player's saved order (rev6; canonical
     source order for items the save doesn't know yet) and mirror
     each source container's zone-hidden state onto its items.
     Only touches the DOM when something is off. Never runs
     while a drag gesture is alive — the drag owns the grid
     until the finger lifts. */
  function syncGrid() {
    if (drag) return;
    var kids = Array.prototype.slice.call(grid.children);
    var sorted = kids.slice().sort(function (a, b) {
      return orderRank(a) - orderRank(b);
    });
    var same = sorted.length === kids.length;
    if (same) for (var i = 0; i < kids.length; i++) if (sorted[i] !== kids[i]) { same = false; break; }
    if (!same) for (var j = 0; j < sorted.length; j++) grid.appendChild(sorted[j]);
    for (var k = 0; k < kids.length; k++) {
      var src = kids[k].dataset.mhsrc;
      var c = src && src !== "kc" ? document.getElementById(src) : null;
      var off = !!c && c.classList.contains("hidden");
      if (kids[k].classList.contains("mh-off") !== off) kids[k].classList.toggle("mh-off", off);
    }
  }

  /* ---------- drag-to-rearrange (rev6) ----------
     Press a cell and move past the slop (10px) and the press
     becomes a drag: the cell lifts and follows the finger
     (inline transform, compensated in its own zoom units so
     sprite cells track 1:1), the other cells FLIP-animate to
     the sides as the insertion point moves, and on release
     the new order persists (persistOrder). A press that never
     crosses the slop is a tap: click items fire their natural
     click untouched; #bKhinhCong — the one pointerdown item —
     gets its held-back pointerdown re-fired on release. */
  var DRAG_SLOP = 10;
  function dragCellOf(node) {
    var n = node;
    while (n && n.parentNode !== grid) n = n.parentNode;
    return n || null;
  }
  function dragDown(ev) {
    if (refiring) return;
    if (drag || !isOpen()) return;
    if (ev.button !== undefined && ev.button !== 0) return;
    var cell = ev.target ? dragCellOf(ev.target) : null;
    if (!cell || cell.classList.contains("mh-off")) return;
    ev.stopPropagation();
    drag = {
      el: cell, pid: ev.pointerId,
      sx: ev.clientX, sy: ev.clientY, lx: ev.clientX, ly: ev.clientY,
      tx: 0, ty: 0, zoom: 1, active: false
    };
  }
  function dragApply() {
    drag.el.style.transform = "translate(" + drag.tx + "px," + drag.ty + "px)";
  }
  function dragStart() {
    var z = parseFloat(getComputedStyle(drag.el).zoom);
    drag.zoom = isNaN(z) || !z ? 1 : z;
    drag.active = true;
    drag.el.classList.add("mh-drag");
    grid.classList.add("mh-dragging");
  }
  function visCells() {
    var out = [];
    for (var i = 0; i < grid.children.length; i++) {
      var c = grid.children[i];
      if (c !== drag.el && !c.classList.contains("mh-off")) out.push(c);
    }
    return out;
  }
  /* The dragged item's FINAL index for a pointer position (the
     insertion index into the drag-excluded list is the same
     number — the item lands exactly there). A pointer inside a
     cell means "take that cell's place": the cell's index
     counting the dragged item itself, so dropping on the cell
     right after the dragged one swaps them. Otherwise the row
     band the pointer is in, then the first cell in that row
     whose centre is right of the pointer. */
  function dragTargetIndex(x, y) {
    var kids = [], i, c, r;
    for (i = 0; i < grid.children.length; i++) {
      c = grid.children[i];
      if (!c.classList.contains("mh-off")) kids.push(c);
    }
    for (i = 0; i < kids.length; i++) {
      if (kids[i] === drag.el) continue;
      r = kids[i].getBoundingClientRect();
      if (x >= r.left && x < r.right && y >= r.top && y < r.bottom) return i;
    }
    var cells = visCells(), rows = [];
    for (i = 0; i < cells.length; i++) {
      r = cells[i].getBoundingClientRect();
      var last = rows[rows.length - 1];
      if (!last || Math.abs(last.top - r.top) > 4) rows.push({ top: r.top, bottom: r.bottom, items: [] });
      rows[rows.length - 1].items.push({ idx: i, cx: r.left + r.width / 2 });
    }
    if (!rows.length) return 0;
    for (var ri = 0; ri < rows.length; ri++) {
      var row = rows[ri];
      if (y < row.bottom || ri === rows.length - 1) {
        for (var j = 0; j < row.items.length; j++) if (x < row.items[j].cx) return row.items[j].idx;
        return row.items[row.items.length - 1].idx + 1;
      }
    }
    return cells.length;
  }
  function dragReorder(idx) {
    var cells = visCells();
    var ref = idx < cells.length ? cells[idx] : null;
    if (ref === drag.el) return;
    /* no-op when the dragged cell already sits at idx */
    var sibs = [], i, c;
    for (i = 0; i < grid.children.length; i++) {
      c = grid.children[i];
      if (!c.classList.contains("mh-off")) sibs.push(c);
    }
    var cur = sibs.indexOf(drag.el);
    if (idx === cur) return;
    for (i = 0; i < sibs.length; i++) {
      var anims = sibs[i].getAnimations ? sibs[i].getAnimations() : [];
      for (var a = 0; a < anims.length; a++) anims[a].cancel();
    }
    var before = {}, order = [];
    for (i = 0; i < sibs.length; i++) { order.push(sibs[i]); before[sibs[i].dataset.mhkey] = sibs[i].getBoundingClientRect(); }
    var dBefore = drag.el.getBoundingClientRect();
    if (ref) grid.insertBefore(drag.el, ref); else grid.appendChild(drag.el);
    var dAfter = drag.el.getBoundingClientRect();
    drag.tx += (dBefore.left - dAfter.left) / drag.zoom;
    drag.ty += (dBefore.top - dAfter.top) / drag.zoom;
    dragApply();
    for (i = 0; i < order.length; i++) {
      var s = order[i];
      if (s === drag.el) continue;
      var b = before[s.dataset.mhkey], n = s.getBoundingClientRect();
      var dx = b.left - n.left, dy = b.top - n.top;
      if (!dx && !dy) continue;
      var z = parseFloat(getComputedStyle(s).zoom);
      if (isNaN(z) || !z) z = 1;
      try {
        s.animate([
          { transform: "translate(" + (dx / z) + "px," + (dy / z) + "px)" },
          { transform: "translate(0px,0px)" }
        ], { duration: 160, easing: "ease-out" });
      } catch (e) {}
    }
  }
  function dragMove(ev) {
    if (!drag || ev.pointerId !== drag.pid) return;
    if (!drag.active) {
      var dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
      if (dx * dx + dy * dy < DRAG_SLOP * DRAG_SLOP) return;
      dragStart();
      drag.tx = dx / drag.zoom;
      drag.ty = dy / drag.zoom;
    } else {
      drag.tx += (ev.clientX - drag.lx) / drag.zoom;
      drag.ty += (ev.clientY - drag.ly) / drag.zoom;
    }
    drag.lx = ev.clientX;
    drag.ly = ev.clientY;
    dragApply();
    if (ev.cancelable) ev.preventDefault();
    dragReorder(dragTargetIndex(ev.clientX, ev.clientY));
  }
  function dragUp(ev) {
    if (!drag || ev.pointerId !== drag.pid) return;
    var d = drag;
    drag = null;
    if (d.active) {
      /* settle: sibling FLIP animations may have left the last
         move's geometry mid-flight — cancel them and take one
         final reading at the release point before persisting */
      drag = d;
      for (var i = 0; i < grid.children.length; i++) {
        var anims = grid.children[i].getAnimations ? grid.children[i].getAnimations() : [];
        for (var a = 0; a < anims.length; a++) anims[a].cancel();
      }
      dragReorder(dragTargetIndex(d.lx, d.ly));
      drag = null;
      d.el.classList.remove("mh-drag");
      d.el.style.transform = "";
      grid.classList.remove("mh-dragging");
      suppressClickUntil = Date.now() + 700;
      suppressNavUntil = Date.now() + 1600;
      persistOrder();
    } else if (ev.type !== "pointercancel" && d.el.id === "bKhinhCong") {
      try {
        refiring = true;
        d.el.dispatchEvent(new PointerEvent("pointerdown", {
          bubbles: true, cancelable: true, pointerId: ev.pointerId,
          pointerType: ev.pointerType || "touch", isPrimary: true, pressure: 0.5,
          clientX: d.sx, clientY: d.sy, button: 0, buttons: 1
        }));
        refiring = false;
      } catch (e) { refiring = false; }
    }
  }
  window.addEventListener("pointermove", dragMove, { passive: false });
  window.addEventListener("pointerup", dragUp, true);
  window.addEventListener("pointercancel", dragUp, true);

  /* The quest tracker is a text block, not a grid cell: it lives
     in #minhudTrk, a full-width block under the grid, with its
     native header-tap collapse working in place. */
  function adoptTracker() {
    var els = document.querySelectorAll("#u20trk");
    if (!els.length) return;
    var keeper = null, i;
    for (i = 0; i < els.length; i++) { if (!trkWrap.contains(els[i])) { keeper = els[i]; break; } }
    if (!keeper) keeper = els[0];
    for (i = 0; i < els.length; i++) {
      if (els[i] !== keeper && els[i].parentNode) els[i].parentNode.removeChild(els[i]);
    }
    if (!trkWrap.contains(keeper)) trkWrap.appendChild(keeper);
  }

  /* The potion row leaves #pad for the #minhudPots dock under the
     minimap (not the sheet): same move-not-clone adoption, same
     duplicate resolution (prefer the live copy still inside #pad). */
  function adoptPots() {
    var padRow = null;
    var pot = document.querySelector("#pad .pbtn.pot");
    if (pot) { var hb = pot.closest(".hb"); if (hb && !inDock(hb)) padRow = hb; }
    var dockRow = potWrap ? potWrap.querySelector(".hb") : null;
    if (padRow && potWrap) {
      if (dockRow && dockRow !== padRow && dockRow.parentNode) dockRow.parentNode.removeChild(dockRow);
      potWrap.appendChild(padRow);
    }
  }

  function adoptCtrl() {
    var els = document.querySelectorAll("#ctrlBtn");
    if (!els.length) return;
    var keeper = null, i;
    for (i = 0; i < els.length; i++) { if (els[i].closest("#topCtl")) { keeper = els[i]; break; } }
    if (!keeper) {
      for (i = 0; i < els.length; i++) { if (autoWrap && autoWrap.contains(els[i])) { keeper = els[i]; break; } }
    }
    if (!keeper) keeper = els[0];
    for (i = 0; i < els.length; i++) {
      if (els[i] !== keeper && els[i].parentNode) els[i].parentNode.removeChild(els[i]);
    }
    if (autoWrap && !autoWrap.contains(keeper)) autoWrap.appendChild(keeper);
  }

  function adopt() {
    if (!sheet) return;
    for (var i = 0; i < ORDER.length; i++) adoptId(ORDER[i]);
    if (!drag) {
      for (var j = 0; j < GSRC.length; j++) adoptGridSrc(GSRC[j]);
      adoptKC();
      syncGrid();
    }
    adoptTracker();
    ensureSheetOrder();
    adoptPots();
    adoptCtrl();
    fixSkPick();
    syncPickUi();
  }

  /* Collapsed-log pill width: the game pins #u20log to ~435px with
     an inline !important width from its own layout sync, which CSS
     cannot override — and the sync re-fires on layout events (zone
     changes, new log lines), so a polling override loses races.
     Instead a MutationObserver on the element's style attribute
     re-imposes the 52px pill width in the same frame whenever the
     game rewrites it while collapsed. The game's own value is
     tracked (including writes that arrive while collapsed) and
     handed back verbatim on expand, so the full log is untouched. */
  var logW = { ours: false, saved: null, observed: false };
  function imposeLogPill(el) {
    var cur = el.style.getPropertyValue("width");
    if (cur && cur !== "52px") logW.saved = cur;
    logW.ours = true;
    if (cur !== "52px") el.style.setProperty("width", "52px", "important");
  }
  function syncLogWidth() {
    var el = document.getElementById("u20log");
    if (!el || !document.body) return;
    if (!logW.observed) {
      logW.observed = true;
      new MutationObserver(function () {
        if (document.body.classList.contains("u20logoff")) imposeLogPill(el);
      }).observe(el, { attributes: true, attributeFilter: ["style"] });
    }
    var off = document.body.classList.contains("u20logoff");
    var cur = el.style.getPropertyValue("width");
    if (off) {
      imposeLogPill(el);
    } else if (logW.ours) {
      if (logW.saved) el.style.setProperty("width", logW.saved, "important");
      else el.style.removeProperty("width");
      logW.ours = false;
    } else if (cur) {
      logW.saved = cur;
    }
  }

  /* v9: the Auto pill and the panel button have FIXED
     stylesheet positions (top-right, flush — minhud.css §3);
     nothing is anchored to #hud any more, so there is no
     position to sync. The stub stays because the guard tick
     and the resize handler call it (the resize handler also
     re-runs fixSkPick). */
  function syncAutoPos() {}

  window.addEventListener("resize", function () { syncAutoPos(); fixSkPick(); });

  /* The stock skill picker (#skPick, child of #battle) positions
     itself from the stock pad's geometry; in the cluster layout
     that math lands it off-screen. Shift it over the cluster with
     a transform: horizontally centred on the slot button that
     opened it (dataset.i), clamped to the viewport; vertically
     just above the pad. The correction is computed from the live
     rect (which already includes any previous transform), so it
     is self-correcting and idempotent; the game's left/bottom
     and handlers are untouched. A MutationObserver applies it
     the moment the picker is added; the guard tick re-checks. */
  function main150Ids() {
    /* v51 (Thanh 19:24: "Để 2 chiêu 150 thôi"): exactly the sect's
       first two tier-150 trấn phái skills. */
    var ids = [];
    if (typeof SK === "undefined" || !SK || typeof S === "undefined" || !S || !S.fac) return ids;
    for (var k in SK) {
      var d = SK[k];
      if (d && d.tier === 150 && d.f === S.fac) ids.push(+k);
    }
    ids.sort(function (a, b) { return a - b; });
    return ids.slice(0, 2);
  }
  function pruneSkPick(p) {
    /* v52 (Thanh 20:10: "Nút chọn chiêu vẫn còn nhiều chiêu lắm"):
       EVERY slot's picker (F1-F4, any dataset.i) = ONLY the sect's
       2 tier-150 skills. v51 pruned slot 0 only; the sub-slot
       pickers still listed every learned attack. */
    if (!p) return;
    if (typeof SK === "undefined" || !SK) return;
    var keep = main150Ids();
    var rows = p.querySelectorAll("button.spk[data-ss]");
    for (var j = 0; j < rows.length; j++) {
      var id = +rows[j].getAttribute("data-ss");
      var d = SK[id];
      if (!d) continue; // clear-slot entry — stock, keep
      if (keep.indexOf(id) < 0) rows[j].style.display = "none";
    }
  }
  function fixSkPick() {
    var p = document.getElementById("skPick");
    if (!p) return;
    pruneSkPick(p);
    /* Measure the picker's GAME-given position: clear our own
       transform first, or the rect already includes it and the
       next pass would compute a zero delta and wipe the shift
       (the correction oscillated on the guard tick before this
       was measured untransformed). All in one synchronous block,
       so no frame is ever painted in the cleared state. */
    var prev = p.style.transform;
    if (prev) p.style.transform = "";
    var r = p.getBoundingClientRect();
    if (!r || r.width < 1) { p.style.transform = prev; return; }
    var vw = window.innerWidth || r.right;
    var pad = document.getElementById("pad");
    var padR = pad ? pad.getBoundingClientRect() : null;
    var i = p.dataset ? p.dataset.i : null;
    var btn = (i !== null && i !== undefined && i !== "")
      ? document.querySelector('#pad .sk[data-i="' + i + '"]') : null;
    var cx = btn ? (btn.getBoundingClientRect().left + btn.getBoundingClientRect().width / 2)
                 : (padR ? padR.left + padR.width / 2 : vw - r.width / 2 - 8);
    var wantX = Math.min(Math.max(cx - r.width / 2, 4), Math.max(4, vw - r.width - 4));
    var wantTop = (padR ? padR.top : window.innerHeight - 220) - 6 - r.height;
    if (wantTop < 4) wantTop = 4;
    var dx = Math.round(wantX - r.left);
    var dy = Math.round(wantTop - r.top);
    var t = (dx || dy) ? "translate(" + dx + "px," + dy + "px)" : "";
    if (p.style.transform !== t) p.style.transform = t;
  }
  var pickMoAt = 0;
  var pickMo = new MutationObserver(function () {
    /* v61 perf: observer subtree kich theo moi thay doi DOM (HUD
       cap nhat lien tuc) — chi xu ly khi co skPick hoac 4 lan/giay */
    var pk = document.getElementById("skPick");
    if (pk) { pruneSkPick(pk); requestAnimationFrame(fixSkPick); syncPickUi(); return; }
    var now = Date.now();
    if (now - pickMoAt < 250) return;
    pickMoAt = now;
    syncPickUi();
  });

  /* While the skill picker is open it must own the top-right:
     it renders inside #battle's stacking context, which sits
     below the body-level potion dock, so the dock's buttons
     would otherwise cover (and swallow taps meant for) the
     picker's right-hand entries — measured in verification:
     elementFromPoint over the slot-1 picker's last entries
     returned the dock's cooldown overlay. Hide the dock for
     the picker's short lifetime; it returns the moment the
     picker closes. */
  function syncPickUi() {
    if (!potWrap) return;
    var want = document.getElementById("skPick") ? "hidden" : "";
    if (potWrap.style.visibility !== want) potWrap.style.visibility = want;
  }

  // Panel closes itself whenever a game window opens by any route.
  var mo = new MutationObserver(function () {
    if (document.body.classList.contains("u20win") && isOpen()) setOpen(false);
  });

  var started = false;
  var iv = setInterval(function () {
    try {
      if (!document.body) return;
      build();
      if (!started) {
        started = true;
        if (storedOpen()) document.body.classList.add("minhud-open");
        if (btn) btn.textContent = isOpen() ? "✕" : "☰";
        mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
        pickMo.observe(document.body, { childList: true, subtree: true });
      }
      var on = inWorld();
      document.body.classList.toggle("minhud-on", on);
      if (on) adopt();
      syncLogWidth();
      syncAutoPos();
      if (btn) { var g = isOpen() ? "✕" : "☰"; if (btn.textContent !== g) btn.textContent = g; }
    } catch (e) {}
  }, 400);

  /* ================= v9 additions =================
   * (see the header, point 6 — top row, tier-90 default,
   * Thổ Địa Phù surface button, fit-to-screen helpers) */

  /* ---------- the top row: 7 function slots ---------- */
  var TOP_SLOTS = [
    { k: "char",  label: "Nhân vật",   icon: "img/minhud/char.png",  iconOn: "img/minhud/char_on.png",  sel: '.u20mi[data-u="char"]' },
    { k: "inv",   label: "Hành trang", icon: "img/minhud/inv.png",   iconOn: "img/minhud/inv_on.png",   sel: '.u20mi[data-u="inv"]' },
    { k: "skill", label: "Võ công",    icon: "img/minhud/skill.png", iconOn: "img/minhud/skill_on.png", sel: '.u20mi[data-u="skill"]' },
    { k: "quest", label: "Nhiệm vụ",   icon: "img/minhud/quest.png", iconOn: "img/minhud/quest_on.png", sel: '.u20mi[data-u="quest"]' },
    { k: "act",   label: "Hoạt động",  glyph: "\uD83C\uDFEF", sel: "#u20act" },
    { k: "guild", label: "Bang Hội",   glyph: "⚜", sel: "#ghBtn" },
    { k: "more",  label: "Cài đặt",    icon: "img/minhud/more.png",  iconOn: "img/minhud/more_on.png",  sel: '.u20mi[data-u="more"]' },
    { k: "ktc",   label: "Kỳ Trân Các", text: "KTC", sel: "#u20ktc" }
  ];
  var topBar = null;
  function topTarget(slot) {
    try { return document.querySelector(slot.sel); } catch (e) { return null; }
  }
  function buildTop() {
    var old = document.getElementById("minhudTop");
    if (old) { topBar = old; return; }
    topBar = document.createElement("div");
    topBar.id = "minhudTop";
    TOP_SLOTS.forEach(function (slot) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mtslot";
      b.dataset.k = slot.k;
      b.title = slot.label;
      var ic = document.createElement("span");
      ic.className = "ic";
      if (slot.icon) ic.style.backgroundImage = "url(" + slot.icon + ")";
      if (slot.glyph) ic.textContent = slot.glyph;
      if (slot.text) { ic.classList.add("vtext"); ic.innerHTML = slot.text.split("").join("<br>"); }
      var lb = document.createElement("span");
      lb.className = "lb";
      lb.textContent = slot.label;
      if (slot.text) lb.style.display = "none";
      var dt = document.createElement("span");
      dt.className = "dt";
      b.appendChild(ic); b.appendChild(lb); b.appendChild(dt);
      b.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var t = topTarget(slot);
        if (t) { try { t.click(); } catch (e) {} }
      });
      topBar.appendChild(b);
    });
    document.body.appendChild(topBar);
  }
  function syncTopDots() {
    if (!topBar) return;
    var kids = topBar.children;
    for (var i = 0; i < TOP_SLOTS.length && i < kids.length; i++) {
      var slot = TOP_SLOTS[i];
      var t = topTarget(slot);
      var d = t ? t.querySelector(".dot") : null;
      var on = !!d && d.classList.contains("on");
      var mine = kids[i].querySelector(".dt");
      if (mine && mine.classList.contains("on") !== on) mine.classList.toggle("on", on);
      /* single-icon state swap: the game's tile switches its
       * strip to the third frame while it carries .on — mirror
       * that with the _on crop of the same single-frame art. */
      if (slot.icon && slot.iconOn) {
        var want = (t && t.classList.contains("on")) ? slot.iconOn : slot.icon;
        var ic = kids[i].querySelector(".ic");
        if (ic && ic.dataset.cur !== want) {
          ic.dataset.cur = want;
          ic.style.backgroundImage = "url(" + want + ")";
        }
      }
    }
  }

  /* ---------- big slot: chiêu chính tự theo đồ (v52) ----------
     Thanh 20:12: "Mình mặc đồ ngoại công thì chiêu chính là
     ngoại. Còn nội chiêu chính là nội. Khỏi chọn luôn" — no
     picker at all. Main slot auto-follows the equipped gear:
     the sect's nội tier-150 when the set favours nội, ngoại
     tier-150 when it favours ngoại. Gear favour is read from
     calc().skillBonus (the set's own skill bonus for each of
     the two skills — e.g. Mãnh Long boosts the nội skill,
     Phá Lỗ the ngoại one); ties fall back to delivered tot,
     then keep current. Re-checked when equipment changes. */
  function main150Pair() {
    var pair = { noi: 0, ngoai: 0 };
    if (typeof SK === "undefined" || !SK || typeof S === "undefined" || !S || !S.fac) return pair;
    var ids = [];
    for (var k in SK) {
      var d = SK[k];
      if (d && d.tier === 150 && d.f === S.fac) ids.push(+k);
    }
    ids.sort(function (a, b) { return a - b; });
    for (var i = 0; i < ids.length; i++) {
      var prop = String(SK[ids[i]].prop || "");
      if (!pair.noi && prop.indexOf("nội") >= 0) pair.noi = ids[i];
      if (!pair.ngoai && prop.indexOf("ngoại") >= 0) pair.ngoai = ids[i];
    }
    if (!pair.noi && ids.length) pair.noi = ids[0];
    if (!pair.ngoai && ids.length > 1) pair.ngoai = ids[1];
    return pair;
  }
  var lastEqSig = "";
  var lastMainCheck = 0;
  function applyBigSlotDefault() {
    if (typeof S === "undefined" || !S || !S.fac || !S.eq) return;
    if (typeof SK === "undefined" || typeof assignSlot !== "function") return;
    /* picker off: "Khỏi chọn luôn" */
    if (typeof window.skSlotModal === "function" && !window.skSlotModal.__mhOff) {
      var off = function () {};
      off.__mhOff = true;
      try { window.skSlotModal = off; } catch (e) {}
    }
    var sig = "";
    for (var slot in S.eq) { var it = S.eq[slot]; sig += slot + ":" + (it ? (it.uid || it.n || "") : "") + ";"; }
    sig += "|" + S.fac;
    var nowMs = Date.now();
    if (sig === lastEqSig && nowMs - lastMainCheck < 5000) return;
    lastMainCheck = nowMs;
    var pair = main150Pair();
    if (!pair.noi) return;
    var learned = function (id) { return id && (((S.sk || {})[id] | 0) > 0 || (S.bkOk || {})[id]); };
    var want = 0;
    try {
      var P = (typeof calc === "function") ? calc() : null;
      /* Delivered damage of the two skills under the CURRENT gear
         is the favour signal (skillBonus alone misleads after
         Bạch Kim conversion: Phá Lỗ BK sb favours nội while its
         ngoại skill actually hits harder). */
      var tn = 0, tx = 0;
      if (P && P.actives) {
        for (var i = 0; i < P.actives.length; i++) {
          if (P.actives[i].id === pair.noi) tn = P.actives[i].tot || 0;
          if (P.actives[i].id === pair.ngoai) tx = P.actives[i].tot || 0;
        }
      }
      if (tn !== tx) want = tn > tx ? pair.noi : pair.ngoai;
      else {
        var sb = (P && P.skillBonus) || {};
        var bn = sb[pair.noi] || 0, bx = pair.ngoai ? (sb[pair.ngoai] || 0) : 0;
        if (bn !== bx) want = bn > bx ? pair.noi : pair.ngoai;
      }
    } catch (e) {}
    var cur = +(S.slots || [])[0] || 0;
    if (!want) want = (cur === pair.noi || cur === pair.ngoai) ? cur : pair.noi;
    /* v52b (Thanh 20:37: "Luôn là chiêu 150 nhe bạn"): main slot
       is ALWAYS the tier-150 (nội/ngoại by gear) — never falls
       back to 90 or any other tier, learned or not. */
    if (!want) want = pair.noi;
    lastEqSig = sig;
    try { window.__mhMain = { pair: pair, want: want, cur: cur }; } catch (e) {}
    if (want && cur !== want) {
      try { assignSlot(0, want); } catch (e) {}
    }
  }

  /* ---------- Thổ Địa Phù surface button ---------- */
  var tpBtn = null;
  function buildTp() {
    var pad = document.getElementById("pad");
    if (!pad) return;
    tpBtn = document.createElement("button");
    tpBtn.id = "minhudTp";
    tpBtn.type = "button";
    tpBtn.setAttribute("aria-label", "Thổ Địa Phù");
    tpBtn.title = "Thổ Địa Phù";
    tpBtn.innerHTML = '<img src="img/ep/ldp.png" alt=""><div class="cd"></div>';
    tpBtn.addEventListener("pointerdown", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      try {
        if (typeof R !== "undefined" && R && R.town) {
          if (typeof backFromTown === "function") backFromTown();
        } else if (typeof goTown === "function") goTown();
      } catch (e) {}
    });
    pad.appendChild(tpBtn);
  }
  function syncTp() {
    if (!tpBtn) return;
    var p = null;
    var real = document.getElementById("bTp");
    if (real) {
      var ep = real.style.getPropertyValue("--p");
      if (ep) p = ep; /* engine-written sweep wins when present */
    }
    if (p === null) {
      var rem = 0;
      try { rem = (typeof R !== "undefined" && R && R.tpCd) || 0; } catch (e) {}
      var pct = Math.max(0, Math.min(1, rem / 20)) * 100; /* TP_CD = 20s */
      p = pct.toFixed(1) + "%";
    }
    if (tpBtn.style.getPropertyValue("--p") !== p) tpBtn.style.setProperty("--p", p);
  }

  /* ---------- fit-to-screen helpers ---------- */
  var bagW = { saved: null };
  function syncWinClass() {
    if (!document.body) return;
    /* Nhân vật: flag the open char window so the CSS can fit it */
    var tc = document.getElementById("t-char");
    var p = document.getElementById("panel");
    var on = document.body.classList.contains("u20win") && !!tc &&
      !tc.classList.contains("hidden") && vis(tc) &&
      !!p && p.getBoundingClientRect().width > 0;
    if (document.body.classList.contains("mhchar") !== on) {
      document.body.classList.toggle("mhchar", on);
    }
    /* Hành trang: the drawer width is pinned by the game with
       an inline !important, so impose the 505px inline, same
       priority, while the bag is open — and hand the game's own
       value back when it closes. */
    var bw = document.getElementById("u2bagw");
    if (bw) {
      if (document.body.classList.contains("u2bagon")) {
        if (bw.style.getPropertyValue("width") !== "505px") {
          if (bagW.saved === null) bagW.saved = bw.style.getPropertyValue("width");
          bw.style.setProperty("width", "505px", "important");
        }
      } else if (bagW.saved !== null) {
        if (bagW.saved) bw.style.setProperty("width", bagW.saved, "important");
        else bw.style.removeProperty("width");
        bagW.saved = null;
      }
    }
  }

  setInterval(function () {
    try {
      syncWinClass();
      if (!inWorld()) return;
      if (!document.getElementById("minhudTop")) buildTop();
      syncTopDots();
      applyBigSlotDefault();
    } catch (e) {}
  }, 600);
  setInterval(function () {
    try {
      if (!inWorld()) return;
      if (!document.getElementById("minhudTp")) buildTp();
      syncTp();
    } catch (e) {}
  }, 300);
})();

/* Võ Lâm Idle mod — quest tracker ("Nhiệm vụ Theo Dấu") collapse state.
 *
 * The game already has a native collapse for the U20 quest tracker:
 * S.u20trkMin + u20TrkDraw() — tapping the tracker's header flips the
 * flag (and saves), and while it is set the tracker renders as just
 * its header bar. u20TrkDraw() keeps being called on quest/boss state
 * changes, so the tracked content stays current behind the header and
 * is fresh the moment the player expands it again.
 *
 * What the stock game does NOT do:
 *  - start collapsed (the panel starts open and covers the right
 *    side of the game view), and
 *  - remember the choice outside the game save.
 *
 * This script adds exactly that, using localStorage as the source of
 * truth (key "vliTrkOpen": "1" = expanded, anything else = collapsed),
 * mirroring the logcollapse.js pattern used for the system log:
 *  1. When the game state first appears, force the stored state
 *     (default: collapsed) via the game's own flag + renderer. For a
 *     few seconds after that, re-assert it in case the game's own
 *     init re-renders over it — but only until the player's first
 *     touch, so a real tap on the header is never reverted.
 *  2. Afterwards, mirror every change of S.u20trkMin (the player
 *     tapping the tracker header flips it natively) into
 *     localStorage, so the choice survives reloads.
 */
(function () {
  var KEY = "vliTrkOpen";
  var applied = false;     // initial state has been forced once
  var userTouched = false; // first real touch ends all re-asserting
  var bootGuardUntil = 0;  // re-assert window right after applying

  function storedOpen() {
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function store(open) {
    try { localStorage.setItem(KEY, open ? "1" : "0"); } catch (e) {}
  }
  function ready() {
    /* S and u20TrkDraw are bare globals of the game bundles (not
       necessarily window.* properties), so probe them with typeof. */
    return typeof S !== "undefined" && !!S &&
           typeof u20TrkDraw === "function";
  }
  function applyState() {
    if (!ready()) return false;
    var wantMin = !storedOpen();
    if (!!S.u20trkMin !== wantMin) {
      S.u20trkMin = wantMin;
      try { u20TrkDraw(); } catch (e) {}
    }
    return true;
  }

  document.addEventListener("pointerdown", function () { userTouched = true; }, true);

  var iv = setInterval(function () {
    if (!applied) {
      if (applyState()) {
        applied = true;
        bootGuardUntil = Date.now() + 6000;
      }
    } else if (!userTouched && Date.now() < bootGuardUntil) {
      applyState(); // game init may still re-render over the forced state
    } else if (ready() && typeof S.u20trkMin !== "undefined") {
      store(!S.u20trkMin); // mirror native header taps
    }
  }, 400);
})();

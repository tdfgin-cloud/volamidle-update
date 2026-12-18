/* Võ Lâm Idle mod — system-log panel collapse state.
 *
 * The game already has a native collapse for the U20 log window:
 * S.u20logOff + u20LogVis() toggles body.u20logoff, which hides #u20lines
 * and leaves the slim #u20ct header bar (with the #u20hide toggle) on
 * screen. The log keeps accumulating in the hidden #u20lines DOM.
 *
 * What the stock game does NOT do:
 *  - start collapsed on a fresh load (it starts expanded and eats a big
 *    chunk of the screen), and
 *  - remember the choice outside the game save.
 *
 * This script adds exactly that, using localStorage as the source of
 * truth (key "vliLogOpen": "1" = expanded, anything else = collapsed):
 *  1. When the log window first appears, force the stored state
 *     (default: collapsed) via the game's own flag + renderer. For a
 *     few seconds after that, re-assert it in case the game's own init
 *     re-renders over it — but only until the player's first touch,
 *     so a real tap on the toggle is never reverted.
 *  2. Afterwards, watch body.u20logoff and mirror every change the
 *     player makes (via the native #u20hide button or the side-menu
 *     toggle) into localStorage, so the choice survives reloads.
 */
(function () {
  var KEY = "vliLogOpen";
  var applied = false;     // initial state has been forced once
  var userTouched = false; // first real touch ends all re-asserting
  var bootGuardUntil = 0;  // re-assert window right after applying

  function storedOpen() {
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function store(open) {
    try { localStorage.setItem(KEY, open ? "1" : "0"); } catch (e) {}
  }
  function isOff() {
    return document.body && document.body.classList.contains("u20logoff");
  }
  function ready() {
    /* S and u20LogVis are bare globals of the game bundles (not
       necessarily window.* properties), so probe them with typeof. */
    return document.getElementById("u20log") &&
           typeof S !== "undefined" && !!S &&
           typeof u20LogVis === "function";
  }
  function applyState() {
    if (!ready()) return false;
    var wantOff = !storedOpen();
    if (!!S.u20logOff !== wantOff) {
      S.u20logOff = wantOff;
      try { u20LogVis(); } catch (e) {}
    } else if (wantOff !== isOff()) {
      try { u20LogVis(); } catch (e) {}
    }
    return true;
  }

  document.addEventListener("pointerdown", function () { userTouched = true; }, true);

  // Mirror player toggles (native buttons flip body.u20logoff) into
  // localStorage.
  var mo = new MutationObserver(function () {
    if (applied && !userTouched && Date.now() < bootGuardUntil) return;
    if (applied) store(!isOff());
  });
  if (document.body) mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });

  var iv = setInterval(function () {
    if (!applied) {
      if (applyState()) {
        applied = true;
        bootGuardUntil = Date.now() + 6000;
      }
    } else if (!userTouched && Date.now() < bootGuardUntil) {
      applyState(); // game init may still re-render over the forced state
    } else {
      clearInterval(iv);
    }
  }, 250);
})();

/* Võ Lâm Idle mod — touch controls graft.
 *
 * Two behaviours, both layered on top of the game's own systems (no
 * bundle edits):
 *
 *  1. Joystick by default. The stock game only shows its virtual
 *     joystick when the saved setting S.joyOn is true, and a fresh
 *     install starts with it unset (mouse/tap-to-move). This script
 *     treats "unset" as ON exactly once: it flips S.joyOn = true,
 *     persists via the game's own save(), and calls the game's own
 *     updateJoyUi()/refreshInputBtn(). A localStorage marker
 *     ("vliJoyDefaulted") records that the default was applied, so if
 *     the player later turns the joystick OFF in the game's settings,
 *     the choice is respected and never overridden. If the game swaps
 *     in a fresh state object whose joyOn is undefined again (new
 *     character), the default is re-applied.
 *
 *  2. Hold-to-cast. Holding a skill button (.pbtn.sk) or the main
 *     skill button (#bMain) re-fires the button's own tap at a steady
 *     interval after a short delay, so casts repeat through the game's
 *     existing cast path — the game's own mana/cooldown rules still
 *     gate every cast. Releasing the button stops the repeat.
 *     Exception: a tap that lands on the slot's ▾ picker arrow never
 *     arms the hold — that tap belongs to the game's skill picker,
 *     and a synthetic re-fire would instantly close the picker via
 *     its own outside-tap closer (found in rev4 verification).
 */
(function () {
  "use strict";
  var MARK = "vliJoyDefaulted";

  /* ---------- 1. joystick default ---------- */
  function marked() {
    try { return localStorage.getItem(MARK) === "1"; } catch (e) { return false; }
  }
  function mark() {
    try { localStorage.setItem(MARK, "1"); } catch (e) {}
  }
  function joyReady() {
    return typeof S !== "undefined" && !!S &&
           typeof save === "function" &&
           typeof updateJoyUi === "function";
  }
  function applyJoyDefault() {
    if (!joyReady()) return false;
    if (S.joyOn === undefined || S.joyOn === null) {
      // Fresh state: default the joystick ON (once per install, and
      // again only if a brand-new state object shows up unset).
      S.joyOn = true;
      try { save(); } catch (e) {}
      mark();
    } else if (!marked()) {
      // First run with an existing save that never had the default
      // applied: respect whatever is stored, just record the marker.
      mark();
    }
    if (S.joyOn) {
      try { updateJoyUi(); } catch (e) {}
      try { if (typeof refreshInputBtn === "function") refreshInputBtn(); } catch (e) {}
    }
    return true;
  }
  var joyIv = setInterval(function () {
    try { applyJoyDefault(); } catch (e) {}
  }, 300);
  setTimeout(function () { clearInterval(joyIv); }, 30000);

  /* Mirror the engine's joystick-show condition into a body class for
     controls.css (see the note there about the theme's tablog rule). */
  function syncJoyClass() {
    try {
      var on = typeof isMobileMode === "function" && isMobileMode() &&
               typeof S !== "undefined" && !!S && !!S.joyOn;
      document.body.classList.toggle("vljoy", !!on);
    } catch (e) {}
  }
  setInterval(syncJoyClass, 500);

  /* ---------- 2. hold-to-cast ---------- */
  var HOLD_DELAY = 380;   // ms before repeating starts
  var HOLD_EVERY = 170;   // ms between repeated casts while held

  function fireTap(btn) {
    var r = btn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var base = { bubbles: true, cancelable: true, clientX: x, clientY: y,
                 pointerId: 987001, pointerType: "touch", isPrimary: true, button: 0 };
    try {
      var pd = new PointerEvent("pointerdown", base); pd.__vlSynth = 1; btn.dispatchEvent(pd);
      var pu = new PointerEvent("pointerup", base); pu.__vlSynth = 1; btn.dispatchEvent(pu);
    } catch (e) {}
    try { btn.click(); } catch (e) {}
  }

  function bindHold(btn) {
    if (!btn || btn.__vlHold) return;
    btn.__vlHold = true;
    var timer = null, intv = null;
    function stop() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (intv) { clearInterval(intv); intv = null; }
    }
    btn.addEventListener("pointerdown", function (e) {
      if (e.__vlSynth) return;
      // A tap on the slot's ▾ arrow belongs to the game's skill
      // picker (skSlotModal): arming the hold timer here would
      // re-fire a synthetic tap ~380ms later, which the picker's
      // own outside-tap closer reads as "tap outside" — the
      // picker vanished a blink after opening and the slot's
      // skill cast instead. Picker taps never start a hold.
      if (e.target && e.target.closest && e.target.closest(".pk")) return;
      stop();
      timer = setTimeout(function () {
        fireTap(btn);
        intv = setInterval(function () { fireTap(btn); }, HOLD_EVERY);
      }, HOLD_DELAY);
    });
    ["pointerup", "pointercancel", "pointerleave", "lostpointercapture"].forEach(function (t) {
      btn.addEventListener(t, function (e) { if (!e.__vlSynth) stop(); });
    });
    // A long-press opens the game's skill picker via contextmenu;
    // any hold repeats still pending would read as outside taps
    // and close it again, so the hold dies here too. (The game's
    // own contextmenu listener still runs — preventDefault only
    // suppresses the browser menu.)
    btn.addEventListener("contextmenu", function (e) { e.preventDefault(); stop(); });
  }

  function bindAll() {
    var nodes = document.querySelectorAll("#pad .pbtn.sk, #bMain");
    for (var i = 0; i < nodes.length; i++) bindHold(nodes[i]);
  }
  bindAll();
  // The game may rebuild pad buttons when skills change; re-scan.
  setInterval(bindAll, 2000);
})();

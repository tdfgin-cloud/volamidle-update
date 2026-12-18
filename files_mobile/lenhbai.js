/* ===== v54: XOA GM (Thanh 2026-12-12: "Mình xóa bỏ GM đi") =====
   Lenh Bai GM bi xoa han: khong bom vat pham, khong panel, khong
   poller. Vat pham Lenh Bai cu trong tui bi go sach khi vao game.
   Mua sam chuyen het sang Ky Tran Cac (bikip.js). Chi giu lai:
   - ap pending save (nhap/khoi phuc) nhu co che cu,
   - nut "Save" trong bang ☰ (#u20r): xuat/nhap/sao luu/khoi phuc. */
(function () {
  'use strict';
  var PKEY = 'lenhbai_pending', BKEY = 'lenhbai_backup';

  /* Ap pending (chi khi save co fac — khong bao gio ap save trang). */
  try {
    var pend = localStorage.getItem(PKEY);
    if (pend) {
      localStorage.removeItem(PKEY);
      var p = JSON.parse(pend);
      if (p && p.key && p.packed) {
        var pst = null;
        try { pst = JSON.parse(JSON.parse(p.packed).d); } catch (e) {}
        if (pst && pst.fac) localStorage.setItem(p.key, p.packed);
      }
    }
  } catch (e) {}

  function gameReady() {
    return typeof window.saveFileText === 'function' && typeof window.unpack === 'function' && typeof window.pack === 'function';
  }
  function liveState() {
    var t = JSON.parse(window.saveFileText());
    var u = window.unpack(t.data);
    if (!u || !u.ok || !u.state) throw new Error('Chưa đọc được save — hãy vào nhân vật trước.');
    return u.state;
  }
  function activeKey(state) {
    var keys = Object.keys(localStorage).filter(function (k) { return /^jxidle(_\d+)?$/.test(k); });
    var best = null, bestLast = -1;
    keys.forEach(function (k) {
      try {
        var u = window.unpack(localStorage.getItem(k));
        if (u && u.ok && u.state && u.state.name === state.name && u.state.fac === state.fac) {
          var l = u.state.last || 0;
          if (l >= bestLast) { bestLast = l; best = k; }
        }
      } catch (e) {}
    });
    return best || 'jxidle';
  }
  function commitState(state) {
    if (!state || !state.fac) return;
    try { state.last = Date.now(); } catch (e) {}
    var packed = window.pack(state);
    var key = activeKey(state);
    try { localStorage.setItem(key, packed); } catch (e) {}
    try { localStorage.setItem(PKEY, JSON.stringify({ key: key, packed: packed })); } catch (e) {}
    location.reload();
  }
  function backupNow() {
    try {
      var st = liveState();
      localStorage.setItem(BKEY, JSON.stringify({ key: activeKey(st), packed: window.pack(st) }));
      return true;
    } catch (e) { return false; }
  }

  /* Go Lenh Bai cu khoi tui (chay toi khi vao duoc nhan vat roi dung). */
  var tries = 0;
  var cleanIv = setInterval(function () {
    tries++;
    try {
      if (typeof S !== 'undefined' && S && S.fac && Array.isArray(S.inv)) {
        var before = S.inv.length;
        S.inv = S.inv.filter(function (it) { return !(it && it.lb); });
        if (S.mats && S.mats.misc && S.mats.misc.lb) delete S.mats.misc.lb;
        if (S.inv.length !== before && typeof save === 'function') save();
        clearInterval(cleanIv);
        return;
      }
    } catch (e) {}
    if (tries > 120) clearInterval(cleanIv);
  }, 1000);

  /* Nut Save trong bang ☰ + modal xuat/nhap/sao luu/khoi phuc. */
  function msg(t) { var e = document.getElementById('svMsg'); if (e) e.textContent = t; }
  function buildModal() {
    if (document.getElementById('svPanel')) return;
    var wrap = document.createElement('div');
    wrap.id = 'svPanel';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:999991;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center';
    wrap.innerHTML =
      '<div style="background:#171310;border:2px solid #c9a227;border-radius:14px;width:min(560px,94vw);max-height:92vh;overflow-y:auto;color:#e8dcc0;padding:14px 16px;font-size:15px">' +
      '<h2 style="margin:0 0 8px;color:#ffd98a;font-size:20px;text-align:center">💾 Save</h2>' +
      '<textarea id="svTxt" style="width:100%;height:110px;background:#0d0b09;color:#e8dcc0;border:1px solid #c9a227;border-radius:8px;padding:8px;box-sizing:border-box"></textarea>' +
      '<div id="svMsg" style="min-height:20px;margin:6px 0;color:#ffd98a"></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
      '<button id="svExport" style="flex:1;min-height:44px">Xuất save</button>' +
      '<button id="svImport" style="flex:1;min-height:44px">Nhập save</button>' +
      '<button id="svBackup" style="flex:1;min-height:44px">Sao lưu</button>' +
      '<button id="svRestore" style="flex:1;min-height:44px">Khôi phục</button>' +
      '<button id="svClose" style="flex:1;min-height:44px">Đóng</button>' +
      '</div></div>';
    document.body.appendChild(wrap);
    document.getElementById('svClose').addEventListener('click', function () { wrap.style.display = 'none'; });
    document.getElementById('svExport').addEventListener('click', function () {
      try { document.getElementById('svTxt').value = window.saveFileText(); msg('Đã xuất save — bấm giữ để sao chép toàn bộ.'); }
      catch (e) { msg('Lỗi: ' + e.message); }
    });
    document.getElementById('svImport').addEventListener('click', function () {
      var txt = (document.getElementById('svTxt').value || '').trim();
      if (!txt) { msg('Chưa có nội dung save để nhập.'); return; }
      try {
        var st = window.parseSaveText(txt);
        if (!st || !st.name) throw new Error('Save không hợp lệ.');
        backupNow(); msg('Đang nhập save… game sẽ tải lại.');
        setTimeout(function () { commitState(st); }, 350);
      } catch (e) { msg('Lỗi nhập save: ' + e.message); }
    });
    document.getElementById('svBackup').addEventListener('click', function () {
      msg(backupNow() ? 'Đã sao lưu save hiện tại.' : 'Chưa có save để sao lưu.');
    });
    document.getElementById('svRestore').addEventListener('click', function () {
      try {
        var b = JSON.parse(localStorage.getItem(BKEY) || 'null');
        if (!b || !b.packed) { msg('Chưa có bản sao lưu nào.'); return; }
        localStorage.setItem(PKEY, JSON.stringify({ key: b.key || 'jxidle', packed: b.packed }));
        msg('Đang khôi phục… game sẽ tải lại.');
        setTimeout(function () { location.reload(); }, 350);
      } catch (e) { msg('Lỗi: ' + e.message); }
    });
  }
  var btnTries = 0;
  var btnIv = setInterval(function () {
    btnTries++;
    try {
      var host = document.getElementById('u20r');
      if (host && !document.getElementById('svBtn')) {
        buildModal();
        var b = document.createElement('button');
        b.id = 'svBtn'; b.className = 'u20rb'; b.textContent = 'Save';
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          document.getElementById('svPanel').style.display = 'flex';
        });
        host.appendChild(b);
        clearInterval(btnIv);
        return;
      }
    } catch (e) {}
    if (btnTries > 180) clearInterval(btnIv);
  }, 1000);
})();

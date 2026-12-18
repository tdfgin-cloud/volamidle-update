/* ===== SỔ SƯU TẦM ĐỒ — album sưu tầm bộ trang bị cho Võ Lâm Idle (bản mod của Thanh) =====
   Yêu cầu của Thanh (2026-12-08, chọn từ thực đơn tính năng): "Sổ sưu tầm
   đồ" — sưu tầm đủ bộ nào là mở thưởng chỉ số vĩnh viễn.

   QUY TẮC (khớp 1-1 với phần tính trong 2.skills_data — patch_album.py):
   - ĐẾM VĨNH VIỄN (Thanh chốt 2026-12-08: "Đủ bộ là tính. Dù có bán đi
     vẫn tính"): album ghi lại độ phủ TỐT NHẤT TỪNG ĐẠT của mỗi bộ trong
     S.album.best. Bộ nào từng đủ là ĐỦ LUÔN — bán/hủy hết đồ vẫn giữ ✓
     và giữ thưởng. Tiến độ từng bộ cũng là số tốt nhất từng đạt, không
     tụt khi bán bớt.
   - Độ phủ tính từ món trong túi (S.inv) + đang mặc (S.eq): mỗi Ô đồ bộ
     đó có tính 1, riêng ô nhẫn tính 2 khi bộ có từ 2 nhẫn trở lên (đúng
     số setMaxCountable của game). Biến thể tên cùng một ô là lựa chọn
     thay thế, không phải món thêm phải sưu tầm. Đồ của bot không tính.
     Đồ GM cấp là đồ thật nên tính bình thường. Việc ghi nhận xảy ra mỗi
     lần calc của nhân vật (albumScan trong skills_data) — đủ bộ trong
     một khoảnh khắc cũng được ghi.
   - Thưởng theo số bộ ĐÃ TỪNG đủ (tính trực tiếp trong calc của game):
     bộ Hoàng Kim +0.3% sát thương và +0.3% sinh lực tối đa; bộ Bạch Kim
     +0.6% cả hai; tổng cộng tối đa +30%. Phần sinh lực qua lifemax_p,
     phần sát thương qua dmgMul — hiện rõ trong Lực tay (R.P.main.tot)
     và thanh máu.
   - Tiến độ lưu ở S.album {g, p, pts, best} do albumScan trong
     skills_data duy trì mỗi lần calc của nhân vật; save cũ không có
     trường này vẫn mở bình thường — lần mở game đầu tiên với bản album,
     đồ đang có sẽ được ghi nhận; đồ từng có mà bán trước khi có album
     thì không truy hồi được.

   GIAO DIỆN: một nút "Sưu Tầm" được bơm vào #u20r (class u20rb như các
   nút gốc) — minhud tự nhận nó vào bảng tổng (☰), KHÔNG thêm nút nào
   trên màn hình chơi. Bấm nút mở sổ: thẻ phái + chọn Hoàng Kim/Bạch Kim
   + lưới bộ 4 cột, 40 bộ/trang, lật trang bằng ◀ ▶ — vừa một màn hình,
   không cuộn. Chỉ nhãn chức năng + số liệu, không chú thích (quy tắc UI
   của Thanh). */
(function () {
  'use strict';

  var SLOT_NAMES = ['weapon', 'weapon', 'armor', 'ring', 'amulet', 'boot', 'belt', 'helm', 'cuff', 'pendant', 'horse', 'mask'];
  var GOLD_PTS = 0.3, PLAT_PTS = 0.6, CAP_PTS = 30;

  function slotOf(d) {
    try { if (typeof DETAIL_SLOT !== 'undefined' && DETAIL_SLOT[d]) return DETAIL_SLOT[d]; } catch (e) {}
    return SLOT_NAMES[d];
  }
  function stripPre(n) { return String(n || '').replace(/^(\[[^\]]*\]\s*)+/, ''); }
  function setNameOf(rows) {
    /* Tên bộ = tiền tố 2 từ xuất hiện nhiều nhất trong các dòng của bộ
       (dòng biến thể có thể bắt đầu bằng tên khác — vd áo biến thể Ngự
       Long của bộ Đồng Cừu — nên không dùng tiền tố chung toàn bộ). */
    var ws = rows.map(function (r) { return stripPre(r.n).split(/\s+/); });
    function best(nw) {
      var cnt = {}, bestK = '', bestN = 0;
      ws.forEach(function (a) {
        if (a.length < nw) return;
        var k = a.slice(0, nw).join(' ');
        cnt[k] = (cnt[k] || 0) + 1;
        if (cnt[k] > bestN) { bestN = cnt[k]; bestK = k; }
      });
      return { k: bestK, n: bestN };
    }
    var b2 = best(2);
    if (b2.k && b2.n * 2 >= rows.length) return b2.k;
    var b1 = best(1);
    if (b1.k) return b1.k;
    return stripPre(rows[0].n);
  }
  function rowFacId(row) {
    var req = (row && row.req) || [];
    for (var i = 0; i < req.length; i++) if (req[i] && req[i][0] === 39) return req[i][1];
    return -1;
  }
  function shortFac(n) {
    var s = String(n || '').replace(/\s+(phái|Giáo|môn)$/, '');
    if (/ Bang$/.test(s) && s.replace(/ Bang$/, '').length >= 4) s = s.replace(/ Bang$/, '');
    return s;
  }
  function fmtPts(p) { return (Math.round(p * 10) / 10).toString().replace('.', ','); }
  /* S là biến lexical toàn cục của game (không phải window.S) — luôn đọc
     qua typeof như lenhbai/bikip vẫn làm. */
  function state() { try { return (typeof S !== 'undefined') ? S : null; } catch (e) { return null; } }

  /* ---------- dữ liệu album (tính lại mỗi lần mở sổ) ---------- */
  var specCache = {};
  function groupSpec(kind, grp) {
    var key = kind + ':' + grp;
    if (specCache[key]) return specCache[key];
    var rows = (window.JX && window.JX.sets && window.JX.sets[kind]) || [];
    var caps = {}, rings = 0;
    rows.forEach(function (r) {
      if (!r || r.grp !== grp) return;
      var sl = slotOf(r.d);
      if (!sl || sl === 'horse' || sl === 'mask') return;
      if (sl === 'ring') rings++;
      caps[sl] = 1;
    });
    if (rings >= 2) caps.ring = 2;
    var total = 0;
    for (var k in caps) total += caps[k];
    var spec = { caps: caps, total: total };
    specCache[key] = spec;
    return spec;
  }
  function buildAlbum() {
    var S = state();
    var owned = {};
    function put(it) {
      if (!it || !it.set) return;
      var sl = slotOf(it.d);
      if (!sl || sl === 'horse' || sl === 'mask') return;
      var k = it.set.kind + ':' + it.set.grp + ':' + sl;
      owned[k] = (owned[k] || 0) + 1;
    }
    ((S && S.inv) || []).forEach(put);
    if (S && S.eq) for (var ek in S.eq) put(S.eq[ek]);
    /* Độ phủ TỪNG ĐẠT TỐT NHẤT do skills_data ghi trong S.album.best —
       sổ hiển thị max(đang có, đã từng có) cho khớp phần tính thưởng. */
    var best = (S && S.album && S.album.best) || {};
    var out = { gold: [], platina: [], gDone: 0, pDone: 0, gTotal: 0, pTotal: 0 };
    ['gold', 'platina'].forEach(function (kind) {
      var rows = (window.JX && window.JX.sets && window.JX.sets[kind]) || [];
      var byGrp = {};
      rows.forEach(function (r) { if (r) (byGrp[r.grp] = byGrp[r.grp] || []).push(r); });
      Object.keys(byGrp).map(Number).sort(function (a, b) { return a - b; }).forEach(function (grp) {
        var grows = byGrp[grp];
        var spec = groupSpec(kind, grp);
        if (!spec.total) return;
        var cur = 0;
        for (var sl in spec.caps) cur += Math.min(spec.caps[sl], owned[kind + ':' + grp + ':' + sl] || 0);
        var have = Math.max(cur, best[kind + ':' + grp] || 0);
        var entry = { grp: grp, name: setNameOf(grows), fac: rowFacId(grows[0]), have: have, total: spec.total, done: have >= spec.total };
        out[kind].push(entry);
        if (kind === 'gold') { out.gTotal++; if (entry.done) out.gDone++; }
        else { out.pTotal++; if (entry.done) out.pDone++; }
      });
    });
    out.pts = Math.min(CAP_PTS, out.gDone * GOLD_PTS + out.pDone * PLAT_PTS);
    return out;
  }

  /* ---------- nút trong bảng tổng ---------- */
  function injectBtn() {
    if (document.getElementById('suutamBtn')) return;
    var host = document.getElementById('u20r');
    if (!host) return;
    var b = document.createElement('button');
    b.id = 'suutamBtn';
    b.className = 'u20rb';
    b.textContent = 'Sưu Tầm';
    b.addEventListener('click', function (ev) { ev.stopPropagation(); openAlbum(); });
    host.appendChild(b);
  }
  var iv = setInterval(injectBtn, 1200);
  setTimeout(function () { /* giữ poller nhẹ mãi: nút phải sống qua các lần game dựng lại #u20r */ }, 0);

  /* ---------- sổ ---------- */
  var ui = { fac: null, kind: 'gold', page: 0 };
  function heroFacId() {
    try {
      var facs = (window.JX && window.JX.factions) || [];
      var st = state();
      var f = st && st.fac;
      for (var i = 0; i < facs.length; i++) if (facs[i] && facs[i].key === f) return facs[i].id;
      if (typeof f === 'number') return f;
    } catch (e) {}
    return 0;
  }
  function ensureStyle() {
    if (document.getElementById('suutamCss')) return;
    var st = document.createElement('style');
    st.id = 'suutamCss';
    st.textContent = [
      '#suutamWrap{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45)}',
      '#suutamBox{width:min(915px,100vw);height:min(412px,100vh);background:#2b1214;border:2px solid #c8a24a;border-radius:10px;color:#f3e2c7;display:flex;flex-direction:column;padding:8px 10px;box-sizing:border-box;font-family:inherit}',
      '#suutamHead{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:700}',
      '#suutamHead .tot{font-size:12.5px;font-weight:400;color:#ffd98a}',
      '#suutamX{margin-left:auto;width:34px;height:34px;font-size:16px;background:#571e1e;color:#ffe9b0;border:1px solid #c8a24a;border-radius:6px}',
      '#suutamTabs{display:flex;flex-wrap:wrap;gap:4px;margin:7px 0 5px}',
      '#suutamTabs button{flex:1 1 auto;min-width:52px;height:26px;font-size:11.5px;background:#3d1a1c;color:#e8d3a8;border:1px solid #7a5a28;border-radius:5px;padding:0 3px}',
      '#suutamTabs button.on{background:#8a6420;color:#fff2cf;border-color:#ffd98a;font-weight:700}',
      '#suutamKind{display:flex;align-items:center;gap:6px;font-size:12.5px}',
      '#suutamKind button{height:26px;min-width:86px;font-size:12.5px;background:#3d1a1c;color:#e8d3a8;border:1px solid #7a5a28;border-radius:5px}',
      '#suutamKind button.on{background:#8a6420;color:#fff2cf;border-color:#ffd98a;font-weight:700}',
      '#suutamKind .pg{margin-left:auto;display:flex;gap:6px;align-items:center}',
      '#suutamKind .pg button{min-width:34px}',
      '#suutamGrid{flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(26px,auto);gap:4px;margin-top:6px;overflow:hidden;align-content:start}',
      '.stChip{border:1px solid #6b4d22;border-radius:5px;background:#38191b;padding:3px 6px;font-size:11.5px;line-height:1.25;display:flex;align-items:center;gap:4px;min-height:26px;box-sizing:border-box}',
      '.stChip .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.stChip .ct{color:#ffd98a;font-weight:700}',
      '.stChip.zero{opacity:.45}',
      '.stChip.done{border-color:#d9b64a;background:#4a3410;color:#ffe9a8}',
      '.stChip.done .ck{color:#9fe870;font-weight:900}'
    ].join('\n');
    document.head.appendChild(st);
  }
  function openAlbum() {
    var st = state();
    if (!window.JX || !st || !st.name) return;
    ensureStyle();
    var old = document.getElementById('suutamWrap');
    if (old) old.remove();
    if (ui.fac === null) ui.fac = heroFacId();
    var wrap = document.createElement('div');
    wrap.id = 'suutamWrap';
    wrap.innerHTML =
      '<div id="suutamBox">' +
      '<div id="suutamHead"><span>Sưu Tầm</span><span class="tot" id="suutamTot"></span>' +
      '<button id="suutamX">✕</button></div>' +
      '<div id="suutamTabs"></div>' +
      '<div id="suutamKind"></div>' +
      '<div id="suutamGrid"></div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    wrap.querySelector('#suutamX').addEventListener('click', function () { wrap.remove(); });
    render();
  }
  function render() {
    var wrap = document.getElementById('suutamWrap');
    if (!wrap) return;
    var A = buildAlbum();
    wrap.querySelector('#suutamTot').textContent =
      'Vàng ' + A.gDone + '/' + A.gTotal + ' · Bạch Kim ' + A.pDone + '/' + A.pTotal +
      ' · +' + fmtPts(A.pts) + '% sát thương · +' + fmtPts(A.pts) + '% sinh lực';
    // tabs phái
    var facs = (window.JX && window.JX.factions) || [];
    var present = {};
    A.gold.concat(A.platina).forEach(function (e) { present[e.fac] = 1; });
    var seenFac = {};
    var tabDefs = facs.filter(function (f) { return present[f.id] && !seenFac[f.id] && (seenFac[f.id] = 1); }).map(function (f) { return { id: f.id, n: shortFac(f.n) }; });
    if (present[-1]) tabDefs.push({ id: -1, n: 'Vô Môn Phái' });
    if (!tabDefs.some(function (t) { return t.id === ui.fac; }) && tabDefs.length) ui.fac = tabDefs[0].id;
    var tabsEl = wrap.querySelector('#suutamTabs');
    tabsEl.innerHTML = '';
    tabDefs.forEach(function (t) {
      var b = document.createElement('button');
      b.textContent = t.n;
      if (t.id === ui.fac) b.className = 'on';
      b.addEventListener('click', function () { ui.fac = t.id; ui.page = 0; render(); });
      tabsEl.appendChild(b);
    });
    // hàng chọn loại + trang
    var list = A[ui.kind].filter(function (e) { return e.fac === ui.fac; });
    var doneHere = list.filter(function (e) { return e.done; }).length;
    var perPage = 40;
    var pages = Math.max(1, Math.ceil(list.length / perPage));
    if (ui.page >= pages) ui.page = pages - 1;
    var kindEl = wrap.querySelector('#suutamKind');
    kindEl.innerHTML = '';
    [['gold', 'Hoàng Kim'], ['platina', 'Bạch Kim']].forEach(function (kd) {
      var b = document.createElement('button');
      b.textContent = kd[1];
      if (ui.kind === kd[0]) b.className = 'on';
      b.addEventListener('click', function () { ui.kind = kd[0]; ui.page = 0; render(); });
      kindEl.appendChild(b);
    });
    var info = document.createElement('span');
    info.textContent = 'Đủ bộ: ' + doneHere + '/' + list.length;
    kindEl.appendChild(info);
    var pg = document.createElement('span');
    pg.className = 'pg';
    if (pages > 1) {
      var prev = document.createElement('button'); prev.textContent = '◀';
      prev.addEventListener('click', function () { if (ui.page > 0) { ui.page--; render(); } });
      var mid = document.createElement('span'); mid.textContent = (ui.page + 1) + '/' + pages;
      var next = document.createElement('button'); next.textContent = '▶';
      next.addEventListener('click', function () { if (ui.page < pages - 1) { ui.page++; render(); } });
      pg.appendChild(prev); pg.appendChild(mid); pg.appendChild(next);
    }
    kindEl.appendChild(pg);
    // lưới bộ
    var grid = wrap.querySelector('#suutamGrid');
    grid.innerHTML = '';
    list.slice(ui.page * perPage, ui.page * perPage + perPage).forEach(function (e) {
      var d = document.createElement('div');
      d.className = 'stChip' + (e.done ? ' done' : (e.have === 0 ? ' zero' : ''));
      d.innerHTML = '<span class="nm"></span><span class="ct">' + e.have + '/' + e.total + '</span>' + (e.done ? '<span class="ck">✓</span>' : '');
      d.querySelector('.nm').textContent = e.name;
      grid.appendChild(d);
    });
  }
})();

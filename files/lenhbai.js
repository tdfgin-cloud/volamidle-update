/* ===== LỆNH BÀI GM — panel tùy chỉnh cho Võ Lâm Idle (bản mod của Thanh) =====
   Hình thức: lệnh bài là MỘT VẬT PHẨM THẬT trong Hành trang — một instance
   nằm trong save (state.inv), chiếm 1 ô lưới như trang bị thường. Host là
   def Áo giáp (detail 2) với icon riêng "GM" vàng trên nền đỏ sẫm
   (img/i/lb_gm.png) và tên "Lệnh Bài GM" cho dễ phân biệt — KHÔNG dùng
   host Ngọc bội (detail 9): game có vòng quét định kỳ (~90s) tự xóa vật
   phẩm detail 9 khỏi túi (đã kiểm chứng thực nghiệm 3 lần), còn instance
   host Áo giáp thì ở yên. Chạm vào ô vật phẩm đó trong túi thì mở panel
   (chặn click ở phase capture nên popup vật phẩm của game không mở).
   KHÓA CỨNG: instance mang field lock=1 — cơ chế khóa gốc của game:
   sell() từ chối bán ("Món đã khóa"), nút Bán trong popup bị disabled,
   sellProtected() luôn đúng nên mọi đường bán hàng loạt / tự bán khi đầy
   túi / cất kho / hợp Huyền Tinh / làm phôi đều bỏ qua vật phẩm này.
   Đường Giao Dịch (xuất vật phẩm ra mã GD) được bịt riêng: hàm kiểm tra
   _gdItemValidForTrade() của game bị bọc lại để luôn loại vật phẩm lb —
   lệnh bài không hiện trong danh sách chọn đồ giao dịch và executor cũng
   từ chối nó; thêm một lớp chặn click dự phòng trên hàng chọn đồ GD.
   Mất mát được tự chữa: nếu vật phẩm biến mất khỏi túi (bị bán/lạc) hoặc bị
   mặc lên người, đoạn ensureItem() sẽ đưa nó về túi qua chính cơ chế
   pack/pending của game (tối đa vài lần/phiên, chống vòng lặp tải lại).
   Cơ chế sửa save: dùng pack()/unpack() của game, ghi "pending" rồi tải
   lại trang; early-apply chạy TRƯỚC code game nên ghi đè autosave cũ —
   game nạp save đã sửa, chữ ký hợp lệ.
   Tăng cấp qua panel cộng điểm tiềm năng + điểm kỹ năng đúng mức game tự
   cho mỗi cấp (PTS_PER_LEVEL / SKILL_PTS_PER_LEVEL trong gainXp), cộng dồn
   theo số cấp tăng — như lên cấp tự nhiên.
   LẤY BỘ BẠCH KIM (thêm 2026-12-07 theo yêu cầu của Thanh): một chạm cấp
   NGUYÊN BỘ Bạch Kim đúng phái nhân vật đang chơi. Ánh xạ phái -> bộ lấy
   từ chính dữ liệu game: mọi dòng Hoàng Kim đều mang req phái
   (req[39] = "requiremenpai", đúng hàm setFac của game); khi phái có
   nhiều bộ thì ưu tiên bộ có vũ khí trùng loại vũ khí đang cầm (đúng luật
   chọn set của bot-gear), không thì bộ đầu tiên. Mỗi món được tạo bằng
   ĐÚNG đường chế Bạch Kim của game: platResult(tên dòng vàng) ->
   makeSetItem('platina', dòng, 10) -> plv=0/pv3/pv4 -> platApply() —
   không tự chế chỉ số. Bộ gồm 10 món phủ đủ 10 ô trang bị (vũ khí + 9 ô
   còn lại, nhẫn lấy 2 chiếc đầu theo sid — các dòng thừa trong dữ liệu là
   biến thể cùng ô, đúng cách bot-gear chọn). Túi thiếu ô trống cho cả bộ
   thì TỪ CHỐI SẠCH (như combineShards của game từ chối khi đầy túi),
   không cấp nửa bộ. Cấp qua commitState như mọi sửa save khác.
   CHỌN BỘ BẠCH KIM (thêm 2026-12-07, bản nhánh picker): dưới nút lấy bộ
   đúng phái có thêm danh sách TẤT CẢ bộ Hoàng Kim đủ 10 món mà đường chế
   Bạch Kim của game chuyển được trọn bộ (270/317 bộ — 47 bộ thiếu bản
   Bạch Kim của ít nhất một món nên không liệt kê, vì cấp bằng chính đường
   makePlatina thì sẽ thiếu món). Danh sách xếp MẠNH -> YẾU theo tổng chỉ
   số gốc (base) của đúng 10 món Bạch Kim sẽ được cấp — đọc từ def platina
   mà platResult trả về (đã kiểm chứng: base của món tạo ra KHÔNG random,
   bằng đúng base của def; chỉ dòng mag mới roll theo mf nên không tính
   vào điểm). Chạm một bộ để xem chi tiết rồi bấm lấy — cấp bất kể phái
   của nhân vật (đồ giữ nguyên yêu cầu phái khi mặc, đó là luật của game);
   bộ của phái khác được ghi chú rõ trong panel. Thứ tự + điểm được tính
   trực tiếp từ dữ liệu game mỗi lần mở panel, không đóng cứng.
   CHỈNH 2026-12-08 (Thanh: "cho lấy đồ đúng phái đó thôi. Không cần liệt
   kê phái khác vô"): danh sách chọn bộ CHỈ liệt kê bộ của ĐÚNG phái nhân
   vật đang chơi — bỏ hẳn liệt kê + ô tìm kiếm xuyên phái; hạng/điểm tính
   trên chính danh sách của phái đó. Nhân vật Vô Môn Phái thì mục chọn bộ
   khóa với lời giải thích như nút lấy bộ nhanh. Đường cấp (planForGrp +
   createPlatItems) không đổi.
   NHẬN VẬT PHẨM + QUÂN CÔNG (thêm 2026-12-07, bản nhánh grants):
   - Đá Ngũ Hành = vật phẩm misc 'dnh' (game tự rơi từ boss dã ngoại, tiêu
     ở Ngũ Hành Ấn) và Chân Khí Hoàn = misc 'ckh' (nguyên liệu Kinh Mạch —
     mở 1 mạch tốn 100 ckh theo KINH_MACH_COST của game; không phải thuốc
     uống). Cả hai là MỘT vật phẩm duy nhất, không có biến thể ngũ hành.
     Cấp bằng cách cộng thẳng vào save (s.mats.misc[id]) đúng ngữ nghĩa
     matAdd() của game rồi commitState như mọi sửa save khác.
   - Thần Bí Khoáng Thạch = vật phẩm misc 'mys' (thêm 2026-12-08 theo yêu
     cầu của Thanh): nguyên liệu chế Bạch Kim của game — mỗi lần chế, người
     chơi "bỏ" một số mys vào và platProb() tính tỉ lệ thành công theo đúng
     số đó (thất bại mất số mys đã bỏ + PLAT_FEE vàng); bảng PLAT_NEED của
     game lên tới 60 mys ở bậc cao nhất nên ô số lượng điền sẵn 100 (đủ một
     lần chế bậc cao + vài lần nhỏ, cùng cỡ mặc định của Chân Khí Hoàn).
     Cấp/trừ đều qua matAdd('misc','mys',±n) của game nên số dư panel hiện
     là chính số dư đường chế Bạch Kim đọc (matHave('misc','mys')).
   - Tinh Chùy = vật phẩm misc 'tinhchuy' (thêm 2026-12-09 theo yêu cầu
     của Thanh): nguyên liệu Thức Tỉnh của game — hệ thống tẩy luyện
     dòng 7 / thức tỉnh (getTinhChuyDef / TINH_CHUY_AWAKEN_POOL) trừ
     đúng số dư matHave('misc','tinhchuy') theo cost 'tc' mỗi lần tẩy;
     game tự rơi tinhchuy rất hiếm (8% khi hạ quái ở chuỗi hạ ≥500).
     Cùng pattern với mys: ô số lượng điền sẵn 100, cấp bằng cách cộng
     thẳng vào s.mats.misc['tinhchuy'] rồi commitState.
   - Quân Công: ô nhập là số dư tiêu được s.tk.pts (shop Tống Kim trừ đúng
     trường này — tkBuy). Phần tăng thêm so với số dư cũ cộng vào tổng tích
     lũy s.tk.totalPts y như addQuanCong() của game, nên Quan Hàm
     (getTkRank đọc totalPts; bậc theo TK_MILITARY_RANKS: 2.000 Hiệp Kích /
     10.000 Bách Phu Trưởng / 30.000 Thống Lĩnh / 70.000 Phó Tướng /
     150.000 Đại Tướng / 300.000 Nguyên Soái) tăng theo ngay. Giảm số dư
     thì không trừ tích lũy (game tiêu quân công cũng không hạ hàm).
   - Panel chia 4 mục gập/mở (trạng thái nhớ trong cfg): Tiền & Cấp độ /
     Nhận vật phẩm / Đồ Bạch Kim / Công tắc & Save — ưu tiên dễ xài: nút
     bấm cao ≥44px, số lượng điền sẵn, việc thường ngày 1–2 chạm.
   Panel đã gọn theo yêu cầu: bỏ chỉnh Ải cao nhất, bỏ công tắc giá shop và
   công tắc quái yếu (cấu hình cũ của hai công tắc này bị xóa, hiệu ứng
   runtime không còn được áp — giá shop và chỉ số quái trở về gốc).
   CHUYỂN SINH (thêm 2026-12-08 theo yêu cầu của Thanh — "cho chuyển sinh
   vào GM luôn"): mục 💰 có thêm ô "Chuyển sinh" + nút "Chuyển sinh thật
   ngay". Số lần chuyển sinh của game nằm ở s.rw.stat.reborn (rebornN()
   đọc, kẹp REBORN_MAX = 500); MỌI chỉ số cộng thêm đều suy ra từ số lần
   tại lúc calc (rebornBonus: sát thương +10%/lần, sinh lực +2%/lần, nội
   lực +1%/lần, phòng thủ +10 ĐIỂM/lần — điểm phẳng, không phải % — cộng
   thêm kháng tối đa +1/lần tối đa +35, tỉ lệ rơi đồ +10%/lần, EXP nhận
   −10%/lần tối đa −50%, cấp hiệu dụng cho yêu cầu đồ = cấp + 200/lần;
   quái cũng mạnh lên theo: HP +25%/lần, sát thương +15%/lần). Vì vậy:
   - Ô số lần + ÁP DỤNG = chỉnh THẲNG s.rw.stat.reborn qua commitState
     (kẹp 0..500, hạ xuống được — chỉ số lùi theo ngay), không kèm hệ quả
     nào khác: đúng ngữ nghĩa "đặt số lần" vì game không lưu gì thêm cho
     từng lần ngoài hai trường điểm dư dưới đây.
   - Nút "Chuyển sinh thật ngay" = gọi ĐÚNG hàm doReborn() của game trên
     S sống (không tự chép lại luật): về cấp 1, xp 0, thuộc tính về 0 và
     hoàn điểm tiềm năng = 20×số lần mới + bonusAtp, chiêu thường bị xóa
     và hoàn điểm kỹ năng = 2×số lần mới + bonusSkp, GIỮ chiêu trấn phái
     90/150 + bkOk, tặng lại chiêu khởi đầu của phái làm chiêu chính,
     stage/wave về 1 (maxStage giữ), đồ/túi/vàng/KNB không đụng, quái
     mạnh lên theo số lần; cuối hàm game tự achCheck/refresh/save. Cổng
     cấp của game (rebornReqLv: <10 lần cần cấp 100, <50 cần 150, <100
     cần 180, còn lại 150) được bỏ qua kiểu GM: nâng S.lvl tạm lên đúng
     mức yêu cầu ngay trước khi gọi. Nhưng doReborn tính điểm dư
     (bonusAtp/bonusSkp = phần điểm vượt mức cấp độ tự cho, để điểm GM
     cộng thêm không mất khi chuyển sinh) TỪ CẤP HIỆN TẠI — nâng cấp tạm
     sẽ làm phần dư bị tính thấp đi, nên handler tính trước bonusAtp/
     bonusSkp đúng theo cấp THẬT bằng chính công thức của game rồi bù
     phần chênh vào attrPts/skPts sau khi gọi: kết quả điểm số y hệt một
     lần chuyển sinh thật ở cấp thật. Hộp confirm của chính doReborn là
     bước xác nhận; hủy confirm thì số lần không đổi và cấp tạm được trả
     lại + save ngay. */
(function () {
  'use strict';
  var PKEY = 'lenhbai_pending', CKEY = 'lenhbai_cfg', BKEY = 'lenhbai_backup', FKEY = 'lenhbai_fixlog';

  /* ---------- 1) EARLY APPLY: chạy ngay khi file được nạp, trước game ---------- */
  /* BÀI HỌC 2026-12-07: pending chụp save TRẮNG (fac null, ở màn hình chọn
     nhân vật) thì tuyệt đối KHÔNG áp — áp mù đã xóa nhân vật của Thanh
     ngay lần mở game thứ hai. Kiểm tra bằng JSON thuần (lúc này
     pack/unpack của game chưa nạp).
     BÀI HỌC 2 (chiều 2026-12-07): ĐỪNG so độ mới bằng `last` — pack() của
     game không tự làm mới `last`, còn game tự lưu (autosave/unload) ngay
     trước khi tải lại thì luôn mang `last` MỚI hơn bản chờ; điều kiện
     "pending phải mới hơn save" đã lặng lẽ hủy MỌI lần Áp Dụng/Nhập/Khôi
     phục (panel mở được, số liệu hiện đúng, nhưng áp không bao giờ ăn —
     Thanh báo "GM không nạp dữ liệu"). Pending chỉ sinh ra từ một commit
     có chủ ý ngay trước lần tải lại này và luôn bị xóa ở mọi lần mở máy,
     nên nó tươi theo cấu trúc; cổng an toàn đúng là `fac`: save trắng
     (chưa vào nhân vật) không bao giờ được commit (commitState +
     ensureItem đều chặn), nên pending có fac thì cứ áp. */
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

  /* ---------- 2) Cấu hình công tắc runtime (lưu bền) ---------- */
  function cfg() { try { return JSON.parse(localStorage.getItem(CKEY) || '{}'); } catch (e) { return {}; } }
  function setCfg(k, v) { var c = cfg(); c[k] = v; try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch (e) {} }
  /* Hai công tắc đã bỏ (giá shop 1 vàng, quái yếu): xóa hẳn cấu hình cũ để
     không hiệu ứng nào của chúng còn được áp nữa. */
  (function scrubCfg() {
    try {
      var c = cfg(), dirty = false;
      if ('shop1' in c) { delete c.shop1; dirty = true; }
      if ('weakmob' in c) { delete c.weakmob; dirty = true; }
      if (dirty) localStorage.setItem(CKEY, JSON.stringify(c));
    } catch (e) {}
  })();

  function applyJx() {
    if (!window.JX) return;
    var c = cfg(), J = window.JX;
    try {
      if (c.fastxp && !J.__lb_xp) {
        J.__lb_xp = 1;
        J.exp = (J.exp || []).map(function (x) { return Math.max(1, Math.floor(x / 100)); });
      }
    } catch (e) {}
  }
  var jxIv = setInterval(applyJx, 250);
  setTimeout(function () { clearInterval(jxIv); }, 90000);

  /* ---------- 2b) Chặn Giao Dịch: lệnh bài không được xuất khỏi nhân vật ---------- */
  /* _gdItemValidForTrade() là cổng chung của cả danh sách chọn đồ lẫn
     executor xuất mã GD — bọc nó lại để vật phẩm lb luôn "không hợp lệ".
     Bundle game nạp SAU file này nên phải chờ hàm xuất hiện rồi mới bọc. */
  function guardGD() {
    try {
      var f = window._gdItemValidForTrade;
      if (typeof f === 'function' && !f.__lbGuard) {
        var orig = f;
        var wrapped = function (it) {
          if (it && it.lb) return false;
          return orig(it);
        };
        wrapped.__lbGuard = 1;
        window._gdItemValidForTrade = wrapped;
      }
    } catch (e) {}
  }
  var gdIv = setInterval(guardGD, 250);
  setTimeout(function () { clearInterval(gdIv); }, 90000);
  /* Lớp dự phòng ở DOM: nếu một hàng chọn đồ GD của lệnh bài vẫn lọt ra
     (uid ghi trong thuộc tính của hàng), chặn cú chạm và gỡ hàng đó. */
  function gdRowOf(target) {
    if (!target || !target.closest) return null;
    var row = target.closest('[data-uid],[data-u]');
    if (!row) return null;
    var uid = row.getAttribute('data-uid');
    if (uid === null || uid === undefined) uid = row.getAttribute('data-u');
    if (uid === null || uid === undefined || uid === '') return null;
    var modal = row.closest('#modal');
    if (!modal || !/Giao Dịch/.test(modal.textContent || '')) return null;
    try {
      var st = liveState();
      var it = (st.inv || []).filter(function (x) { return x && x.uid === +uid; })[0];
      if (it && it.lb) return row;
    } catch (e) {}
    return null;
  }
  ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var row = gdRowOf(e.target);
      if (!row) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (row.parentElement) row.parentElement.removeChild(row);
    }, true);
  });

  /* ---------- 3) Thao tác save qua chính hàm của game ---------- */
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
    if (!state || !state.fac) return; /* không bao giờ commit save trắng (chưa vào nhân vật) */
    try { state.last = Date.now(); } catch (e) {} /* đóng dấu thời gian sửa — save vừa sửa là save mới nhất */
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

  /* Mức điểm game tự cho mỗi cấp — đọc thẳng hằng số của game (gainXp dùng
     đúng hai hằng này); không đọc được thì dùng giá trị đã kiểm chứng 5/1. */
  function ptsPerLevel() {
    var pp = 5, sp = 1;
    try { if (typeof PTS_PER_LEVEL === 'number' && PTS_PER_LEVEL > 0) pp = PTS_PER_LEVEL; } catch (e) {}
    try { if (typeof SKILL_PTS_PER_LEVEL === 'number' && SKILL_PTS_PER_LEVEL > 0) sp = SKILL_PTS_PER_LEVEL; } catch (e) {}
    return { pp: pp, sp: sp };
  }

  /* ---------- 3b) Lấy bộ Bạch Kim đúng phái ---------- */
  /* Hàm/dữ liệu của game nằm ở scope toàn cục của các bundle (nạp sau file
     này) — chỉ chạm tới khi panel mở, và luôn qua cổng typeof/window. */
  function gameFn(name) {
    try { if (typeof window[name] === 'function') return window[name]; } catch (e) {}
    try { var f = eval(name); if (typeof f === 'function') return f; } catch (e) {}
    return null;
  }
  function gameConst(name, dflt) {
    try { var v = window[name]; if (typeof v === 'number' && v > 0) return v; } catch (e) {}
    try { var w = eval(name); if (typeof w === 'number' && w > 0) return w; } catch (e) {}
    return dflt;
  }
  /* Phái của nhân vật: save lưu fac là KEY phái ('gaibang', 'vo0'...) —
     tra trong JX.factions (bản mảng của FAC). Trả về entry {id,key,n}. */
  function heroFacEntry(st) {
    var facs = (window.JX && window.JX.factions) || [];
    var f = st && st.fac, i;
    if (typeof f === 'string' && f) {
      for (i = 0; i < facs.length; i++) if (facs[i] && facs[i].key === f) return facs[i];
      return null;
    }
    if (typeof f === 'number') {
      for (i = 0; i < facs.length; i++) if (facs[i] && facs[i].id === f) return facs[i];
      if (facs[f] && typeof facs[f].id === 'number') return facs[f];
    }
    return null;
  }
  function rowFacId(row) {
    var req = (row && row.req) || [];
    for (var i = 0; i < req.length; i++) if (req[i] && req[i][0] === 39) return req[i][1];
    return -1;
  }
  /* Bảng dự phòng (đã dò từ dữ liệu game 2026-12-07) — chỉ dùng khi không
     quét được JX.sets.gold; đường chính luôn quét trực tiếp req[39]. */
  var LB_GRP_BY_FAC = { 0: [1, 2, 3], 1: [4, 5, 6], 2: [15, 16, 17, 18], 3: [12, 13, 14], 4: [7, 8, 9], 5: [10, 11], 6: [19, 20], 7: [21, 22, 23], 8: [24, 25], 9: [26, 27, 28], 10: [346, 347], 11: [416, 417], 13: [418, 419], 14: [420, 421] };
  function grpsForFac(fid) {
    var gold = (window.JX && window.JX.sets && window.JX.sets.gold) || [];
    var seen = {}, out = [];
    gold.forEach(function (r) {
      if (r && rowFacId(r) === fid && !seen[r.grp]) { seen[r.grp] = 1; out.push(r.grp); }
    });
    out.sort(function (a, b) { return a - b; });
    return out.length ? out : (LB_GRP_BY_FAC[fid] || []).slice();
  }
  function heroWeapon(st) {
    if (st && st.eq) {
      for (var k in st.eq) {
        var e = st.eq[k];
        if (e && (e.d === 0 || e.d === 1)) return e;
      }
    }
    return null;
  }
  /* Chọn 10 dòng của bộ: vũ khí (ưu tiên trùng vũ khí đang cầm) + lần lượt
     áo/nón/thắt lưng/giày/hộ uyển/phù/ngọc bội + 2 nhẫn — mỗi ô lấy dòng
     chưa dùng có sid nhỏ nhất. Đúng luật chọn của bot-gear. */
  function pickSetRows(grp, st) {
    var gold = (window.JX && window.JX.sets && window.JX.sets.gold) || [];
    var rows = gold.filter(function (r) { return r && r.grp === grp; });
    rows.sort(function (a, b) { return (a.sid || 0) - (b.sid || 0); });
    var hw = heroWeapon(st), used = {}, picked = [];
    var wrows = rows.filter(function (r) { return r.d === 0 || r.d === 1; });
    var w = null;
    if (hw) w = wrows.filter(function (r) { return r.d === hw.d && r.k === hw.k; })[0] || wrows.filter(function (r) { return r.d === hw.d; })[0];
    if (!w) w = wrows[0];
    if (w) { used[rows.indexOf(w)] = 1; picked.push(w); }
    [2, 7, 6, 5, 8, 4, 9, 3, 3].forEach(function (d) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].d === d && !used[i]) { used[i] = 1; picked.push(rows[i]); return; }
      }
    });
    return picked;
  }
  function stripPre(n) { return String(n || '').replace(/^(\[[^\]]*\]\s*)+/, ''); }
  function setNameOf(rows) {
    if (!rows.length) return '';
    var ws = rows.map(function (r) { return stripPre(r.n).split(/\s+/); });
    var out = [];
    for (var i = 0; ; i++) {
      var w = ws[0][i];
      if (!w) break;
      if (ws.every(function (a) { return a[i] === w; })) out.push(w); else break;
    }
    return out.length ? out.join(' ') : stripPre(rows[0].n).split(/\s+/).slice(0, 2).join(' ');
  }
  function platPlan(st, forceGrp) {
    var fe = heroFacEntry(st);
    if (!fe || typeof fe.id !== 'number' || fe.id < 0 || /^vo\d/.test(fe.key || '')) {
      return { ok: false, sectless: true, msg: 'Nhân vật đang là Vô Môn Phái — vào một phái rồi mới có bộ Bạch Kim đúng phái để lấy.' };
    }
    var grps = grpsForFac(fe.id);
    if (!grps.length) return { ok: false, msg: 'Phái ' + fe.n + ' chưa có bộ Hoàng Kim/Bạch Kim nào trong dữ liệu game.' };
    /* v47 (Thanh 04:12: "Trong phan lay do chi de lay do Dang Long
       thoi. Con lai bo di"): chi cap bo Dang Long dung phai. */
    var grp = null;
    grps.forEach(function (g) {
      if (grp !== null) return;
      if (typeof forceGrp === 'number' && g !== forceGrp) return;
      var rowsG = pickSetRows(g, st);
      if (rowsG.length && /Đằng Long/.test(setNameOf(rowsG))) grp = g;
    });
    if (grp === null) return { ok: false, msg: 'Phái ' + fe.n + ' chưa có bộ Đằng Long trong dữ liệu game.' };
    var rows = pickSetRows(grp, st);
    if (!rows.length) return { ok: false, msg: 'Không đọc được dữ liệu bộ của phái ' + fe.n + '.' };
    return { ok: true, fac: fe, grp: grp, rows: rows, setName: setNameOf(rows) };
  }
  var LB_PLAN = null;
  function refreshPlatUI(st) {
    var btn = document.getElementById('lbPlat'), note = document.getElementById('lbPlatNote');
    if (!btn || !note) return;
    LB_PLAN = null;
    if (!st) {
      btn.textContent = 'Lấy bộ Đằng Long';
      note.textContent = 'Hãy vào nhân vật trước đã.';
      btn.disabled = true; btn.style.opacity = '.55';
      try { renderPickList(null); } catch (e) {}
      return;
    }
    try {
      var plan = platPlan(st);
      if (plan.ok) {
        LB_PLAN = plan;
        btn.textContent = 'Lấy bộ Đằng Long — ' + plan.fac.n;
        var free = gameConst('INV_MAX', 60) - ((st.inv || []).length);
        note.textContent = 'Bộ ' + plan.setName + ' · ' + plan.rows.length + ' món · túi còn ' + free + ' ô trống';
        btn.disabled = false; btn.style.opacity = '';
      } else {
        btn.textContent = 'Lấy bộ Đằng Long';
        note.textContent = plan.msg;
        btn.disabled = true; btn.style.opacity = '.55';
      }
    } catch (e) {
      btn.textContent = 'Lấy bộ Đằng Long';
      note.textContent = 'Chưa đọc được dữ liệu phái/bộ.';
      btn.disabled = true; btn.style.opacity = '.55';
    }
    try { renderPickList(st); } catch (e) {}
    try { renderDlUI(st); } catch (e) {}
    try { renderTsUI(st); } catch (e) {}
  }
  /* ---------- 3b2) Lấy bộ Tinh Sương (Hoàng Kim) đúng phái ----------
     v48 (Thanh 2026-12-12: "cho lấy đồ tinh sương vào GM. Để mình ép lên
     bạch kim xem chỉ số nào mạnh hơn"): cấp nguyên bộ Tinh Sương VÀNG
     đúng phái để tự ép Bạch Kim bằng đường chế của game (v48 mở đường
     chế cho Tinh Sương trong bundle dữ liệu). Phái không có bộ Tinh
     Sương (Tiêu Dao/Dương Môn/Toàn Chân) thì không hiện nút. */
  /* v54 (Thanh: "Thêm đồ đằng long ngoại công vào GM"): moi bo
     Dang Long dung phai (noi + ngoai) deu co nut lay rieng. */
  function dlPlans(st) {
    var fe = heroFacEntry(st);
    if (!fe || typeof fe.id !== 'number' || fe.id < 0 || /^vo\d/.test(fe.key || '')) return [];
    var out = [];
    grpsForFac(fe.id).forEach(function (g) {
      var rows = pickSetRows(g, st);
      if (rows.length === 10 && /Đằng Long/.test(setNameOf(rows))) {
        out.push({ grp: g, rows: rows, setName: setNameOf(rows), fac: fe });
      }
    });
    return out;
  }
  function renderDlUI(st) {
    var wrap = document.getElementById('lbDlWrap');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (!st) return;
    var plans = [];
    try { plans = dlPlans(st); } catch (e) {}
    plans.slice(1).forEach(function (plan) {
      var b = document.createElement('button');
      b.className = 'lbBig';
      b.style.marginTop = '6px';
      b.textContent = 'Lấy bộ ' + plan.setName + ' (Bạch Kim)';
      b.addEventListener('click', function () { onPlat(plan.grp); });
      wrap.appendChild(b);
    });
  }
  function tsPlans(st) {
    var fe = heroFacEntry(st);
    if (!fe || typeof fe.id !== 'number' || fe.id < 0 || /^vo\d/.test(fe.key || '')) return [];
    var out = [];
    grpsForFac(fe.id).forEach(function (g) {
      var rows = pickSetRows(g, st);
      if (rows.length === 10 && /^Tinh Sương/.test(setNameOf(rows))) {
        out.push({ grp: g, rows: rows, setName: setNameOf(rows), fac: fe });
      }
    });
    return out;
  }
  function renderTsUI(st) {
    var wrap = document.getElementById('lbTsWrap');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (!st) return;
    var plans = [];
    try { plans = tsPlans(st); } catch (e) {}
    plans.forEach(function (plan) {
      var b = document.createElement('button');
      b.className = 'lbBig';
      b.style.marginTop = '6px';
      b.textContent = 'Lấy bộ ' + plan.setName + ' (Hoàng Kim)';
      b.addEventListener('click', function () { onTs(plan.grp); });
      wrap.appendChild(b);
    });
    if (plans.length) {
      var note = document.createElement('div');
      note.className = 'sub';
      note.style.margin = '2px 0 0';
      note.textContent = 'Bộ Tinh Sương vàng 10 món — ép lên Bạch Kim trong phần chế đồ.';
      wrap.appendChild(note);
    }
  }
  function createGoldItems(s, rows) {
    var mk = gameFn('makeSetItem');
    var made = [];
    if (!mk) return made;
    rows.forEach(function (row) {
      try {
        var it = mk('gold', row, 10);
        if (!it) return;
        it.uid = s.uid++;
        s.inv.push(it);
        made.push(it);
      } catch (e) {}
    });
    if (made.length) {
      try {
        var LS = (typeof S !== 'undefined') ? S : window.S;
        if (LS && typeof LS.uid === 'number' && LS.uid > s.uid) s.uid = LS.uid;
      } catch (e) {}
    }
    return made;
  }
  function onTs(grp) {
    if (!gameReady()) { msg('Game chưa sẵn sàng.'); return; }
    if (!gameFn('makeSetItem')) { msg('Game chưa nạp đủ dữ liệu chế đồ — đợi vài giây rồi thử lại.'); return; }
    try {
      var s = liveState();
      var plans = tsPlans(s);
      var plan = null;
      plans.forEach(function (p) { if (p.grp === grp) plan = p; });
      if (!plan) { msg('Phái hiện tại không có bộ Tinh Sương này.'); return; }
      var need = plan.rows.length;
      var free = gameConst('INV_MAX', 60) - ((s.inv || []).length);
      if (free < need) {
        msg('Hành trang không đủ chỗ: bộ cần ' + need + ' ô trống, túi chỉ còn ' + free + ' ô. Dọn túi rồi lấy lại.');
        return;
      }
      if (!Array.isArray(s.inv)) s.inv = [];
      if (typeof s.uid !== 'number') s.uid = 1;
      var made = createGoldItems(s, plan.rows);
      if (!made.length) { msg('Không tạo được món nào của bộ ' + plan.setName + ' — dữ liệu bộ lỗi.'); return; }
      backupNow();
      msg('Đã nhận ' + made.length + '/' + need + ' món Hoàng Kim bộ ' + plan.setName + ' (' + plan.fac.n + ') — game sẽ tải lại.');
      setTimeout(function () { commitState(s); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }
  /* Tạo các món Bạch Kim của một bộ vào save s — ĐÚNG đường chế của game.
     Trả về mảng món đã tạo (rỗng nếu dữ liệu chế đồ chưa sẵn sàng). */
  function createPlatItems(s, rows) {
    var mk = gameFn('makeSetItem'), pres = gameFn('platResult'), papply = gameFn('platApply');
    var made = [];
    if (!mk || !pres) return made;
    rows.forEach(function (row) {
      try {
        var prow = pres(row.n);
        if (!prow) return;
        var it = mk('platina', prow, 10);
        if (!it) return;
        it.plv = 0; it.pv3 = 1; it.pv4 = 1;
        if (papply) papply(it);
        it.uid = s.uid++;
        s.inv.push(it);
        made.push(it);
      } catch (e) {}
    });
    if (made.length) {
      /* makeSetItem đã tiêu uid của S sống — đẩy uid của save lên ngang
         S sống để lần tạo đồ sau không trùng uid. */
      try {
        var LS = (typeof S !== 'undefined') ? S : window.S;
        if (LS && typeof LS.uid === 'number' && LS.uid > s.uid) s.uid = LS.uid;
      } catch (e) {}
    }
    return made;
  }
  function onPlat(forceGrp) {
    if (!gameReady()) { msg('Game chưa sẵn sàng.'); return; }
    var mk = gameFn('makeSetItem'), pres = gameFn('platResult');
    if (!mk || !pres) { msg('Game chưa nạp đủ dữ liệu chế đồ — đợi vài giây rồi thử lại.'); return; }
    try {
      var s = liveState();
      var plan = platPlan(s, forceGrp);
      if (!plan.ok) { msg(plan.msg); return; }
      var need = plan.rows.length;
      var free = gameConst('INV_MAX', 60) - ((s.inv || []).length);
      if (free < need) {
        msg('Hành trang không đủ chỗ: bộ cần ' + need + ' ô trống, túi chỉ còn ' + free + ' ô. Dọn túi rồi lấy lại.');
        return;
      }
      if (!Array.isArray(s.inv)) s.inv = [];
      if (typeof s.uid !== 'number') s.uid = 1;
      var made = createPlatItems(s, plan.rows);
      if (!made.length) { msg('Không tạo được món nào của bộ ' + plan.setName + ' — dữ liệu bộ lỗi.'); return; }
      backupNow();
      msg('Đã nhận ' + made.length + '/' + need + ' món Bạch Kim bộ ' + plan.setName + ' (' + plan.fac.n + ') — game sẽ tải lại.');
      setTimeout(function () { commitState(s); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }

  /* ---------- 3c) Chọn bộ Bạch Kim bất kỳ (xếp mạnh -> yếu) ---------- */
  /* Điểm sức mạnh của một bộ = tổng giá trị chỉ số gốc (base) của đúng 10
     def Bạch Kim mà platResult trả về cho 10 dòng của bộ — base của món
     tạo ra bằng đúng base của def (không random; dòng mag roll theo mf
     nên không tính). Bộ chỉ vào danh sách khi ĐỦ 10 món và cả 10 dòng đều
     có bản Bạch Kim (platResult không trả null). */
  function lineSum(lines) {
    var s = 0;
    (lines || []).forEach(function (L) {
      if (Array.isArray(L)) L.forEach(function (v, i) { if (i > 0 && typeof v === 'number') s += v; });
    });
    return s;
  }
  function facEntryById(fid) {
    var facs = (window.JX && window.JX.factions) || [];
    for (var i = 0; i < facs.length; i++) if (facs[i] && facs[i].id === fid) return facs[i];
    return null;
  }
  var LB_SETS = null, LB_PICK_SEL = null;
  function allPlatSets() {
    if (LB_SETS) return LB_SETS;
    var gold = (window.JX && window.JX.sets && window.JX.sets.gold) || [];
    var pres = gameFn('platResult');
    if (!gold.length || !pres) return [];
    var byGrp = {};
    gold.forEach(function (r) { if (r && typeof r.grp === 'number') (byGrp[r.grp] = byGrp[r.grp] || []).push(r); });
    var out = [];
    Object.keys(byGrp).forEach(function (gk) {
      var grp = +gk;
      var rows = pickSetRows(grp, {});
      if (rows.length !== 10) return;
      var score = 0, ok = true;
      for (var i = 0; i < rows.length; i++) {
        var prow = null;
        try { prow = pres(rows[i].n); } catch (e) {}
        if (!prow) { ok = false; break; }
        score += lineSum(prow.base);
      }
      if (!ok) return;
      var fid = rowFacId(rows[0]);
      var fe = facEntryById(fid);
      out.push({ grp: grp, name: setNameOf(rows), fid: fid, facName: fe ? fe.n : 'Không phái', score: score });
    });
    out.sort(function (a, b) { return (b.score - a.score) || (a.grp - b.grp); });
    if (out.length) LB_SETS = out;
    return out;
  }
  function planForGrp(grp, st) {
    var rows = pickSetRows(grp, st);
    if (rows.length !== 10) return { ok: false, msg: 'Bộ này chưa đủ 10 món trong dữ liệu game.' };
    var pres = gameFn('platResult');
    if (pres) {
      for (var i = 0; i < rows.length; i++) {
        var pr = null;
        try { pr = pres(rows[i].n); } catch (e) {}
        if (!pr) return { ok: false, msg: 'Bộ này chưa có đủ bản Bạch Kim trong dữ liệu game.' };
      }
    }
    var fid = rowFacId(rows[0]);
    return { ok: true, grp: grp, rows: rows, setName: setNameOf(rows), fac: facEntryById(fid), fid: fid };
  }
  /* Danh sách chọn bộ: CHỈ bộ của đúng phái nhân vật đang chơi (Thanh chốt
     2026-12-08 — không liệt kê phái khác). Giữ nguyên thứ tự mạnh -> yếu của
     allPlatSets; hạng trong refreshPickInfo tính trên chính danh sách này.
     fe = null khi nhân vật chưa vào phái (Vô Môn Phái) -> mục chọn bộ khóa. */
  function pickSetsFor(st) {
    var fe = st ? heroFacEntry(st) : null;
    if (!fe || typeof fe.id !== 'number' || fe.id < 0) return { fe: null, sets: [] };
    var all = [];
    try { all = allPlatSets(); } catch (e) {}
    var fid = fe.id;
    return { fe: fe, sets: all.filter(function (r) { return r.fid === fid; }) };
  }
  function renderPickList(st) {
    var listEl = document.getElementById('lbPickList'), tog = document.getElementById('lbPickToggle');
    if (!listEl || !tog) return;
    var wrap0 = document.getElementById('lbPickWrap');
    var arrow = (wrap0 && wrap0.style.display !== 'none') ? '▴' : '▾';
    var ps = { fe: null, sets: [] };
    try { ps = pickSetsFor(st); } catch (e) {}
    if (!ps.fe) {
      tog.textContent = 'Chọn bộ Bạch Kim — cần vào phái trước ' + arrow;
      listEl.innerHTML = '<div class="sub" style="text-align:left;padding:6px 4px">Nhân vật đang là Vô Môn Phái — vào một phái rồi mới có bộ Bạch Kim đúng phái để chọn.</div>';
      LB_PICK_SEL = null;
      refreshPickInfo(st);
      return;
    }
    tog.textContent = 'Chọn bộ Bạch Kim — ' + ps.fe.n + ' · ' + ps.sets.length + ' bộ (mạnh → yếu) ' + arrow;
    var defGrp = (LB_PLAN && LB_PLAN.ok) ? LB_PLAN.grp : null;
    if (LB_PICK_SEL !== null && !ps.sets.some(function (r) { return r.grp === LB_PICK_SEL; })) LB_PICK_SEL = null;
    listEl.innerHTML = '';
    ps.sets.forEach(function (rec, idx) {
      var b = document.createElement('button');
      b.className = 'lbSetBtn' + (rec.grp === defGrp ? ' def' : '') + (rec.grp === LB_PICK_SEL ? ' sel' : '');
      b.setAttribute('data-grp', rec.grp);
      b.textContent = (idx + 1) + '. ' + rec.name + ' · ' + rec.score + 'đ' +
        (rec.grp === defGrp ? ' · mặc định' : '');
      b.addEventListener('click', function () { selectPick(rec.grp, st); });
      listEl.appendChild(b);
    });
    refreshPickInfo(st);
  }
  function selectPick(grp, st) {
    LB_PICK_SEL = grp;
    var listEl = document.getElementById('lbPickList');
    if (listEl) Array.prototype.forEach.call(listEl.children, function (b) {
      b.classList.toggle('sel', +b.getAttribute('data-grp') === grp);
    });
    refreshPickInfo(st);
  }
  function refreshPickInfo(st) {
    var info = document.getElementById('lbPickInfo'), btn = document.getElementById('lbPickGrant');
    if (!info || !btn) return;
    var ps = { fe: null, sets: [] };
    try { ps = pickSetsFor(st); } catch (e) {}
    var rec = null, rank = 0;
    ps.sets.forEach(function (r, i) { if (r.grp === LB_PICK_SEL) { rec = r; rank = i + 1; } });
    if (!rec) {
      info.textContent = ps.fe ? 'Chạm một bộ trong danh sách để xem chi tiết.' : '';
      btn.disabled = true; btn.style.opacity = '.55';
      btn.textContent = 'Lấy bộ đã chọn (Bạch Kim)';
      return;
    }
    var free = st ? (gameConst('INV_MAX', 60) - ((st.inv || []).length)) : 0;
    info.textContent = 'Bộ ' + rec.name + ' — ' + rec.facName + ' · hạng ' + rank + '/' + ps.sets.length + ' · sức mạnh ' + rec.score + 'đ · túi còn ' + free + ' ô trống';
    btn.textContent = 'Lấy bộ ' + rec.name + ' (Bạch Kim)';
    btn.disabled = !st || free < 10;
    btn.style.opacity = btn.disabled ? '.55' : '';
  }
  function onPickGrant() {
    if (!gameReady()) { msg('Game chưa sẵn sàng.'); return; }
    var mk = gameFn('makeSetItem'), pres = gameFn('platResult');
    if (!mk || !pres) { msg('Game chưa nạp đủ dữ liệu chế đồ — đợi vài giây rồi thử lại.'); return; }
    if (LB_PICK_SEL === null) { msg('Hãy chọn một bộ trong danh sách trước.'); return; }
    try {
      var s = liveState();
      var plan = planForGrp(LB_PICK_SEL, s);
      if (!plan.ok) { msg(plan.msg); return; }
      var need = plan.rows.length;
      var free = gameConst('INV_MAX', 60) - ((s.inv || []).length);
      if (free < need) {
        msg('Hành trang không đủ chỗ: bộ cần ' + need + ' ô trống, túi chỉ còn ' + free + ' ô. Dọn túi rồi lấy lại.');
        return;
      }
      if (!Array.isArray(s.inv)) s.inv = [];
      if (typeof s.uid !== 'number') s.uid = 1;
      var made = createPlatItems(s, plan.rows);
      if (!made.length) { msg('Không tạo được món nào của bộ ' + plan.setName + ' — dữ liệu bộ lỗi.'); return; }
      backupNow();
      msg('Đã nhận ' + made.length + '/' + need + ' món Bạch Kim bộ ' + plan.setName + ' (' + (plan.fac ? plan.fac.n : 'Không phái') + ') — game sẽ tải lại.');
      setTimeout(function () { commitState(s); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }

  /* ---------- 4) Lệnh bài = vật phẩm thật trong túi ---------- */
  /* Host: Áo giáp (detail 2, list[0] "Sa Di phục") — chỉ số gốc yếu nhất
     game nên không bao giờ được game ưu tiên tự mặc; instance ghi đè tên
     "Lệnh Bài GM", giá 0, icon GM riêng và lock=1 (khóa gốc của game).
     Cấu hình này đã kiểm chứng sống sót qua vòng quét định kỳ của game
     (bản host detail 9 thì bị xóa sau ~90s). */
  var TOK_NAME = 'Lệnh Bài GM', TOK_ICON = 'img/i/lb_gm.png';
  function tokenDef() {
    try {
      var cats = (window.JX && window.JX.items) || [];
      for (var i = 0; i < cats.length; i++) {
        if (cats[i] && cats[i].detail === 2 && cats[i].list && cats[i].list[0]) return cats[i].list[0];
      }
    } catch (e) {}
    return { k: 0, p: 0, n: '', ic: 'img/i/2_0.png', lvl: 1, s: 0, base: [[30, 50, 50], [31, 15, 15]], req: [[36, 1], [32, 30], [38, 0]] };
  }
  function makeToken(st) {
    var def = tokenDef();
    return {
      uid: st.uid++, d: 2, k: def.k, p: def.p, n: TOK_NAME, ic: TOK_ICON,
      lvl: def.lvl, s: def.s, base: JSON.parse(JSON.stringify(def.base || [])), req: JSON.parse(JSON.stringify(def.req || [])),
      price: 0, mag: [], r: 0, lb: 1, lock: 1
    };
  }
  /* Ép instance lệnh bài về đúng chuẩn GM (tên/icon/khóa/giá) — instance từ
     bản cũ (tên "Lệnh Bài", icon ngọc bội, chưa khóa) được nâng cấp tại chỗ,
     giữ nguyên uid. Trả về true nếu có sửa. */
  function fixTokenFields(it) {
    if (!it) return false;
    var dirty = false;
    if (it.n !== TOK_NAME) { it.n = TOK_NAME; dirty = true; }
    if (it.ic !== TOK_ICON) { it.ic = TOK_ICON; dirty = true; }
    if (!it.lock) { it.lock = 1; dirty = true; }
    if (it.price !== 0) { it.price = 0; dirty = true; }
    return dirty;
  }
  /* Chống vòng lặp: tối đa 4 lần tự chữa trong 10 phút, mỗi lần cách nhau ≥8s. */
  function fixAllowed() {
    try {
      var log = JSON.parse(localStorage.getItem(FKEY) || '[]');
      var now = Date.now();
      log = log.filter(function (t) { return now - t < 600000; });
      if (log.length >= 4) return false;
      if (log.length && now - log[log.length - 1] < 8000) return false;
      log.push(now);
      localStorage.setItem(FKEY, JSON.stringify(log));
      return true;
    } catch (e) { return true; }
  }

  /* ---------- 3c) Sửa đồ đang mặc + canh độ bền ----------
     v11: game đã BỎ độ bền — ba chỗ trừ độ bền trong 3.engine bị gỡ và
     getItemCurDur() trong 2.skills_data luôn trả max, nên đồ không bao giờ
     mòn hay hỏng trong lúc chơi (dòng ẩn không còn bị tắt vì đồ hỏng).
     Lệnh Bài chỉ còn làm lớp dự phòng cho SAVE CŨ: ghim thẳng giá trị dur
     lưu trong save (đồ đang mặc + đồ trong túi) về đầy, để cả những chỗ
     game đọc dur thô (huy hiệu "hỏng" trên thẻ đồ) cũng sạch. Vì vậy hàm
     dưới đây tính cur từ it.dur THÔ chứ không qua getItemCurDur (hàm đó
     giờ luôn báo đầy). Nút thủ công "Sửa đồ đang mặc" giữ nguyên. */
  var lbLastRepair = 0; /* lbRepairGuard */
  function lbGameS() {
    try { if (typeof S !== 'undefined' && S) return S; } catch (e) {}
    try { if (window.S) return window.S; } catch (e) {}
    try { var v = eval('S'); if (v) return v; } catch (e) {}
    return null;
  }
  function lbRepairList(eq) {
    var mx = gameFn('getItemMaxDur');
    if (!mx || !eq) return null;
    var out = [];
    for (var k in eq) {
      var it = eq[k];
      if (!it || it.indestructible || it.d == null || it.d >= 10) continue;
      var m = 0, c = 0;
      try {
        m = mx(it);
        /* cur = giá trị dur THÔ trong save (kẹp [0, max] như game gốc);
           món không có trường dur thì game vốn đã tính là đầy. */
        c = (typeof it.dur === 'number') ? Math.max(0, Math.min(m, it.dur)) : m;
      } catch (e) { continue; }
      if (m > 0) out.push({ it: it, max: m, cur: c });
    }
    return out;
  }
  function lbBelowMax(list) {
    return !!list && list.some(function (r) { return r.cur < r.max; });
  }
  function lbRepairApply(eq, onlyBroken) {
    var list = lbRepairList(eq);
    if (!list) return -1;
    var fixed = 0;
    list.forEach(function (r) {
      if (onlyBroken && r.cur > 0) return;
      if (r.cur < r.max) { r.it.dur = r.max; fixed++; }
    });
    return fixed;
  }
  function lbAfterRepair() {
    var rc = gameFn('recalc'), sv = gameFn('save'), rf = gameFn('refresh');
    try { if (rc) rc(); } catch (e) {}
    try { if (rf) rf(); } catch (e) {}
    try { if (sv) sv(); } catch (e) {}
  }
  function lbRepairGuard() {
    var now = Date.now();
    if (now - lbLastRepair < 10000) return;
    var S2 = lbGameS();
    if (S2 && S2.fac && S2.eq) {
      var list = lbRepairList(S2.eq);
      if (!list) return;
      var invList = Array.isArray(S2.inv) ? lbRepairList(S2.inv) : null;
      if (!lbBelowMax(list) && !lbBelowMax(invList)) return;
      lbLastRepair = now;
      var n = lbRepairApply(S2.eq, false);
      if (Array.isArray(S2.inv)) n += lbRepairApply(S2.inv, false);
      if (n > 0) lbAfterRepair();
      return;
    }
    /* Không chạm được S sống -> đường commit (tải lại), qua cổng fixAllowed. */
    if (localStorage.getItem(PKEY)) return;
    var st;
    try { st = liveState(); } catch (e) { return; }
    if (!st || !st.fac || !st.eq) return;
    var list2 = lbRepairList(st.eq);
    if (!list2) return;
    var invList2 = Array.isArray(st.inv) ? lbRepairList(st.inv) : null;
    if (!lbBelowMax(list2) && !lbBelowMax(invList2)) return;
    if (!fixAllowed()) return;
    lbLastRepair = now;
    var n2 = lbRepairApply(st.eq, false);
    if (Array.isArray(st.inv)) n2 += lbRepairApply(st.inv, false);
    if (n2 > 0) commitState(st);
  }
  function onRepairGear() {
    var S2 = lbGameS();
    if (S2 && S2.fac && S2.eq) {
      var n = lbRepairApply(S2.eq, false);
      if (n < 0) { msg('Chưa đọc được dữ liệu độ bền của game.'); return; }
      if (n > 0) { lbAfterRepair(); msg('Đã sửa ' + n + ' món đang mặc — độ bền đầy lại.'); }
      else msg('Đồ đang mặc còn tốt, chưa món nào cần sửa.');
      return;
    }
    try {
      var st = liveState();
      if (!st || !st.eq) { msg('Hãy vào nhân vật trước đã.'); return; }
      var n2 = lbRepairApply(st.eq, false);
      if (n2 < 0) { msg('Chưa đọc được dữ liệu độ bền của game.'); return; }
      if (!n2) { msg('Đồ đang mặc còn tốt, chưa món nào cần sửa.'); return; }
      backupNow();
      msg('Đã sửa ' + n2 + ' món — game sẽ tải lại.');
      setTimeout(function () { commitState(st); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }

  function ensureItem() {
    if (!gameReady() || !window.JX) return;
    if (localStorage.getItem(PKEY)) return; /* đang có commit khác chờ áp dụng */
    /* v49 perf: đường nhanh đọc S sống — lệnh bài đã đúng 1 cái trong
       túi, không bị mặc, trường đã chuẩn thì khỏi parse cả save
       (liveState = saveFileText+JSON.parse+unpack mỗi 1,5s gây giật). */
    try {
      var LS = (typeof S !== 'undefined' && S) ? S : window.S;
      if (LS && LS.fac && Array.isArray(LS.inv)) {
        var toks0 = LS.inv.filter(function (it) { return it && it.lb; });
        var eqLb = false;
        if (LS.eq) for (var kk in LS.eq) if (LS.eq[kk] && LS.eq[kk].lb) eqLb = true;
        if (toks0.length === 1 && !eqLb && !fixTokenFields(toks0[0])) {
          try { lbRepairGuard(); } catch (e) {}
          return;
        }
      }
    } catch (e) {}
    var st;
    try { st = liveState(); } catch (e) { return; } /* chưa vào nhân vật */
    if (!st || !st.fac) return; /* S đang là save trắng ở màn hình chọn nhân vật — chụp lúc này sẽ xóa nhân vật thật */
    if (!Array.isArray(st.inv)) return;
    var changed = false, i, k;
    /* Bị mặc lên người -> tháo về túi. */
    if (st.eq) {
      for (k in st.eq) {
        if (st.eq[k] && st.eq[k].lb) { st.inv.push(st.eq[k]); st.eq[k] = null; changed = true; }
      }
    }
    var toks = st.inv.filter(function (it) { return it && it.lb; });
    if (!toks.length) {
      st.inv.push(makeToken(st));
      changed = true;
    } else if (toks.length > 1) {
      var keepUid = toks[0].uid, seen = false;
      st.inv = st.inv.filter(function (it) {
        if (it && it.lb) { if (!seen && it.uid === keepUid) { seen = true; return true; } return false; }
        return true;
      });
      changed = true;
    }
    /* Nâng cấp instance cũ lên chuẩn GM + khóa cứng (giữ nguyên uid). */
    var kept = st.inv.filter(function (it) { return it && it.lb; })[0];
    if (kept && fixTokenFields(kept)) changed = true;
    if (changed && fixAllowed()) commitState(st);
    try { lbRepairGuard(); } catch (e) {}
  }

  /* Chạm ô lệnh bài trong lưới túi -> mở panel, không cho popup của game mở. */
  function cellTokenUid(target) {
    if (!target || !target.closest) return null;
    var cell = target.closest('#t-inv .invgrid .it, .u2bag .invgrid .it');
    if (!cell) return null;
    var uid = cell.getAttribute('data-uid');
    if (uid === null || uid === undefined || uid === '') return null;
    uid = +uid;
    try {
      var LS2 = (typeof S !== 'undefined' && S) ? S : window.S;
      if (LS2 && Array.isArray(LS2.inv)) {
        var it0 = LS2.inv.filter(function (x) { return x && x.uid === uid; })[0];
        return (it0 && it0.lb) ? uid : null;
      }
      var st = liveState();
      var it = (st.inv || []).filter(function (x) { return x && x.uid === uid; })[0];
      if (it && it.lb) return uid;
    } catch (e) {}
    return null;
  }
  /* Mở panel ngay ở pointerdown (sự kiện đầu tiên của một cú chạm) — nếu chờ
     'click' thì chính preventDefault ở pointerdown có thể nuốt mất click.
     openPanel() gọi lặp lại vô hại nên các sự kiện sau cứ chặn tiếp. */
  ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (cellTokenUid(e.target) === null) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (ev === 'pointerdown' || ev === 'click') openPanel();
    }, true);
  });

  /* ---------- 5) Panel lệnh bài ---------- */
  var CSS = '\
#lbPanel{position:fixed;inset:0;z-index:999991;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center}\
#lbBox{background:#171310;border:2px solid #c9a227;border-radius:14px;width:min(560px,94vw);max-height:92vh;overflow-y:auto;color:#e8dcc0;padding:14px 16px;font-size:15px;box-shadow:0 10px 40px rgba(0,0,0,.8)}\
#lbBox h2{margin:0 0 2px;color:#ffd98a;font-size:20px;text-align:center;letter-spacing:1px}\
#lbBox .sub{text-align:center;color:#b8a888;font-size:13px;margin-bottom:10px}\
.lbRow{display:flex;align-items:center;gap:8px;margin:4px 0}\
.lbRow label{flex:0 0 118px;color:#ffd98a}\
.lbRow input[type=number]{flex:1;background:#241d16;border:1px solid #6b5836;border-radius:8px;color:#fff;padding:8px;font-size:16px;min-width:0}\
.lbQ{background:#3a2c17;border:1px solid #6b5836;color:#ffd98a;border-radius:8px;padding:7px 10px;cursor:pointer;font-size:13px;white-space:nowrap;min-height:40px}\
.lbBig{width:100%;background:linear-gradient(180deg,#8a1f1f,#5f1212);color:#ffd98a;border:2px solid #c9a227;border-radius:10px;padding:12px;font-size:17px;font-weight:bold;cursor:pointer;margin:10px 0 4px}\
.lbSec{border:1px solid #4a3a22;border-radius:10px;margin-top:10px;overflow:hidden}\
.lbSecH{display:flex;align-items:center;justify-content:space-between;width:100%;box-sizing:border-box;background:#241a10;border:none;color:#ffd98a;font-size:16px;font-weight:bold;padding:10px 12px;cursor:pointer;min-height:46px;text-align:left}\
.lbSecH .lbChev{color:#b8a888;font-size:14px}\
.lbSecBody{padding:6px 10px 8px}\
.lbCnt{color:#9fe08a;font-weight:bold}\
.lbNote{color:#b8a888;font-size:12px;margin:0 0 3px;line-height:1.3}\
.lbGrantBtn{background:linear-gradient(180deg,#8a1f1f,#5f1212);border:2px solid #c9a227;color:#ffd98a;border-radius:8px;padding:9px 18px;cursor:pointer;font-size:15px;font-weight:bold;white-space:nowrap;min-height:44px}\
.lbTog{display:flex;align-items:center;gap:8px;margin:6px 0;cursor:pointer}\
.lbTog input{width:20px;height:20px;accent-color:#c9a227}\
#lbTxt{width:100%;box-sizing:border-box;background:#241d16;border:1px solid #6b5836;border-radius:8px;color:#cfc4a8;padding:8px;font-size:11px;height:64px}\
#lbPickList{max-height:44vh;overflow-y:auto;border:1px solid #4a3a22;border-radius:8px;padding:4px;margin-top:8px}\
.lbSetBtn{display:block;width:100%;text-align:left;background:#241d16;border:1px solid #4a3a22;color:#e8dcc0;border-radius:8px;padding:8px 10px;margin:3px 0;cursor:pointer;font-size:13px}\
.lbSetBtn.mine{border-color:#8a6d2f}\
.lbSetBtn.def{background:#3a2c17}\
.lbSetBtn.sel{border-color:#ffd98a;background:#4a3517;color:#ffd98a}\
.lbBtn2{background:#3a2c17;border:1px solid #6b5836;color:#ffd98a;border-radius:8px;padding:9px 12px;cursor:pointer;font-size:14px}\
#lbMsg{text-align:center;min-height:18px;color:#9fe08a;font-size:13px;margin-top:4px}\
#lbClose{float:right;background:none;border:none;color:#ffd98a;font-size:22px;cursor:pointer;line-height:1}\
';
  function fmt(n) { return (Math.floor(Math.abs(n)) + '').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  function buildUI() {
    if (document.getElementById('lbPanel')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var wrap = document.createElement('div');
    wrap.id = 'lbPanel';
    wrap.innerHTML =
      '<div id="lbBox">' +
      '<button id="lbClose">✕</button>' +
      '<h2>⚜ LỆNH BÀI GM ⚜</h2>' +
      '<div class="sub" id="lbInfo">…</div>' +
      '<div class="lbSec"><button class="lbSecH" data-sec="cur"><span>💰 Tiền &amp; Cấp độ</span><span class="lbChev">▾</span></button>' +
      '<div class="lbSecBody" id="lbSec-cur">' +
      '<div class="lbRow"><label>Vàng</label><input type="number" id="lbGold" min="0">' +
      '<button class="lbQ" data-add="lbGold:100000">+100K</button><button class="lbQ" data-add="lbGold:1000000">+1M</button><button class="lbQ" data-add="lbGold:100000000">+100M</button></div>' +
      '<div class="lbRow"><label>Kim Nguyên Bảo</label><input type="number" id="lbKnb" min="0"></div>' +
      '<div class="lbRow"><label>Quân Công</label><input type="number" id="lbQC" min="0">' +
      '<button class="lbQ" data-add="lbQC:2000">+2K</button><button class="lbQ" data-add="lbQC:10000">+10K</button><button class="lbQ" data-add="lbQC:100000">+100K</button></div>' +
      '<div class="lbNote" id="lbQCNote"></div>' +
      '<div class="lbRow"><label>Cấp độ</label><input type="number" id="lbLvl" min="1" max="200"></div>' +
      '<div class="lbRow"><label>Chuyển sinh</label><input type="number" id="lbReb" min="0" max="500"></div>' +
      '<div class="lbNote" id="lbRebNote"></div>' +
      '<div class="lbRow"><button class="lbBtn2" id="lbRebornNow" style="flex:1">🔄 Chuyển sinh thật ngay (về cấp 1, hoàn điểm)</button></div>' +
      '<button class="lbBig" id="lbApply">ÁP DỤNG &amp; TẢI LẠI GAME</button>' +
      '</div></div>' +
      '<div id="lbMsg"></div>' +
      '<div class="lbSec"><button class="lbSecH" data-sec="grant"><span>🎁 Nhận vật phẩm</span><span class="lbChev">▾</span></button>' +
      '<div class="lbSecBody" id="lbSec-grant">' +
      '<div class="lbRow"><label>Đá Ngũ Hành</label><input type="number" id="lbAmtDnh" min="1" value="10">' +
      '<button class="lbGrantBtn" id="lbGrantDnh">Thêm</button></div>' +
      '<div class="lbNote">Đang có: <span class="lbCnt" id="lbCntDnh">0</span></div>' +
      '<div class="lbRow"><label>Chân Khí Hoàn</label><input type="number" id="lbAmtCkh" min="1" value="100">' +
      '<button class="lbGrantBtn" id="lbGrantCkh">Thêm</button></div>' +
      '<div class="lbNote">Đang có: <span class="lbCnt" id="lbCntCkh">0</span></div>' +
      '<div class="lbRow"><label>Thần Bí Khoáng Thạch</label><input type="number" id="lbAmtMys" min="1" value="100">' +
      '<button class="lbGrantBtn" id="lbGrantMys">Thêm</button></div>' +
      '<div class="lbNote">Đang có: <span class="lbCnt" id="lbCntMys">0</span></div>' +
      '<div class="lbRow"><label>Tinh Chùy</label><input type="number" id="lbAmtTc" min="1" value="100">' +
      '<button class="lbGrantBtn" id="lbGrantTc">Thêm</button></div>' +
      '<div class="lbNote">Đang có: <span class="lbCnt" id="lbCntTc">0</span></div>' +
      '<div class="lbRow"><label>Ấn 120–180 (mỗi bậc)</label><input type="number" id="lbAmtAn" min="1" value="50">' +
      '<button class="lbGrantBtn" id="lbGrantAn">Thêm</button></div>' +
      '<div class="lbNote">Đang có: <span class="lbCnt" id="lbCntAn">0</span></div>' +
      '<div class="lbRow"><label>Ngọc Văn Cương (mỗi loại)</label><input type="number" id="lbAmtVc" min="1" value="30">' +
      '<button class="lbGrantBtn" id="lbGrantVc">Thêm</button></div>' +
      '<div class="lbNote">Đang có: <span class="lbCnt" id="lbCntVc">0</span></div>' +
      '<div class="lbRow"><label>Kim Cương (đục lỗ)</label><input type="number" id="lbAmtKc" min="1" value="100">' +
      '<button class="lbGrantBtn" id="lbGrantKc">Thêm</button></div>' +
      '<div class="lbNote">Đang có: <span class="lbCnt" id="lbCntKc">0</span></div>' +
      '<div class="lbRow"><label>Mảnh Boss (mỗi loại)</label><input type="number" id="lbAmtSh" min="1" value="20">' +
      '<button class="lbGrantBtn" id="lbGrantSh">Thêm</button></div>' +
      '<div class="lbNote">Đang có: <span class="lbCnt" id="lbCntSh">0</span></div>' +
      '</div></div>' +
      '<div class="lbSec"><button class="lbSecH" data-sec="plat"><span>⚜ Đồ Bạch Kim nguyên bộ</span><span class="lbChev">▾</span></button>' +
      '<div class="lbSecBody" id="lbSec-plat">' +
      '<button class="lbBig" id="lbPlat">Lấy bộ Đằng Long</button>' +
      '<div class="sub" id="lbPlatNote" style="margin:2px 0 0"></div>' +
      '<div id="lbDlWrap"></div>' +
      '<div id="lbTsWrap"></div>' +
      '</div>' +
      '</div></div>' +
      '<div class="lbSec"><button class="lbSecH" data-sec="misc"><span>⚙ Công tắc &amp; Save</span><span class="lbChev">▾</span></button>' +
      '<div class="lbSecBody" id="lbSec-misc">' +
      '<label class="lbTog" id="lbTXpRow"><input type="checkbox" id="lbTXp"> Lên cấp nhanh x100 (bật là có hiệu lực ngay)</label>' +
      '<div class="lbRow" id="lbRepairRow"><button class="lbBtn2" id="lbRepair">🔧 Sửa đồ đang mặc</button></div>' +
      '<div class="lbRow" id="lbAlbumRow"><button class="lbBtn2" id="lbAlbumFull">📖 Mở full Sưu Tầm</button></div>' +
      '<div style="border-top:1px solid #4a3a22;margin-top:8px;padding-top:8px">' +
      '<textarea id="lbTxt" placeholder="Dán nội dung save đã xuất từ bản gốc vào đây…"></textarea>' +
      '<div class="lbRow"><button class="lbBtn2" id="lbExport">Xuất save hiện tại</button>' +
      '<button class="lbBtn2" id="lbImport">Nhập save &amp; tải lại</button></div>' +
      '<div class="lbRow"><button class="lbBtn2" id="lbBackup">Sao lưu save</button>' +
      '<button class="lbBtn2" id="lbRestore">Khôi phục bản sao lưu</button></div></div>' +
      '</div></div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.style.display = 'none'; });
    document.getElementById('lbClose').addEventListener('click', function () { wrap.style.display = 'none'; });
    wrap.querySelectorAll('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-add').split(':');
        var inp = document.getElementById(parts[0]);
        inp.value = (parseInt(inp.value || '0', 10) || 0) + parseInt(parts[1], 10);
      });
    });
    document.getElementById('lbApply').addEventListener('click', onApply);
    document.getElementById('lbGrantDnh').addEventListener('click', function () { onGrantMat('dnh', 'lbAmtDnh', 'Đá Ngũ Hành'); });
    document.getElementById('lbGrantCkh').addEventListener('click', function () { onGrantMat('ckh', 'lbAmtCkh', 'Chân Khí Hoàn'); });
    document.getElementById('lbGrantMys').addEventListener('click', function () { onGrantMat('mys', 'lbAmtMys', 'Thần Bí Khoáng Thạch'); });
    document.getElementById('lbGrantTc').addEventListener('click', function () { onGrantMat('tinhchuy', 'lbAmtTc', 'Tinh Chùy'); });
    document.getElementById('lbGrantAn').addEventListener('click', function () { onGrantGear('an', 'lbAmtAn'); });
    document.getElementById('lbGrantSh').addEventListener('click', function () { onGrantGear('sh', 'lbAmtSh'); });
    document.getElementById('lbGrantVc').addEventListener('click', function () { onGrantVc('lbAmtVc'); });
    document.getElementById('lbGrantKc').addEventListener('click', function () { onGrantMat('kc', 'lbAmtKc', 'Kim Cương'); });
    wrap.querySelectorAll('.lbSecH').forEach(function (h) {
      h.addEventListener('click', function () { toggleSec(h.getAttribute('data-sec')); });
    });
    applySecStates();
    document.getElementById('lbPlat').addEventListener('click', onPlat);
    var _lbT=document.getElementById('lbPickToggle'); if(_lbT)_lbT.addEventListener('click', function () {
      var w = document.getElementById('lbPickWrap');
      var open = w.style.display !== 'none';
      w.style.display = open ? 'none' : 'block';
      var t = document.getElementById('lbPickToggle');
      t.textContent = t.textContent.replace(open ? '▴' : '▾', open ? '▾' : '▴');
    });
    var _lbG=document.getElementById('lbPickGrant'); if(_lbG)_lbG.addEventListener('click', onPickGrant);
    document.getElementById('lbExport').addEventListener('click', onExport);
    document.getElementById('lbImport').addEventListener('click', onImport);
    document.getElementById('lbBackup').addEventListener('click', function () { msg(backupNow() ? 'Đã sao lưu save hiện tại.' : 'Chưa có save để sao lưu.'); });
    document.getElementById('lbRestore').addEventListener('click', onRestore);
    document.getElementById('lbRepair').addEventListener('click', onRepairGear);
    document.getElementById('lbAlbumFull').addEventListener('click', function () {
      try {
        if (typeof window.albumFillFull === 'function' && window.albumFillFull(true)) msg('Đã mở full Sưu Tầm: tất cả các bộ đều đủ ✓ (thưởng +30%).');
        else msg('Chưa mở được Sưu Tầm — hãy vào trong game trước.');
      } catch (e) { msg('Lỗi mở Sưu Tầm: ' + (e && e.message || e)); }
    });
    document.getElementById('lbRebornNow').addEventListener('click', onRebornNow);
    var c = cfg();
    document.getElementById('lbTXp').checked = !!c.fastxp;
    document.getElementById('lbTXp').addEventListener('change', function (e) { onToggle('fastxp', e.target.checked); });
  }
  function msg(t) { var m = document.getElementById('lbMsg'); if (m) m.textContent = t; }

  /* ---------- 5b) Mục gập/mở + Quân Công + Nhận vật phẩm ---------- */
  var SEC_IDS = ['cur', 'grant', 'plat', 'misc'];
  function secStates() {
    var c = cfg(), s = (c && c.secs) || {};
    return {
      cur: s.cur === undefined ? true : !!s.cur,
      grant: s.grant === undefined ? true : !!s.grant,
      plat: s.plat === undefined ? true : !!s.plat,
      misc: s.misc === undefined ? false : !!s.misc
    };
  }
  function applySecStates() {
    var st = secStates();
    SEC_IDS.forEach(function (id) {
      var body = document.getElementById('lbSec-' + id);
      var head = document.querySelector('.lbSecH[data-sec="' + id + '"]');
      if (body) body.style.display = st[id] ? '' : 'none';
      if (head) { var ch = head.querySelector('.lbChev'); if (ch) ch.textContent = st[id] ? '▾' : '▸'; }
    });
  }
  function toggleSec(id) {
    var st = secStates();
    st[id] = !st[id];
    setCfg('secs', st);
    applySecStates();
  }
  function matCount(st, mid) {
    try { return (st && st.mats && st.mats.misc && st.mats.misc[mid]) || 0; } catch (e) { return 0; }
  }
  /* Bậc Quan Hàm: ưu tiên đọc TK_MILITARY_RANKS của game; không đọc được
     thì dùng bảng đã kiểm chứng từ chính dữ liệu game (chỉ lấy mốc + tên). */
  var TK_RANK_FALLBACK = [
    { pts: 2000, name: 'Hiệp Kích' }, { pts: 10000, name: 'Bách Phu Trưởng' },
    { pts: 30000, name: 'Thống Lĩnh' }, { pts: 70000, name: 'Phó Tướng' },
    { pts: 150000, name: 'Đại Tướng' }, { pts: 300000, name: 'Nguyên Soái' }
  ];
  function tkRanks() {
    try { var r = eval('TK_MILITARY_RANKS'); if (r && r.length) return r; } catch (e) {}
    return TK_RANK_FALLBACK;
  }
  function tkInfo(st) {
    var tk = (st && st.tk) || {};
    var total = tk.totalPts || 0, ranks = tkRanks(), cur = null, next = null;
    for (var i = 0; i < ranks.length; i++) {
      if (total >= ranks[i].pts) cur = ranks[i];
      else { next = ranks[i]; break; }
    }
    return { pts: tk.pts || 0, total: total, cur: cur, next: next };
  }
  function refreshQCNote(st) {
    var el = document.getElementById('lbQCNote');
    if (!el) return;
    if (!st) { el.textContent = ''; return; }
    var i = tkInfo(st);
    var t = 'Đã tích lũy: ' + fmt(i.total) + ' · Quan hàm: ' + (i.cur ? i.cur.name : 'chưa có');
    if (i.next) t += ' · còn ' + fmt(i.next.pts - i.total) + ' nữa tới ' + i.next.name;
    else if (i.cur) t += ' · bậc cao nhất rồi';
    t += '. Tăng Quân Công là quan hàm tăng theo luôn.';
    el.textContent = t;
  }
  /* ---------- 5c) Chuyển sinh ---------- */
  /* Số lần nằm ở rw.stat.reborn; game đọc qua rebornN() (kẹp REBORN_MAX).
     Hằng/cổng lấy thẳng từ game, không đọc được thì dùng giá trị đã kiểm
     chứng từ bundle: REBORN_MAX 500; rebornReqLv: <10 -> 100, <50 -> 150,
     <100 -> 180, còn lại 150; REB_ATTR 20 điểm tiềm năng/lần, REB_SK 2
     điểm kỹ năng/lần (doReborn của game dùng đúng các hằng này). */
  function rebMax() { return gameConst('REBORN_MAX', 500); }
  function rebReqLv(n) {
    var f = gameFn('rebornReqLv');
    if (f) { try { var v = f(n); if (typeof v === 'number' && v > 0) return v; } catch (e) {} }
    return n < 10 ? 100 : n < 50 ? 150 : n < 100 ? 180 : 150;
  }
  function rebCountOf(st) {
    var v = st && st.rw && st.rw.stat && st.rw.stat.reborn;
    v = Math.floor(+v) || 0;
    return Math.max(0, Math.min(rebMax(), v));
  }
  function refreshRebNote(st) {
    var el = document.getElementById('lbRebNote');
    if (!el) return;
    if (!st) { el.textContent = ''; return; }
    var n = rebCountOf(st), mx = rebMax();
    var t = 'Hiện tại: ' + n + ' lần · sát thương +' + (n * 10) + '% · sinh lực +' + (n * 2) +
      '% · nội lực +' + n + '% · phòng thủ +' + (n * 10) + ' · kháng tối đa +' + Math.min(35, n) + '. ' +
      'Đặt số lần rồi bấm ÁP DỤNG = chỉnh thẳng số lần (không về cấp — chỉ số tính theo số lần, hạ xuống cũng được). ' +
      'Nút Chuyển sinh thật chạy đúng luật game (về cấp 1, hoàn điểm, giữ đồ và chiêu 90/150), chỉ bỏ qua yêu cầu cấp.';
    t += n < mx ? ' Lần kế cần cấp ' + rebReqLv(n) + ' (tối đa ' + mx + ' lần).' : ' Đã đạt tối đa ' + mx + ' lần.';
    el.textContent = t;
  }
  /* Chuyển sinh thật: gọi doReborn() của game trên S sống — xem ghi chú
     đầu file về cổng cấp tạm nâng + bù điểm dư theo cấp thật. */
  function onRebornNow() {
    var S2 = lbGameS();
    if (!S2 || !S2.fac) { msg('Hãy vào nhân vật trước đã.'); return; }
    var doRb = gameFn('doReborn');
    if (!doRb) { msg('Chưa đọc được hàm chuyển sinh của game — đợi vài giây rồi thử lại.'); return; }
    var facOk = false;
    try { var FACg = eval('FAC'); facOk = !!(FACg && FACg[S2.fac]); } catch (e) {}
    if (!facOk) { msg('Chưa đọc được dữ liệu phái của nhân vật — chuyển sinh thật cần nhân vật đã vào phái.'); return; }
    var rwFn = gameFn('RW');
    try { if (rwFn) rwFn(); } catch (e) {}
    if (!S2.rw || typeof S2.rw !== 'object') S2.rw = {};
    if (!S2.rw.stat || typeof S2.rw.stat !== 'object') S2.rw.stat = {};
    var n0 = Math.floor(S2.rw.stat.reborn || 0);
    var mx = rebMax();
    if (n0 >= mx) { msg('Đã chuyển sinh tối đa ' + mx + ' lần rồi.'); return; }
    var req = rebReqLv(n0);
    var realLvl = S2.lvl || 1;
    /* Điểm dư theo CẤP THẬT — đúng công thức doReborn:
       bonusAtp = max(bonusAtp, (attrPts + str+dex+vit+eng) − ((lvl−1)×pp + REB_ATTR×n0))
       bonusSkp = max(bonusSkp, (skPts + max(0, spentSkp−1)) − ((lvl−1)×sp + REB_SK×n0))
       với spentSkp = tổng cấp chiêu KHÔNG phải trấn phái 90/150. */
    var pr = ptsPerLevel();
    var rebAttr = gameConst('REB_ATTR', 20), rebSk = gameConst('REB_SK', 2);
    var at = S2.attr || {};
    var spentAttr = (S2.attrPts || 0) + (at.str || 0) + (at.dex || 0) + (at.vit || 0) + (at.eng || 0);
    var realBonusAtp = Math.max(S2.bonusAtp || 0, spentAttr - (Math.max(0, realLvl - 1) * pr.pp + rebAttr * n0));
    var SKG = null;
    try { SKG = eval('SK'); } catch (e) {}
    var spentSkp = 0;
    if (S2.sk) for (var sid in S2.sk) {
      var d = SKG && SKG[sid];
      spentSkp += (d && (d.tier === 90 || d.tier === 150)) ? 0 : (S2.sk[sid] || 0);
    }
    var curTotalSkp = (S2.skPts || 0) + Math.max(0, spentSkp - 1);
    var realBonusSkp = Math.max(S2.bonusSkp || 0, curTotalSkp - (Math.max(0, realLvl - 1) * pr.sp + rebSk * n0));
    var lifted = false;
    if (realLvl < req) { S2.lvl = req; lifted = true; }
    var err = null;
    try { doRb(); } catch (e) { err = e; }
    var n1 = Math.floor((S2.rw && S2.rw.stat && S2.rw.stat.reborn) || 0);
    if (err || n1 !== n0 + 1) {
      if (lifted) {
        S2.lvl = realLvl;
        var sv0 = gameFn('save');
        try { if (sv0) sv0(); } catch (e) {}
      }
      msg(err ? ('Lỗi chuyển sinh: ' + err.message) : 'Đã hủy chuyển sinh.');
      return;
    }
    /* Bù phần điểm dư mà cấp tạm nâng làm tính thiếu (chỉ cộng thêm,
       không bao giờ trừ — khi cấp thật đã đủ cổng thì chênh = 0). */
    var dirty = false;
    var dA = realBonusAtp - (S2.bonusAtp || 0);
    if (dA > 0) { S2.bonusAtp = realBonusAtp; S2.attrPts = (S2.attrPts || 0) + dA; dirty = true; }
    var dS = realBonusSkp - (S2.bonusSkp || 0);
    if (dS > 0) { S2.bonusSkp = realBonusSkp; S2.skPts = (S2.skPts || 0) + dS; dirty = true; }
    if (dirty) { var sv = gameFn('save'); try { if (sv) sv(); } catch (e) {} }
    msg('Đã chuyển sinh lần ' + n1 + ' — về cấp 1, điểm đã hoàn như chuyển sinh thật.');
    try { openPanel(); } catch (e) {}
  }

  /* Cấp vật phẩm misc đúng ngữ nghĩa matAdd() của game (cộng dồn vào
     s.mats.misc[id]) rồi commit như mọi sửa save khác. */
  function onGrantMat(mid, inputId, label) {
    if (!gameReady()) { msg('Game chưa sẵn sàng.'); return; }
    var n = num(inputId);
    if (n === null || n <= 0) { msg('Nhập số lượng ' + label + ' lớn hơn 0.'); return; }
    try {
      var s = liveState();
      if (!s.mats || typeof s.mats !== 'object') s.mats = {};
      if (!s.mats.misc || typeof s.mats.misc !== 'object') s.mats.misc = {};
      s.mats.misc[mid] = (s.mats.misc[mid] || 0) + n;
      backupNow();
      msg('Đã thêm ' + fmt(n) + ' ' + label + ' — đang có ' + fmt(s.mats.misc[mid]) + '. Game sẽ tải lại.');
      setTimeout(function () { commitState(s); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }
  /* Part 5: cấp ấn/mảnh trục 120–180 — cộng vào s.mats.misc rồi commit
     như mọi grant khác. 'an' = mỗi bậc an_120..an_180; 'sh' = mỗi loại
     mảnh sh_<bậc>_<ô> (70 loại). */
  /* v45: ngọc Văn Cương — 8 loại vc_* trong mats.misc, cộng mỗi loại
     n viên rồi commit như mọi grant khác. */
  function onGrantVc(inputId) {
    if (!gameReady()) { msg('Game chưa sẵn sàng.'); return; }
    var n = num(inputId);
    if (n === null || n <= 0) { msg('Nhập số lượng lớn hơn 0.'); return; }
    try {
      var s = liveState();
      if (!s.mats || typeof s.mats !== 'object') s.mats = {};
      if (!s.mats.misc || typeof s.mats.misc !== 'object') s.mats.misc = {};
      ['vc_crit','vc_hit','vc_aspd','vc_leech_hp','vc_leech_mp','vc_res','vc_fastrec','vc_allsk'].forEach(function (k) {
        s.mats.misc[k] = (s.mats.misc[k] || 0) + n;
      });
      backupNow();
      msg('Đã thêm ' + fmt(n) + ' ngọc Văn Cương mỗi loại (8 loại). Game sẽ tải lại.');
      setTimeout(function () { commitState(s); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }
  function onGrantGear(kind, inputId) {
    if (!gameReady()) { msg('Game chưa sẵn sàng.'); return; }
    var n = num(inputId);
    if (n === null || n <= 0) { msg('Nhập số lượng lớn hơn 0.'); return; }
    try {
      var s = liveState();
      if (!s.mats || typeof s.mats !== 'object') s.mats = {};
      if (!s.mats.misc || typeof s.mats.misc !== 'object') s.mats.misc = {};
      var tiers = [120, 130, 140, 150, 160, 170, 180];
      var slots = ['weapon', 'armor', 'helm', 'belt', 'boot', 'cuff', 'amulet', 'ring1', 'ring2', 'pendant'];
      tiers.forEach(function (t) {
        if (kind === 'an') s.mats.misc['an_' + t] = (s.mats.misc['an_' + t] || 0) + n;
        else slots.forEach(function (sl) { var k = 'sh_' + t + '_' + sl; s.mats.misc[k] = (s.mats.misc[k] || 0) + n; });
      });
      backupNow();
      msg('Đã thêm ' + fmt(n) + (kind === 'an' ? ' ấn mỗi bậc 120–180' : ' mảnh boss mỗi loại') + '. Game sẽ tải lại.');
      setTimeout(function () { commitState(s); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }
  function num(id) { var v = parseInt((document.getElementById(id).value || '').replace(/[^\d-]/g, ''), 10); return isNaN(v) ? null : v; }


  /* v49 gọn GM (Thanh: "Cái nào ép nâng cấp full rồi xóa đi"):
     món đã full/hết tác dụng tự ẩn — Sưu Tầm đã full, đồ không
     còn độ bền để sửa (độ bền đã bỏ từ v11), cấp đã trần 200. */
  function lbTidy(s) {
    try {
      var albumRow = document.getElementById('lbAlbumRow');
      if (albumRow) {
        var full = false;
        try {
          if (s && s.albumFullV26) full = true;
          if (s && s.album && (s.album.pts | 0) >= 30) full = true;
          var best = (s && s.album && s.album.best) || {};
          var done = 0, total = 0;
          for (var k in best) { total++; if ((best[k] | 0) >= 10) done++; }
          if (total > 0 && done >= total - 5) full = true;
        } catch (e) {}
        albumRow.style.display = full ? 'none' : '';
      }
      var repairRow = document.getElementById('lbRepairRow');
      if (repairRow) {
        var need = false;
        try { need = !!(s && s.eq && lbBelowMax(lbRepairList(s.eq))); } catch (e) {}
        repairRow.style.display = need ? '' : 'none';
      }
      var xpRow = document.getElementById('lbTXpRow');
      if (xpRow) xpRow.style.display = (s && (s.lvl | 0) >= 200) ? 'none' : '';
    } catch (e) {}
  }
  function openPanel() {
    buildUI();
    var wrap = document.getElementById('lbPanel');
    wrap.style.display = 'flex';
    if (!gameReady()) { document.getElementById('lbInfo').textContent = 'Game đang tải…'; return; }
    try {
      var s = liveState();
      document.getElementById('lbInfo').textContent = s.name + ' · Cấp ' + s.lvl + ' · Vàng ' + fmt(s.gold || 0) + ' · KNB ' + fmt(s.knb || 0);
      document.getElementById('lbGold').value = s.gold || 0;
      document.getElementById('lbKnb').value = s.knb || 0;
      document.getElementById('lbQC').value = (s.tk && s.tk.pts) || 0;
      refreshQCNote(s);
      document.getElementById('lbCntDnh').textContent = fmt(matCount(s, 'dnh'));
      document.getElementById('lbCntCkh').textContent = fmt(matCount(s, 'ckh'));
      document.getElementById('lbCntMys').textContent = fmt(matCount(s, 'mys'));
      document.getElementById('lbCntTc').textContent = fmt(matCount(s, 'tinhchuy'));
      document.getElementById('lbCntAn').textContent = fmt(matCount(s, 'an_180'));
      document.getElementById('lbCntSh').textContent = fmt(matCount(s, 'sh_180_weapon'));
      document.getElementById('lbCntVc').textContent = fmt(matCount(s, 'vc_crit'));
      document.getElementById('lbCntKc').textContent = fmt(matCount(s, 'kc'));
      document.getElementById('lbLvl').value = s.lvl || 1;
      document.getElementById('lbReb').value = rebCountOf(s);
      refreshRebNote(s);
      msg('');
      refreshPlatUI(s);
      lbTidy(s);
    } catch (e) {
      document.getElementById('lbInfo').textContent = 'Hãy tạo/vào nhân vật trước đã.';
      refreshQCNote(null);
      refreshRebNote(null);
      refreshPlatUI(null);
    }
  }

  function onApply() {
    if (!gameReady()) { msg('Game chưa sẵn sàng.'); return; }
    try {
      var s = liveState();
      var g = num('lbGold'); if (g !== null && g >= 0) s.gold = g;
      var k = num('lbKnb'); if (k !== null && k >= 0) s.knb = k;
      var qc = num('lbQC');
      if (qc !== null && qc >= 0) {
        /* Quân Công: ô nhập là số dư tiêu được (s.tk.pts — shop Tống Kim
           trừ đúng trường này). Phần tăng thêm so với số dư cũ cộng vào
           tổng tích lũy (s.tk.totalPts) y như addQuanCong() của game nên
           Quan Hàm tăng theo ngay; giảm số dư thì không trừ tích lũy. */
        if (!s.tk || typeof s.tk !== 'object') s.tk = {};
        var oldPts = s.tk.pts || 0;
        if (typeof s.tk.totalPts !== 'number' || s.tk.totalPts < oldPts) s.tk.totalPts = oldPts;
        if (qc > oldPts) s.tk.totalPts += (qc - oldPts);
        s.tk.pts = qc;
      }
      var lv = num('lbLvl');
      if (lv !== null && lv >= 1 && lv <= 200) {
        /* Tăng cấp: cộng điểm tiềm năng + kỹ năng như lên cấp tự nhiên,
           cộng dồn theo số cấp tăng. Hạ cấp thì không trừ điểm. */
        if (lv > (s.lvl || 1)) {
          var r = ptsPerLevel(), d = lv - (s.lvl || 1);
          s.attrPts = (s.attrPts || 0) + d * r.pp;
          s.skPts = (s.skPts || 0) + d * r.sp;
        }
        s.lvl = lv; s.xp = 0;
      }
      var rb = num('lbReb');
      if (rb !== null) {
        /* Chỉnh thẳng số lần chuyển sinh: game suy ra mọi chỉ số cộng
           thêm từ rw.stat.reborn lúc calc nên chỉ cần đặt số này (kẹp
           0..REBORN_MAX) — không về cấp, không đụng điểm/chiêu/đồ. */
        if (!s.rw || typeof s.rw !== 'object') s.rw = {};
        if (!s.rw.stat || typeof s.rw.stat !== 'object') s.rw.stat = {};
        s.rw.stat.reborn = Math.max(0, Math.min(rebMax(), rb));
      }
      backupNow();
      msg('Đang áp dụng… game sẽ tải lại.');
      setTimeout(function () { commitState(s); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }

  function onToggle(key, on) {
    setCfg(key, on);
    if (on) { applyJx(); msg('Đã bật — có hiệu lực ngay.'); }
    else msg('Đã tắt — tải lại trang để khôi phục số gốc.');
  }

  function onExport() {
    try {
      document.getElementById('lbTxt').value = window.saveFileText();
      msg('Đã xuất save — bấm giữ để sao chép toàn bộ.');
    } catch (e) { msg('Lỗi: ' + e.message); }
  }
  function onImport() {
    var txt = (document.getElementById('lbTxt').value || '').trim();
    if (!txt) { msg('Chưa có nội dung save để nhập.'); return; }
    try {
      var st = window.parseSaveText(txt);
      if (!st || !st.name) throw new Error('Save không hợp lệ.');
      backupNow();
      msg('Đang nhập save… game sẽ tải lại.');
      setTimeout(function () { commitState(st); }, 350);
    } catch (e) { msg('Lỗi nhập save: ' + e.message); }
  }
  function onRestore() {
    try {
      var b = JSON.parse(localStorage.getItem(BKEY) || 'null');
      if (!b || !b.packed) { msg('Chưa có bản sao lưu nào.'); return; }
      localStorage.setItem(PKEY, JSON.stringify({ key: b.key || 'jxidle', packed: b.packed }));
      msg('Đang khôi phục… game sẽ tải lại.');
      setTimeout(function () { location.reload(); }, 350);
    } catch (e) { msg('Lỗi: ' + e.message); }
  }

  function boot() {
    buildUI();
    setInterval(ensureItem, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

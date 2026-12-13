// MOD v34/v40 Sims social layer — original Vietnamese chat pools (Phase 1 + Phase 2 replies/grudges).
// Entry: string, or {t,spicy:1}. Slots: {name} {guild} {rival} {sect} {item} {place} {boss} {hero} {lvl}
window.__SOCIAL_POOLS = {
  ambient: {
    fierce: [
      "Kiếm đã rút, không lui nửa bước",
      "Ai cản đường ở {place}, cứ bước ra",
      "Máu chưa sôi thì chưa gọi là giang hồ",
      "Đánh một trận cho trời đất biết tên ta",
      "Thù này không trả, kiếm không vào vỏ",
      "Gặp địch là chém, nói nhiều làm gì",
      "{guild} ra tay, kẻ yếu tránh đường",
      "Một đao định thắng thua, ai dám thử",
      "Giang hồ hiểm ác, tay phải nhanh hơn miệng",
      "Hôm nay ở {place} phải có người ngã xuống",
      "Ta luyện chiêu này chỉ chờ ngày dùng",
      "Không sợ đông, chỉ sợ không có địch",
      "Khí thế này, boss cũng phải dè chừng",
      "Đường ta đi, máu nhuộm cũng không dừng",
      "Ai cướp bãi của ta, tự gánh hậu quả",
      "Chiến ý dâng trào, không đánh không về",
      "Kiếm phong đã tới, đừng trách ta nặng tay",
      "Một mình cân cả đám, quen rồi",
      "Thắng thì uống rượu, thua thì luyện tiếp",
      "{sect} không có đệ tử hèn nhát",
      "Địch càng mạnh, ta càng hưng phấn",
      "Hôm nay không say không về, không thắng không về",
      "Ai muốn tỉ thí, ra ngoài thành chờ ta",
      "Tay đã ngứa, quái đâu hết rồi",
      "Đừng chọc ta, hậu quả tự chịu",
      "Một chiêu này, ngươi đỡ nổi không",
      "Giang hồ là nơi kẻ mạnh lên tiếng",
      "Cấp {lvl} rồi, vẫn muốn đánh nữa"
    ],
    proud: [
      "Tên ta, cả {place} đều phải nhớ",
      "{guild} đứng đầu, không cần bàn cãi",
      "Trang bị này, thiên hạ mấy ai có",
      "Cấp {lvl} mà khí thế như tông sư",
      "Ta ra tay, kết cục đã định sẵn",
      "Đứng trên cao mới thấy giang hồ nhỏ bé",
      "Danh tiếng không tự đến, là ta giành lấy",
      "{sect} có ta, đủ để rạng danh",
      "Người giỏi thì nhiều, giỏi như ta thì ít",
      "Một mình ta đủ gánh cả {guild}",
      "Ánh mắt thiên hạ đều đổ về phía ta",
      "Ta không tranh, vì ta đã ở trên đỉnh",
      "Binh khí trong tay, thiên hạ trong tầm mắt",
      "Ai xứng làm đối thủ của ta đây",
      "Hào quang này không phải ai cũng có",
      "Ta đi qua {place}, người người ngoái nhìn",
      "Thực lực nói thay mọi lời khoe khoang",
      "Đỉnh cao cô độc, ta quen rồi",
      "Chiến tích của ta kể ba ngày không hết",
      "{item} này chỉ xứng với người như ta",
      "Không cần phô trương, khí chất tự toát ra",
      "Ta là niềm tự hào của {sect}",
      "Thiên tài cũng phải ngước nhìn ta",
      "Một bước lên mây, đó là ta",
      "Bảng xếp hạng thiếu tên ta là thiếu sót",
      "Phong thái này, học cả đời không xong",
      "Ta đến, {place} bỗng náo nhiệt hẳn",
      "Đẳng cấp khác biệt, nhìn là biết"
    ],
    calm: [
      "Gió qua {place}, lòng bỗng nhẹ tênh",
      "Tu luyện là đường dài, không vội được",
      "Một chén trà, một buổi chiều yên ả",
      "Giang hồ ồn ào, ta giữ tâm tĩnh lặng",
      "Mọi việc tùy duyên, cưỡng cầu làm gì",
      "Ngồi nhìn mây trôi cũng là tu hành",
      "Đánh nhau mãi cũng mệt, nghỉ chút đi",
      "Tâm an thì kiếm mới vững",
      "{place} hôm nay yên bình lạ thường",
      "Chậm mà chắc, đó là đạo của ta",
      "Không tranh không đoạt, tự tại tiêu dao",
      "Hít một hơi sâu, phiền não tan hết",
      "Người nóng vội thường thua trước",
      "Ta luyện nội công, không luyện tính nóng",
      "Trời đẹp thế này, dạo quanh {place} thôi",
      "Thắng thua là chuyện thường, đừng bận tâm",
      "Một ngày bình yên cũng là phúc",
      "Kiếm cất trong vỏ, tâm cất trong lặng",
      "Nghe tiếng chuông xa, lòng chợt lắng",
      "Cấp {lvl} rồi, càng phải điềm tĩnh",
      "Đời người như nước chảy, cứ thuận theo",
      "Không cần vội, đường còn dài lắm",
      "Bạn bè ngồi lại, chuyện trò đôi câu",
      "Tu tâm trước, tu võ sau",
      "Giang hồ rộng lớn, mỗi người một lối",
      "An nhiên mà sống, thế là đủ"
    ],
    joker: [
      "Quái ơi ra đây, ta mời ăn đòn",
      "Đánh boss mà rớt toàn rác, buồn cười ghê",
      "Ví tiền nhẹ như lông, lòng ta cũng nhẹ",
      "Ta AFK một chút, đừng ai đánh lén nha",
      "Cấp {lvl} mà vẫn lạc đường ở {place}",
      "Kiếm thì xịn, tay thì run, khổ ghê",
      "Ai cho ta mượn ít vàng mua thuốc nào",
      "Boss nhìn ta, ta nhìn boss, ai chạy trước",
      "Đánh quái cả buổi, kinh nghiệm như rùa bò",
      "{guild} ơi, hôm nay ăn gì cho mạnh",
      "Ta không yếu, chỉ là nhường quái thôi",
      "Chết rồi lại hồi sinh, quen như cơm bữa",
      "Ngựa ta chạy nhanh hơn cả suy nghĩ của ta",
      "Trang bị đẹp mà chỉ số buồn cười",
      "Ai PK ta là ta khóc cho xem",
      "Tu luyện chăm chỉ, ngủ cũng chăm chỉ",
      "{place} đông như hội, chen không nổi",
      "Ta là cao thủ ẩn danh, ẩn kỹ quá nên ai cũng quên",
      "Đánh một con quái, hụt ba chiêu, tài thật",
      "Tiền đâu hết rồi, ai lấy của ta",
      "Hôm nay vận may đi vắng rồi",
      "Boss chưa ra mà ta đã buồn ngủ",
      "Ai rủ đi ăn boss, ta xin một chân leech",
      "Kiếm pháp của ta, quái xem cũng phải cười",
      "Đừng hỏi sao ta nghèo, hỏi boss ấy",
      "Một mình một ngựa, ngựa còn chê ta chậm",
      "Giang hồ đồn ta mạnh, đồn sai rồi đó",
      "Cười lên đi, chết cũng phải đẹp"
    ],
    loyal: [
      "{guild} gọi, ta có mặt ngay",
      "Anh em gặp nạn, ta không đứng nhìn",
      "Một ngày là người {guild}, mãi là anh em",
      "Ai đụng vào huynh đệ ta, qua ta trước",
      "{sect} dạy ta hai chữ nghĩa khí",
      "Đi đâu cũng được, miễn cùng anh em",
      "Bang chủ yên tâm, việc này để ta",
      "Huynh đệ đồng lòng, boss nào cũng ngã",
      "Ta ở {place} canh bãi cho anh em",
      "Có phúc cùng hưởng, có họa cùng chia",
      "Không bỏ rơi đồng đội, đó là luật của ta",
      "Anh em cần, ta gác hết việc riêng",
      "{guild} là nhà, ta là người giữ nhà",
      "Thề sống chết cùng bang hội",
      "Ai cần hỗ trợ cứ gọi tên ta",
      "Đường xa mấy cũng đi cùng anh em",
      "Nghĩa khí giang hồ, ta không thiếu",
      "Một lời hứa với huynh đệ, nặng hơn núi",
      "Ta luyện mạnh để bảo vệ người của mình",
      "Bang hội yếu mạnh gì cũng là nhà mình",
      "Chiến trường có anh em, ta không sợ",
      "Ai mới vào {guild}, ta dẫn đi luyện",
      "Giữ bãi này cho anh em yên tâm cày",
      "Tình nghĩa này, vàng bạc không mua được"
    ],
    sly: [
      "Giang hồ này, khôn ngoan mới sống lâu",
      "Ta cười vậy thôi, đừng tưởng ta hiền",
      "Biết địch biết ta, chưa đánh đã thắng nửa",
      "Ở {place} này, tin đồn còn nhanh hơn kiếm",
      "Không cần ra tay, mượn gió bẻ măng thôi",
      "Ai cũng có giá, vấn đề là bao nhiêu",
      "Ta quan sát đã, vội vàng làm gì",
      "Kẻ thông minh không đánh trận không chắc thắng",
      "Nghe nói {rival} đang có biến, thú vị đây",
      "Miệng cười, tay đã thủ sẵn chiêu",
      "Đừng tin hết những gì ngươi thấy",
      "Ta để lại đường lui, luôn luôn vậy",
      "Thương vụ này, ta nắm chắc phần lời",
      "Giang hồ hiểm, lòng người còn hiểm hơn",
      "Ai mạnh cứ đánh trước, ta thu lưới sau",
      "Một câu nói đúng lúc hơn trăm chiêu kiếm",
      "{guild} cần người mưu trí, có ta đây",
      "Ta không tranh bãi, ta tranh thời cơ",
      "Bề ngoài vô hại, bên trong khó lường",
      "Kẻ địch lộ sơ hở rồi, chờ chút nữa",
      "Tin tức là vàng, ta luôn có tin mới",
      "Đi với ta, không lo bị thiệt",
      "Ta tính hết rồi, cứ yên tâm",
      "Chơi với ta phải cẩn thận cái đầu"
    ],
    any: [
      "Hôm nay {place} đông vui thật",
      "Ai đi săn boss cùng không",
      "Cày cấp mãi, cuối cùng cũng lên {lvl}",
      "Giang hồ dạo này nhiều cao thủ mới",
      "Nghe nói sắp có boss lớn xuất hiện",
      "Trang bị mới, cảm giác mạnh hẳn",
      "Đi ngang {place}, ghé vào chơi chút",
      "Ai bán thuốc giá rẻ không",
      "Thời tiết đẹp, hợp đi luyện công",
      "Một ngày nữa trên giang hồ",
      "Tìm đội đi phó bản, ai tham gia",
      "{guild} đang tuyển thêm anh em",
      "Kiếm mới rèn xong, sắc bén vô cùng",
      "Chợ hôm nay nhiều đồ ngon quá",
      "Ai biết bãi luyện nào vắng người không",
      "Tu luyện cả ngày, giờ nghỉ ngơi thôi",
      "Giang hồ không ngủ, ta cũng vậy",
      "Gặp lại cố nhân ở {place}, vui thật",
      "Hôm nay vận khí không tệ chút nào",
      "Đường xa vạn dặm, đi mãi cũng tới",
      "Ai rảnh tỉ thí vài chiêu không",
      "Mùa này {place} đẹp lạ thường"
    ]
  },
  flame: {
    fierce: [
      "{rival} dám cướp bãi, chán sống rồi",
      {t:"{rival} toàn gà, đánh một trận là tan",spicy:1},
      {t:"Gặp {rival} ở đâu, chém ở đó",spicy:1},
      "{guild} tuyên chiến, {rival} dám nhận không",
      {t:"Máu của {rival} sẽ nhuộm đỏ {place}",spicy:1},
      {t:"Đám {rival} non lắm, về luyện thêm đi",spicy:1},
      "Không phục thì ra {place} giải quyết",
      {t:"{rival} ỷ đông hiếp yếu, ta chấp hết",spicy:1},
      "Hôm nay phải dạy {rival} một bài học",
      "Kiếm ta đã khát máu {rival} rồi",
      {t:"Phế như {rival} cũng đòi tranh boss",spicy:1},
      "{rival} trốn kỹ vào, ta tìm tới nơi"
    ],
    proud: [
      "{rival} ư, chưa đủ tầm đối thủ",
      "{guild} đứng trên, {rival} chỉ biết ngước nhìn",
      "So với {guild}, {rival} còn xa lắm",
      "{rival} lấy gì đấu với đẳng cấp này",
      "Danh tiếng {rival} chỉ là hư danh",
      {t:"Ta khinh không thèm ra tay với {rival}",spicy:1},
      {t:"Đám {rival} gà mờ, khoe khoang cái gì",spicy:1},
      "{guild} một mình cân cả liên minh các ngươi",
      "{rival} thắng được ai mà lớn tiếng",
      "Đỉnh cao này, {rival} mơ cũng không tới",
      {t:"{rival} chỉ giỏi miệng, thực lực bằng không",spicy:1},
      "Nhìn {rival} tranh nhau, ta chỉ biết cười"
    ],
    calm: [
      "{rival} ồn ào quá, giang hồ mất yên bình",
      "Đánh nhau mãi, {rival} không mệt sao",
      "Ta không muốn gây sự, {rival} đừng ép",
      "Chuyện bãi luyện, ngồi xuống nói chuyện đi",
      "{rival} cứ gây hấn, hậu quả tự chịu",
      "Bình tĩnh nào, kiếm rút ra khó thu lại",
      "{guild} không thích chiến tranh vô nghĩa",
      "{rival} nên biết điểm dừng",
      "Hòa khí sinh tài, đánh nhau được gì",
      "Ta nhịn {rival} lâu rồi đấy",
      "Đừng để một bãi luyện thành huyết chiến",
      "{rival} nghĩ kỹ trước khi ra tay"
    ],
    joker: [
      "{rival} đánh boss hay đánh nhau với không khí vậy",
      "{rival} đông thế mà chạy nhanh ghê",
      "Nghe {rival} tuyên chiến, ta cười sặc trà",
      "{rival} ơi, thuốc hồi sinh mua đủ chưa",
      {t:"Đánh với {rival} như tập dưỡng sinh",spicy:1},
      {t:"{rival} gà thế này, boss cũng chê",spicy:1},
      "{rival} cướp bãi xong trốn đâu mất rồi",
      "Bang {rival} họp bàn chạy trốn à",
      "Ta chờ {rival} ở {place}, chờ hoài không thấy",
      {t:"{rival} mạnh miệng nhất giang hồ, công nhận",spicy:1},
      "Chiến thuật của {rival}: đông và... chạy",
      "{rival} ơi, lần sau mang thêm người nhé"
    ],
    loyal: [
      "Đụng vào anh em {guild} là đụng vào ta",
      "{rival} đánh lén huynh đệ ta, không xong đâu",
      "{guild} không bỏ qua cho {rival} lần này",
      "Anh em bị {rival} vây, ta tới ngay",
      "{rival} muốn chiến, {guild} tiếp đến cùng",
      "Một người {guild} ngã, cả bang đứng dậy",
      {t:"{rival} nhớ kỹ, nợ này phải trả",spicy:1},
      "Huynh đệ ta không ai được phép bắt nạt",
      "{guild} đoàn kết, {rival} chia rẽ không nổi",
      "Vì anh em, trận này ta đánh tới cùng",
      "{rival} cướp của huynh đệ ta, trả gấp đôi",
      "{guild} thề không để anh em chịu thiệt"
    ],
    sly: [
      "{rival} nội bộ lục đục, ta biết hết rồi",
      "Không cần đánh, {rival} tự tan thôi",
      "{rival} bị ai xúi giục vậy, tội ghê",
      "Ta đã cài người trong {rival} từ lâu",
      "{rival} tưởng thắng, ai ngờ vào bẫy ta",
      "Chia rẽ {rival} dễ hơn ta tưởng",
      "{rival} ơi, bang chủ các ngươi sắp bỏ chạy kìa",
      "Tin đồn về {rival} lan khắp {place} rồi",
      "Đánh {rival} không cần kiếm, cần cái đầu",
      "{rival} càng đánh càng lộ sơ hở",
      "Ta ngồi xem {rival} tự đào hố chôn mình",
      "{rival} có biết mình bị lợi dụng không"
    ],
    any: [
      "{rival} lại gây sự ở {place} rồi",
      "Hai bang đánh nhau, {place} náo loạn",
      "{guild} và {rival} sắp có đại chiến",
      "Ai thắng trận này, giang hồ sẽ rõ",
      "Chiến tranh bang hội nổ ra rồi",
      "{rival} tuyên bố tranh giành địa bàn",
      "Mọi người tránh xa {place}, sắp đánh lớn",
      "Ân oán {guild} với {rival} chưa dứt"
    ]
  },
  banterKill: {
    fierce: [
      "Ngã rồi à {hero}, đứng dậy đánh tiếp",
      {t:"Gà thế {hero}, một chiêu đã nằm",spicy:1},
      "Kiếm ta nhanh hơn ngươi nghĩ nhiều",
      "{hero} chết dưới tay ta, vinh hạnh đấy",
      {t:"Chưa nóng tay ngươi đã gục rồi",spicy:1}
    ],
    proud: [
      "Đẳng cấp khác biệt, {hero} hiểu chưa",
      "Thua ta không có gì phải xấu hổ",
      {t:"{hero} còn xa mới chạm được vào ta",spicy:1},
      "Một chiêu là đủ, cần gì chiêu thứ hai",
      "Tên ngươi sẽ nhớ trận thua này"
    ],
    calm: [
      "Ta đã cảnh báo trước rồi {hero}",
      "Thắng thua là thường, đừng để bụng",
      "Ngươi đánh tốt, chỉ là chưa đủ",
      "Nghỉ ngơi đi, giang hồ còn dài",
      "Ta không muốn giết, ngươi cứ ép"
    ],
    joker: [
      "Ủa {hero} nằm nhanh vậy, ta chưa kịp cười",
      {t:"Non quá {hero}, về luyện thêm nha",spicy:1},
      "Chết rồi nhớ mua thuốc hồi sinh nhé",
      "Ta đánh nhẹ thôi mà, sao ngã rồi",
      "{hero} ơi, đất lạnh không vậy"
    ],
    loyal: [
      "Đụng vào {guild} là kết cục này",
      "Vì anh em, ta không nương tay",
      "{hero} nhớ kỹ, đừng chọc {guild}",
      "Huynh đệ ta được yên rồi",
      "Nợ của anh em, ta đòi xong"
    ],
    sly: [
      "Ngươi thua từ lúc bước vào bẫy ta",
      "{hero} ơi, ta tính hết rồi",
      "Không cần mạnh, chỉ cần đúng lúc",
      "Ngươi lộ sơ hở, ta chỉ việc ra tay",
      {t:"Thua mà không hiểu vì sao, tội ghê",spicy:1}
    ],
    any: [
      "{hero} đã ngã dưới kiếm ta",
      "Trận này ta thắng, {hero}",
      "Hẹn {hero} trận sau nhé",
      "Kết thúc rồi, {hero}",
      "Một mạng cho {guild}"
    ]
  },
  banterDeath: {
    fierce: [
      "Chưa xong đâu {hero}, ta sẽ trở lại",
      "Thua một trận không phải thua cả đời",
      "{hero} chờ đó, thù này ta nhớ",
      "Máu này ta sẽ đòi lại gấp đôi",
      {t:"Giết được ta một lần, đừng vội mừng",spicy:1}
    ],
    proud: [
      "Hôm nay ta sơ ý, {hero} đừng đắc ý",
      "Thắng ta một lần không làm ngươi thành cao thủ",
      "Ta ngã vì khinh địch, không phải vì yếu",
      {t:"{hero} may mắn thôi, nhớ lấy",spicy:1},
      "Danh tiếng ta không mất vì một trận"
    ],
    calm: [
      "Thua rồi, tâm phục khẩu phục {hero}",
      "Một trận thua, một bài học hay",
      "{hero} đánh đẹp, ta ghi nhận",
      "Ngã xuống để đứng dậy mạnh hơn",
      "Không sao, giang hồ là vậy"
    ],
    joker: [
      {t:"Ta gà quá, {hero} đánh nhẹ thôi chứ",spicy:1},
      "Chết rồi, ai nhặt xác ta với",
      "{hero} ơi, lần sau nhường ta chút",
      "Hồi sinh xong ta lại ra chọc ngươi",
      "Đất ở {place} nằm cũng êm ghê"
    ],
    loyal: [
      "Anh em {guild} ơi, báo thù cho ta",
      "Ta ngã nhưng {guild} vẫn đứng",
      "{hero} đụng vào ta là đụng cả bang",
      "Huynh đệ sẽ đòi lại công bằng",
      "Chết vì anh em, ta không hối"
    ],
    sly: [
      "{hero} thắng trận này, nhưng ta thắng cả ván cờ",
      "Ta chết cũng phải kéo ngươi vào bẫy",
      "Ngươi tưởng giết được ta là xong à",
      {t:"Để xem {hero} cười được bao lâu",spicy:1},
      "Thua một nước, ta tính nước sau"
    ],
    any: [
      "{hero} thắng rồi, hẹn gặp lại",
      "Ta thua trận này, {hero}",
      "Hồi sinh rồi đánh tiếp",
      {t:"Một mạng này ta ghi sổ",spicy:1},
      "{place} hôm nay ta ngã xuống"
    ]
  },
  banterFlee: {
    fierce: [
      "Rút lui chiến thuật, không phải chạy trốn",
      "Chờ ta hồi máu, {hero} đừng vội",
      "Hôm nay tha cho ngươi, lần sau tính"
    ],
    proud: [
      "Ta không chạy, ta chỉ đổi vị trí",
      "Cao thủ biết lúc nào nên lui",
      "Đuổi theo ta là sai lầm đấy {hero}"
    ],
    calm: [
      "Đánh không lại thì lui, giữ mạng quan trọng",
      "Rút về {place} nghỉ ngơi thôi",
      "Biết dừng đúng lúc là khôn ngoan",
      "Hôm nay dừng ở đây, hẹn trận khác"
    ],
    joker: [
      "Chạy thôi chạy thôi, máu sắp hết rồi",
      "{hero} ơi đuổi chậm chút, ta mệt",
      "Ngựa ơi chạy nhanh lên kẻo chết",
      "Ta chuồn đây, hẹn gặp lại nha"
    ],
    loyal: [
      "Rút về bảo vệ anh em trước",
      "Ta lui để gọi {guild} tới",
      "Giữ mạng để còn giúp huynh đệ"
    ],
    sly: [
      "Đuổi theo ta đi {hero}, bẫy đang chờ",
      "Ta giả vờ chạy, ngươi tin thật à",
      "Lui một bước, tiến ba bước sau",
      "Chạy là một phần kế hoạch của ta"
    ],
    any: [
      "Máu thấp rồi, rút thôi",
      "Không đánh nữa, về thành đây",
      "Hẹn {hero} lần sau tái đấu",
      "Ta đi trước, đừng đuổi theo"
    ]
  },
  banterWin: {
    fierce: [
      "Thắng rồi, còn ai dám lên nữa",
      "Một trận mãn nhãn, máu sôi trào",
      "Kẻ thua nằm đó, ta đứng đây",
      "Thắng xong vẫn chưa đã tay"
    ],
    proud: [
      "Chiến thắng này xứng với đẳng cấp ta",
      "Ai cũng thấy ai mạnh hơn rồi",
      "Danh tiếng ta lại vang xa thêm",
      "Chiến thắng này chỉ là khởi đầu"
    ],
    calm: [
      "Thắng rồi, lòng vẫn bình thản",
      "Một trận đẹp, cảm ơn đối thủ",
      "Thắng không kiêu, đó là đạo ta"
    ],
    joker: [
      "Thắng rồi, tối nay ăn mừng thôi",
      "Ta thắng mà còn bất ngờ hơn ngươi",
      "May mắn cũng là một loại thực lực",
      "Thắng rồi, ai mời ta chén rượu nào"
    ],
    loyal: [
      "Chiến thắng này dành cho {guild}",
      "Anh em ơi, ta thắng rồi",
      "Vì {guild}, ta không được thua"
    ],
    sly: [
      "Thắng đúng như ta đã tính",
      "Đối thủ thua mà không hiểu vì sao",
      "Mưu trí thắng sức mạnh, thấy chưa"
    ],
    any: [
      "Ta thắng trận này rồi",
      "Một chiến thắng nữa cho {sect}",
      "Hôm nay vận khí đứng về phía ta",
      "Thắng lợi ở {place} thuộc về ta"
    ]
  },
  loot: {
    fierce: [
      "{item} này, chém boss như chém bùn",
      "Vũ khí mới, địch nào cũng phải sợ",
      "Nhặt được {item}, tay ta càng khát máu",
      "Đồ xịn thế này, phải đi PK ngay",
      "{item} trong tay, giang hồ dậy sóng",
      "Trang bị này sinh ra để chiến đấu"
    ],
    proud: [
      "{item} chỉ xứng với người như ta",
      "Nhìn {item} của ta mà thèm đi",
      "Đồ hiếm thế này, thiên hạ mấy ai có",
      "{item} này nâng tầm đẳng cấp ta hẳn",
      "Khoe nhẹ {item} mới nhặt được",
      "Người giỏi thì đồ cũng phải giỏi"
    ],
    calm: [
      "Nhặt được {item}, duyên phận cả",
      "Đồ tốt đến lúc cần, thật may",
      "{item} này ta sẽ trân trọng",
      "Không ngờ hôm nay lại có {item}",
      "Vận may mỉm cười, cảm ơn trời đất"
    ],
    joker: [
      "{item} rơi rồi, ta khóc vì sung sướng",
      "Boss thương ta quá, cho hẳn {item}",
      "Nhặt {item} xong, ví tiền vẫn khóc",
      "Đồ xịn mà người dùng hơi gà, khổ",
      "{item} ơi, từ nay ta giàu rồi",
      "Ai ghen tị giơ tay lên nào"
    ],
    loyal: [
      "{item} này để bảo vệ {guild}",
      "Nhặt đồ ngon, chia vui cùng anh em",
      "{item} về tay ta, {guild} mạnh thêm",
      "Anh em ơi, ta có {item} rồi",
      "Đồ này sẽ giúp bang chiến thắng"
    ],
    sly: [
      "{item} này bán được giá lắm đây",
      "Nhặt {item} mà không ai biết, hay",
      "Đồ hiếm trong tay, phải tính kỹ",
      "{item} này là con bài tẩy của ta",
      "Giấu {item} đi, chờ lúc ra tay",
      "Giá trị {item} không chỉ ở chỉ số"
    ],
    any: [
      "Vừa nhặt được {item} ở {place}",
      "{item} rơi rồi mọi người ơi",
      "Hôm nay may mắn, có {item}",
      "Ai định giá giúp {item} này với",
      "{item} mới, cảm giác mạnh hẳn",
      "Khoe {item} vừa săn được"
    ]
  },
  arena: {
    fierce: [
      "Lôi đài này, ta đánh đến cùng",
      "Ai lên đài cũng phải ngã trước ta",
      "Một trận lôi đài, máu nóng sôi trào",
      "Thắng lôi đài bằng chính nắm đấm này",
      "Đài cao gió lớn, ta càng hưng phấn",
      "Đối thủ càng mạnh, ta càng thích"
    ],
    proud: [
      "Lôi đài là sân khấu của ta",
      "Hạng nhất này, ai tranh nổi với ta",
      "Ta lên đài, khán giả reo hò",
      "Chiến tích lôi đài kể không hết",
      "Đối thủ nhìn ta đã run rồi",
      "Đẳng cấp lôi đài, nhìn là biết"
    ],
    calm: [
      "Lên lôi đài giữ tâm tĩnh lặng",
      "Thắng thua lôi đài là chuyện thường",
      "Một trận giao hữu, học hỏi là chính",
      "Đánh đẹp hơn đánh thắng",
      "Tâm an thì chiêu mới chuẩn"
    ],
    joker: [
      "Lên lôi đài mà run như cầy sấy",
      "Thắng lôi đài nhờ đối thủ trượt chân",
      "Ta đánh lôi đài, khán giả cười nghiêng ngả",
      "Hạng bét cũng là hạng, tự hào ghê",
      "Đối thủ mạnh quá, ta xin thua trước",
      "Đánh xong lôi đài, về ăn mì gói"
    ],
    loyal: [
      "{guild} cổ vũ, ta đánh hết mình",
      "Thắng lôi đài vì danh dự {guild}",
      "Anh em xem ta biểu diễn đây",
      "Không làm {guild} mất mặt trên đài",
      "Chiến thắng lôi đài tặng huynh đệ"
    ],
    sly: [
      "Lên đài đã tính sẵn đường thắng",
      "Đối thủ lộ bài, ta nắm hết rồi",
      "Thắng lôi đài bằng cái đầu lạnh",
      "Giả vờ yếu để đối thủ khinh địch",
      "Một chiêu quyết định, đúng lúc nhất",
      "Đọc vị đối thủ từ ánh mắt đầu tiên"
    ],
    any: [
      "Vừa thắng một trận lôi đài",
      "Ai thách đấu lôi đài không",
      "Hôm nay lôi đài đông vui thật",
      "Lên hạng rồi mọi người ơi",
      "Một trận lôi đài đáng nhớ",
      "Hẹn gặp trên lôi đài nhé"
    ]
  },
  bossSpawn: {
    fierce: [
      "{boss} xuất hiện, xông lên anh em",
      "Boss ra rồi, kiếm ta đã khát máu",
      "{boss} ở {place}, ai tới trước ăn trước",
      "Đánh {boss} không cần chờ ai",
      "Máu boss hôm nay phải đổ"
    ],
    proud: [
      "{boss} ra, sân khấu của ta tới rồi",
      "Boss lớn thế này mới xứng với ta",
      "{boss} sẽ ngã dưới tay {guild}",
      "Ai cũng nhường, {boss} là của ta",
      "Danh tiếng giết {boss} thuộc về ta"
    ],
    calm: [
      "{boss} xuất hiện ở {place}, mọi người cẩn thận",
      "Boss ra rồi, giữ đội hình ổn định",
      "Đừng vội, quan sát {boss} trước đã",
      "Tập trung lại, {boss} không dễ đâu"
    ],
    joker: [
      "{boss} ra rồi, ta trốn sau lưng anh em đây",
      "Boss to thế, ta bé thế, khổ ghê",
      "{boss} ơi đừng nhìn ta, nhìn người khác đi",
      "Ai tank boss, ta đứng xa cổ vũ",
      "Boss ra giờ này, chưa kịp ăn cơm"
    ],
    loyal: [
      "{guild} tập hợp, {boss} xuất hiện rồi",
      "Anh em tới {place} đánh {boss} mau",
      "Vì {guild}, trận boss này phải thắng",
      "Ai trong bang còn online, về đánh boss"
    ],
    sly: [
      "{boss} ra, {rival} chắc cũng đang tới",
      "Chờ {rival} đánh trước, ta thu lưới sau",
      "Boss ở {place}, vị trí đẹp để mai phục",
      "Tính kỹ rồi hãy xông vào {boss}"
    ],
    any: [
      "{boss} đã xuất hiện ở {place}",
      "Boss ra rồi mọi người ơi",
      "Ai đi săn {boss} cùng không",
      "{boss} hiện thân, giang hồ dậy sóng"
    ]
  },
  bossKill: {
    fierce: [
      "{boss} ngã rồi, còn ai dám cản ta",
      "Giết {boss} xong, tay vẫn còn nóng",
      "Boss cũng chỉ đến thế thôi",
      "{boss} chết, {place} thuộc về {guild}",
      "Một trận boss mãn nhãn"
    ],
    proud: [
      "{boss} ngã dưới đẳng cấp của ta",
      "Chiến tích giết {boss}, ai sánh nổi",
      "{guild} lại một lần đứng trên đỉnh",
      "Boss lớn cũng phải cúi đầu trước ta",
      "Tên ta gắn với cái chết của {boss}"
    ],
    calm: [
      "{boss} đã yên nghỉ, giang hồ lại bình yên",
      "Thắng boss rồi, mọi người nghỉ ngơi đi",
      "Một trận vất vả, cảm ơn mọi người",
      "Boss ngã, lòng ta nhẹ nhõm"
    ],
    joker: [
      "{boss} chết rồi, đồ đâu đồ đâu",
      "Đánh boss cả buổi, rớt toàn rác cười ghê",
      "Ta sống sót qua {boss}, kỳ tích đấy",
      "Boss ngã, ta cũng sắp ngã vì mệt"
    ],
    loyal: [
      "{guild} giết {boss} rồi anh em ơi",
      "Chiến thắng boss dành cho cả bang",
      "Anh em đồng lòng, {boss} cũng ngã",
      "{rival} nhìn mà học tập {guild} đi"
    ],
    sly: [
      "{rival} đánh boss hộ, ta nhặt đồ sau",
      "{boss} chết đúng như kế hoạch của ta",
      "Thu lưới thành công, cảm ơn {rival}",
      "Boss ngã, phần thưởng về tay người khôn"
    ],
    any: [
      "{boss} đã bị hạ gục ở {place}",
      "Boss chết rồi mọi người ơi",
      "Một trận boss đáng nhớ",
      "{guild} thắng boss hôm nay"
    ]
  },
  guildEvent: {
    fierce: [
      "{guild} thành lập, giang hồ phải dè chừng",
      "Bang mới lập, ai dám chọc thử xem",
      "{guild} tuyển người dám đánh dám chết",
      "Gia nhập {guild}, cùng ta chinh chiến",
      "{guild} ra quân, địch phải tránh đường",
      "Một bang hội sinh ra để chiến đấu",
      "{guild} không nhận kẻ hèn nhát",
      "Chiến kỳ {guild} đã dựng lên rồi"
    ],
    proud: [
      "{guild} là bang hội đẳng cấp nhất",
      "Gia nhập {guild} là vinh dự của ngươi",
      "{guild} chỉ nhận cao thủ thật sự",
      "Danh tiếng {guild} vang khắp {place}",
      "Bang ta đứng đầu, không cần quảng cáo",
      "{guild} tuyển người xứng tầm",
      "Vào {guild} là bước lên đỉnh cao",
      "{guild} hôm nay lại thêm một cao thủ"
    ],
    calm: [
      "{guild} chào đón mọi người ghé chơi",
      "Bang hội yên bình, anh em hòa thuận",
      "{guild} tuyển thành viên thích an nhiên",
      "Vào bang cùng nhau tu luyện thong thả",
      "{guild} không áp lực, vui là chính",
      "Chào mừng bạn mới đến với {guild}",
      "Bang nhỏ nhưng tình nghĩa lớn"
    ],
    joker: [
      "{guild} tuyển người, biết cười là được",
      "Vào {guild} đi, bang chủ bao trà đá",
      "Bang ta nghèo nhưng vui, ai vào không",
      "{guild} cần thêm người cho đủ đội hình",
      "Gia nhập {guild}, lương bằng tình cảm",
      "Bang chủ {guild} hiền lắm, đừng sợ",
      "{guild} tuyển thành viên, ưu tiên hài hước"
    ],
    loyal: [
      "{guild} là nhà, chào đón anh em về",
      "Một khi vào {guild}, mãi là huynh đệ",
      "{guild} cần những người trọng nghĩa khí",
      "Anh em mới vào, ta dẫn đi luyện",
      "{guild} đoàn kết như một gia đình",
      "Vào bang là có anh em che chở",
      "{guild} không bỏ rơi bất kỳ ai"
    ],
    sly: [
      "{guild} tuyển người thông minh lanh lợi",
      "Vào {guild}, ta dạy cách làm giàu",
      "Bang ta ít người nhưng toàn tinh anh",
      "{guild} đang mở rộng thế lực ngầm",
      "Gia nhập {guild}, cơ hội thăng tiến cao",
      "{guild} cần người biết nắm thời cơ",
      "Vào bang này, không lo bị thiệt"
    ],
    any: [
      "{guild} đang tuyển thành viên mới",
      "Chào mừng thành viên mới của {guild}",
      "{guild} hôm nay có thêm anh em",
      "Ai muốn gia nhập {guild} không",
      "Bang hội {guild} ngày càng lớn mạnh",
      "{guild} tổ chức họp bang tối nay"
    ]
  },
  town: {
    fierce: [
      "{place} yên bình quá, ta ngứa tay rồi",
      "Ngồi quán trà mà lòng nghĩ chuyện chiến trường",
      "Nghỉ ngơi xong lại ra đánh tiếp",
      "Thành thị ồn ào không hợp với ta",
      "Uống chén rượu, chờ trận đánh tới",
      "Tay kiếm không quen cảnh an nhàn"
    ],
    proud: [
      "Dạo {place}, ai cũng ngoái nhìn ta",
      "Quán trà này chỉ xứng với cao thủ",
      "Ngồi ở {place} ngắm thiên hạ qua lại",
      "Phong thái ta giữa phố đông thật nổi bật",
      "Một mình một bàn, khí chất ngời ngời"
    ],
    calm: [
      "Ngồi bên bếp lửa ở {place}, lòng ấm áp",
      "Chén trà nóng giữa buổi chiều yên ả",
      "{place} lúc hoàng hôn đẹp lạ thường",
      "Nghe kể chuyện giang hồ bên quán nhỏ",
      "Gió mát trăng thanh, thật dễ chịu",
      "Nghỉ chân ở {place}, quên hết ưu phiền",
      "Tiếng đàn xa xa, lòng chợt lắng"
    ],
    joker: [
      "Quán trà ở {place} bán đắt ghê",
      "Ngồi lê đôi mách cũng là một thú vui",
      "Ăn no rồi, giờ buồn ngủ quá",
      "{place} đông như hội, lạc cả bạn",
      "Mua sắm ở chợ, ví tiền khóc thét",
      "Ngồi hóng chuyện thiên hạ vui thật"
    ],
    loyal: [
      "Anh em {guild} tụ họp ở {place} nào",
      "Ngồi cùng huynh đệ, rượu càng ngon",
      "Chờ anh em ở quán trà quen thuộc",
      "{place} này là điểm hẹn của {guild}",
      "Có anh em bên cạnh, đâu cũng là nhà",
      "Kể chuyện cũ cùng huynh đệ thật vui"
    ],
    sly: [
      "Ngồi quán trà nghe ngóng tin tức giang hồ",
      "{place} này tin đồn lan nhanh lắm",
      "Quan sát người qua lại cũng học được nhiều",
      "Chợ {place} hôm nay có biến gì không",
      "Ngồi yên một chỗ, tin tức tự tìm tới"
    ],
    any: [
      "{place} hôm nay nhộn nhịp thật",
      "Ghé {place} nghỉ chân một lát",
      "Chợ phiên ở {place} đông vui quá",
      "Hoàng hôn buông xuống {place} rồi",
      "Một buổi tối yên bình ở {place}"
    ]
  },
  replyDuel: {
    any: [
      "Solo thì solo, {hero} ra bãi ngoài thành đi",
      "Ta nhận kèo này, thua đừng khóc nhé {hero}",
      "Một mình một kiếm, ta chờ {hero} ở {place}",
      "Tiếp chiêu đi {hero}, đừng chỉ giỏi miệng",
      "Kèo này ta nhận, {guild} làm chứng",
      "Ra bãi trống mà đánh, ở đây chật lắm {hero}",
      "Tỷ thí một trận cho biết ai hơn ai",
      "{hero} dám thách thì ta dám nhận",
      "Đừng chạy giữa chừng là được, {hero}",
      "Ta đang ngứa tay, {hero} tới đúng lúc lắm",
      "Một trận phân cao thấp, không ai can thiệp",
      "Kiếm của ta không biết nhường ai đâu {hero}",
      "Hẹn ở {place}, ai tới muộn người đó thua",
      "Solo với {sect} mà cũng dám, gan đấy {hero}",
      "Đánh xong trận này mới biết ai là cao thủ",
      "Ta chờ {hero} từ lâu, nay mới có dịp",
      "Kèo thơm thế này, không nhận phí lắm",
      "{hero} chuẩn bị thuốc men đi, trận này dài đấy",
      "Ra tay đi, nói nhiều mất khí thế",
      "Thua thì mời rượu, thắng thì ta mời, dám không {hero}",
      "Một chọi một, công bằng sòng phẳng",
      "Đừng mang bang hội vào, chỉ hai ta thôi {hero}",
      "Chiêu đầu tiên nhường {hero} đó, ra tay đi",
      "Bãi trống ngoài thành, ta tới trước chờ ngươi"
    ]
  },
  replyInsult: {
    any: [
      "Miệng lưỡi sắc đấy {hero}, kiếm có sắc vậy không",
      "Nói hay lắm, giờ chứng minh bằng thực lực đi {hero}",
      "{hero} chê người khác, soi lại mình trước đã",
      "Giang hồ không ai sợ lời nói đâu {hero}",
      "Khẩu khí lớn, hy vọng võ công cũng vậy",
      "Ta nghe rồi, {hero} còn gì nữa không",
      "Chửi thì dễ, đánh thắng mới khó {hero}",
      "{hero} nói vậy là muốn gây sự với {guild} à",
      "Bình tĩnh nào {hero}, nóng vội là thua trước",
      "Lời nói không làm ta ngã được đâu {hero}",
      {t:"Gà mà còn gáy to, {hero} đúng là lạ",spicy:1},
      {t:"Mày ngon thì ra bãi, đừng núp sau bàn phím",spicy:1},
      {t:"Phế như {hero} cũng đòi lên tiếng ở đây à",spicy:1},
      {t:"Non tay còn thích gây sự, {hero} chán sống rồi",spicy:1},
      {t:"Cút ra chỗ khác, ở đây không chứa rác",spicy:1},
      {t:"Tao nhịn mày lâu rồi đó {hero}",spicy:1},
      {t:"Yếu mà còn hung hăng, {hero} buồn cười thật",spicy:1},
      {t:"Đồ gà mờ, đánh không lại nên chửi à {hero}",spicy:1},
      {t:"Mày tưởng mày là ai hả {hero}",spicy:1},
      {t:"Rác rưởi như ngươi, ta khinh không thèm đánh",spicy:1},
      {t:"Ngu thì im lặng mà học, đừng khoe ra {hero}",spicy:1},
      {t:"{hero} chỉ giỏi cái miệng, tay chân thì phế",spicy:1},
      {t:"Gặp ta ở {place} đi, xem ai mới là gà",spicy:1},
      {t:"Cút về luyện thêm đi, non lắm {hero}",spicy:1}
    ]
  },
  replyGuild: {
    any: [
      "{guild} mạnh nhất, khỏi cần bàn cãi",
      "Bang ta đứng đầu giang hồ, {rival} còn xa",
      "Muốn biết bang nào mạnh, nhìn {guild} là rõ",
      "{guild} anh em một lòng, ai địch nổi",
      "Bảng xếp hạng bang hội, {guild} ở trên cùng",
      "{rival} gặp {guild} chỉ có đường lui",
      "Sức mạnh của {guild} là cả tập thể",
      "Bang chủ {guild} ra tay, thiên hạ phải nể",
      "Đừng hỏi nữa, {guild} là đáp án",
      "Anh em {guild} đông đủ, boss nào cũng cân",
      "{guild} không khoe khoang, thực lực tự nói",
      "Muốn gia nhập {guild} thì nộp đơn đi {hero}",
      "Giang hồ này, {guild} nói một là một",
      "{rival} mạnh miệng thôi, đánh thật thì biết",
      "Cờ {guild} cắm ở đâu, ở đó là đất của ta",
      "Một mình ta chưa đủ, cả {guild} mới đáng sợ",
      "Bang hội mạnh là bang đoàn kết như {guild}",
      "Hỏi bang nào mạnh nhất, cả {place} đều chỉ {guild}"
    ]
  },
  replyAmbient: {
    any: [
      "{hero} hôm nay cũng rảnh ghê, đi dạo {place} à",
      "Chào {hero}, giang hồ dạo này yên bình lạ",
      "Ta đang luyện công ở {place}, {hero} qua chơi không",
      "Nghe {hero} nói mà ta buồn ngủ luôn rồi",
      "{hero} có kèo gì hay không, ta đang chán",
      "Trời đẹp thế này, đánh quái hay uống rượu đây {hero}",
      "Ta vừa qua {place}, đông vui như hội",
      "{hero} cấp cao thế, chỉ ta vài chiêu đi",
      "Giang hồ rộng lớn, gặp {hero} ở đây cũng là duyên",
      "Nói chuyện với {hero} vui hơn đánh quái nhiều",
      "Ta đang chờ boss, {hero} chờ cùng không",
      "{sect} dạo này yên ắng, ta ra ngoài hóng gió",
      "{hero} ăn uống gì chưa, ta mời chén rượu",
      "Chuyện giang hồ kể cả ngày không hết đâu {hero}",
      "Ta thấy {hero} là biết hôm nay có chuyện vui",
      "Rảnh thì qua {place} luyện công cùng ta",
      "{hero} nói tiếp đi, ta đang nghe đây",
      "Một ngày bình yên, không đánh nhau cũng tốt {hero}"
    ]
  },
  grudgeEngage: {
    any: [
      "{hero}! Món nợ lần trước, hôm nay ta đòi lại",
      "Gặp lại rồi {hero}, đừng hòng chạy thoát",
      "Ta chờ ngày này lâu rồi, {hero} nạp mạng đi",
      "Máu của ta lần trước, hôm nay {hero} trả đủ",
      "{hero} còn nhớ ta không, ta thì nhớ kỹ lắm",
      "Thù này không trả, kiếm ta không vào vỏ",
      "Đứng lại {hero}, chuyện cũ chưa xong đâu",
      "Hôm nay ở {place}, một trong hai ta phải nằm xuống",
      "{hero} giết ta một lần, ta ghi sổ cả đời",
      "Đừng tưởng giết xong là yên, {hero} à",
      "Ta trở lại rồi đây {hero}, tiếp chiêu đi",
      "Nợ máu phải trả bằng máu, {hero} hiểu chứ"
    ]
  },
  grudgeAlly: {
    any: [
      "Huynh đệ gặp nạn, ta tới đây!",
      "Ai dám động vào người của {guild} hả",
      "{hero} ỷ mạnh hiếp yếu, ta không để yên",
      "Anh em {guild} có mặt, {hero} liệu hồn",
      "Đánh người của bang ta là đánh cả bang",
      "Ta tới phụ một tay, đừng hòng chạy {hero}",
      "Huynh đệ yên tâm, có ta ở đây rồi",
      "{guild} không bỏ rơi anh em bao giờ"
    ]
  },
  sectLines: {
    shaolin: [
      "Chuông chùa vang, lòng ta tĩnh lặng",
      "Phật pháp vô biên, kiếm cũng phải từ bi",
      "La Hán quyền xuất, địch phải lui bước",
      "Tu hành ở Thiếu Lâm, tâm sáng như gương",
      "Một tiếng chuông, vạn phiền não tan",
      "Thiếu Lâm đệ tử, lấy đức phục người"
    ],
    tianwang: [
      "Thương Thiên Vương quét ngang chiến trường",
      "Một thương định giang sơn, ai dám cản",
      "Thiên Vương khí thế, vạn quân khó địch",
      "Thương dài trong tay, thiên hạ trong tầm",
      "Đệ tử Thiên Vương không biết lùi bước",
      "Thương pháp này luyện từ máu lửa chiến trường"
    ],
    yangmen: [
      "Cung Dương Môn giương, tên không trật đích",
      "Một mũi tên, cách trăm bước vẫn trúng",
      "Dương Môn tướng sĩ, trung nghĩa vẹn toàn",
      "Tên đã lên dây, địch đừng hòng chạy",
      "Cung thủ Dương Môn, mắt sáng như sao",
      "Hậu duệ Dương gia, không phụ tổ tiên"
    ],
    tangmen: [
      "Ám khí Đường Môn, vô thanh vô tức",
      "Ngươi trúng độc rồi mà chưa biết đấy",
      "Đường Môn ra tay, không để lại dấu vết",
      "Bạo vũ lê hoa, đẹp mà chết người",
      "Độc dược này ta tự tay điều chế",
      "Đừng chọc Đường Môn, hậu quả khó lường"
    ],
    wudu: [
      "Trùng độc Ngũ Độc, nghe tên đã sợ",
      "Nuôi trùng luyện độc là đạo của ta",
      "Ngũ Độc giáo chủ, ai dám khinh thường",
      "Độc trùng trong tay, giang hồ dè chừng",
      "Một con trùng nhỏ, hạ cả cao thủ",
      "Miêu cương bí thuật, người ngoài khó hiểu"
    ],
    xiaoyao: [
      "Tiêu Dao phái, tự tại như gió mây",
      "Một khúc tiêu, quên hết chuyện giang hồ",
      "Rượu ngon bạn hiền, đời chỉ cần thế",
      "Tiêu Dao đệ tử không vướng bụi trần",
      "Lăng ba vi bộ, đi như lướt sóng",
      "Tiêu dao tự tại, ai trói buộc được ta"
    ],
    emei: [
      "Kiếm Nga My thanh thoát như tuyết rơi",
      "Nga My đệ tử, tâm sáng kiếm sắc",
      "Tuyết trắng đỉnh Nga My, lòng ta cũng vậy",
      "Một kiếm xuất ra, nhẹ nhàng mà chí mạng",
      "Phật quang chiếu rọi, Nga My rạng danh",
      "Nữ hiệp Nga My không thua kém nam nhi"
    ],
    cuiyan: [
      "Song đao Thúy Yên múa như bướm lượn",
      "Băng giá Thúy Yên, lạnh buốt lòng địch",
      "Đao quang lấp lánh giữa trời tuyết",
      "Thúy Yên đệ tử, đẹp mà nguy hiểm",
      "Một đôi song đao, hai đường sinh tử",
      "Băng tâm ngọc khiết, đó là Thúy Yên"
    ],
    huashan: [
      "Kiếm khí Hoa Sơn sắc bén vô song",
      "Đỉnh Hoa Sơn luận kiếm, ai xứng anh hùng",
      "Một kiếm phá vạn pháp, đó là Hoa Sơn",
      "Kiếm pháp Hoa Sơn, nhanh như chớp giật",
      "Hoa Sơn đệ tử, kiếm không rời tay",
      "Đứng trên đỉnh Hoa Sơn ngắm mây bay"
    ],
    gaibang: [
      "Rượu ngon gậy trúc, Cái Bang tiêu dao",
      "Đả cẩu bổng pháp, chó dữ cũng phải sợ",
      "Hàng long thập bát chưởng, rồng bay phượng múa",
      "Cái Bang đệ tử khắp thiên hạ là nhà",
      "Một bầu rượu, một cây gậy, đủ đi giang hồ",
      "Ăn mày mà nghĩa khí hơn cả vương tôn"
    ],
    tianren: [
      "Thiên Nhẫn ma giáo, giang hồ khiếp sợ",
      "Ma đạo cũng có đạo của ma đạo",
      "Thiên Nhẫn ra tay, trời đất biến sắc",
      "Chính tà khó phân, mạnh là đúng",
      "Ma giáo đệ tử không sợ chính phái",
      "Một thân ma khí, vạn người tránh xa"
    ],
    wudang: [
      "Thái cực Võ Đang, lấy nhu thắng cương",
      "Âm dương hòa hợp, kiếm pháp vô biên",
      "Võ Đang đệ tử, tâm tĩnh như nước",
      "Thái cực quyền chậm mà không ai phá nổi",
      "Đạo pháp tự nhiên, thuận theo trời đất",
      "Một vòng thái cực, bao trùm vạn vật"
    ],
    kunlun: [
      "Tuyết sơn Côn Lôn, lạnh mà thanh cao",
      "Côn Lôn đệ tử, khí chất như băng tuyết",
      "Đỉnh Côn Lôn cao, người cũng phải cao",
      "Kiếm pháp Côn Lôn, lạnh lẽo chí mạng",
      "Gió tuyết Côn Lôn rèn nên cao thủ",
      "Côn Lôn phái ẩn mình giữa trời tuyết"
    ],
    vuhon: [
      "Tận trung báo quốc, đao không rời tay",
      "Khát ẩm Hung Nô huyết, lòng chưa nguôi",
      "Một thuẫn trấn biên thùy, vạn phu mạc địch",
      "Nộ khí xung thiên, đao ảnh quét thiên nhai",
      "Vũ Mục di thư, trung vu lưu phong",
      "Trừ gian diệt nịnh là đạo của Vũ Hồn"
    ],
    quanzhen: [
      "Toàn Chân đạo pháp, tu tâm dưỡng tính",
      "Đạo sĩ Toàn Chân, kiếm pháp song tu",
      "Thất tinh kiếm trận, uy lực vô song",
      "Tu đạo là tu tâm, tâm sáng đạo thành",
      "Toàn Chân đệ tử, chính khí ngời ngời",
      "Đạo ở trong tâm, không ở lời nói"
    ]
  }
};
/* =====================================================================
   Võ Lâm Idle MOD — social.js (v34): LỚP XÃ HỘI SIMS — PHASE 1

   Thanh approved the Phase 0 preview 2026-12-10 20:51 ("Bạn dựng cái
   kia luôn đi"): speech bubbles over present bots (world = gold
   border/label, guild = green) + "Giang Hồ" feed in the ☰ panel.
   Design: ~/workspace/reup_check/DESIGN_SIMS_SOCIAL.md. Behavioural
   reference is the official 1.4.166 "Sims"; every line and all code
   here are ours (pools in social_pools.js, concatenated at build).

   Phase 1 scope: ambient world/guild chat, flame-war drama, PK
   banter (kill/death/flee/win), loot showcase, arena result posts,
   boss spawn/kill callouts, guild events, TK start/end feed posts.
   Chat input + quick chips post hero lines. Phase 2 (v40): keyword
   replies (duel/insult/boss-truthful/guild/ambient, staggered,
   channel-correct speakers) + grudges with ally calls (see the
   Phase 2 block below; exclusions town/TK/arena/party/boss zones).

   Rules honoured: one-board HUD untouched (no new play-screen
   buttons; ticker pill optional, default OFF, toggle in the feed);
   no explanatory UI text (chat lines + functional labels only);
   fair-game — the social layer never touches combat numbers;
   silence for ambient chat during TK / arena duel / boss đồ-sát
   end-phase; anti-spam caps everywhere.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__social) return;

  /* ---------------- game access helpers (guild.js patterns) ---------------- */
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
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inWorld() {
    var S = gameS();
    if (!S || !S.name) return false;
    if (!document.body || !document.body.classList.contains('u20')) return false;
    var cs = document.getElementById('csel'), cr = document.getElementById('createCharScreen');
    function vis(e) { return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; }
    return !vis(cs) && !vis(cr);
  }
  function modalOpen() {
    var m = document.getElementById('modal');
    if (m && getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().height > 0) return true;
    var gh = document.getElementById('ghPanel');
    if (gh && gh.style.display === 'flex') return true;
    return false;
  }
  function hashStr(s) {
    var h = 0; s = String(s || '');
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr && arr.length ? arr[(Math.random() * arr.length) | 0] : null; }

  /* ---------------- roster / guild access ---------------- */
  function entries() {
    var f = gameFn('getAiBotsState');
    if (!f) return [];
    try { return (f() || []).filter(function (e) { return e && e.id; }); } catch (e) { return []; }
  }
  function entryById(id) {
    var es = entries();
    for (var i = 0; i < es.length; i++) if (es[i].id === id) return es[i];
    return null;
  }
  var SECT_NAME = {
    shaolin: 'Thiếu Lâm', tianwang: 'Thiên Vương', yangmen: 'Dương Môn',
    tangmen: 'Đường Môn', wudu: 'Ngũ Độc', xiaoyao: 'Tiêu Dao',
    emei: 'Nga My', cuiyan: 'Thúy Yên', huashan: 'Hoa Sơn',
    gaibang: 'Cái Bang', tianren: 'Thiên Nhẫn', wudang: 'Võ Đang',
    kunlun: 'Côn Lôn', quanzhen: 'Toàn Chân', vuhon: 'Vũ Hồn'
  };
  var SECT_COLOR = { // ngũ hành: Kim vàng, Mộc xanh lá, Thủy xanh dương, Hỏa cam, Thổ nâu
    shaolin: '#ffd24a', tianwang: '#ffd24a', yangmen: '#ffd24a',
    tangmen: '#7ed957', wudu: '#7ed957', xiaoyao: '#7ed957',
    emei: '#6ec3ff', cuiyan: '#6ec3ff', huashan: '#6ec3ff',
    gaibang: '#ff9f43', tianren: '#ff9f43', vuhon: '#ff9f43',
    wudang: '#d9a05b', kunlun: '#d9a05b', quanzhen: '#d9a05b'
  };
  function facName(key) {
    var facs = (window.JX && window.JX.factions) || [];
    for (var i = 0; i < facs.length; i++) if (facs[i] && facs[i].key === key) return facs[i].n;
    return SECT_NAME[key] || key || '';
  }
  function guildNameOfEntry(e) {
    if (!e) return '';
    var S = gameS();
    if (e.hguild) return (S && S.guild && S.guild.name) || '';
    if (e.guild === null || e.guild === undefined) return '';
    if (e.guild < 5) {
      var bg = gameVal('BOT_GUILDS');
      return (bg && bg[e.guild]) || '';
    }
    if (S && S.guildDyn && S.guildDyn.list) {
      for (var i = 0; i < S.guildDyn.list.length; i++)
        if (S.guildDyn.list[i].gid === e.guild) return S.guildDyn.list[i].name || '';
    }
    return '';
  }
  function heroGuildMates() {
    var S = gameS();
    if (!S || !S.guild) return [];
    if (S.guild.own) return entries().filter(function (e) { return e.hguild; });
    return entries().filter(function (e) { return e.guild === S.guild.gid; });
  }
  function heroGuildName() {
    var S = gameS();
    return (S && S.guild && S.guild.name) || '';
  }
  /* guild ids (bot guilds) that currently hold members, hero's excluded */
  function rivalGuilds() {
    var S = gameS();
    var byGid = {};
    entries().forEach(function (e) {
      if (e.hguild || e.guild === null || e.guild === undefined) return;
      if (S && S.guild && !S.guild.own && e.guild === S.guild.gid) return;
      (byGid[e.guild] = byGid[e.guild] || []).push(e);
    });
    return Object.keys(byGid).map(function (gid) {
      return { gid: +gid, name: guildNameOfEntry(byGid[gid][0]), members: byGid[gid] };
    }).filter(function (g) { return g.name && g.members.length >= 2; });
  }
  function liveBot(id) {
    var R = gameR();
    if (!R || !R.aiBotsActive) return null;
    for (var i = 0; i < R.aiBotsActive.length; i++) {
      var b = R.aiBotsActive[i];
      if (b && b.id === id && !b.removed) return b;
    }
    return null;
  }
  function placeName() {
    var R = gameR();
    var el = document.getElementById(R && R.town ? 'townName' : 'stageLbl');
    var t = el ? (el.textContent || '').split('·')[0].replace(/^[^\p{L}]+/u, '').trim() : '';
    return t || (R && R.town ? 'trong thành' : 'bãi luyện');
  }

  /* ---------------- traits + state ---------------- */
  var TRAITS = ['fierce', 'proud', 'calm', 'joker', 'loyal', 'sly'];
  function traitOf(e) {
    if (!e) return 'calm';
    if (!e.trait || TRAITS.indexOf(e.trait) < 0) e.trait = TRAITS[hashStr(e.id + '#trait') % TRAITS.length];
    return e.trait;
  }
  function socState() {
    var S = gameS();
    if (!S) return null;
    if (!S.social || typeof S.social !== 'object') S.social = { spicy: 1, ticker: 0, feed: [] };
    if (!Array.isArray(S.social.feed)) S.social.feed = [];
    if (S.social.spicy === undefined) S.social.spicy = 1;
    if (S.social.ticker === undefined) S.social.ticker = 0;
    return S.social;
  }

  /* ---------------- line picking ---------------- */
  var recentRing = []; // {text, t} anti-repeat, 10 min
  function recentlySaid(text, now) {
    for (var i = recentRing.length - 1; i >= 0; i--) {
      if (now - recentRing[i].t > 600000) { recentRing.splice(0, i + 1); break; }
      if (recentRing[i].text === text) return true;
    }
    return false;
  }
  function fillSlots(text, slots) {
    var ok = true;
    var out = text.replace(/\{(\w+)\}/g, function (m, k) {
      if (slots[k] === undefined || slots[k] === null || slots[k] === '') { ok = false; return m; }
      return slots[k];
    });
    return ok ? out : null;
  }
  function pickLine(ctx, e, slots) {
    var pools = window.__SOCIAL_POOLS;
    if (!pools) return null;
    var st = socState();
    var spicyOn = !st || st.spicy !== 0;
    var trait = traitOf(e);
    var cand = [];
    function addPool(arr, w) {
      if (!arr) return;
      for (var i = 0; i < arr.length; i++) cand.push({ v: arr[i], w: w });
    }
    var ctxPools = pools[ctx] || {};
    addPool(ctxPools[trait], 3);
    addPool(ctxPools.any, 1);
    if ((ctx === 'ambient' || ctx === 'town') && e && pools.sectLines) addPool(pools.sectLines[e.fac], 1);
    if (!cand.length) return null;
    var now = Date.now();
    var totalW = 0;
    cand.forEach(function (c) { totalW += c.w; });
    for (var tries = 0; tries < 16; tries++) {
      var r = Math.random() * totalW, chosen = cand[0];
      for (var i = 0; i < cand.length; i++) { r -= cand[i].w; if (r <= 0) { chosen = cand[i]; break; } }
      var raw = chosen.v;
      var text = (typeof raw === 'string') ? raw : raw.t;
      if (!spicyOn && typeof raw === 'object' && raw.spicy) continue;
      var filled = fillSlots(text, slots || {});
      if (!filled) continue;
      if (recentlySaid(filled, now)) continue;
      if (e && e.lastLine === filled) continue;
      return filled;
    }
    return null;
  }
  function baseSlots(e, extra) {
    var S = gameS();
    var slots = {
      name: e ? e.name : '',
      guild: guildNameOfEntry(e),
      sect: e ? facName(e.fac) : '',
      lvl: e ? (e.lvl || 1) : 1,
      hero: (S && S.name) || 'DoanhDoanh',
      place: placeName()
    };
    if (extra) for (var k in extra) slots[k] = extra[k];
    return slots;
  }

  /* ---------------- speaking ---------------- */
  var ambientStamps = []; // ambient line timestamps, cap 3/min
  var banterLast = {};    // per-type cooldown stamps
  var lootLast = 0, arenaSimLast = 0;

  function pushFeed(entry) {
    var st = socState();
    if (!st) return;
    st.feed.push(entry);
    if (st.feed.length > 100) st.feed.splice(0, st.feed.length - 100);
    if (feedOpen) renderFeed();
    if (entry.ch === 'w') maybeTicker(entry);
  }
  function speak(e, ctx, opts) {
    opts = opts || {};
    if (!e) return null;
    var slots = baseSlots(e, opts.slots);
    var text = opts.text || pickLine(ctx, e, slots);
    if (!text) return null;
    var ch = opts.ch || 'w';
    var entry = {
      t: Date.now(), ch: ch, name: e.name, fac: e.fac,
      guild: guildNameOfEntry(e), text: text, kind: opts.kind || ctx
    };
    if (opts.item) entry.item = opts.item;
    pushFeed(entry);
    recentRing.push({ text: text, t: entry.t });
    e.lastLine = text;
    if (opts.bubble !== false) showBubble(e, text, ch);
    return entry;
  }
  function showBubble(e, text, ch) {
    if (modalOpen() || feedOpen) return;
    if (silenceAmbient()) return;
    var bot = liveBot(e.id);
    if (!bot || bot.hp <= 0) return;
    var H = gameH();
    if (H && Math.hypot(H.x - bot.x, H.y - bot.y) > 760) return;
    var t = text.length > 46 ? text.slice(0, 45) + '…' : text;
    bot.bubbleText = t;
    bot._socCh = ch;
    bot.bubbleT = 3.2;
  }
  function banterReady(kind, cdMs) {
    var now = Date.now();
    if (banterLast[kind] && now - banterLast[kind] < cdMs) return false;
    banterLast[kind] = now;
    return true;
  }

  /* ---------------- silence rules ---------------- */
  function bossEntNow() {
    var R = gameR();
    if (!R) return null;
    if (R.goldBoss && R.goldBoss.hp > 0) return R.goldBoss;
    if (Array.isArray(R.enemies)) {
      for (var i = 0; i < R.enemies.length; i++) {
        var e = R.enemies[i];
        if (e && (e.goldBoss || e.isWb16) && e.hp > 0 && !e.dead) return e;
      }
    }
    return null;
  }
  function bossEndPhase() {
    var b = bossEntNow();
    if (!b) return false;
    if (b._bcEnd) return true;
    var mx = b.maxHp || b.max || 0;
    return mx > 0 && b.hp > 0 && b.hp < mx * 0.10;
  }
  function inTk() {
    var R = gameR();
    return !!(R && (R.tkBattle || R.tk));
  }
  function silenceAmbient() {
    var R = gameR();
    if (!R) return true;
    if (R.tkBattle || R.tk) return true;
    if (R.arenaMatch || R.tyvo) return true;
    if (bossEndPhase()) return true;
    return false;
  }

  /* ---------------- speaker selection ---------------- */
  function weightedEntry(list, traitWeights) {
    if (!list.length) return null;
    var total = 0, weights = list.map(function (e) {
      var w = (traitWeights && traitWeights[traitOf(e)]) || 1;
      total += w;
      return w;
    });
    var r = Math.random() * total;
    for (var i = 0; i < list.length; i++) { r -= weights[i]; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function ambientSpeaker() {
    var R = gameR();
    var es = entries();
    if (!es.length) return null;
    // prefer bots actually present near the hero (bubble chance)
    if (R && R.aiBotsActive && R.aiBotsActive.length && Math.random() < 0.45) {
      var live = R.aiBotsActive.filter(function (b) { return b && b.hp > 0 && !b.removed; });
      if (live.length) {
        var b = pick(live);
        var e = entryById(b.id);
        if (e) return e;
      }
    }
    // plausible zone: bots whose sim zone matches the hero's
    var zone = R && R.town ? 'town' : null;
    var pool = zone ? es.filter(function (e) { return e.zone === zone; }) : es;
    if (pool.length < 4) pool = es;
    return weightedEntry(pool, null);
  }

  /* ---------------- ambient scheduler ---------------- */
  var nextAmbientAt = Date.now() + rnd(6000, 14000);
  function ambientTick() {
    var now = Date.now();
    if (now < nextAmbientAt) return;
    nextAmbientAt = now + rnd(15000, 30000);
    if (!inWorld() || silenceAmbient()) return;
    ambientStamps = ambientStamps.filter(function (t) { return now - t < 60000; });
    if (ambientStamps.length >= 3) return;
    var R = gameR();
    var mates = heroGuildMates();
    var roll = Math.random();
    var said = null;
    if (mates.length >= 2 && roll < 0.30) {
      // guild channel from his actual guildmates
      var e1 = weightedEntry(mates, { loyal: 2, calm: 1.5 });
      var ctx1 = Math.random() < 0.25 ? 'guildEvent' : 'ambient';
      said = speak(e1, ctx1, { ch: 'g', slots: { guild: heroGuildName() } });
    } else if (roll < 0.60 && (function(){var _s=gameS();return !_s||_s.guildWar!==0;})()) {
      // flame-war drama between two rival guilds (v36: gated by the
      // guild panel's Bang Chiến toggle; boss bang-chiến unaffected)
      var rivals = rivalGuilds();
      if (rivals.length >= 2) {
        /* Phase B: flame-war prefers guilds actually at war, then
           different-camp pairs (guild.js __guildWarInfo) */
        var a = null, bGuild = null;
        try {
          var wi = window.__guildWarInfo && window.__guildWarInfo();
          if (wi && wi.pairs && wi.pairs.length) {
            var wp = wi.pairs.filter(function (pr) {
              return pr[0] !== wi.heroKey && pr[1] !== wi.heroKey;
            });
            if (wp.length) {
              var pr2 = pick(wp);
              a = rivals.filter(function (g) { return 'g' + g.gid === pr2[0]; })[0];
              bGuild = rivals.filter(function (g) { return 'g' + g.gid === pr2[1]; })[0];
              if (!a || !bGuild) { a = null; bGuild = null; }
            }
          }
          if (!a && wi && wi.camps) {
            var diff = [];
            rivals.forEach(function (g1) {
              rivals.forEach(function (g2) {
                if (g1.gid < g2.gid && wi.camps[g1.gid] && wi.camps[g2.gid] &&
                    wi.camps[g1.gid] !== wi.camps[g2.gid]) diff.push([g1, g2]);
              });
            });
            if (diff.length && Math.random() < 0.7) {
              var dp = pick(diff); a = dp[0]; bGuild = dp[1];
            }
          }
        } catch (e) { a = null; bGuild = null; }
        if (!a) {
          a = pick(rivals);
          var others = rivals.filter(function (g) { return g.gid !== a.gid; });
          bGuild = pick(others);
        }
        var e2 = weightedEntry(a.members, { fierce: 3, proud: 2, loyal: 1.5 });
        said = speak(e2, 'flame', { ch: 'w', slots: { guild: a.name, rival: bGuild.name } });
      }
    }
    if (!said) {
      var e3 = ambientSpeaker();
      var ctx3 = (R && R.town && Math.random() < 0.55) ? 'town' : 'ambient';
      said = speak(e3, ctx3, { ch: 'w' });
    }
    if (said) ambientStamps.push(now);
  }

  /* ---------------- event hooks (called from features patch) ---------------- */
  function entryOfBot(bot) {
    if (!bot) return null;
    return entryById(bot.id) || null;
  }
  function onBotDeath(bot) {
    try {
      if (!bot || bot._party === 'arena') return; // arena post covers it
      var e = entryOfBot(bot);
      if (!e) return;
      var H = gameH();
      var near = H && Math.hypot(H.x - bot.x, H.y - bot.y) < 700;
      if (!near && !bot.hostile && bot.pkMode !== 1) return;
      if (!banterReady('death', 6000)) return;
      speak(e, 'banterDeath', { ch: 'w' });
    } catch (err) {}
  }
  function onHeroKilledBy(bot) {
    try {
      var e = entryOfBot(bot);
      if (!e) return;
      if (grudgeActive(e)) { clearGrudge(e); releaseGrudgeHostile(bot); } // debt paid
      if (!banterReady('kill', 6000)) return;
      speak(e, 'banterKill', { ch: 'w' });
    } catch (err) {}
  }
  function onBotFlee(bot) {
    try {
      var e = entryOfBot(bot);
      if (!e) return;
      if (!banterReady('flee', 8000)) return;
      if (Math.random() < 0.35) return; // not every retreat is announced
      speak(e, 'banterFlee', { ch: 'w' });
    } catch (err) {}
  }
  function itemNameOf(it) {
    if (!it) return null;
    if (it.name) return it.name;
    if (it.n) return it.n;
    if (it.set && it.set.name) return it.set.name;
    var f = gameFn('itemName');
    if (f) { try { var n = f(it); if (n) return n; } catch (e) {} }
    return null;
  }
  function onLoot(bot, it) {
    try {
      if (!it || (it.r | 0) < 3) return; // Hoàng Kim tier or better only
      var now = Date.now();
      if (now - lootLast < 45000) return;
      var e = entryOfBot(bot);
      if (!e) return;
      var name = itemNameOf(it) || 'món đồ quý';
      lootLast = now;
      speak(e, 'loot', { ch: 'w', item: name, slots: { item: name } });
    } catch (err) {}
  }
  function onArena(bot, heroWon) {
    try {
      var e = entryOfBot(bot);
      if (!e) return;
      if (!banterReady('arena', 8000)) return;
      // winner boasts / loser flames; hero duels always post
      speak(e, 'arena', { ch: 'w', slots: { rival: (gameS() || {}).name || '' } });
    } catch (err) {}
  }
  function onArenaSim(a, b, aWon) {
    try {
      var now = Date.now();
      if (now - arenaSimLast < 90000) return;
      var winner = aWon ? a : b, loser = aWon ? b : a;
      if (!winner || !loser) return;
      var mates = heroGuildMates();
      var involvesGuild = mates.some(function (m) { return m.id === winner.id || m.id === loser.id; });
      var topRated = (winner.arenaR || 0) >= 1120;
      if (!involvesGuild && !topRated) return;
      if (Math.random() < 0.5) return;
      arenaSimLast = now;
      speak(winner, 'arena', { ch: 'w', bubble: false, slots: { rival: loser.name } });
    } catch (err) {}
  }

  /* ---------------- poll-diff events (boss / TK / guild registry) ---------------- */
  var seen = { gb: null, wb: null, tk: false, dynIds: null, mateCount: -1, endPhaseSaid: false };
  function bossDisplayName(ent, fallback) {
    if (ent && ent.name) return ent.name;
    return fallback;
  }
  function pollEvents() {
    if (!inWorld()) return;
    var R = gameR();
    /* Gold Boss (field/town) */
    var gb = bossEntNow();
    var gbKey = gb ? (gb.isWb16 ? 'wb' : 'gb') + ':' + (gb.name || '') + ':' + Math.round(gb.maxHp || gb.max || 0) : null;
    if (gb && seen.gb !== gbKey) {
      if (seen.gb !== null || gbKey) {
        var mates = heroGuildMates();
        var bossName = bossDisplayName(gb, gb.isWb16 ? 'Boss Thế Giới' : 'Boss Hoàng Kim');
        if (mates.length && !silenceAmbient()) {
          speak(weightedEntry(mates, { loyal: 2, calm: 1.5 }), 'bossSpawn',
            { ch: 'g', slots: { boss: bossName, guild: heroGuildName() } });
        }
        var rivals = rivalGuilds();
        if (rivals.length && !silenceAmbient()) {
          var rg = pick(rivals);
          speak(weightedEntry(rg.members, { fierce: 2, proud: 2 }), 'bossSpawn',
            { ch: 'w', slots: { boss: bossName, guild: rg.name, rival: heroGuildName() || rg.name } });
        }
      }
      seen.gb = gbKey;
      seen.gbHpFrac = 1;
      seen.endPhaseSaid = false;
    } else if (gb) {
      var mx = gb.maxHp || gb.max || 0;
      if (mx > 0) seen.gbHpFrac = gb.hp / mx;
      if (bossEndPhase() && !seen.endPhaseSaid) {
        seen.endPhaseSaid = true;
        var rivals2 = rivalGuilds();
        if (rivals2.length) {
          var rg2 = pick(rivals2);
          speak(weightedEntry(rg2.members, { fierce: 3 }), 'flame',
            { ch: 'w', bubble: false, slots: { guild: rg2.name, rival: heroGuildName() || 'bang đối thủ' } });
        }
      }
    } else if (!gb && seen.gb) {
      // boss gone: killed if it was nearly dead, else expired quietly
      if (seen.gbHpFrac !== undefined && seen.gbHpFrac < 0.25) {
        var mates2 = heroGuildMates();
        var speaker = mates2.length ? weightedEntry(mates2, { proud: 2, loyal: 2 }) : ambientSpeaker();
        if (speaker) speak(speaker, 'bossKill', {
          ch: mates2.length ? 'g' : 'w', bubble: false,
          slots: { boss: 'Boss', guild: guildNameOfEntry(speaker) }
        });
      }
      seen.gb = null;
      seen.gbHpFrac = undefined;
    }
    /* World Boss wb16 (persisted state; spawn may happen off-screen) */
    try {
      var wf = gameFn('getWb16State');
      if (wf) {
        var st = wf();
        var active = st && st.active;
        var wbKey = active ? 'wb16:' + active.idx + ':' + Math.round(active.maxHp || 0) : null;
        if (active && seen.wb !== wbKey && seen.wb !== null) {
          var defs = gameVal('WB16_DEFS');
          var def = defs && defs[active.idx];
          var wbName = (def && (def.name || def.n)) || 'Boss Thế Giới';
          var sp = ambientSpeaker();
          if (sp && !silenceAmbient()) speak(sp, 'bossSpawn', { ch: 'w', slots: { boss: wbName } });
        }
        if (active) seen.wbHpFrac = active.maxHp > 0 ? active.hp / active.maxHp : 1;
        if (!active && seen.wb && seen.wbHpFrac !== undefined && seen.wbHpFrac < 0.25) {
          var sp2 = ambientSpeaker();
          if (sp2) speak(sp2, 'bossKill', { ch: 'w', bubble: false, slots: { boss: 'Boss Thế Giới' } });
        }
        seen.wb = wbKey;
      }
    } catch (e) {}
    /* TK start/end — feed posts only, ambient stays silent inside */
    var tkNow = inTk();
    if (tkNow && !seen.tk) {
      var rivals3 = rivalGuilds();
      if (rivals3.length) {
        var rg3 = pick(rivals3);
        speak(weightedEntry(rg3.members, { fierce: 3 }), 'flame',
          { ch: 'w', bubble: false, slots: { guild: rg3.name, rival: heroGuildName() || 'phe bên kia' } });
      }
    }
    if (!tkNow && seen.tk) {
      var sp3 = ambientSpeaker();
      if (sp3) speak(sp3, 'banterWin', { ch: 'w', bubble: false });
    }
    seen.tk = tkNow;
    /* guild registry diffs */
    var S = gameS();
    if (S && S.guildDyn && Array.isArray(S.guildDyn.list)) {
      var ids = {};
      S.guildDyn.list.forEach(function (g) { ids[g.gid] = g.name; });
      if (seen.dynIds) {
        for (var gid in ids) {
          if (!seen.dynIds[gid]) {
            var members = entries().filter(function (e) { return e.guild === +gid; });
            var leader = members.filter(function (e) { return e.glead; })[0] || members[0];
            if (leader) speak(leader, 'guildEvent', { ch: 'w', bubble: false, slots: { guild: ids[gid] } });
          }
        }
        for (var gid2 in seen.dynIds) {
          if (!ids[gid2]) {
            var sp4 = ambientSpeaker();
            if (sp4) speak(sp4, 'guildEvent', { ch: 'w', bubble: false, slots: { guild: seen.dynIds[gid2] } });
          }
        }
      }
      seen.dynIds = ids;
    }
    var mateCount = heroGuildMates().length;
    if (seen.mateCount >= 0 && mateCount > seen.mateCount && mateCount >= 2) {
      var mates3 = heroGuildMates();
      var welcomer = weightedEntry(mates3, { loyal: 2, joker: 1.5 });
      if (welcomer) speak(welcomer, 'guildEvent', { ch: 'g', slots: { guild: heroGuildName() } });
    }
    seen.mateCount = mateCount;
  }

  /* ---------------- Giang Hồ feed UI ---------------- */
  var feedOpen = false;
  var feedTab = 'w';
  var CSS = '' +
    '#socPanel{position:fixed;inset:0;z-index:999993;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center}' +
    '#socBox{background:#171310;border:2px solid #c9a227;border-radius:14px;width:min(640px,96vw);height:min(92vh,560px);display:flex;flex-direction:column;color:#e8dcc0;padding:12px 14px;box-shadow:0 10px 40px rgba(0,0,0,.8)}' +
    '#socBox h2{margin:0;color:#ffd98a;font-size:19px;text-align:center;letter-spacing:1px}' +
    '#socClose{float:right;background:none;border:none;color:#ffd98a;font-size:22px;cursor:pointer;line-height:1}' +
    '#socTabs{display:flex;gap:6px;align-items:center;margin:8px 0}' +
    '.socTab{flex:0 0 auto;background:#241d16;border:1px solid #6b5836;color:#b8a888;border-radius:8px;padding:7px 14px;cursor:pointer;font-size:14px;min-height:38px}' +
    '.socTab.on{color:#ffd98a;border-color:#c9a227;background:#3a2c17;font-weight:bold}' +
    '.socTog{margin-left:auto;display:flex;gap:6px}' +
    '.socTog button{background:#241d16;border:1px solid #6b5836;color:#b8a888;border-radius:8px;padding:7px 10px;cursor:pointer;font-size:13px;min-height:38px}' +
    '.socTog button.on{color:#ffd98a;border-color:#c9a227;background:#3a2c17}' +
    '#socFeed{flex:1;overflow-y:auto;border:1px solid #4a3a22;border-radius:10px;background:#100d0a;padding:8px 10px}' +
    '.socLine{margin:5px 0;font-size:14px;line-height:1.45;word-break:break-word}' +
    '.socCh{display:inline-block;font-size:10.5px;font-weight:bold;border:1px solid;border-radius:5px;padding:0 5px;margin-right:6px;vertical-align:1px}' +
    '.socCh.w{color:#ffd24a;border-color:#ffd24a}' +
    '.socCh.g{color:#7fe0a3;border-color:#7fe0a3}' +
    '.socCh.a{color:#d8a7ff;border-color:#d8a7ff}' +
    '.socName{font-weight:bold}' +
    '.socSect{color:#8a7a5c;font-size:11.5px}' +
    '.socGuild{color:#7fe0c3;font-size:11.5px}' +
    '.socItem{display:inline-block;border:1px solid #c9a227;color:#ffd98a;border-radius:6px;padding:0 6px;margin-left:4px;font-size:12.5px;background:#2b2010}' +
    '.socMe .socName{color:#ffd98a}' +
    '#socChips{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}' +
    '#socChips button{background:#241d16;border:1px solid #6b5836;color:#e8dcc0;border-radius:14px;padding:6px 12px;cursor:pointer;font-size:13px;min-height:34px}' +
    '#socInputRow{display:flex;gap:6px;margin-top:8px}' +
    '#socInput{flex:1;background:#241d16;border:1px solid #6b5836;border-radius:8px;color:#fff;padding:9px;font-size:15px;min-width:0}' +
    '#socSend{background:linear-gradient(180deg,#8a1f1f,#5f1212);border:2px solid #c9a227;color:#ffd98a;border-radius:8px;padding:9px 18px;cursor:pointer;font-size:15px;font-weight:bold;min-height:44px}' +
    '#socTicker{position:fixed;left:12px;bottom:158px;z-index:999990;max-width:46vw;background:rgba(15,23,42,.92);border:1px solid #ffd24a;border-radius:12px;color:#fff;padding:6px 12px;font-size:12.5px;display:none;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  function buildUI() {
    if (document.getElementById('socPanel')) return;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    var wrap = document.createElement('div');
    wrap.id = 'socPanel';
    wrap.innerHTML =
      '<div id="socBox">' +
        '<div><button id="socClose">✕</button><h2>GIANG HỒ</h2></div>' +
        '<div id="socTabs">' +
          '<button class="socTab on" data-tab="w">Thế giới</button>' +
          '<button class="socTab" data-tab="g">Bang hội</button>' +
          '<span class="socTog">' +
            '<button id="socDuel">⚔️ Thách Đấu</button>' +
            '<button id="socSpicy">Chat gắt</button>' +
            '<button id="socTickerTog">Dòng chat góc</button>' +
          '</span>' +
        '</div>' +
        '<div id="socFeed"></div>' +
        '<div id="socChips">' +
          '<button data-chip="Ai solo không?">Ai solo không?</button>' +
          '<button data-chip="Boss đâu?">Boss đâu?</button>' +
          '<button data-chip="Bang nào mạnh nhất?">Bang nào mạnh nhất?</button>' +
        '</div>' +
        '<div id="socInputRow">' +
          '<input id="socInput" type="text" maxlength="120" placeholder="Nhập lời nhắn…">' +
          '<button id="socSend">Gửi</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    var ticker = document.createElement('div');
    ticker.id = 'socTicker';
    ticker.addEventListener('click', function () { openFeed(); });
    document.body.appendChild(ticker);
    document.getElementById('socClose').addEventListener('click', closeFeed);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeFeed(); });
    wrap.querySelectorAll('.socTab').forEach(function (b) {
      b.addEventListener('click', function () {
        feedTab = b.getAttribute('data-tab');
        wrap.querySelectorAll('.socTab').forEach(function (x) { x.classList.toggle('on', x === b); });
        renderFeed();
      });
    });
    document.getElementById('socDuel').addEventListener('click', function () {
      closeFeed();
      try { if (window.__duel) window.__duel.openList(); } catch (e) {}
    });
    document.getElementById('socSpicy').addEventListener('click', function () {
      var st2 = socState(); if (!st2) return;
      st2.spicy = st2.spicy ? 0 : 1;
      syncToggles();
    });
    document.getElementById('socTickerTog').addEventListener('click', function () {
      var st2 = socState(); if (!st2) return;
      st2.ticker = st2.ticker ? 0 : 1;
      if (!st2.ticker) hideTicker();
      syncToggles();
    });
    wrap.querySelectorAll('#socChips button').forEach(function (b) {
      b.addEventListener('click', function () { postHero(b.getAttribute('data-chip')); });
    });
    document.getElementById('socSend').addEventListener('click', sendFromInput);
    document.getElementById('socInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') sendFromInput();
      e.stopPropagation();
    });
    syncToggles();
  }
  function syncToggles() {
    var st = socState();
    var sp = document.getElementById('socSpicy');
    var tk = document.getElementById('socTickerTog');
    if (sp) sp.classList.toggle('on', !!(st && st.spicy));
    if (tk) tk.classList.toggle('on', !!(st && st.ticker));
  }
  function sendFromInput() {
    var inp = document.getElementById('socInput');
    if (!inp) return;
    var text = (inp.value || '').trim();
    if (!text) return;
    inp.value = '';
    postHero(text);
  }
  function postHero(text) {
    var S = gameS();
    if (!S || !text) return;
    var entry = {
      t: Date.now(), ch: feedTab, name: S.name || 'DoanhDoanh',
      fac: S.fac || '', guild: heroGuildName(), text: String(text).slice(0, 120), kind: 'hero'
    };
    pushFeed(entry);
    onHeroChat(entry.text, entry.ch); // Phase 2 hook (replies/grudges)
  }
  /* =====================================================================
     PHASE 2 (v40 / payload 1.4.129): keyword replies + grudges + ally call.
     Design DESIGN_SIMS_SOCIAL.md §5-6,8. Fair-game: a grudging bot fights
     through the normal hostile/PK machinery (hostile + pkMode + hero
     target, same stats/rules as the arena duelist); chat never grants
     stats. No pkValue-style currency is added.
     ===================================================================== */
  var GRUDGE_MS = 15 * 60 * 1000;
  var lastHeroChat = null;
  var lastReplyClass = null;
  var pendingReplies = 0;

  function normText(s) {
    var t = String(s || '').toLowerCase().replace(/đ/g, 'd');
    try { t = t.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) {}
    return ' ' + t.replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  }
  function hasPhrase(norm, phrases) {
    for (var i = 0; i < phrases.length; i++)
      if (norm.indexOf(' ' + phrases[i] + ' ') >= 0) return true;
    return false;
  }
  function classifyChat(text) {
    var n = normText(text);
    if (hasPhrase(n, ['solo', '1v1', 'thach dau', 'thach', 'ra bai', 'ty thi',
      'tiep chieu', 'keo', 'dau tay doi', 'mot choi mot', 'pk khong'])) return 'duel';
    if (hasPhrase(n, ['ngu', 'ga', 'phe', 'rac', 'cut', 'non', 'yeu', 'may', 'tao',
      'ga mo', 'phe vat', 'rac ruoi', 'non tay', 'yeu kem', 'cut di', 'do ngu'])) return 'insult';
    if (hasPhrase(n, ['boss', 'hoang kim', 'the gioi', 'trum'])) return 'boss';
    if (hasPhrase(n, ['bang', 'bang hoi', 'bang nao'])) return 'guild';
    return 'ambient';
  }

  /* ---- truthful boss facts (real Gold/World boss state, never invented) ---- */
  function minsLeft(ts) {
    var ms = (ts || 0) - Date.now();
    if (ms <= 0) return 0;
    return Math.max(1, Math.ceil(ms / 60000));
  }
  function hpPct(hp, max) {
    if (!max || max <= 0) return null;
    return Math.max(0, Math.min(100, Math.round(hp / max * 100)));
  }
  function bossFacts() {
    var R = gameR();
    var facts = { townGold: null, fieldGold: null, world: null };
    try {
      var gf = gameFn('getGbState');
      var gs = gf ? gf() : null;
      if (gs && gs.active && gs.active.hp > 0) {
        facts.townGold = { alive: true, name: gs.active.name || 'Boss Hoàng Kim',
          place: 'Ba Lăng Huyện' + (gs.active.spawnName ? ' (' + gs.active.spawnName + ')' : ''),
          pct: hpPct(gs.active.hp, gs.active.maxHp || gs.active.max),
          leftMin: minsLeft(gs.active.expireT || gs.active.expireAt) };
      } else if (gs) {
        facts.townGold = { alive: false, name: 'Boss Hoàng Kim', place: 'Ba Lăng Huyện',
          nextMin: minsLeft(gs.nextT) };
      }
    } catch (e) {}
    try {
      if (R && Array.isArray(R.enemies)) {
        for (var i = 0; i < R.enemies.length; i++) {
          var en = R.enemies[i];
          if (en && en.goldBoss && !en.isWb16 && en.hp > 0 && !en.dead) {
            facts.fieldGold = { alive: true, name: en.n || en.name || 'Boss Hoàng Kim',
              place: placeName(), pct: hpPct(en.hp, en.max || en.maxHp) };
            break;
          }
        }
      }
    } catch (e) {}
    try {
      var wf = gameFn('getWb16State');
      var ws = wf ? wf() : null;
      if (ws && ws.active && ws.active.hp > 0) {
        facts.world = { alive: true, name: ws.active.name || 'Boss Thế Giới',
          place: ws.active.zoneName || 'giang hồ',
          pct: hpPct(ws.active.hp, ws.active.maxHp),
          leftMin: minsLeft(ws.active.expireAt) };
      } else if (ws) {
        facts.world = { alive: false, name: 'Boss Thế Giới', nextMin: minsLeft(ws.nextSpawnAt) };
      }
    } catch (e) {}
    return facts;
  }
  function bossFactLine(f, label) {
    if (!f) return null;
    var forms = [];
    if (f.alive) {
      var tail = '';
      if (f.pct !== null && f.pct !== undefined) tail += ' · máu ' + f.pct + '%';
      if (f.leftMin) tail += ' · còn ' + f.leftMin + ' phút';
      forms = [
        label + ' ' + f.name + ' đang ở ' + f.place + tail,
        label + ' ' + f.name + ' ở ' + f.place + ' đó' + tail,
        'Nghe nói ' + label + ' ' + f.name + ' đang quậy ở ' + f.place + tail
      ];
    } else if (f.nextMin === 0) {
      forms = [
        label + ' sắp xuất hiện ở ' + (f.place || 'giang hồ') + ', chuẩn bị đi',
        label + ' sắp ra ở ' + (f.place || 'giang hồ') + ' rồi đó'
      ];
    } else if (f.nextMin) {
      forms = [
        label + ' chưa ra, khoảng ' + f.nextMin + ' phút nữa ở ' + (f.place || 'giang hồ'),
        label + ' còn khoảng ' + f.nextMin + ' phút nữa mới ra ở ' + (f.place || 'giang hồ'),
        'Chưa thấy ' + label + ' đâu, ' + f.nextMin + ' phút nữa ở ' + (f.place || 'giang hồ')
      ];
    }
    if (!forms.length) return null;
    var now = Date.now();
    for (var i = 0; i < forms.length; i++)
      if (!recentlySaid(forms[i], now)) return forms[i];
    return forms[0];
  }
  /* ordered truthful lines for a boss question; first line answers the
     asked boss, a second (if any) reports the other boss / field boss */
  function bossAnswerLines(text) {
    var n = normText(text);
    var facts = bossFacts();
    var town = bossFactLine(facts.townGold, 'Boss Hoàng Kim');
    var world = bossFactLine(facts.world, 'Boss Thế Giới');
    var field = facts.fieldGold ? bossFactLine(facts.fieldGold, 'Boss Hoàng Kim bãi này:') : null;
    var lines = [];
    if (hasPhrase(n, ['the gioi'])) {
      if (world) lines.push(world);
      if (field) lines.push(field); else if (town) lines.push(town);
    } else if (hasPhrase(n, ['hoang kim'])) {
      if (field) lines.push(field);
      if (town) lines.push(town);
      if (!lines.length && world) lines.push(world);
    } else {
      if (field) lines.push(field);
      if (facts.world && facts.world.alive && world) lines.push(world);
      if (facts.townGold && facts.townGold.alive && town) lines.push(town);
      if (!lines.length) { if (town) lines.push(town); if (world) lines.push(world); }
      else if (lines.length === 1) {
        var other = (lines[0] === world) ? town : world;
        if (other) lines.push(other);
      }
    }
    return lines;
  }

  function weightedPick(list, weightFn, excludeIds) {
    var cand = list.filter(function (e) { return e && !(excludeIds && excludeIds[e.id]); });
    if (!cand.length) return null;
    var R = gameR();
    var present = {};
    if (R && R.aiBotsActive) R.aiBotsActive.forEach(function (b) {
      if (b && b.hp > 0 && !b.removed) present[b.id] = 1;
    });
    var total = 0, weights = cand.map(function (e) {
      var w = weightFn(e) * (present[e.id] ? 2 : 1);
      total += w; return w;
    });
    var r = Math.random() * total;
    for (var i = 0; i < cand.length; i++) { r -= weights[i]; if (r <= 0) return cand[i]; }
    return cand[cand.length - 1];
  }
  var REPLY_WEIGHTS = {
    duel:    { fierce: 6, proud: 2, sly: 2, loyal: 1.5, joker: 1, calm: 0.5 },
    insult:  { fierce: 6, proud: 2, sly: 2, loyal: 1.5, joker: 1, calm: 0.5 },
    boss:    { calm: 3, loyal: 2, proud: 1.5, fierce: 1, joker: 0.8, sly: 0.8 },
    guild:   { loyal: 3, proud: 2.5, fierce: 1.5, calm: 1, joker: 0.8, sly: 0.8 },
    ambient: { joker: 2.5, calm: 2, sly: 1.5, proud: 1, loyal: 1.2, fierce: 0.7 }
  };
  var REPLY_CTX = { duel: 'replyDuel', insult: 'replyInsult', guild: 'replyGuild', ambient: 'replyAmbient' };

  function onHeroChat(text, ch) {
    lastHeroChat = { text: text, ch: ch, t: Date.now() };
    try { scheduleReplies(text, ch || 'w'); } catch (e) {}
  }
  function scheduleReplies(text, ch) {
    if (!inWorld()) return;
    var cls = classifyChat(text);
    lastReplyClass = cls;
    var mates = heroGuildMates();
    var mateIds = {};
    mates.forEach(function (e) { mateIds[e.id] = 1; });
    var pool;
    if (ch === 'g') {
      pool = mates; // guild channel: guildmates only, never outsiders
    } else if (cls === 'duel' || cls === 'insult') {
      pool = entries().filter(function (e) { return !mateIds[e.id]; });
    } else if (cls === 'guild') {
      pool = entries().filter(function (e) { return !!guildNameOfEntry(e); });
      if (!pool.length) pool = entries();
    } else {
      pool = entries();
    }
    if (!pool.length) return;
    var weights = REPLY_WEIGHTS[cls];
    var weightFn = function (e) { return weights[traitOf(e)] || 1; };
    var count;
    if (cls === 'duel' || cls === 'insult') count = 2;
    else if (cls === 'boss') count = 2; // second line dropped if no second fact
    else count = Math.random() < 0.6 ? 2 : 1;
    count = Math.min(count, pool.length);
    var speakers = [], used = {};
    for (var i = 0; i < count; i++) {
      var sp = weightedPick(pool, weightFn, used);
      if (!sp) break;
      used[sp.id] = 1;
      speakers.push(sp);
    }
    var bossLines = cls === 'boss' ? bossAnswerLines(text) : null;
    speakers.forEach(function (speaker, idx) {
      pendingReplies++;
      setTimeout(function () {
        pendingReplies--;
        try {
          if (cls === 'boss') {
            var line = bossLines && bossLines[idx];
            if (!line) return; // no second truthful fact: stay silent
            speak(speaker, 'replyBoss', { ch: ch, text: line, kind: 'reply' });
          } else {
            speak(speaker, REPLY_CTX[cls], {
              ch: ch, kind: 'reply',
              slots: {
                guild: ch === 'g' ? heroGuildName() : guildNameOfEntry(speaker),
                rival: ch === 'g'
                  ? ((rivalGuilds()[0] || {}).name || 'bang đối thủ')
                  : (heroGuildName() || 'bang đối thủ')
              }
            });
          }
        } catch (e) {}
      }, idx === 0 ? 900 : 2300);
    });
    if (cls === 'duel' && ch === 'w' && speakers.length) {
      var challenger = speakers[0];
      setTimeout(function () {
        try { if (window.__duel) window.__duel.chatInvite(challenger); } catch (e) {}
      }, 3400);
    }
  }

  /* ---------------- grudges ---------------- */
  function isHeroGuildmate(e) {
    if (!e) return false;
    if (e.hguild) return true;
    var S = gameS();
    return !!(S && S.guild && !S.guild.own && e.guild !== null &&
      e.guild !== undefined && e.guild === S.guild.gid);
  }
  function bossZoneBot(bot) {
    var R = gameR();
    if (!R || !bot) return false;
    var bosses = [];
    if (R.goldBoss && R.goldBoss.hp > 0) bosses.push(R.goldBoss);
    if (Array.isArray(R.enemies)) R.enemies.forEach(function (en) {
      if (en && (en.goldBoss || en.isWb16 || en.guildBoss) && en.hp > 0 && !en.dead) bosses.push(en);
    });
    var H = gameH();
    for (var i = 0; i < bosses.length; i++) {
      if (Math.hypot(bot.x - bosses[i].x, bot.y - bosses[i].y) <= 700) return true;
      if (H && Math.hypot(H.x - bosses[i].x, H.y - bosses[i].y) <= 700) return true;
    }
    return false;
  }
  /* absolute exclusions: town, TK, arena, party modes, CTC, boss zones */
  function grudgeExcluded(bot) {
    var R = gameR();
    if (!R) return true;
    if (R.town) return true;
    if (R.tkBattle || R.tk) return true;
    if (R.arenaMatch || R.tyvo || R.dautruong) return true;
    if (R.dg || R.tower || R.tower2 || R.phBattle || R.ctcBattle || R.guildBase) return true;
    if (window.__duelActiveId) return true;    // clean 1v1: grudgers stand down
    if (bot && bot._party) return true;
    if (R._partyFor) return true;
    if (bot && R._partyIds && R._partyIds.indexOf(bot.id) >= 0) return true;
    if (bossZoneBot(bot)) return true;
    return false;
  }
  function grudgeActive(e) {
    return !!(e && e.grudgeUntil && e.grudgeUntil > Date.now());
  }
  function saveSoon() {
    var f = gameFn('save');
    if (f) { try { f(); } catch (e) {} }
  }
  function setGrudge(bot) {
    var e = entryOfBot(bot);
    if (!e) return false;
    if (isHeroGuildmate(e)) return false;      // guildmates never grudge
    if (bot._party) return false;              // party bots never grudge
    if (bot._duel) return false;               // sanctioned duel never grudges
    if (grudgeExcluded(bot)) return false;     // sanctioned fights never grudge
    e.grudgeUntil = Date.now() + GRUDGE_MS;
    e.grudgeKills = Math.min(99, (e.grudgeKills || 0) + 1);
    saveSoon();
    return true;
  }
  function clearGrudge(e) {
    if (!e || !e.grudgeUntil) return;
    e.grudgeUntil = 0;
    saveSoon();
  }
  function releaseGrudgeHostile(bot) {
    if (!bot || !bot._grudgeHostile) return;
    bot._grudgeHostile = 0;
    bot.hostile = false;
    bot.pkMode = 0;
    if (bot.target && bot.target.type === 'hero') bot.target = null;
  }
  var allyCallLast = {}; // entry id -> last ally-call stamp (one per episode)
  function callAlly(bot, e) {
    var R = gameR();
    if (!R || !R.aiBotsActive || !e || e.guild === null || e.guild === undefined) return null;
    var now = Date.now();
    if (allyCallLast[e.id] && now - allyCallLast[e.id] < 60000) return null;
    var best = null, bd = 450;
    R.aiBotsActive.forEach(function (o) {
      if (!o || o === bot || o.hp <= 0 || o.removed || o._party || o.hostile) return;
      if (o.maxHp > 0 && o.hp <= o.maxHp * 0.25) return;
      var oe = entryOfBot(o);
      if (!oe || oe.guild !== e.guild || isHeroGuildmate(oe)) return;
      var d = Math.hypot(o.x - bot.x, o.y - bot.y);
      if (d <= bd) { bd = d; best = o; }
    });
    if (!best) return null;
    allyCallLast[e.id] = now;
    var H = gameH();
    best.hostile = true;
    best.pkMode = 1;
    best._grudgeHostile = 1;
    best._grudgeAllyFor = e.id;
    if (H) best.target = { type: 'hero', ent: H, x: H.x, y: H.y };
    var ae = entryOfBot(best);
    if (ae) {
      var text = pickLine('grudgeAlly', ae, baseSlots(ae, { guild: guildNameOfEntry(ae) }));
      if (text) {
        best.bubbleText = text.length > 46 ? text.slice(0, 45) + '…' : text;
        best._socCh = 'w';
        best.bubbleT = 2.6;
        speak(ae, 'grudgeAlly', { ch: 'w', text: text, bubble: false, kind: 'grudge' });
      }
    }
    return best;
  }
  function engageGrudge(bot, e) {
    var H = gameH();
    bot.hostile = true;
    bot.pkMode = 1;
    bot._grudgeHostile = 1;
    if (H) bot.target = { type: 'hero', ent: H, x: H.x, y: H.y };
    var text = pickLine('grudgeEngage', e, baseSlots(e, {}));
    if (text) {
      bot.bubbleText = text.length > 46 ? text.slice(0, 45) + '…' : text;
      bot._socCh = 'w';
      bot.bubbleT = 3.2;
      speak(e, 'grudgeEngage', { ch: 'w', text: text, bubble: false, kind: 'grudge' });
    }
    callAlly(bot, e);
  }
  /* hostile-on-sight scan: cheap, runs on the 1s social tick */
  function grudgeTick() {
    if (!inWorld()) return;
    var R = gameR(), H = gameH();
    if (!R || !R.aiBotsActive || !H) return;
    R.aiBotsActive.forEach(function (bot) {
      if (!bot || bot.removed || bot.hp <= 0) return;
      var e = entryOfBot(bot);
      if (!e) return;
      var active = grudgeActive(e) || (bot._grudgeAllyFor &&
        grudgeActive(entryById(bot._grudgeAllyFor)));
      if (!active) { releaseGrudgeHostile(bot); return; }
      if (grudgeExcluded(bot) || isHeroGuildmate(e) || bot._party) {
        releaseGrudgeHostile(bot); // bang-chiến/TK/arena/party targeting stays authoritative
        return;
      }
      if (R.life <= 0) { releaseGrudgeHostile(bot); return; }
      if (bot._grudgeHostile) {
        // keep the normal PK machinery pointed at the hero
        if (!bot.hostile) bot.hostile = true;
        if (bot.pkMode !== 1) bot.pkMode = 1;
        return;
      }
      if (grudgeActive(e) && Math.hypot(H.x - bot.x, H.y - bot.y) < 550 && !bot.fleeing) {
        engageGrudge(bot, e);
      }
    });
  }
  /* hero-kill detection: pkExecuteAttack wrap (direct) + pkTarget poll
     (the pkBotTick -> handleHeroAttackBot path). Deaths from rival bots,
     bosses or monsters never match the hero's pkTarget. */
  var lastPkTarget = { id: null, t: 0 };
  var prevBotHp = {};
  var myPkExec = null, myHeroAtkBot = null;
  function wrapHeroAtkBot() {
    var f = gameFn('handleHeroAttackBot');
    if (!f || f === myHeroAtkBot) return;
    var orig = f;
    myHeroAtkBot = function (dt) {
      var R = gameR();
      var target = R && R.pkTarget;
      var wasAlive = !!(target && target.hp > 0);
      var r = orig.apply(null, arguments);
      try { if (wasAlive && target && target.hp <= 0) setGrudge(target); } catch (e) {}
      return r;
    };
    window.handleHeroAttackBot = myHeroAtkBot;
  }
  function wrapPkExec() {
    var f = gameFn('pkExecuteAttack');
    if (!f || f === myPkExec) return;
    var orig = f;
    myPkExec = function (target) {
      var wasAlive = !!(target && target.hp > 0);
      var r = orig.apply(null, arguments);
      try { if (wasAlive && target && target.hp <= 0) setGrudge(target); } catch (e) {}
      return r;
    };
    window.pkExecuteAttack = myPkExec;
  }
  function grudgePoll() {
    wrapPkExec();
    wrapHeroAtkBot();
    var R = gameR();
    if (!R || !R.aiBotsActive) return;
    var now = Date.now();
    if (R.pkTarget && R.pkTarget.hp > 0) lastPkTarget = { id: R.pkTarget.id, t: now };
    R.aiBotsActive.forEach(function (bot) {
      if (!bot || !bot.id) return;
      var prev = prevBotHp[bot.id];
      if (bot.hp <= 0 && prev !== undefined && prev > 0) {
        if (lastPkTarget.id === bot.id && now - lastPkTarget.t < 4000 && R.life > 0) {
          setGrudge(bot);
        }
      }
      prevBotHp[bot.id] = bot.hp;
    });
  }
  function lineHTML(en) {
    var chLabel = en.ch === 'g' ? 'Bang' : (en.kind === 'arena' ? 'Đấu trường' : 'Thế giới');
    var chCls = en.ch === 'g' ? 'g' : (en.kind === 'arena' ? 'a' : 'w');
    var color = SECT_COLOR[en.fac] || '#e8dcc8';
    var html = '<div class="socLine' + (en.kind === 'hero' ? ' socMe' : '') + '">' +
      '<span class="socCh ' + chCls + '">' + chLabel + '</span>' +
      '<span class="socName" style="color:' + color + '">' + esc(en.name) + '</span>';
    if (en.fac) html += ' <span class="socSect">' + esc(facName(en.fac)) + '</span>';
    if (en.guild) html += ' <span class="socGuild">[' + esc(en.guild) + ']</span>';
    html += ': ' + esc(en.text);
    if (en.item) html += '<span class="socItem">' + esc(en.item) + '</span>';
    html += '</div>';
    return html;
  }
  function renderFeed() {
    var feed = document.getElementById('socFeed');
    if (!feed) return;
    var st = socState();
    var lines = (st ? st.feed : []).filter(function (en) { return en.ch === feedTab; });
    feed.innerHTML = lines.map(lineHTML).join('');
    feed.scrollTop = feed.scrollHeight;
  }
  function openFeed() {
    buildUI();
    feedOpen = true;
    var p = document.getElementById('socPanel');
    if (p) p.style.display = 'flex';
    syncToggles();
    renderFeed();
  }
  function closeFeed() {
    feedOpen = false;
    var p = document.getElementById('socPanel');
    if (p) p.style.display = 'none';
  }
  /* ticker pill (optional surface, default OFF) */
  var tickerLastAt = 0, tickerHideTimer = null;
  function maybeTicker(entry) {
    var st = socState();
    if (!st || !st.ticker || feedOpen) return;
    var now = Date.now();
    if (now - tickerLastAt < 20000) return;
    tickerLastAt = now;
    buildUI();
    var el = document.getElementById('socTicker');
    if (!el) return;
    el.textContent = entry.name + ': ' + entry.text;
    el.style.display = 'block';
    if (tickerHideTimer) clearTimeout(tickerHideTimer);
    tickerHideTimer = setTimeout(hideTicker, 4000);
  }
  function hideTicker() {
    var el = document.getElementById('socTicker');
    if (el) el.style.display = 'none';
  }
  function ensureEntryButton() {
    if (!inWorld()) return;
    if (document.getElementById('socBtn')) return;
    var host = document.getElementById('u20r');
    if (!host) return;
    var b = document.createElement('button');
    b.id = 'socBtn';
    b.className = 'u20rb';
    b.textContent = 'Giang Hồ';
    b.addEventListener('click', function (ev) { ev.stopPropagation(); openFeed(); });
    host.appendChild(b);
  }

  /* ---------------- main loop + debug API ---------------- */
  setInterval(function () {
    try { ensureEntryButton(); } catch (e) {}
    try { ambientTick(); } catch (e) {}
    try { pollEvents(); } catch (e) {}
    try { grudgeTick(); } catch (e) {}
  }, 1000);
  setInterval(function () { try { grudgePoll(); } catch (e) {} }, 600); /* v61 perf */

  window.__social = {
    state: function () {
      var st = socState();
      var es = entries();
      return {
        feed: st ? st.feed.length : 0,
        spicy: st ? st.spicy : null,
        ticker: st ? st.ticker : null,
        traits: es.reduce(function (acc, e) { var t = traitOf(e); acc[t] = (acc[t] || 0) + 1; return acc; }, {}),
        silence: silenceAmbient(),
        inTk: inTk(),
        lastHeroChat: lastHeroChat,
        lastReplyClass: lastReplyClass,
        pendingReplies: pendingReplies,
        grudges: es.filter(function (e) { return grudgeActive(e); }).map(function (e) {
          return { id: e.id, name: e.name, kills: e.grudgeKills || 0,
                   leftMin: Math.ceil((e.grudgeUntil - Date.now()) / 60000) };
        })
      };
    },
    feed: function () { var st = socState(); return st ? st.feed.slice() : []; },
    forceAmbient: function () { nextAmbientAt = 0; ambientTick(); },
    speak: speak,
    openFeed: openFeed,
    closeFeed: closeFeed,
    postHero: postHero,
    onBotDeath: onBotDeath,
    onHeroKilledBy: onHeroKilledBy,
    onBotFlee: onBotFlee,
    onLoot: onLoot,
    onArena: onArena,
    onArenaSim: onArenaSim,
    traitOf: traitOf,
    onHeroChat: onHeroChat,
    classify: classifyChat,
    bossFacts: bossFacts,
    bossAnswerLines: bossAnswerLines,
    grudgeOf: function (id) {
      var e = entryById(id);
      return e ? { until: e.grudgeUntil || 0, kills: e.grudgeKills || 0, active: grudgeActive(e) } : null;
    },
    _grudgeTick: grudgeTick,
    _grudgePoll: grudgePoll,
    _grudgeExcluded: grudgeExcluded,
    _poll: pollEvents,
    _ambient: ambientTick
  };
})();

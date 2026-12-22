// Kỳ ngộ. Mỗi kỳ ngộ viết tay chỉ xuất hiện MỘT lần, kể cả qua nhiều kiếp, cho tới khi đã gặp hết.
// Xen kẽ là "dị văn" ghép từ nhân vật × tình huống × biến số, tổ hợp đã gặp cũng bị loại.
//
// Lựa chọn: [nhãn, kiểm tra, lời khi được, quả khi được, lời khi hỏng, quả khi hỏng]
// kiểm tra: 'ngo:0' = ngộ tính, độ khó lệch 0. Dùng: ngo, duyen, the, toc, cong, tam
// quả: tu (% tầng), lt linh thạch, cong/the/toc (%), ngo/duyen (điểm), nghiep, tam, tho (phần thời gian), menh,
//      cp công pháp (phẩm tối thiểu), pb pháp bảo, dan đan dược, thao linh dược, up nâng công pháp, dt đạo tâm, danh giao chiến, qh quan hệ, co dấu mốc
import * as D from './data.js';
const E = (id, t, x, c, o = {}) => ({ id, t, x, c, ...o });

export const EVENTS = [
  E('giengco', 'Giếng nói chuyện', 'Giữa {p} có một cái giếng cạn. Bạn vừa ghé nhìn thì dưới đáy vọng lên giọng của chính bạn: "Đừng xuống. Ta đã xuống rồi."', [
    ['Nhảy xuống', 'duyen:0', 'Đáy giếng là một căn phòng nhỏ, trên bàn có bộ xương mặc áo giống hệt áo bạn, tay ôm một quyển công pháp.', { cp: 1, tam: -8 }, 'Đáy giếng chỉ có bùn, và một tiếng cười rất giống tiếng bạn. Leo lên mất nửa năm.', { tho: -1, tam: -10 }],
    ['Hỏi giọng nói đã thấy gì', 'ngo:0', '"Thấy ngươi hỏi câu này." Bạn ngồi nghĩ ba ngày, chợt hiểu ra điều gì đó về nhân quả.', { tu: 45, ngo: 2 }, 'Giọng nói im bặt. Có vẻ bạn đã hỏi sai.', { tam: -4 }],
    ['Lấp giếng lại', null, 'Bạn lấp đến xẻng cuối cùng thì nghe tiếng "cảm ơn" rất khẽ.', { nghiep: -12, tam: 10 }]]),
  E('rua1000', 'Con rùa mắc nợ', 'Một con rùa già chặn đường, nghiêm túc nói tổ tiên bạn nợ nó ba trăm năm tiền thuê mai.', [
    ['Trả nợ thay tổ tiên', null, 'Con rùa cảm động đến chảy nước mắt. Hóa ra chưa ai từng trả. Nó truyền cho bạn thuật thở của loài rùa.', { lt: -60, tho: 3, tam: 6 }],
    ['Đòi xem giấy nợ', 'ngo:0', 'Giấy nợ có thật, nhưng ghi ngược: chính nó nợ tổ tiên bạn. Con rùa đỏ mặt trả cả vốn lẫn lãi.', { lt: 160 }, 'Giấy nợ có thật. Chữ ký rất giống nét chữ bạn.', { lt: -90, tam: -3 }],
    ['Cưỡi nó đi luôn', 'the:5', 'Con rùa chạy nhanh khủng khiếp. Nhờ vậy bạn đến được một nơi chưa có trên bản đồ.', { tu: 30, toc: 3 }, 'Nó đứng yên. Đứng yên bốn tháng. Bạn thua.', { tho: -1 }]]),
  E('banhbao', 'Tiệm bánh bao trên đỉnh núi', 'Trên đỉnh {p} không một bóng người, lại có tiệm bánh bao bốc khói nghi ngút. Bà chủ hỏi: "Nhân thịt, nhân rau, hay nhân quả?"', [
    ['Nhân thịt', null, 'Ngon. Người bạn nóng ran, xương cốt kêu răng rắc rồi chắc hẳn ra. Bạn quyết định không hỏi là thịt gì.', { the: 6, nghiep: 4 }],
    ['Nhân rau', null, 'Thanh đạm vừa miệng. Bao nhiêu bực bội trong lòng tan hết.', { tam: 18 }],
    ['Nhân quả', 'tam:0', 'Bên trong là một tờ giấy ghi việc bạn sẽ làm năm sau. Bạn bật cười, và ngộ ra một tầng.', { tu: 55 }, 'Bên trong là một tờ giấy ghi ngày bạn chết. Bạn nuốt không trôi.', { tam: -15, ngo: 3 }]]),
  E('dichoso', 'Xếp hàng', 'Hơn trăm tu sĩ đang xếp hàng dài dưới nắng. Bạn hỏi xếp hàng để làm gì, không ai biết.', [
    ['Xếp hàng cùng họ', 'duyen:0', 'Hai tháng sau tới lượt. Một ông lão ngáp dài, phát cho mỗi người một món rồi đóng cửa.', { pb: 1, tho: -1 }, 'Hai tháng sau tới lượt. Ông lão nói: "Hết rồi." Rồi đóng cửa.', { tho: -1, tam: -6 }],
    ['Chen lên đầu', 'toc:0', 'Bạn lách lên trước tiên và nhận được thứ tốt nhất. Sau lưng có một trăm ánh mắt.', { dan: 2, nghiep: 8 }, 'Cả trăm người cùng quay lại nhìn. Trận đòn này bạn nhớ rất lâu.', { the: -3, tam: -5 }],
    ['Mở quầy bán nước bên cạnh', null, 'Trời nắng, hàng dài. Bạn chợt hiểu vì sao thương hội lại giàu.', { lt: 140 }]]),
  E('dachdau', 'Hòn đá biết đau', 'Bạn vấp phải một hòn đá. Nó kêu "ái". Bạn đứng lại. Nó cũng im thin thít.', [
    ['Xin lỗi hòn đá', null, 'Hòn đá ngập ngừng rồi lăn sang bên. Dưới chỗ nó nằm là một túi linh thạch: "Quà làm lành."', { lt: 90, tam: 5 }],
    ['Mang nó theo', 'tam:0', 'Dọc đường nó kể chuyện núi lở, biển cạn. Nghe xong thấy tuổi mình chẳng là gì.', { tu: 40, ngo: 1 }, 'Nó than đau suốt ba tháng, cả ban đêm.', { tam: -12 }],
    ['Đập ra xem', 'cong:0', 'Trong đá có linh tủy. Không có tiếng kêu nào nữa.', { cong: 5, nghiep: 14 }, 'Búa gãy. Hòn đá cười khanh khách.', { tam: -5 }]]),
  E('conhac', 'Khúc nhạc thiếu một nốt', '{b} ngồi gảy đàn bên suối, cứ tới cuối khúc lại dừng: "Ta tìm nốt cuối đã tám mươi năm."', [
    ['Gảy thử một nốt', 'ngo:5', 'Nốt nhạc vang lên, suối ngừng chảy một nhịp. {b} khóc, tặng bạn cây đàn rồi đi thẳng về phía mặt trời lặn.', { dt: 1, tam: 6 }, 'Sai. Nhưng {b} mỉm cười: "Ít ra không phải nốt đó."', { tam: 3, ngo: 1 }],
    ['"Im lặng chính là nốt cuối"', 'tam:5', '{b} sững người. Rồi lần đầu tiên trong tám mươi năm, người ấy ngủ một giấc.', { tu: 60 }, '{b} nhìn bạn: "Câu này năm nào cũng có người nói."', { tam: -4 }],
    ['Ngồi nghe tới sáng', null, 'Không hiểu gì cả, nhưng ngủ rất ngon.', { tam: 16 }]]),
  E('guongdong', 'Gương đồng lệch giờ', 'Trong ngôi miếu đổ ở {p} có tấm gương đồng. Người trong gương làm mọi việc nhanh hơn bạn một nhịp.', [
    ['Bắt chước người trong gương', 'toc:0', 'Bạn đuổi kịp rồi vượt trước nửa nhịp. Cái bóng cúi chào.', { toc: 5, tu: 20 }, 'Bạn đuổi theo mãi, tới khi nhận ra chính mình đang bị bắt chước.', { tam: -10 }],
    ['Đánh nhau với nó', null, 'Người trong gương bước ra ngoài.', { danh: { kind: 'bong', thuong: { cp: 1, tu: 25 } } }],
    ['Úp gương xuống', null, 'Mặt sau gương khắc một câu: "Người biết dừng, trời không đuổi."', { nghiep: -8, tam: 8 }]]),
  E('thiepcuoi', 'Thiệp cưới của người lạ', 'Có người đưa bạn tấm thiệp cưới. Tên chú rể: {b}. Tên cô dâu bỏ trống. Ngày cưới: hôm nay.', [
    ['Đi dự', 'duyen:0', 'Cả làng chờ xem ai tới. Bạn được mời ngồi mâm trên, uống ba vò rượu trăm năm. Cô dâu hóa ra là một thanh kiếm.', { tu: 35, qh: 12, tam: 6 }, 'Bạn tới trễ, đành rửa bát. Rửa bát cũng là tu hành, họ bảo vậy.', { tam: 4 }],
    ['Điền tên một kẻ mình ghét', null, 'Tiếng trống cưới nổi lên từ rất xa. Bạn chạy.', { nghiep: 8, tam: 8 }],
    ['Đốt thiệp', 'tam:0', 'Tro bay thành chữ: "Đa tạ đã giải ước." Trong tro có một vật nhỏ.', { pb: 0 }, 'Lửa cháy ngược lên tay áo.', { the: -3 }]]),
  E('trecon', 'Đứa trẻ bán kiếm gỗ', 'Một đứa trẻ bán kiếm gỗ ven đường, giá một linh thạch. Khi cầm lên, tay bạn run.', [
    ['Mua, trả đúng giá', null, 'Đứa trẻ đếm tiền rất kỹ. Đi được trăm bước, bạn quay lại thì chỉ còn gốc cây. Thanh kiếm vẫn còn.', { lt: -1, cp: 1 }],
    ['Trả gấp trăm lần', null, 'Đứa trẻ nhìn bạn rất lâu: "Người lớn hay làm vậy để thấy mình tốt." Rồi cười, tặng thêm một cây.', { lt: -100, tam: 10, nghiep: -14, up: 1 }],
    ['Hỏi ai dạy nó đẽo kiếm', 'ngo:0', '"Không ai dạy. Con bỏ hết phần gỗ không phải kiếm đi thôi." Bạn đứng sững giữa đường.', { tu: 55 }, '"Bố con." Hết chuyện.', { tam: 2 }]]),
  E('macdinh', 'Ván cờ trăm năm', 'Hai bộ xương ngồi đối diện, giữa là ván cờ dở. Quân đen còn một nước nữa là thua.', [
    ['Đi giúp quân đen', 'ngo:8', 'Nước cờ hạ xuống, thế cờ sống lại. Một bộ xương gật đầu rồi tan thành bụi, để lại chiếc nhẫn.', { pb: 2 }, 'Quân đen thua ngay. Bộ xương bên kia vươn tay vỗ vai bạn, rất đau.', { the: -2, ngo: 2 }],
    ['Đi giúp quân trắng', null, 'Ván cờ kết thúc. Cả hai bộ xương cùng thở phào.', { tu: 25, nghiep: -6 }],
    ['Bày ván mới', 'tam:0', 'Hai bộ xương nhìn nhau. Rồi xếp quân lại, vui như trẻ con. Bạn ngồi xem một mùa, học được cách kiên nhẫn.', { ngo: 4, tho: -1 }, 'Không ai động đậy. Bạn chơi một mình đến tối.', { tam: -3 }]]),
  E('ruouthan', 'Rượu ủ bằng ký ức', 'Lão say ở {p} mời một chén: "Uống vào mất một ký ức. Đổi lại được một chén ngon."', [
    ['Uống', 'duyen:0', 'Ngon thật. Bạn không nhớ nổi mình vừa quên gì, chỉ thấy lòng nhẹ tênh.', { tam: 25, tu: 20 }, 'Ngon thật. Tiếc là bạn vừa quên mất một đoạn khẩu quyết.', { tu: -20, tam: 10 }],
    ['Đổi: để ta kể ký ức cho lão nghe', null, 'Lão nghe say sưa, chốc chốc lại rót. Đến sáng lão tỉnh rượu lần đầu sau hai trăm năm, tặng bạn cả vò.', { dan: 2, tam: 6 }],
    ['Xin cách ủ', 'ngo:5', 'Lão cười ha hả: "Muốn ủ rượu này, trước hết phải có chuyện đáng quên."', { ngo: 3 }, 'Lão ngáy.', {}]]),
  E('meoquan', 'Con mèo làm quan', 'Một con mèo đội mũ quan ngồi giữa huyện đường, dân quỳ đầy sân. Nó nhìn bạn: "Bị cáo tới rồi."', [
    ['Nhận tội', null, 'Mèo gật gù: "Biết nhận tội là người tốt. Phạt gãi lưng cho bản quan một canh giờ."', { tam: 12, nghiep: -10 }],
    ['Biện hộ', 'ngo:0', 'Bạn nói suốt hai canh giờ. Mèo ngủ gật, tỉnh dậy tuyên vô tội và bồi thường.', { lt: 130 }, 'Mèo đập bàn: "Lắm lời!" Phạt gấp đôi.', { lt: -80 }],
    ['Đưa con cá khô', null, 'Công lý chưa bao giờ nhanh đến thế.', { lt: -5, duyen: 3, nghiep: 3 }]]),
  E('cayco', 'Cây treo tên', 'Dưới gốc cổ thụ treo ngàn thẻ gỗ khắc tên. Bạn tìm thấy tên mình, mực còn ướt.', [
    ['Gỡ thẻ xuống', 'duyen:0', 'Vừa gỡ ra, một luồng sinh khí tràn vào người.', { tho: 4 }, 'Vừa gỡ ra, một tên khác hiện lên thay. Bạn nhận ra tên đó.', { tho: 2, tam: -14, qh: -10 }],
    ['Khắc thêm một chữ', 'ngo:0', 'Bạn khắc chữ "chưa" trước tên mình. Gió thổi, cả cây rung lên như cười.', { tu: 45, tam: 5 }, 'Dao trượt, thành ra một chữ vô nghĩa. Từ hôm ấy thỉnh thoảng có người gọi bạn bằng chữ ấy.', { tam: -3 }],
    ['Khắc tên một kẻ đã khuất', null, 'Thẻ gỗ ấm lên. Có ai đó, ở đâu đó, được nhớ thêm một lần.', { nghiep: -16, tam: 8 }]]),
  E('danlo', 'Lò đan bỏ quên', 'Trong hang có lò đan vẫn đỏ lửa, chủ nhân đã hóa đá từ lâu. Đan bên trong kêu lục cục.', [
    ['Mở lò ngay', 'the:0', 'Khói tan, vài viên đan lăn ra tay bạn.', { dan: 3 }, 'Lò nổ. Lông mày bạn sẽ mọc lại, sớm thôi.', { the: -3, dan: 1 }],
    ['Canh thêm một mùa', 'tam:0', 'Lửa tắt đúng lúc. Trong lò là một viên đan nguyên vẹn, thơm tới tận cửa hang.', { tho: -1, the: 5, cong: 5 }, 'Bạn ngủ quên. Đan thành than.', { tho: -1 }],
    ['Nếm tượng đá', null, 'Vì sao bạn lại làm thế? Dù sao thì nó mặn, và có linh khí.', { tu: 20, the: 2 }]]),
  E('bankiep', 'Người mua kiếp sau', 'Thương nhân áo xám bày bàn nhỏ: "Bán cho ta kiếp sau của ngươi. Trả giá ngay, không mặc cả."', [
    ['Bán', null, 'Hắn đóng dấu lên trán bạn, đưa một túi nặng trĩu. Trời bỗng lạnh.', { lt: 420, nghiep: 22, tam: -8 }],
    ['Mua kiếp sau của hắn', 'duyen:5', 'Hắn tái mặt. Chưa ai từng hỏi mua. Theo luật, hắn phải bán.', { lt: -120, duyen: 6, dt: 1 }, 'Hắn cười: "Của ta bán lâu rồi."', { tam: -3 }],
    ['Lật bàn', 'cong:0', 'Dưới gầm bàn là hàng trăm kiếp sau bị nhốt trong lọ. Bạn thả hết.', { nghiep: -30, tu: 30 }, 'Bàn nặng như núi. Hắn lắc đầu thu dọn.', { tam: -5 }]]),
  E('thithien', 'Bài thi không đề', 'Tông môn vô danh mở khảo thí. Giấy phát ra trắng tinh. Giám khảo nói: "Hết giờ thì nộp."', [
    ['Nộp giấy trắng', 'duyen:5', 'Giám khảo gật đầu: "Người duy nhất đọc đúng đề."', { cp: 2 }, 'Ba nghìn người cùng nộp giấy trắng. Tất cả trượt.', { tam: -5 }],
    ['Viết về chính mình', 'ngo:0', 'Viết xong mới thấy mình đã đi xa đến vậy.', { tu: 50 }, 'Viết xong mới thấy chẳng có gì để viết.', { tam: -10, ngo: 2 }],
    ['Gấp thành con hạc', null, 'Con hạc vỗ cánh bay đi. Giám khảo nhìn theo, quên cả thu bài.', { toc: 4, tam: 5 }]]),
  E('songao', 'Dòng sông chảy ngược', 'Sông ở {p} chảy ngược lên núi. Cá trong sông trẻ dần, con nào tới đỉnh thì thành trứng.', [
    ['Bơi theo dòng', 'the:0', 'Bạn lên bờ kịp lúc. Tóc bạc mất đi một ít.', { tho: 4 }, 'Bạn lên bờ quá muộn, quên mất vài năm tu luyện.', { tho: 5, tu: -35 }],
    ['Uống một ngụm', null, 'Vị ngọt của quả xanh. Trong thoáng chốc bạn nhớ mùi nhà cũ.', { tam: 15, tho: 1 }],
    ['Bắt con cá già nhất', 'toc:0', 'Con cá nói: "Thả ta, ta chỉ chỗ." Nó giữ lời.', { thao: 5, pb: 0 }, 'Cá quẫy đuôi tát bạn rơi xuống sông.', { tam: -4 }]]),
  E('kiepthan', 'Nấm mồ có tên bạn', 'Ngôi mộ mới đắp, bia ghi tên bạn, dòng dưới: "Chết vì tò mò."', [
    ['Đào lên', 'duyen:0', 'Trong quan tài là đồ của một kiếp nào đó, xếp ngay ngắn như thể biết bạn sẽ tới.', { pb: 1, lt: 60 }, 'Trong quan tài có một tờ giấy: "Biết ngay mà."', { tam: -10, nghiep: 5 }],
    ['Sửa lại bia', null, 'Bạn sửa thành: "Còn sống vì tò mò." Tự thấy hài lòng.', { tam: 12, ngo: 1 }],
    ['Thắp hương rồi đi', null, 'Khói hương bay theo bạn suốt chặng đường, xua hết tà khí.', { nghiep: -10, tu: 15 }]]),
  E('kiemgay', 'Kiếm gãy không chịu chết', 'Một thanh kiếm gãy bay loạng choạng, chém vào mọi thứ, vừa chém vừa khóc tìm chủ.', [
    ['Đỡ một kiếm rồi ôm lấy nó', 'the:5', 'Nó run lên rồi nằm yên trong tay bạn. Kiếm ý từ từ chảy vào kinh mạch.', { cong: 7, tam: 4 }, 'Nó vẫn chém. Nhưng chém nhẹ hơn.', { the: -4, cong: 3 }],
    ['Nói dối: "Chủ ngươi vẫn sống"', null, 'Kiếm lao vút lên trời. Bạn không biết mình vừa làm việc tốt hay việc ác.', { nghiep: 6, tu: 25 }],
    ['Chôn nó cạnh một cái cây', 'tam:0', 'Mùa sau, cái cây ấy mọc lá hình kiếm.', { up: 1, nghiep: -8 }, 'Đêm đến bạn vẫn nghe tiếng khóc dưới đất.', { tam: -8 }]]),
  E('tieunhi', 'Tiểu nhị biết quá nhiều', 'Tiểu nhị quán trọ dọn đúng món bạn đang nghĩ, rồi nói nhỏ: "Khách quan đừng ngủ phòng số ba."', [
    ['Ngủ phòng số ba', 'cong:0', 'Nửa đêm có thứ bò từ gầm giường ra. Sáng hôm sau, nó không bò được nữa.', { cp: 1, lt: 50 }, 'Nửa đêm có thứ bò từ gầm giường ra. Sáng hôm sau, bạn không bò được nữa.', { the: -4, tam: -6 }],
    ['Ngủ phòng của tiểu nhị', null, 'Tiểu nhị đành ngủ phòng số ba. Sáng ra không ai nhắc tới cậu ta. Trên bàn còn cuốn sổ ghi bí mật của khách.', { nghiep: 15, ngo: 4 }],
    ['Mời tiểu nhị ngồi ăn', null, 'Cậu ta sững ra, kể rằng ba trăm năm rồi chưa ai mời. Rồi tan thành khói thơm.', { tu: 40, nghiep: -10 }]]),
  E('nguyetthuc', 'Đêm trăng bị ăn', 'Trăng khuyết một miếng, có dấu răng rõ ràng. Ngoài đồng, một con {k} đang ợ.', [
    ['Bắt nó nhả ra', null, 'Nó nhe răng. Răng dính đầy ánh trăng.', { danh: { kind: 'yeu', thuong: { pb: 1, tu: 30 } } }],
    ['Gãi bụng nó', 'duyen:0', 'Nó ợ thêm cái nữa. Một mảnh trăng rơi trúng đầu bạn.', { tu: 60 }, 'Nó tưởng bạn là bánh.', { the: -3, tam: 3 }],
    ['Ngồi ngắm trăng khuyết', null, 'Không tròn cũng đẹp. Bạn thấy lòng mình yên hẳn.', { tam: 18 }]]),
  E('luadoi', 'Đại sư bán thiên cơ', '{b} râu tóc bạc phơ, giăng biển "Không linh không lấy tiền". Khách ai cũng khen linh, giọng rất giống nhau.', [
    ['Xem một quẻ', 'duyen:0', '"Ngươi sẽ nhặt được tiền." Bạn cúi xuống, đúng là có túi tiền. Của ông ta đánh rơi.', { lt: 100 }, '"Ngươi sẽ mất tiền." Ông ta nói đúng.', { lt: -70 }],
    ['Vạch trần trò lừa', 'ngo:0', 'Đám cò mồi bỏ chạy. Lão cười khổ, dạy bạn mánh nhìn người.', { ngo: 4, nghiep: -5 }, 'Đám đông bênh lão. Bạn bị ném cà chua.', { tam: -7 }],
    ['Xin làm đệ tử', null, 'Lão cảm động thật sự. Bạn học được mười hai cách bấm tay cho giống cao nhân, một cách trong đó có tác dụng.', { dt: 1, nghiep: 6 }]]),
  E('cauvong', 'Người gác cầu', 'Người gác cầu bắt mỗi kẻ qua cầu trả lời: "Điều gì ngươi có mà chưa từng dùng?"', [
    ['"Hối hận"', 'tam:5', 'Người gác cầu im lặng thật lâu rồi mở đường: "Mong ngươi không cần dùng tới."', { tam: 14, tu: 30 }, '"Nói dối." Gậy vụt trúng ống chân.', { the: -2 }],
    ['"Cái chết"', null, 'Người gác cầu bật cười: "Để dành cho kỹ." Rồi nhét vào tay bạn một lá bùa.', { menh: 1, lt: -80 }],
    ['Bơi qua sông', 'the:0', 'Vừa ướt vừa mệt nhưng chẳng nợ ai câu trả lời.', { the: 5 }, 'Giữa sông có thứ cắn. Bạn đành quay lại xin lỗi.', { the: -2, tam: -4 }]]),
  E('sachtrang', 'Quyển sách sợ người đọc', 'Trong thư các, một quyển sách cứ thấy bạn tới là chạy sang kệ khác.', [
    ['Rình bắt', 'toc:0', 'Bắt được rồi. Nó đỏ mặt, bên trong là công pháp viết sai chính tả gần hết.', { cp: 1 }, 'Bạn làm đổ ba kệ sách. Thủ thư ghi sổ.', { lt: -60 }],
    ['Đọc to một quyển khác', 'ngo:0', 'Quyển sách từ từ bò lại nghe, rồi tự mở ra trên đùi bạn.', { cp: 2 }, 'Cả thư các im phăng phắc nghe bạn đọc sai.', { tam: -3, ngo: 1 }],
    ['Viết thêm vào quyển sổ góp ý', null, '"Sách ở đây rất hay, nhưng hơi nhát." Thủ thư cười, đưa bạn ít trà ngộ đạo.', { ngo: 3, tam: 5 }]]),
  E('thunhi', 'Trứng rơi giữa đường', 'Một quả trứng to bằng cái nồi lăn tới chân bạn, bên trong có tiếng gõ đều đều.', [
    ['Ấp nó', 'tam:0', 'Nở ra một con thú nhỏ xù lông, coi bạn là mẹ. Nó lẫm chẫm theo bạn rồi hóa thành linh thể nhập vào người.', { dt: 'linhthu', tho: -1 }, 'Ấp ba tháng, nở ra một quả trứng nhỏ hơn.', { tho: -1, tam: -3, dan: 1 }],
    ['Gõ đáp lại', 'ngo:0', 'Hai bên gõ qua gõ lại cả đêm. Bạn nhận ra đó là nhịp vận khí của loài rồng.', { tu: 50 }, 'Bên trong im bặt, hình như bạn vừa chửi nó.', { tam: -2 }],
    ['Trả về tổ trên vách núi', 'toc:0', 'Chim mẹ vừa về tới. Nó nhìn bạn, rồi nhổ một chiếc lông cánh.', { toc: 6, nghiep: -8 }, 'Chim mẹ về sớm hơn bạn nghĩ.', { danh: { kind: 'yeu', thuong: { toc: 4, thao: 3 } } }]]),
  E('nguoituyet', 'Người tuyết giữ lời', 'Giữa mùa hè có một người tuyết đứng bên đường, trước ngực đeo bảng: "Chờ bạn. Sắp về."', [
    ['Đứng chờ cùng', 'tam:0', 'Chiều muộn, một bà lão chống gậy tới. "Ta về rồi đây." Người tuyết tan ra, dưới tuyết có một viên ngọc.', { pb: 1, tam: 8 }, 'Không ai tới. Người tuyết vẫn cười.', { tam: -6, nghiep: -6 }],
    ['Truyền linh khí cho nó khỏi tan', null, 'Hơi lạnh của nó chảy ngược vào người bạn như lời cảm ơn.', { tu: 28, nghiep: -8 }],
    ['Tháo bảng xuống', null, 'Người tuyết tan ngay lập tức. Lạnh thấu xương.', { nghiep: 14, cong: 4, tam: -8 }]]),
  E('lucnghich', 'Sư huynh giả', '{b} vỗ vai bạn: "Sư đệ! Lâu quá!" Bạn chưa từng có sư huynh.', [
    ['"Sư huynh! Lâu quá!"', 'duyen:0', 'Hai người ôm nhau, uống ba ngày, kể đủ chuyện chưa từng xảy ra. Lúc chia tay hắn tặng quà thật.', { dan: 2, tam: 8 }, 'Tỉnh rượu thì túi tiền đã theo sư huynh đi mất.', { lt: -110 }],
    ['Vạch mặt', 'ngo:0', 'Hắn cười trừ: "Trăm người mới có một người không nhận." Rồi nghiêm túc truyền cho bạn một chiêu.', { up: 1 }, 'Hắn khóc giữa phố. Mọi người nhìn bạn như kẻ bạc tình.', { tam: -6 }],
    ['Đấm trước, hỏi sau', null, 'Thì ra hắn cũng có hai sư đệ, và họ là thật.', { danh: { kind: 'nguoi', thuong: { lt: 160, cp: 0 } } }]]),
  E('deom', 'Đêm không có sao', 'Trời bỗng tắt hết sao. Một giọng nói vang lên trong đầu: "Chọn đi: sáng cho ngươi, hay sáng cho mọi người?"', [
    ['Sáng cho mình', null, 'Một ngôi sao rơi vào ngực bạn. Bầu trời thiếu mất một chỗ, mãi mãi.', { cong: 9, nghiep: 18 }],
    ['Sáng cho mọi người', null, 'Trời đầy sao trở lại. Không ai biết. Bạn biết.', { nghiep: -22, tam: 15, duyen: 3 }],
    ['"Ta quen tối rồi"', 'tam:8', 'Im lặng. Rồi giọng nói bật cười, và cả bầu trời cúi xuống gần hơn một chút.', { dt: 1, tu: 25 }, 'Im lặng. Mãi không ai trả lời. Trời vẫn tối.', { tam: -9 }]]),
  E('hoahong', 'Hoa nở theo lời nói dối', 'Cây hoa ở {p} chỉ nở khi có người nói dối bên cạnh. Cả làng này hoa nở quanh năm.', [
    ['Nói dối thật to', null, '"Ta chưa từng sợ chết." Hoa nở rộ, mỗi bông là một vị thuốc.', { thao: 7, tam: -4 }],
    ['Nói thật', 'tam:0', '"Ta sợ chết. Rất sợ." Hoa rụng hết, để lộ quả chín giữa cành.', { the: 6, tam: 10 }, 'Bạn mở miệng mà không nói nổi. Hoa nở một bông rất nhỏ.', { tam: -8, thao: 2 }],
    ['Hỏi trưởng làng', 'ngo:0', '"Làng ta ai cũng thật thà." Hoa nở ầm ầm. Bạn học được cách nghe điều người ta không nói.', { ngo: 5 }, '"Hoa gì cơ?"', { tam: -1 }]]),
  E('taubay', 'Con thuyền giữa ruộng', 'Một con thuyền lớn nằm giữa ruộng cạn. Thuyền trưởng khẳng định biển sẽ tới trong năm nay.', [
    ['Lên thuyền chờ', 'duyen:5', 'Biển tới thật. Biển linh khí, dâng một đêm rồi rút.', { tu: 95, tho: -1 }, 'Không có biển. Nhưng thuyền trưởng kể chuyện rất hay.', { tho: -1, tam: 8 }],
    ['Mua lại con thuyền', null, 'Gỗ thuyền là linh mộc nghìn năm. Thuyền trưởng cầm tiền đi mua thuyền khác, đặt lên núi.', { lt: -90, pb: 1 }],
    ['Khuyên ông về nhà', null, 'Ông cười: "Đây là nhà." Bạn không khuyên nữa.', { tam: 9 }]]),
  E('thuoctien', 'Phiên chợ của người chết', 'Nửa đêm lạc vào phiên chợ không ai có bóng. Họ nhìn cái bóng của bạn thèm thuồng.', [
    ['Bán bóng', null, 'Từ nay bạn không có bóng. Đi lại nhẹ hơn hẳn, nhưng chó thấy bạn là sủa.', { toc: 7, cong: 5, tam: -14, nghiep: 8 }],
    ['Mua đồ bằng chuyện đời mình', 'ngo:0', 'Người chết thích nghe chuyện sống. Họ trả rất hậu.', { cp: 2, tam: -4 }, 'Chuyện của bạn nhạt quá. Họ bỏ đi từng người.', { tam: -6 }],
    ['Đứng yên tới gà gáy', 'tam:0', 'Gà gáy, chợ tan. Dưới đất còn lại đầy tiền giấy, và lẫn trong đó là linh thạch thật.', { lt: 180 }, 'Có bàn tay lạnh đặt lên vai. Bạn không nhớ mình đã chạy bao xa.', { tam: -12 }]]),
  E('danhsu', 'Danh sư và gói bánh', '{b} nhận dạy một ngày, học phí là "thứ ngươi tiếc nhất trên người".', [
    ['Đưa hết linh thạch', null, 'Ông ta trả lại: "Tiếc tiền thì còn cứu được." Rồi dạy bạn cách ra đòn không tiếc sức.', { cong: 7, lt: -20 }],
    ['Đưa gói bánh mẹ làm', 'tam:0', 'Ông nhìn gói bánh rất lâu, rồi dạy bạn cả đêm, không giấu gì.', { dt: 1, up: 1, tam: -6 }, 'Ông không nhận: "Thứ này ta không dám ăn." Và quay đi lau mắt.', { tu: 30 }],
    ['Bỏ đi', null, 'Sau lưng có tiếng: "Biết mình tiếc gì, cũng coi như học xong bài đầu."', { ngo: 3 }]]),
  E('kiepnan', 'Đan dược giả', 'Phường thị bày bán "Phi Thăng Đan" giá mười linh thạch, kèm lời đảm bảo: chưa khách nào quay lại phàn nàn.', [
    ['Mua một viên', 'duyen:0', 'Thuốc xổ. Nhưng xổ ra cả tạp chất trăm năm trong kinh mạch.', { lt: -10, the: 6 }, 'Thuốc xổ. Chỉ là thuốc xổ.', { lt: -10, tam: -9 }],
    ['Hỏi vì sao không ai quay lại', 'ngo:0', 'Người bán lúng túng. Bạn được chia phần để giữ kín chuyện.', { lt: 150, nghiep: 12 }, '"Vì họ đều phi thăng cả rồi." Bạn không cãi được.', {}],
    ['Đập sạp', null, 'Chủ sạp thổi còi. Bảo kê từ ba con hẻm chạy ra.', { danh: { kind: 'nguoi', thuong: { lt: 120, dan: 2, nghiep: -12 } } }]]),
  E('langquen', 'Ngôi làng quên ngày tháng', 'Dân làng ở {p} sống lại đúng một ngày, lặp đi lặp lại. Chỉ mình bạn nhớ.', [
    ['Dùng thời gian ấy để luyện công', 'tam:5', 'Ba trăm ngày giống hệt nhau, bên ngoài chỉ một đêm.', { tu: 85, tam: -10 }, 'Đến ngày thứ bốn mươi, bạn bắt đầu quên tên mình.', { tam: -20, tu: 25 }],
    ['Phá vòng lặp', 'cong:5', 'Đồng hồ nước vỡ. Sáng hôm sau, lần đầu tiên làng có mưa.', { nghiep: -20, pb: 1 }, 'Bạn đập đủ thứ trừ cái đồng hồ nước.', { the: -2 }],
    ['Sống trọn một ngày với họ', null, 'Gặt lúa, uống rượu, nghe kể chuyện. Họ quên. Bạn không.', { tam: 22 }]]),
  E('kimthiem', 'Con cóc kén vợ', 'Con cóc vàng ngồi trên đống linh thạch tuyên bố: ai kể chuyện cười làm nó cười, nó chia nửa gia tài.', [
    ['Kể chuyện về một tu sĩ tẩu hỏa nhập ma', 'ngo:0', 'Con cóc cười lăn xuống ao. Bạn chưa kể tới đoạn buồn cười.', { lt: 230 }, 'Con cóc nghiêm mặt: "Đó là em họ ta."', { tam: -5 }],
    ['Im lặng nhìn nó', 'tam:0', 'Nhìn nhau một nén nhang, nó bật cười trước.', { lt: 200, tam: 5 }, 'Bạn bật cười trước.', { tam: 6 }],
    ['Hốt linh thạch rồi chạy', 'toc:5', 'Cóc nhảy rất nhanh. Bạn nhanh hơn.', { lt: 300, nghiep: 10 }, 'Lưỡi cóc dài hơn bạn tưởng rất nhiều.', { danh: { kind: 'yeu', thuong: { lt: 150 } } }]]),
  E('hoitho', 'Bức thư từ mười năm sau', 'Con quạ thả bức thư, nét chữ của bạn, đề ngày mười năm sau: "Đừng tin kẻ mỉm cười trước."', [
    ['Trả lời thư', 'ngo:5', 'Quạ mang đi. Sáng hôm sau có hồi âm: một đoạn khẩu quyết bạn chưa kịp nghĩ ra.', { up: 2 }, 'Quạ quay lại, thư ghi: "Địa chỉ không tồn tại."', { tam: -5 }],
    ['Đốt đi, đời mình mình sống', null, 'Lửa cháy xanh. Trong lòng thấy tự do lạ thường.', { tam: 16, tu: 15 }],
    ['Cất kỹ, chờ kẻ mỉm cười', null, 'Từ hôm ấy, bạn để ý nụ cười của từng người.', { ngo: 2, co: 'thu', tam: -4 }]]),
  E('thu2', 'Kẻ mỉm cười trước', 'Ở {p}, {b} mỉm cười chào bạn trước. Bạn chợt nhớ bức thư.', [
    ['Ra tay trước', null, 'Nụ cười biến mất. Sau lưng hắn, ám khí đã rút ra được một nửa.', { danh: { kind: 'nguoi', thuong: { cp: 2, pb: 1 } } }],
    ['Mỉm cười đáp lại', 'tam:5', 'Hắn sững lại, bật khóc. Có kẻ thuê hắn giết bạn; chưa ai từng cười lại với hắn.', { qh: 25, tu: 50 }, 'Ám khí trúng vai. Hắn vẫn cười.', { the: -5 }],
    ['Quay đầu bỏ đi', null, 'Có những chuyện không cần biết kết cục.', { tam: 6 }]], { can: 'thu' }),
  E('trongda', 'Trống đá gọi mưa', 'Ba năm hạn hán. Dân khiêng tới chiếc trống đá: truyền rằng ai đánh kêu thì trời mưa.', [
    ['Đánh trống', 'the:5', 'Tiếng trống nặng như núi lăn. Mưa rơi. Cả làng dập đầu, hương hỏa tụ thành một dòng ấm trong ngực bạn.', { nghiep: -20, the: 6 }, 'Gãy xương tay. Trống không kêu. Nhưng trời thương, lất phất vài hạt.', { the: -3, nghiep: -8 }],
    ['Dẫn linh mạch về tưới ruộng', null, 'Tốn một mùa công sức. Lúa xanh trở lại.', { tho: -1, nghiep: -26, tam: 12 }],
    ['Bán nước', null, 'Lãi lớn. Đêm nằm nghe tiếng ho khô khắp làng.', { lt: 260, nghiep: 26, tam: -10 }]]),
  E('songsinh', 'Người mang nửa khuôn mặt', '{b} chỉ có nửa khuôn mặt, nửa còn lại là mặt bạn. Người ấy nói: "Trả ta."', [
    ['Trả', null, 'Đau như lột da. Nhưng khi soi nước, bạn thấy mặt mình trẻ hơn.', { tho: 3, tam: -8, duyen: 3 }],
    ['Đòi lại nửa kia', null, 'Hai người cùng rút vũ khí, động tác y hệt.', { danh: { kind: 'bong', thuong: { dt: 1 } } }],
    ['Chia cho nhau ngày chẵn ngày lẻ', 'ngo:0', 'Người ấy nghĩ một lúc, thấy hợp lý. Từ đó thỉnh thoảng bạn nhớ những việc mình chưa làm.', { ngo: 5, tu: 25 }, 'Người ấy không biết đếm.', { tam: -4 }]]),
  E('quanai', 'Trạm thu phí tu tiên', 'Ba tu sĩ dựng rào giữa đường: "Đường này do bọn ta ngộ ra. Muốn qua, để lại phí ngộ đạo."', [
    ['Trả phí', null, 'Họ còn viết biên lai, chữ rất đẹp. Trong biên lai có kiếm ý.', { lt: -70, tu: 35 }],
    ['Dựng rào ngay trước rào của họ', 'ngo:0', 'Họ muốn về nhà cũng phải trả phí cho bạn. Cuối cùng hai bên hòa.', { lt: 110, tam: 8 }, 'Họ dựng thêm rào trước rào của bạn. Cứ thế tới tối.', { tam: -3 }],
    ['Đi xuyên qua', null, 'Rào gãy. Ba người nhìn nhau rồi cùng xông lên.', { danh: { kind: 'nguoi', n: 2, thuong: { lt: 200, tu: 25 } } }]]),
  E('nangtien', 'Tiên nữ rơi xuống ao', 'Một tiên nữ rơi tõm xuống ao vịt, leo lên, vắt áo, nói rất nghiêm: "Ngươi chưa thấy gì cả."', [
    ['"Thấy gì cơ?"', null, 'Nàng hài lòng, búng vào trán bạn một cái. Đầu óc thông suốt lạ lùng.', { ngo: 6 }],
    ['Đưa khăn', 'duyen:0', 'Nàng ngạc nhiên. Khăn trả lại đã thêu đầy phù văn.', { pb: 2 }, 'Khăn vừa lau bếp. Nàng ngửi thấy.', { tam: -5 }],
    ['Cười', 'tam:0', 'Nàng cũng cười. Vịt cũng cười. Một ngày hiếm có.', { tam: 25 }, 'Nàng không cười.', { the: -4, nghiep: 2 }]]),
  E('thietdang', 'Bữa tiệc của mười hai kẻ thù', 'Bạn được mời ngồi ghế thứ mười ba trong bữa tiệc, mười hai người còn lại đều muốn giết nhau.', [
    ['Nâng chén hòa giải', 'tam:5', 'Chẳng hiểu sao có tác dụng. Mỗi người tặng bạn một món nhỏ vì bữa ăn đầu tiên không đổ máu.', { lt: 120, dan: 2, nghiep: -14 }, 'Tất cả cùng nhìn bạn: "Ngươi là ai mà dám khuyên?"', { the: -3, tam: -6 }],
    ['Lặng lẽ ăn thật nhiều', null, 'Toàn món bổ. Trong lúc họ gườm nhau, bạn ăn hết phần của bốn người.', { the: 6, tam: 5 }],
    ['Thổi tắt nến', 'toc:5', 'Đèn sáng lại thì chỉ còn mình bạn, và mười hai túi trữ vật.', { lt: 320, nghiep: 24, pb: 1 }, 'Đèn sáng lại, mười hai lưỡi đao đều chỉ vào bạn.', { danh: { kind: 'nguoi', n: 2, thuong: { lt: 220, pb: 1 } } }]]),
  E('dongtien', 'Đồng tiền hai mặt sấp', 'Lão nhân ở {p} thách cược: tung đồng tiền, ngửa thì lão thua. Bạn thấy rõ đồng tiền có hai mặt sấp.', [
    ['Cược, rồi tự tung', 'duyen:5', 'Đồng tiền đứng nghiêng trên cạnh. Lão nhìn nó rất lâu rồi đưa bạn cả tay nải.', { dt: 1, lt: 100 }, 'Sấp. Tất nhiên rồi.', { lt: -100 }],
    ['Xin mua đồng tiền', null, 'Lão bán. Về nhà nhìn lại, nó có một mặt sấp, một mặt trống trơn.', { lt: -60, duyen: 6 }],
    ['Hỏi lão đã thắng bao nhiêu lần', 'ngo:0', '"Chưa lần nào. Ai cũng bỏ đi." Lão cười, và bạn hiểu lão không cược để thắng.', { tu: 48 }, 'Lão giơ mười ngón tay, rồi giơ thêm mười ngón chân.', {}]]),
  E('daovan', 'Bia đá chưa có chữ', 'Tấm bia trống ở {p}, dưới chân đầy bút gãy. Ai cũng thử để lại một chữ mà không khắc nổi.', [
    ['Khắc chữ "Đạo"', 'cong:5', 'Nét cuối vừa xong, bia rung lên, trả lại bạn gấp mười lực đã dùng.', { cong: 6, tu: 30 }, 'Bút gãy. Thêm một cây vào đống dưới chân bia.', { tam: -6, cong: 2 }],
    ['Đọc tấm bia trống', 'ngo:8', 'Trong chỗ trống ấy có tất cả những chữ người ta đã không khắc được.', { cp: 2, ngo: 3 }, 'Trống thật.', { tam: -2 }],
    ['Nhặt bút gãy đem bán', null, 'Bút của các bậc đại năng, gãy vẫn có giá.', { lt: 170 }]]),
  E('hailua', 'Hai ngọn đèn', 'Trong tháp cổ có hai ngọn đèn: một ngọn cháy bằng tuổi thọ, một ngọn cháy bằng tiếc nuối. Tháp cần ít nhất một ngọn sáng.', [
    ['Châm bằng tuổi thọ', null, 'Đèn bùng lên. Trên tường hiện ra một bộ công pháp cổ.', { tho: -3, cp: 2 }],
    ['Châm bằng tiếc nuối', 'tam:0', 'Tiếc nuối cháy hết. Bạn đứng trong ánh sáng, nhẹ như không.', { tam: 20, tu: 40 }, 'Tiếc nuối của bạn nhiều quá, đèn cháy ba ngày không tắt.', { tam: -12, tu: 40 }],
    ['Mở cửa sổ', 'ngo:5', 'Nắng tràn vào. Người trông tháp ngẩn ra: "Ba nghìn năm... không ai nghĩ tới cửa sổ."', { dt: 1 }, 'Cửa sổ vẽ trên tường.', { tam: -2 }]]),
  E('langyeu', 'Yêu quái xin học chữ', 'Một con {k} cõng cặp sách, rụt rè hỏi: "Tiên sư dạy ta viết tên được không?"', [
    ['Dạy nó', 'tam:0', 'Mất cả mùa. Chữ đầu tiên nó viết là tên bạn. Bầy nó đem dược liệu tới, chất thành đống.', { thao: 8, tho: -1, nghiep: -12 }, 'Nó ăn mất bút, mực, và nghiên.', { tam: -5, nghiep: -5 }],
    ['Đặt cho nó một cái tên', 'ngo:0', 'Nó đọc đi đọc lại cái tên suốt đường về. Có tên, tức là có đạo.', { tu: 45, nghiep: -6 }, 'Nó chê tên xấu.', { tam: -3 }],
    ['Trừ yêu', null, 'Nó ngơ ngác đánh rơi cặp sách. Rồi mắt nó đỏ lên.', { nghiep: 24, danh: { kind: 'yeu', thuong: { cong: 5, thao: 4 } } }]]),
  E('huyetthu', 'Huyết thư trên tường', 'Trong hang, bức tường viết bằng máu: "Công pháp này luyện xong sẽ mạnh nhất, nhưng không còn ai để khoe."', [
    ['Luyện', null, 'Sức mạnh tràn vào như lũ. Đâu đó, một người quen bỗng không nhớ bạn là ai.', { cong: 13, qh: -30, nghiep: 20, tam: -12 }],
    ['Luyện nửa bộ', 'ngo:5', 'Bạn dừng đúng chỗ. Được phần mạnh, bỏ phần ác.', { cong: 7, tu: 20 }, 'Bạn dừng sai chỗ.', { the: -5, cong: 4 }],
    ['Viết thêm một dòng bên dưới', null, '"Vậy thì luyện làm gì?" Tường rung nhẹ rồi sập, để lộ lối ra ngập nắng.', { tam: 18, nghiep: -10 }]]),
  E('cuahang', 'Cửa hàng nhận trả lại', 'Bảng hiệu: "Nhận trả lại mọi thứ. Kể cả lựa chọn."', [
    ['Trả lại một nỗi sợ', 'tam:0', 'Chủ tiệm gói nó vào hộp, cất lên kệ cạnh hàng nghìn hộp khác.', { tam: 24 }, '"Cái này còn dùng tốt, không nhận trả."', { tam: -5, ngo: 1 }],
    ['Trả lại vài năm phí hoài', null, 'Chủ tiệm đếm từng năm, trừ hao mòn, hoàn lại non nửa.', { tho: 3, lt: -90 }],
    ['Xem thứ người khác đã trả', 'duyen:0', 'Trên kệ có một đạo tâm gần như mới, chủ cũ chê khó.', { dt: 1, lt: -50 }, 'Toàn là lời hứa.', { tam: -4 }]]),
  E('kienlon', 'Đàn kiến dời núi', 'Đàn kiến đang khiêng một ngọn núi nhỏ qua đường. Con kiến chúa hỏi bạn có thể tránh ra không.', [
    ['Khiêng giúp', 'the:0', 'Ba tháng, một ngọn núi. Vai bạn giờ như đá.', { the: 9, tho: -1 }, 'Kiến chúa lịch sự nói bạn đang làm chậm cả đàn.', { the: 2, tam: -3 }],
    ['Hỏi vì sao phải dời núi', 'ngo:0', '"Vì nó che nắng nhà bên." Bạn chợt thấy đạo của mình hơi nhỏ.', { ngo: 4, tu: 25 }, '"Vì hôm nay là thứ ba."', { tam: 3 }],
    ['Ngồi lên núi đi nhờ', null, 'Đi chậm nhưng rất êm. Dọc đường hái được khối thứ.', { thao: 5, tam: 6 }]]),
  E('thienkiepsom', 'Tia sét đi lạc', 'Trời quang bỗng có một tia sét nhỏ xíu chạy quanh chân bạn như chó con lạc chủ.', [
    ['Nuốt nó', 'the:5', 'Tê từ lưỡi xuống gót. Rồi ấm. Từ nay sét nhìn bạn có vẻ quen.', { cong: 6, the: 4 }, 'Tóc dựng ngược suốt hai tháng.', { the: -3, tam: -3 }],
    ['Dắt nó về trời', 'toc:0', 'Trèo lên đỉnh cao nhất, nó nhảy tót vào mây. Mây gầm gừ như cảm ơn.', { nghiep: -18, toc: 3 }, 'Nó không chịu về. Nó thích bạn.', { tam: 5, tu: 15 }],
    ['Nhốt vào bình', null, 'Trong bình nó kêu lách tách rất buồn. Nhưng dùng tốt.', { pb: 1, nghiep: 9 }]]),
  E('nguoiban', 'Người bạn vô hình', 'Từ sáng nay có ai đó đi cạnh bạn. Không thấy hình, chỉ thấy cỏ rạp xuống theo bước chân.', [
    ['Bắt chuyện', 'tam:0', 'Người ấy nghe rất chăm chú. Tới ngã ba, cỏ rạp về hướng khác. Trên đất có chữ: "Đi mạnh giỏi."', { tam: 16, tu: 25 }, 'Không có tiếng trả lời. Cỏ rạp nhanh hơn.', { tam: -7 }],
    ['Ném bụi vào khoảng không', 'toc:0', 'Bụi vẽ ra hình một thích khách ẩn thân, đang rất ngượng.', { danh: { kind: 'nguoi', thuong: { pb: 1, toc: 3 } } }, 'Bụi bay ngược vào mắt.', { tam: -3 }],
    ['Chia cho nửa phần cơm', null, 'Sáng ra nửa phần cơm hết sạch, thay vào đó là một gói dược liệu.', { thao: 6, nghiep: -5 }]]),
  E('damlay', 'Đầm lầy trả đồ', 'Đầm lầy nổi bong bóng rồi nhả lên từng món: giày, mũ, kiếm, rồi một bàn tay đang vẫy.', [
    ['Nắm lấy bàn tay', 'the:0', 'Kéo lên được một tu sĩ đói meo, ngồi dưới đó sáu mươi năm vì ngại nhờ vả.', { qh: 15, dan: 2, nghiep: -14 }, 'Bàn tay kéo bạn xuống. Dưới đó tối, mềm, và rất yên tĩnh.', { the: -4, tu: 25 }],
    ['Nhặt thanh kiếm', null, 'Kiếm rỉ, nhưng kiếm ý thì không.', { cong: 5, tam: -3 }],
    ['Ném lại chiếc giày của mình', null, 'Đầm lầy khựng lại. Nó nhả lên một thứ tốt hơn hẳn. Hóa ra nó muốn đổi, không phải cho.', { pb: 1, toc: -1 }]]),
  E('thohinh', 'Thợ xăm vận mệnh', '{b} xăm mệnh cách lên lưng khách: "Đau một canh giờ, đổi một đời."', [
    ['Xăm hình rồng', null, 'Con rồng nằm yên được hai ngày rồi bắt đầu đòi ăn.', { cong: 8, lt: -60, tam: -4 }],
    ['Xăm hình rùa', null, 'Ai cũng cười. Con rùa trên lưng bạn mỉm cười lại.', { the: 7, lt: -60, tho: 1 }],
    ['Để thợ tự chọn', 'duyen:0', 'Ông xăm một chấm nhỏ: "Chỗ này để trống, tự ngươi vẽ."', { dt: 1, lt: -60 }, 'Ông xăm nhầm tên người yêu cũ của ông.', { lt: -60, tam: -6 }]]),
  E('monthan', 'Hai môn thần đình công', 'Hai vị thần dán trên cửa đang ngồi bệt dưới thềm, không chịu làm việc vì ba trăm năm chưa được tăng lương.', [
    ['Thương lượng giúp', 'ngo:0', 'Gia chủ đồng ý thêm một đĩa hoa quả mỗi rằm. Hai vị thần bắt tay bạn thật chặt.', { duyen: 5, tam: 5 }, 'Bạn lỡ hứa thay gia chủ cả lương hưu.', { lt: -90, nghiep: -5 }],
    ['Đứng gác thay một đêm', null, 'Đêm ấy ma tới thật.', { danh: { kind: 'yeu', thuong: { nghiep: -15, pb: 1 } } }],
    ['Xúi họ bỏ nghề', null, 'Họ đi thật. Từ đó căn nhà ấy rất ồn, còn hai vị thỉnh thoảng gửi quà cho bạn.', { nghiep: 9, dan: 3 }]]),
  E('mongtrong', 'Giấc mơ của người khác', 'Bạn ngủ, nhưng nhận ra đây là giấc mơ của {a}. Trong mơ, {a} đang trốn trong một chiếc tủ.', [
    ['Gõ cửa tủ', 'tam:0', '{a} mở hé: "Là ngươi à." Sáng hôm sau có thư gửi tới, không nói gì về giấc mơ, chỉ cảm ơn.', { qh: 25, tu: 25 }, '{a} giật mình tỉnh giấc. Bạn rơi khỏi giấc mơ, rất đau.', { qh: -5, tam: -4 }],
    ['Đứng canh ngoài tủ', null, 'Thứ kia đi ngang qua, nhìn bạn, rồi bỏ đi. Bạn không bao giờ kể lại chuyện này.', { qh: 18, tam: -6, cong: 4 }],
    ['Đi xem phần còn lại của giấc mơ', 'ngo:0', 'Góc xa giấc mơ cất một đoạn khẩu quyết {a} đã quên.', { cp: 1, qh: -8 }, 'Toàn là đồ ăn.', { tam: 5 }]], { npc: 1 }),
  E('thuhoa', '{a} mượn tiền', '{a} gãi đầu gãi tai rất lâu rồi hỏi mượn linh thạch, nói tháng sau trả.', [
    ['Cho mượn', 'duyen:0', '{a} trả thật, còn trả gấp đôi, kèm một ánh mắt khác hẳn.', { lt: 90, qh: 18 }, '{a} đổi đường đi mỗi khi thấy bạn từ xa.', { lt: -100, qh: -6 }],
    ['Cho luôn, khỏi trả', null, '{a} im lặng, rồi cúi đầu rất thấp.', { lt: -100, qh: 28, nghiep: -8 }],
    ['"Ta cũng đang định hỏi ngươi"', null, 'Hai người nhìn nhau, cùng thở dài, rồi đi bắt cá.', { tam: 12, qh: 8 }]], { npc: 1 }),
  E('npcbithu', '{a} gặp nạn', 'Hạc giấy cháy sém rơi xuống tay bạn, chữ của {a}: "Đừng tới." Bên dưới là bản đồ rất chi tiết.', [
    ['Tới ngay', null, 'Bạn tới vừa kịp lúc. {a} quát: "Đã bảo đừng tới!", mà mắt thì đỏ hoe.', { danh: { kind: 'nguoi', n: 2, thuong: { qh: 40, tu: 35 } } }],
    ['Gửi đan dược tới', null, 'Một tháng sau hạc giấy quay về: "Còn sống. Đan đắng quá."', { lt: -60, qh: 15 }],
    ['Làm đúng như thư nói', null, 'Bạn không tới. Đêm ấy trời mưa rất to.', { qh: -22, tam: -10, tho: 1 }]], { npc: 1 }),
  E('npcduel', '{a} hỏi một câu', 'Giữa bữa rượu, {a} hỏi: "Nếu chỉ một trong hai ta được phi thăng, ngươi tính sao?"', [
    ['"Ngươi đi đi"', 'tam:5', '{a} không nói gì, uống cạn vò. Sau đêm ấy, có người âm thầm che chở cho bạn.', { qh: 30, dt: 1 }, '{a} cười nhạt: "Nói dối dở quá."', { qh: -8 }],
    ['"Ta đi, rồi quay lại đón"', null, '"Tiên không quay lại đâu." "Thì ta là kẻ đầu tiên."', { qh: 20, tam: 10 }],
    ['"Đánh một trận là biết"', null, '{a} bật cười, rút kiếm.', { danh: { kind: 'ban', thuong: { qh: 15, tu: 50 } } }]], { npc: 1, min: 2 }),
  E('tamma0', 'Bát canh nguội', 'Trên đường về, bạn ngửi thấy mùi canh giống hệt nhà mình ngày xưa. Cửa mở sẵn. Có người đang chờ.', [
    ['Bước vào', 'tam:10', 'Bạn ăn hết bát canh, nói lời cảm ơn, rồi tự đứng dậy. Ảo ảnh cúi chào.', { tam: 22, tu: 45 }, 'Bạn ở lại đó bao lâu? Tỉnh ra thì tóc đã dài chấm đất.', { tho: -3, tam: -10 }],
    ['Đứng ngoài nhìn', null, 'Ánh đèn, tiếng cười. Bạn nhìn đủ lâu để nhớ, rồi đi.', { tam: 10, ngo: 2 }],
    ['Đốt căn nhà', 'cong:0', 'Lửa cháy. Tâm ma hét lên trong đó. Bạn không quay lại nhìn.', { cong: 7, tam: -12 }, 'Nhà không cháy. Người trong nhà nhìn bạn, không trách.', { tam: -20 }]], { min: 1 }),
  E('tienquan', 'Tiên quan phát nhầm sổ', 'Tiên quan hớt hải bay tới: "Xin lỗi, bọn ta ghi nhầm mệnh số ngươi với người khác. Ký vào đây để sửa."', [
    ['Ký', 'duyen:0', 'Mệnh số mới tốt hơn hẳn. Người kia chắc cũng đang ký ở đâu đó.', { duyen: 8, tho: 2 }, 'Đọc lại thì hình như bản cũ tốt hơn.', { duyen: -4, lt: 120 }],
    ['Đòi bồi thường', 'ngo:0', 'Tiên quan nhìn quanh rồi nhét cho bạn một món từ kho nhà trời.', { pb: 2 }, 'Tiên quan lật luật ra đọc. Đọc hai mươi ngày.', { tho: -1 }],
    ['Xem sổ của người kia', null, 'Bạn thấy một cuộc đời mình suýt sống: bình thường, dài, và nhiều tiếng cười.', { tam: -5, ngo: 5 }]], { min: 3 }),
  E('hanhtinh', 'Mảnh trời rơi', 'Một mảnh trời xanh rơi xuống ruộng, mềm như lụa, bên trong vẫn còn mây trôi.', [
    ['May thành áo', 'ngo:0', 'Mặc vào thấy người nhẹ bẫng. Khi trời mưa, áo cũng mưa.', { toc: 6, the: 4 }, 'Cắt lệch. Thành cái khăn tay. Khăn tay có mây.', { tam: 8 }],
    ['Vá lại lên trời', 'toc:5', 'Bay suốt chín ngày. Từ dưới nhìn lên, chẳng ai thấy vết vá. Trời thì thấy.', { nghiep: -35, duyen: 5 }, 'Vá lệch. Từ đó chỗ ấy hay mưa.', { nghiep: -12, tam: -3 }],
    ['Cắt nhỏ bán', null, 'Bán hết trong một buổi. Trên cao có tiếng ho nhẹ.', { lt: 380, nghiep: 20 }]], { min: 2 }),
  E('conmuoi', 'Con muỗi tu đạo', 'Một con muỗi đậu trên tay bạn, khoanh chân, xin được hút một giọt máu để đột phá.', [
    ['Cho', null, 'Con muỗi run run hút, bái ba lạy, rồi hóa thành một luồng sáng. Trước khi đi nó để lại chiếc vòi.', { the: -2, up: 1, nghiep: -10 }],
    ['Đập', null, 'Bẹp. Trên tay có một chữ "Hận" nhỏ xíu.', { nghiep: 10, tam: 3 }],
    ['Luận đạo với nó', 'ngo:0', 'Nó hiểu về máu và sự sống hơn bất kỳ ai bạn từng gặp.', { tu: 45, the: 3 }, 'Nó nói một, bạn nghe thành vo ve.', { tam: -2 }]]),
  E('khaothi', 'Đỉnh núi bán vé', 'Muốn lên {p} ngắm mặt trời mọc phải mua vé. Người soát vé là một lão tu sĩ Đại Thừa.', [
    ['Mua vé', 'duyen:0', 'Mặt trời mọc đúng lúc tâm bạn trống rỗng. Đáng tiền.', { lt: -50, tu: 65 }, 'Hôm đó trời mù.', { lt: -50, tam: -4 }],
    ['Leo mặt sau', 'the:5', 'Mặt sau dốc đứng. Lên tới nơi, lão đã đứng chờ, đưa bạn chén trà nóng.', { the: 6, tu: 25 }, 'Rơi giữa chừng, treo trên cành thông ba ngày. Cảnh cũng đẹp.', { the: -2, tam: 5 }],
    ['Hỏi vì sao lão đi soát vé', 'ngo:0', '"Lên tới đỉnh rồi mới biết, ngồi dưới chân núi nhìn người leo vui hơn."', { ngo: 4, tam: 8 }, '"Thiếu tiền."', { tam: 2 }]]),
  E('tuongphat', 'Pho tượng ngoảnh mặt', 'Pho tượng trong chùa hoang quay lưng ra cửa. Đi vòng ra trước, nó lại quay lưng.', [
    ['Nói chuyện với cái lưng', null, 'Bạn kể hết những việc mình từng làm sai. Lưng tượng ấm dần.', { nghiep: -24, tam: 10 }],
    ['Quay lưng lại với tượng', 'ngo:5', 'Có tiếng xoay nhẹ. Hai lưng tựa vào nhau. Bạn hiểu ra trong im lặng.', { dt: 1 }, 'Khi quay lại, tượng đã biến mất cùng đôi giày của bạn.', { tam: -3 }],
    ['Lấy vàng trên tượng', null, 'Vàng rất dày. Tượng vẫn không quay lại nhìn.', { lt: 280, nghiep: 30 }]]),
  E('phaohoa', 'Đêm hội đèn', 'Cả {p} thả đèn trời. Người ta bảo viết điều ước lên, đèn bay càng cao càng dễ thành.', [
    ['Ước cho mình', 'duyen:0', 'Đèn bay khuất vào mây.', { duyen: 4, tu: 30 }, 'Đèn mắc trên mái chùa. Sư thầy đọc to điều ước của bạn.', { tam: -6 }],
    ['Ước cho người khác', null, 'Bạn không thấy đèn bay tới đâu, vì mải nhìn người ta cười.', { nghiep: -14, tam: 14 }],
    ['Không viết gì', 'tam:5', 'Chiếc đèn trống bay cao nhất đêm ấy.', { tu: 55, tam: 5 }, 'Lúc đèn bay lên, bạn bỗng nghĩ ra điều muốn ước.', { tam: -5 }]])
];

// ---- Dị văn ghép ----
const AI_ = ['một lão ăn mày cụt tay', 'một tiểu đạo cô đang khóc', 'gã đồ tể đeo mặt nạ', 'hai anh em song sinh cãi nhau', 'một thư sinh ôm hòm sách cháy dở', 'bà lão bán trứng luộc', 'một kiếm khách không mang kiếm', 'đứa bé cưỡi trâu', 'một hồn ma chưa biết mình đã chết', 'vị trưởng lão bị đuổi khỏi tông', 'cô gái áo đỏ chân trần', 'một con {k} biết nói', 'ông lái đò mù', 'thương nhân thua sạch vốn', 'một tăng nhân phá giới', 'người thợ rèn câm'];
const SITU = [
  { id: 'nho', t: 'Lời nhờ ở {p}', x: '{A} chặn bạn lại ở {p}, nhờ chuyển một chiếc hộp tới bên kia núi, dặn tuyệt đối đừng mở.', c: [['Chuyển đúng lời', 'toc:0', { lt: 90, nghiep: -6 }, { tam: -5, tho: -1 }], ['Mở ra xem', 'duyen:0', { pb: 0, nghiep: 6 }, { tam: -10, nghiep: 6 }], ['Từ chối', null, { tam: 3 }]] },
  { id: 'cuoc', t: 'Cuộc cược ở {p}', x: '{A} bày một cuộc cược lạ: đứng yên trong vòng tròn vẽ bằng tro tới sáng thì thắng.', c: [['Vào vòng tròn', 'tam:0', { tu: 40, tam: 5 }, { tam: -10 }], ['Vẽ vòng tròn lớn hơn', 'ngo:0', { ngo: 3, lt: 60 }, { lt: -50 }], ['Đứng ngoài xem', null, { tam: 4 }]] },
  { id: 'benh', t: 'Chứng bệnh ở {p}', x: '{A} mắc chứng lạ: cứ nói thật là ho ra linh thạch. Cả {p} bu lại hỏi chuyện.', c: [['Chữa bệnh', 'ngo:5', { nghiep: -14, thao: 4 }, { tam: -4, nghiep: -4 }], ['Hỏi thật nhiều', null, { lt: 150, nghiep: 12 }], ['Đưa người ấy đi trốn', 'toc:0', { nghiep: -10, dan: 2 }, { the: -3, nghiep: -6 }]] },
  { id: 'duoi', t: 'Cuộc truy đuổi qua {p}', x: '{A} nhào tới nấp sau lưng bạn. Phía sau, một toán người cầm đuốc đang tới gần.', c: [['Che chở', null, { danh: { kind: 'nguoi', thuong: { nghiep: -12, tu: 30, dan: 1 } } }], ['Chỉ đường sai', 'ngo:0', { tam: 5, lt: 70 }, { the: -3 }], ['Giao ra', null, { lt: 120, nghiep: 14 }]] },
  { id: 'kho', t: 'Kho báu dưới {p}', x: '{A} thì thầm rằng dưới {p} có mật thất, nhưng cần hai người cùng đẩy cửa một lúc.', c: [['Cùng đẩy', 'the:0', { pb: 1 }, { the: -3 }], ['Đẩy một mình ban đêm', 'cong:5', { pb: 1, lt: 60, nghiep: 9 }, { tam: -6, nghiep: 4 }], ['Bỏ qua', null, { tam: 3 }]] },
  { id: 'day', t: 'Bài học ở {p}', x: '{A} nhìn bạn luyện công một lúc rồi lắc đầu: "Sai ngay từ hơi thở đầu tiên."', c: [['Xin chỉ giáo', 'tam:0', { up: 1, tam: 3 }, { tam: -6 }], ['Thách đấu', null, { danh: { kind: 'nguoi', thuong: { up: 1, tu: 25 } } }], ['Thở theo cách của mình', 'ngo:0', { tu: 45 }, { tam: -3 }]] },
  { id: 'dich', t: 'Dịch bệnh ở {p}', x: 'Cả {p} đóng cửa im lìm. {A} là người duy nhất còn đi lại, đang gom củi rất nhiều.', c: [['Tìm nguồn bệnh', 'ngo:5', { nghiep: -20, thao: 5 }, { the: -4, nghiep: -6 }], ['Chia đan dược', null, { lt: -80, nghiep: -22, tam: 8 }], ['Ngăn việc đốt làng', null, { danh: { kind: 'yeu', thuong: { nghiep: -18, tu: 35 } } }]] },
  { id: 'dau', t: 'Phiên đấu giá ngầm', x: 'Trong hầm rượu ở {p}, {A} đứng bán một vật bọc vải đen, chỉ nói: "Ai mua cũng hối hận."', c: [['Mua', 'duyen:0', { lt: -110, pb: 1 }, { lt: -110, tam: -8 }], ['Mua rồi bán lại ngay', 'ngo:0', { lt: 130 }, { lt: -80 }], ['Giật rồi chạy', 'toc:5', { pb: 1, nghiep: 15 }, { danh: { kind: 'nguoi', thuong: { lt: 80 } } }]] },
  { id: 'mua', t: 'Trận mưa lạ ở {p}', x: 'Mưa rơi ngược từ đất lên trời. {A} đang hứng mưa bằng cái ô lật ngửa.', c: [['Hứng cùng', 'duyen:0', { tu: 45 }, { tam: 4 }], ['Tìm nơi mưa bắt đầu', 'the:0', { the: 5, thao: 3 }, { the: -2 }], ['Ngồi tĩnh tọa giữa mưa', 'tam:0', { tam: 14, tu: 20 }, { tam: -5 }]] },
  { id: 'xung', t: 'Chuyện bất bình ở {p}', x: '{A} bị vu cho tội trộm linh dược của tông môn. Tang vật rõ ràng, chỉ là rõ ràng quá mức.', c: [['Điều tra', 'ngo:0', { nghiep: -12, lt: 90 }, { tam: -5 }], ['Đứng ra nhận thay', null, { nghiep: -20, the: -2, tam: 8 }], ['Chiếm luôn tang vật', null, { thao: 6, nghiep: 13 }]] },
  { id: 'huong', t: 'Cánh cửa ở {p}', x: '{A} canh một cánh cửa đứng trơ trọi giữa đồng, không tường, không nhà. Phía sau cửa có tiếng sóng.', c: [['Mở cửa bước qua', 'duyen:0', { tu: 50, tam: -3 }, { tho: -2, ngo: 3 }], ['Gõ cửa trước', 'tam:0', { dan: 2, tam: 6 }, { tam: -4 }], ['Hỏi mua cánh cửa', null, { lt: -70, duyen: 3 }]] },
  { id: 'phan', t: 'Kẻ phản bội ở {p}', x: '{A} thú nhận vừa phản bội người thân nhất, và xin bạn một lời khuyên.', c: [['Khuyên quay về nhận lỗi', 'tam:0', { nghiep: -12, tu: 30 }, { tam: -5 }], ['Khuyên đi thật xa', null, { tam: 5, duyen: 1 }], ['Bắt giao cho nạn nhân', 'cong:0', { lt: 130, nghiep: -4 }, { the: -3 }]] },
  { id: 'luyen', t: 'Lò rèn đêm ở {p}', x: '{A} đang rèn một thứ chưa rõ hình, thiếu một người đập búa.', c: [['Đập búa giúp', 'the:0', { cong: 5, the: 2 }, { the: -2, cong: 2 }], ['Góp linh thạch vào lò', null, { lt: -100, pb: 1 }], ['Chỉ cách rèn khác', 'ngo:5', { ngo: 3, cong: 3 }, { tam: -4 }]] },
  { id: 'giac', t: 'Đêm trọ ở {p}', x: 'Nửa đêm, {A} gõ cửa phòng bạn: "Trong phòng ngươi có ba người thở."', c: [['Đếm lại hơi thở', 'tam:0', { tu: 40 }, { tam: -9 }], ['Rút vũ khí', null, { danh: { kind: 'yeu', thuong: { cp: 0, tam: 5 } } }], ['Đổi phòng', null, { lt: -20, tam: 4 }]] }
];
const BIEN = [
  { id: 'that', x: '', k: 1 }, { id: 'quen', x: ' Lúc quay đi, bạn sực nhận ra khuôn mặt ấy từng gặp trong mơ.', k: 1.15, fx: { tam: 2 } },
  { id: 'gia', x: ' Mãi sau bạn mới biết đó là một vị đại năng cải trang.', k: 1.4 }, { id: 'loi', x: ' Trước khi chia tay, người ấy nhét vào tay bạn mấy viên linh thạch.', k: 1, fx: { lt: 40 } },
  { id: 'nhin', x: ' Có ai đó đã đứng nhìn từ đầu tới cuối, rồi lặng lẽ bỏ đi.', k: 1.1, fx: { nghiep: -3 } }, { id: 'doi', x: ' Hôm sau quay lại, nơi ấy chỉ còn cỏ mọc cao quá đầu người.', k: 1.25, fx: { ngo: 1 } },
  { id: 'chim', x: ' Một con chim đậu trên vai bạn suốt ba dặm rồi mới bay.', k: 1.1, fx: { duyen: 1 } }, { id: 'mat', x: ' Về sau kiểm lại, túi hành lý nhẹ đi một ít.', k: 1.3, fx: { lt: -30 } },
  { id: 'troi', x: ' Trên trời có tiếng sấm nhỏ, như ai đó vừa ghi chép.', k: 1.2, fx: { nghiep: 3 } }, { id: 'thuoc', x: ' Bên đường về, bạn tình cờ thấy một khóm linh dược.', k: 1, fx: { thao: 2 } }
];
const OK = ['Mọi chuyện thuận lợi hơn bạn tưởng.', 'Bạn làm được, dù tay hơi run.', 'Vừa khéo. Chỉ chậm một nhịp là khác.', 'Kết quả tốt đến mức đáng ngờ.', 'Người ấy gật đầu, không nói gì, nhưng thế là đủ.', 'Bạn đi khỏi đó với bước chân nhẹ hơn lúc tới.', 'Có lẽ hôm nay trời đứng về phía bạn.'];
const NO = ['Không thành. Bạn phủi bụi đứng dậy.', 'Sai một ly. Dặm thì chưa biết.', 'Mọi chuyện hỏng theo cách bạn không ngờ tới.', 'Người ấy thở dài. Bạn cũng vậy.', 'Trời vẫn xanh, chỉ có bạn là hơi bầm.', 'Bạn học được một điều, bằng cách đắt nhất.', 'Suýt nữa thì được. Suýt nữa.'];

function comboEvent(r) {
  const A = r.int(0, AI_.length - 1), s = r.int(0, SITU.length - 1), b = r.int(0, BIEN.length - 1);
  return { A, s, b, sig: `dv${A}-${s}-${b}` };
}
function buildCombo(r, m) {
  const S = SITU[m.s], B = BIEN[m.b], A = AI_[m.A], cap = A[0].toUpperCase() + A.slice(1);
  const mix = f => { const o = {}; for (const k in f) o[k] = typeof f[k] === 'number' && f[k] > 0 && ['tu', 'lt', 'tam', 'thao'].includes(k) ? Math.round(f[k] * B.k) : f[k]; for (const k in B.fx || {}) o[k] = (o[k] || 0) + B.fx[k]; return o; };
  return { id: m.sig, t: S.t, x: S.x.replace(/(^|[.:"] )\{A\}/g, (_, q) => q + cap).replaceAll('{A}', A), c: S.c.map(c => c[1] ? [c[0], c[1], r.pick(OK) + B.x, mix(c[2]), r.pick(NO), c[3]] : [c[0], null, (c[2].danh ? 'Không còn đường lui.' : r.pick(['Bạn làm vậy, và thấy đúng.', 'Chuyện qua đi, để lại chút dư âm.', 'Không ai khen, cũng không ai trách.'])) + (c[2].danh ? '' : B.x), c[2].danh ? c[2] : mix(c[2])]) };
}
const fill = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k] ?? k);

// Rút một kỳ ngộ chưa từng gặp
export function drawEvent(r, L, seen, V) {
  const pool = EVENTS.filter(e => !seen.has('ev' + e.id) && (e.min ?? 0) <= L.realm && (!e.npc || V.a) && (!e.can || L.co[e.can]));
  let e; const must = pool.find(x => x.can);
  if (must) e = must; else if (pool.length && r.chance(.62)) e = r.pick(pool);
  if (e) seen.add('ev' + e.id);
  else { const m = seen.fresh(() => comboEvent(r), x => x.sig, 200); e = buildCombo(r, m); }
  return { id: e.id, t: fill(e.t, V), x: fill(e.x, V), npc: V.aid ?? null, c: e.c.map(c => [fill(c[0], V), c[1], fill(c[2], V), c[3], c[4] ? fill(c[4], V) : '', c[5] || {}]) };
}
export const COMBOS = AI_.length * SITU.length * BIEN.length;

// ---- Kỳ văn thiên hạ (tin tức của các nhân vật khác) ----
export const NEWS = [
  '{x} vừa đột phá trong một quán mì, làm vỡ mười hai cái bát.', '{x} thua cờ một đứa trẻ, bế quan để suy nghĩ lại.', '{x} đánh rơi pháp bảo xuống sông, thuê cả làng đi mò.',
  '{x} và {y} đánh nhau ba ngày vì một câu chào.', '{x} tuyên bố bỏ rượu. Lần thứ chín.', '{x} nhận {y} làm huynh đệ kết nghĩa, chưa rõ ai là anh.', 'Có người thấy {x} ngồi khóc trước một ngôi mộ không tên.',
  '{x} một mình diệt sạch một ổ yêu, chỉ vì chúng ngáy to.', '{x} bị {y} lừa mua nhầm núi.', '{x} luyện đan nổ lò, tóc nay đã đổi màu.', '{x} được mời làm trưởng lão, từ chối vì xa chợ.', '{x} chép lại một bộ công pháp thất truyền, chép sai ba chữ, thành công pháp mới.',
  'Nghe đồn {x} đang tìm {y} khắp nơi, không ai rõ để trả ơn hay trả thù.', '{x} mở lớp dạy ngự kiếm, học trò đầu tiên bay mất tích.', '{x} ngủ quên trên lưng rùa, tỉnh dậy đã ở vực khác.', '{x} vừa thắng một trận sinh tử, phần thưởng là một con gà.'
];
export const NEWS_CHET = ['{x} độ kiếp thất bại, chỉ còn lại chiếc giày.', '{x} thọ nguyên cạn kiệt, ra đi khi đang ngắm mưa.', '{x} vào cổ mộ rồi không trở ra.', '{x} tẩu hỏa nhập ma, được đồng môn đưa về với đất.'];

// ---- Tâm ma: câu hỏi trước khi đấu với chính mình ----
export const TAMMA = [
  ['Tâm ma mang khuôn mặt bạn, hỏi: "Ngươi tu tiên để làm gì?"', ['Để sống', 'Để mạnh', 'Để không phải trả lời câu này']],
  ['"Nếu ngày mai mất hết tu vi, còn ai gọi tên ngươi?"', ['Có, ta nhớ từng người', 'Không cần ai gọi', 'Ta tự gọi tên mình']],
  ['"Kẻ ngươi hạ hôm trước cũng có người chờ ở nhà."', ['Ta biết, và ta mang theo', 'Đường này vốn thế', 'Im đi']],
  ['"Ngươi nhớ khuôn mặt cha mẹ không? Nhớ rõ không?"', ['Nhớ', 'Mờ rồi, nhưng nhớ giọng nói', 'Ngươi không có quyền hỏi']],
  ['"Lên tới đỉnh rồi, ngươi định nhìn cái gì?"', ['Nhìn đường đã đi', 'Tìm đỉnh cao hơn', 'Ngủ một giấc']],
  ['"Ta mệt rồi. Ngươi không mệt sao?"', ['Mệt. Đi tiếp thôi', 'Chưa bao giờ', 'Vậy ngươi ngồi nghỉ, ta đi']],
  ['"Trong hai ta, sao ngươi chắc ngươi mới là thật?"', ['Vì ta biết sợ', 'Ta không chắc', 'Đánh xong sẽ rõ']],
  ['"Có một lựa chọn ngươi vẫn tiếc. Đổi lại nhé?"', ['Không. Nó là của ta', 'Nếu đổi, ta sẽ là ngươi', 'Kể ta nghe lựa chọn nào']]
];

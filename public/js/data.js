// Dữ liệu nền: ngũ hành, cảnh giới, công pháp, đạo tâm, pháp bảo, yêu thú, trùm, thiên đạo...

export const EL = [
  { ten: 'Kim', han: '金', mau: '#f4cf52', w: ['Kim Quang', 'Bạch Hổ', 'Canh Kim', 'Thiên Cương', 'Lưu Kim', 'Tử Kim'] },
  { ten: 'Mộc', han: '木', mau: '#63d471', w: ['Thanh Mộc', 'Trường Xuân', 'Vạn Diệp', 'Thanh Đằng', 'Cổ Thụ', 'Ất Mộc'] },
  { ten: 'Thủy', han: '水', mau: '#4fa9ff', w: ['Thương Lan', 'Bích Hải', 'Quý Thủy', 'Vân Thủy', 'Long Tuyền', 'Trọng Thủy'] },
  { ten: 'Hỏa', han: '火', mau: '#ff6f43', w: ['Xích Viêm', 'Phần Thiên', 'Chu Tước', 'Ly Hỏa', 'Địa Viêm', 'Nghiệp Hỏa'] },
  { ten: 'Thổ', han: '土', mau: '#d39a5b', w: ['Hậu Thổ', 'Huyền Hoàng', 'Bất Chu', 'Trấn Sơn', 'Mậu Thổ', 'Cửu Nhạc'] },
  { ten: 'Lôi', han: '雷', mau: '#b99bff', w: ['Tử Tiêu', 'Kinh Lôi', 'Ngũ Lôi', 'Lôi Đình', 'Thần Tiêu', 'Tử Điện'] },
  { ten: 'Băng', han: '冰', mau: '#a5ecff', w: ['Hàn Băng', 'Huyền Sương', 'Tuyết Phách', 'Cực Hàn', 'Băng Tâm', 'Vĩnh Đông'] },
  { ten: 'Phong', han: '風', mau: '#6ff0cb', w: ['Tốn Phong', 'Thanh Phong', 'Cuồng Phong', 'Côn Bằng', 'Vô Ảnh', 'Tiêu Dao'] },
  { ten: 'Âm', han: '陰', mau: '#ec6fb6', w: ['U Minh', 'Thái Âm', 'Cửu U', 'Huyết Nguyệt', 'Hoàng Tuyền', 'Minh Hà'] },
  { ten: 'Dương', han: '陽', mau: '#fff3b0', w: ['Thuần Dương', 'Hạo Nhiên', 'Đại Nhật', 'Thái Dương', 'Hi Hòa', 'Quang Minh'] }
];
// KHAC[a] = các hệ mà a khắc
export const KHAC = [[1, 7], [4, 2], [3, 4], [0, 6], [2, 5], [2, 0], [1, 7], [4, 5], [9, 1], [8, 6]];
export const HIEU_UNG = [
  'Phá giáp: mục tiêu chịu thêm 12% sát thương', 'Trúng độc: mất máu dần', 'Ướt: di chuyển chậm', 'Thiêu đốt: mất máu dần',
  'Chấn động: đánh yếu đi 20%', 'Tê dại: thỉnh thoảng khựng lại', 'Giá lạnh: chậm hẳn', 'Phong ấn: chịu thêm 8% sát thương, bị đẩy xa',
  'Nguyền rủa: chịu thêm 18% sát thương', 'Chói lòa: đánh yếu đi 25%'
];
// Cộng hưởng: đánh hệ B lên mục tiêu đang dính ấn hệ A
export const CONG_HUONG = {
  '3-6': ['Tan Vỡ', 'boom'], '3-7': ['Hỏa Bạo', 'spread'], '1-3': ['Bùng Cháy', 'dot'], '2-5': ['Dẫn Điện', 'chain'],
  '2-6': ['Đóng Băng', 'freeze'], '2-4': ['Sa Lầy', 'freeze'], '0-5': ['Lôi Đình', 'crit'], '8-9': ['Hỗn Độn', 'pct'],
  '5-7': ['Bão Sấm', 'strike'], '1-2': ['Sinh Cơ', 'heal'], '0-3': ['Nung Chảy', 'vuln'], '1-4': ['Cắm Rễ', 'freeze'],
  '1-8': ['Kịch Độc', 'dot'], '6-7': ['Bão Tuyết', 'spread'], '0-9': ['Phá Tà', 'crit'], '4-8': ['Táng Địa', 'boom'], '3-9': ['Thiên Hỏa', 'strike']
};

export const REALMS = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư', 'Hợp Thể', 'Đại Thừa'];
export const STAGES = ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ'];
export const LIFE = [120, 210, 400, 800, 1500, 3000, 6000, 12000];
export const TICK = [5, 7, 14, 28, 48, 105, 210, 420];
export const realmName = (r, s) => r >= 8 ? 'Chân Tiên' : REALMS[r] + ' ' + STAGES[s];

export const GRADE = [
  { ten: 'Phàm phẩm', mau: '#b9c6bf' }, { ten: 'Linh phẩm', mau: '#6fe09a' }, { ten: 'Huyền phẩm', mau: '#6cb8ff' },
  { ten: 'Địa phẩm', mau: '#cfa0ff' }, { ten: 'Thiên phẩm', mau: '#ffb648' }
];

// ---- Hình thái công pháp ----
export const FORMS = {
  kiem: { han: '劍', ten: ['Phi Kiếm', 'Kiếm Quyết', 'Kiếm Khí', 'Ngự Kiếm Thuật'], mo: 'Phóng loạt phi kiếm hình quạt', cd: 2.6, d: .75 },
  luan: { han: '輪', ten: ['Hộ Thể Luân', 'Kiếm Luân', 'Tinh Hoàn', 'Bát Quái Luân'], mo: 'Pháp luân xoay quanh thân', cd: 8, d: .45 },
  quang: { han: '光', ten: ['Thần Quang', 'Nhất Chỉ', 'Quang Trụ', 'Diệt Thế Chỉ'], mo: 'Bắn tia sáng xuyên thẳng', cd: 4.2, d: 2.1 },
  hoan: { han: '環', ten: ['Chấn Ba', 'Hộ Thân Kình', 'Địa Liệt Ba', 'Tứ Phương Kình'], mo: 'Chấn động vòng tròn quanh thân', cd: 4.6, d: 1.7 },
  vu: { han: '雨', ten: ['Thiên Vũ', 'Tinh Lạc', 'Vạn Tiễn', 'Lạc Tinh Quyết'], mo: 'Mưa pháp thuật trút xuống quanh mục tiêu', cd: 5.5, d: .95 },
  tran: { han: '陣', ten: ['Đại Trận', 'Sát Trận', 'Tuyệt Vực', 'Mê Trận'], mo: 'Đặt trận pháp gây thương tổn liên tục', cd: 7, d: .42 },
  thiem: { han: '閃', ten: ['Thiểm Bộ', 'Nhất Trảm', 'Thuấn Sát', 'Đạp Tuyết Trảm'], mo: 'Lướt tới chém xuyên qua kẻ địch', cd: 4, d: 1.9 },
  hoi: { han: '回', ten: ['Hồi Phong Đao', 'Nguyệt Luân', 'Hồi Toàn Tiêu', 'Song Nguyệt'], mo: 'Phi đao bay đi rồi quay về', cd: 3.6, d: 1.0 },
  diep: { han: '蝶', ten: ['Linh Điệp', 'Dẫn Hồn Quyết', 'Truy Hồn Châm', 'Bách Điểu'], mo: 'Thả linh vật tự truy đuổi kẻ địch', cd: 4.4, d: .62 },
  linh: { han: '靈', ten: ['Triệu Linh', 'Khôi Lỗi Thuật', 'Hộ Pháp Linh', 'Gọi Hồn'], mo: 'Triệu hồi linh thể trợ chiến', cd: 13, d: .5 },
  tram: { han: '斬', ten: ['Đại Trảm', 'Đoạn Nhạc', 'Bán Nguyệt Trảm', 'Khai Sơn Phủ'], mo: 'Chém rộng trước mặt, uy lực lớn', cd: 3, d: 2.3 },
  lien: { han: '鏈', ten: ['Liên Hoàn Ấn', 'Thiên La', 'Tỏa Hồn Liên', 'Liên Tâm Quyết'], mo: 'Đánh một kẻ rồi lan sang kẻ bên cạnh', cd: 3.8, d: 1.15 },
  thuan: { han: '盾', ten: ['Kim Chung', 'Hộ Tâm Kính', 'Huyền Vũ Thuẫn', 'Bất Động Thân'], mo: 'Tạo khiên, khi hết hạn thì nổ tung', cd: 9, d: 1.8 },
  uyen: { han: '淵', ten: ['Hắc Uyên', 'Thôn Thiên', 'Quy Khư', 'Nạp Hải Quyết'], mo: 'Mở vực xoáy hút kẻ địch rồi phát nổ', cd: 8, d: 2.2 },
  phu: { han: '符', ten: ['Thiên Phù', 'Ẩn Phù', 'Địa Lôi Phù', 'Trấn Yêu Phù'], mo: 'Rải bùa ẩn, kẻ địch chạm vào là nổ', cd: 5, d: 1.5 },
  xoan: { han: '旋', ten: ['Toàn Phong Quyết', 'Loạn Vũ', 'Thiên Hoa', 'Long Quyển'], mo: 'Xoay người phóng pháp thuật khắp hướng', cd: 5.6, d: .55 }
};
export const FORM_IDS = Object.keys(FORMS);
export const MODS = {
  da: { w: 'Cửu Trọng', mo: 'thêm 2 đạo' }, xuyen: { w: 'Xuyên Tâm', mo: 'xuyên thấu, trúng mục tiêu xa mạnh hơn' },
  tach: { w: 'Phân Ảnh', mo: 'trúng đích thì tách đôi' }, nay: { w: 'Hồi Âm', mo: 'nảy khỏi tường và vật cản' },
  hut: { w: 'Phệ Huyết', mo: 'hút 6% sát thương thành máu' }, lon: { w: 'Đại', mo: 'phạm vi +40%' },
  nhanh: { w: 'Tật', mo: 'hồi chiêu nhanh hơn 28%' }, vong: { w: 'Song Sinh', mo: 'tự thi triển thêm lần nữa với 55% lực' },
  no: { w: 'Bạo Liệt', mo: 'trúng đích phát nổ nhỏ' }, luu: { w: 'Lưu Ngân', mo: 'để lại vùng thương tổn' },
  tramsat: { w: 'Đoạt Mệnh', mo: '+90% lên kẻ dưới 30% máu' }, bao: { w: 'Thần Tốc', mo: '+30% bạo kích' },
  dich: { w: 'Ẩn Nguyệt', mo: '+70% trong 1,5 giây sau khi né' }, can: { w: 'Nghịch Mệnh', mo: 'máu càng thấp càng mạnh (tối đa +100%)' },
  day: { w: 'Phá Quân', mo: 'đánh văng kẻ địch' }, tich: { w: 'Tụ Linh', mo: 'mỗi lần hạ địch +2% lực trong trận (tối đa +60%)' }
};
export const MOD_IDS = Object.keys(MODS);

export const WEAPONS = {
  kiem: { ten: 'Trường kiếm', mo: 'chém gần, uy lực cao', cd: .5, d: .85 },
  phi: { ten: 'Phi kiếm', mo: 'phóng xa, đều tay', cd: .42, d: .5 },
  quyen: { ten: 'Quyền sáo', mo: 'cực nhanh, rất gần', cd: .24, d: .42 },
  phu: { ten: 'Phù lục', mo: 'tự tìm mục tiêu', cd: .55, d: .52 },
  cam: { ten: 'Cổ cầm', mo: 'sóng âm rộng, xuyên thấu', cd: .8, d: .72 }
};

// ---- Đạo tâm (thiên phú chọn khi đột phá) ----
const P = (ten, q, mo, fx, max = 1) => ({ ten, q, mo, fx, max });
export const PERKS = {
  cotgang: P('Cương Cân Thiết Cốt', 0, '+22% máu tối đa', s => { s.hp *= 1.22; }, 4),
  sathoi: P('Sát Ý', 0, '+14% công kích', s => { s.atk *= 1.14; }, 4),
  khinhcong: P('Đạp Vân Bộ', 0, '+10% tốc độ, né hồi nhanh hơn', s => { s.spd *= 1.1; s.dashCd *= .88; }, 3),
  minhmuc: P('Minh Mục', 0, '+10% bạo kích', s => { s.crit += .1; }, 3),
  tinhtam: P('Tĩnh Tâm Quyết', 0, 'Hồi chiêu nhanh hơn 12%', s => { s.cd *= .88; }, 3),
  bathoai: P('Bất Hoại Thể', 0, '+28 giáp', s => { s.arm += 28; }, 3),
  duongsinh: P('Dưỡng Sinh', 0, 'Hồi 0,8% máu mỗi giây', s => { s.regen += .008; }, 2),
  tuluc: P('Tụ Lực', 0, 'Đòn thường mạnh hơn 35%', s => { s.basic *= 1.35; }, 3),
  tocthu: P('Tốc Thủ', 0, 'Đòn thường nhanh hơn 20%', s => { s.aspd *= 1.2; }, 3),
  khoanhai: P('Khoan Hải', 0, 'Phạm vi pháp thuật +18%', s => { s.area *= 1.18; }, 3),
  baokhi: P('Bạo Khí', 1, 'Sát thương bạo kích +50%', s => { s.cdmg += .5; }, 2),
  hutmau: P('Huyết Ma Công', 1, 'Hút 3% sát thương thành máu', s => { s.leech += .03; }, 2),
  datrong: P('Phân Thân Hóa Ảnh', 2, 'Mọi công pháp thêm 1 đạo', s => { s.proj += 1; }, 2),
  songbo: P('Song Bộ', 1, 'Thêm 1 lần né liên tiếp', s => { s.dash += 1; }, 2),
  canchien: P('Cận Chiến Cuồng Nhân', 1, '+30% sát thương lên kẻ ở gần', s => { s.near += .3; }),
  vienchien: P('Bách Bộ Xuyên Dương', 1, '+30% sát thương lên kẻ ở xa', s => { s.far += .3; }),
  nghichcanh: P('Nghịch Cảnh', 1, 'Dưới 40% máu: +45% sát thương', s => { s.low += .45; }),
  vientoan: P('Viên Mãn', 1, 'Trên 80% máu: +28% sát thương', s => { s.full += .28; }),
  phanchan: P('Phản Chấn', 1, 'Bị đánh thì phản đòn cả vùng', s => { s.thorn += 1.2; }, 2),
  hothan: P('Hộ Thân Cương Khí', 1, 'Vào trận có khiên bằng 30% máu', s => { s.shield += .3; }, 2),
  conghuong: P('Ngũ Hành Cộng Hưởng', 1, 'Cộng hưởng mạnh hơn 70%', s => { s.react += .7; }, 2),
  dauan: P('Khắc Ấn', 0, 'Dấu ấn ngũ hành kéo dài gấp đôi, đau hơn', s => { s.dur += 1; }, 2),
  doatmenh: P('Đoạt Mệnh Tâm Pháp', 1, '+45% sát thương lên kẻ dưới 35% máu', s => { s.exec += .45; }),
  diettrum: P('Trảm Yêu Trừ Ma', 1, '+25% sát thương lên trùm', s => { s.boss += .25; }, 2),
  thonphe: P('Thôn Phệ', 1, 'Hạ địch hồi 2,5% máu', s => { s.killHeal += .025; }, 2),
  lietbo: P('Liệt Diễm Bộ', 1, 'Né để lại vụ nổ', s => { s.dodgeBoom += 1.3; }, 2),
  dietdan: P('Kiếm Tâm Thông Minh', 2, 'Né sát đạn làm mới ngay 1 công pháp', s => { s.perfect += 1; }),
  hoisinh: P('Niết Bàn', 2, 'Mỗi trận, chết sẽ sống lại một lần với 45% máu', s => { s.revive += 1; }),
  linhthu: P('Ngự Thú Thông Linh', 1, 'Linh thể triệu hồi mạnh gấp đôi, thêm 1 con', s => { s.minion += 1; }),
  phidan: P('Truy Tinh', 0, 'Phi kiếm, đạn bay nhanh hơn 30% và mạnh hơn 8%', s => { s.pspd *= 1.3; s.atk *= 1.04; }, 2),
  donhat: P('Độc Tôn', 2, 'Chỉ đeo 1 công pháp: công pháp đó mạnh gấp 2,2', s => { s.solo += 1.2; }),
  bachgia: P('Bách Gia', 1, '3 công pháp khác hệ nhau: +30% sát thương', s => { s.multi += .3; }),
  thuannhat: P('Thuần Nhất', 1, 'Từ 2 công pháp cùng hệ: +30% sát thương', s => { s.mono += .3; }),
  thoigian: P('Thời Gian Pháp Tắc', 2, 'Né thành công làm chậm kẻ địch 1 giây', s => { s.timeSlow += 1; }),
  danhcuoc: P('Đánh Cược Với Trời', 2, '+55% công kích nhưng −25% máu', s => { s.atk *= 1.55; s.hp *= .75; }),
  kimthan: P('Kim Thân La Hán', 2, '+55% máu, +30 giáp, −8% tốc độ', s => { s.hp *= 1.55; s.arm += 30; s.spd *= .92; }),
  tranphap: P('Trận Đạo Tông Sư', 1, 'Trận, bùa, vực xoáy, mưa mạnh hơn 40%', s => { s.field += .4; }),
  kiemtam: P('Kiếm Đạo', 1, 'Phi kiếm, trảm, thiểm, hồi đao mạnh hơn 40%', s => { s.blade += .4; }),
  linhthach: P('Tụ Bảo Bồn', 0, 'Linh thạch nhận được +35%', s => { s.gold += .35; }, 2),
  laichien: P('Lấy Chiến Dưỡng Chiến', 1, 'Mỗi địch hạ trong trận: +1% công (tối đa +40%)', s => { s.snow += .01; })
};
export const PERK_IDS = Object.keys(PERKS);

// ---- Pháp bảo: mồi kích hoạt × hiệu quả ----
export const TRIG = {
  giet: { w: 'Phệ Hồn', mo: 'Mỗi 6 kẻ địch bị hạ', n: 6 }, ne: { w: 'Lưu Vân', mo: 'Khi né (hồi 3 giây)', icd: 3 },
  dau: { w: 'Hộ Mệnh', mo: 'Khi bị đánh trúng (hồi 5 giây)', icd: 5 }, giay: { w: 'Luân Hồi', mo: 'Mỗi 7 giây', icd: 7 },
  bao: { w: 'Phá Sát', mo: 'Mỗi 10 lần bạo kích', n: 10 }, phap: { w: 'Thông Linh', mo: 'Mỗi 5 lần thi pháp', n: 5 },
  nguy: { w: 'Tuyệt Cảnh', mo: 'Khi máu xuống dưới 35% (hồi 20 giây)', icd: 20 }, huong: { w: 'Ngũ Hành', mo: 'Mỗi 3 lần cộng hưởng', n: 3 }
};
export const RELFX = {
  no: { w: 'Lôi Châu', mo: 'nổ tung quanh thân' }, hoi: { w: 'Ngọc Bội', mo: 'hồi 7% máu' },
  khien: { w: 'Cổ Kính', mo: 'tạo khiên 14% máu' }, kiem: { w: 'Kiếm Hạp', mo: 'phóng 6 phi kiếm truy đuổi' },
  toc: { w: 'Ngoa Vân', mo: 'tăng 35% tốc độ trong 3 giây' }, nap: { w: 'Hồ Lô', mo: 'giảm 2 giây hồi mọi công pháp' },
  bang: { w: 'Hàn Đăng', mo: 'đóng băng kẻ địch xung quanh' }, cuong: { w: 'Chiến Cổ', mo: 'tăng 30% công trong 4 giây' },
  set: { w: 'Lôi Phan', mo: 'giáng 3 đạo sét' }, hon: { w: 'Hồn Phiên', mo: 'gọi 1 linh thể trợ chiến' }
};

// ---- Yêu thú ----
export const AI = {
  lao: { hp: 1, spd: 118, r: 16, d: 1, w: ['Lang', 'Khuyển', 'Trư', 'Hầu'] },
  huc: { hp: 1.7, spd: 84, r: 21, d: 1.5, w: ['Ngưu', 'Tê', 'Dã Trư', 'Mãng Ngưu'] },
  ban: { hp: .8, spd: 88, r: 15, d: .9, w: ['Xà', 'Hồ', 'Yêu Hoa', 'Tri Chu'] },
  vong: { hp: .7, spd: 165, r: 14, d: .8, w: ['Bức', 'Ưng', 'Phong Điểu', 'Quạ'] },
  no: { hp: .55, spd: 158, r: 14, d: 1.7, w: ['Bạo Trùng', 'Hỏa Cầu', 'Cóc', 'Độc Phong'] },
  tach: { hp: 1.5, spd: 86, r: 21, d: .9, w: ['Niêm', 'Huyết Tương', 'Nê Quái', 'Thạch Sinh'] },
  chua: { hp: .95, spd: 94, r: 15, d: .5, w: ['Lộc', 'Hồ Ly', 'Linh Thố', 'Tham Oa'] },
  goi: { hp: 1.3, spd: 62, r: 18, d: .7, w: ['Yêu Bà', 'Cốt Sư', 'Mẫu Trùng', 'Hồn Sư'] },
  giap: { hp: 2.6, spd: 62, r: 24, d: 1.3, w: ['Quy', 'Thạch Tượng', 'Giáp Trùng', 'Hùng'] },
  bien: { hp: .85, spd: 74, r: 15, d: .9, w: ['Mị', 'U Linh', 'Ảnh Yêu', 'Huyễn Miêu'] },
  dao: { hp: 1.1, spd: 130, r: 17, d: 1.2, w: ['Xuyên Sơn', 'Thử', 'Sa Trùng', 'Địa Long'] },
  tia: { hp: 1, spd: 56, r: 17, d: 1.3, w: ['Nhãn Yêu', 'Tinh Thạch', 'Pháp Nhãn', 'Kính Ma'] },
  nhay: { hp: 1.15, spd: 80, r: 18, d: 1.4, w: ['Thiềm', 'Báo', 'Viên', 'Hổ'] },
  dat: { hp: .9, spd: 112, r: 15, d: 1.1, w: ['Tằm', 'Hạt Tử', 'Ong Chúa', 'Yêu Đồng'] }
};
export const AI_IDS = Object.keys(AI);
export const BEAST_ADJ = ['Độc Nhãn', 'Tam Vĩ', 'Hắc Giáp', 'Bạch Cốt', 'Song Đầu', 'Huyết Nha', 'Thiết Bối', 'Lục Túc', 'Kim Sí', 'Quỷ Diện', 'Trường Giác', 'Ngân Mao', 'Ảnh Trảo', 'Cổ Lão', 'Đoạt Hồn', 'Thôn Thạch'];
export const BOSS_TITLE = ['Yêu Vương', 'Lão Tổ', 'Ma Tôn', 'Yêu Hoàng', 'Thủ Hộ Giả', 'Cổ Thần Tàn Hồn', 'Thú Tôn', 'Quỷ Đế', 'Hung Thú', 'Trận Linh'];
export const BOSS_PAT = {
  xoan: 'đạn xoắn ốc', vong: 'vòng đạn dày', quat: 'loạt đạn nhắm thẳng', dam: 'giậm nứt đất', quay: 'tia sáng quay', lao: 'húc liên tiếp',
  goi: 'gọi bầy', tuong: 'tường đạn có khe hở', sao: 'mưa sao băng', cheo: 'chữ thập thiêu đốt', hut: 'vực xoáy', bong: 'phân thân'
};
export const AFFIX = ['Cuồng Bạo', 'Hộ Giáp', 'Hấp Huyết', 'Thần Tốc', 'Phản Phệ', 'Tái Sinh', 'Băng Giá', 'Tự Bạo'];

// ---- Trận địa ----
export const BIOMES = [
  { ten: 'Trúc Lâm', san: '#2f7d6b', dom: '#5cb08a', vat: '#1d5449', vien: '#123a34', kieu: 'truc' },
  { ten: 'Tuyết Nguyên', san: '#7d9fd6', dom: '#c3dcf5', vat: '#5273ab', vien: '#34507f', kieu: 'da' },
  { ten: 'Hỏa Sơn', san: '#55283f', dom: '#87465a', vat: '#371729', vien: '#220d1b', kieu: 'da' },
  { ten: 'Cổ Mộ', san: '#4a4568', dom: '#77709b', vat: '#2f2b47', vien: '#1d1a2e', kieu: 'cot' },
  { ten: 'Sa Mạc', san: '#b5824f', dom: '#dcb27a', vat: '#83562f', vien: '#61321f', kieu: 'da' },
  { ten: 'Đào Hoa Cốc', san: '#7c4774', dom: '#b07ba2', vat: '#54304f', vien: '#471b36', kieu: 'cay' },
  { ten: 'Vân Hải', san: '#4a78c4', dom: '#8fbcec', vat: '#2f528f', vien: '#1f3762', kieu: 'cot' },
  { ten: 'Thâm Uyên', san: '#232a52', dom: '#454f8c', vat: '#151a36', vien: '#0c0f22', kieu: 'tinh' },
  { ten: 'Đầm Lầy', san: '#4c7a52', dom: '#86a968', vat: '#2f5238', vien: '#1d3626', kieu: 'cay' },
  { ten: 'Tinh Không', san: '#432d78', dom: '#7a54b4', vat: '#291a4d', vien: '#180f30', kieu: 'tinh' }
];
export const MAU_NOI = { thon: '#f08a3c', cho: '#e0a021', tong: '#7c6cf0', bi: '#d8408c', mach: '#2fa7c9', duoc: '#2fae74', mo: '#6a6480', son: '#e2533a', an: '#c0603f' };
export const OBJ = {
  diet: ['Trừ Yêu', 'Hạ sạch mọi đợt yêu thú', '殺'], sinhton: ['Sinh Tồn', 'Sống sót tới khi hết giờ', '生'],
  hotran: ['Hộ Trận', 'Bảo vệ linh trụ ở giữa', '護'], hai: ['Hái Linh Dược', 'Nhặt đủ linh dược giữa bầy yêu', '採'],
  pha: ['Phá Trận Nhãn', 'Đập vỡ mọi trận nhãn', '破'], duoi: ['Đoạt Bảo', 'Bắt con thú ngậm bảo vật trước khi nó chạy mất', '追'],
  dan: ['Dẫn Linh', 'Đứng trong quầng sáng để dẫn linh khí', '引'], boss: ['Trấn Áp', 'Đánh bại kẻ trấn thủ', '王'],
  kiep: ['Độ Kiếp', 'Né thiên kiếp, sống tới đạo cuối cùng', '劫'], guong: ['Đối Đầu', 'Thắng cao thủ trước mặt', '決'], pvp: ['Luận Đạo', 'Người cuối cùng còn đứng', '戰']
};
export const HAZ = {
  khong: '', lua: 'Địa hỏa phun', gio: 'Cuồng phong đổi hướng', bang: 'Mặt băng trơn', set: 'Sét rơi', doc: 'Độc vụ khép dần',
  hut: 'Vực hút ở giữa', toi: 'Đêm tối', dao: 'Đao trận quay', suoi: 'Linh tuyền hồi máu'
};
export const HAZ_IDS = Object.keys(HAZ);
export const MUT = {
  nhanh: ['Tật Phong', 'Yêu thú nhanh hơn 25%'], nochet: ['Tự Bạo', 'Yêu thú chết thì nổ'], hoi: ['Sinh Sôi', 'Yêu thú hồi máu dần'],
  to: ['Cự Hóa', 'Yêu thú to và trâu hơn, nhưng ít hơn'], nho: ['Trùng Triều', 'Yêu thú nhỏ, yếu, đông gấp đôi'], giap: ['Thiết Giáp', 'Yêu thú có giáp'],
  an: ['Ẩn Thân', 'Yêu thú lúc ẩn lúc hiện'], songlai: ['Bất Diệt', 'Yêu thú sống lại một lần'], chieu: ['Linh Triều', 'Công pháp hồi nhanh gấp rưỡi'],
  thanphap: ['Khinh Thân', 'Né gần như không cần chờ'], gion: ['Lưỡng Bại', 'Mọi đòn đánh đau gấp rưỡi, hai bên như nhau'],
  dancham: ['Ngưng Đọng', 'Đạn của yêu thú bay chậm hẳn'], giau: ['Linh Khoáng', 'Yêu thú rơi nhiều linh thạch'], loan: ['Loạn Hệ', 'Yêu thú đổi hệ liên tục']
};
export const MUT_IDS = Object.keys(MUT);
export const KIEP_PAT = { duoi: 'sét truy tung', luoi: 'thiên la địa võng', vong: 'lôi hoàn khép', quet: 'thiên đao quét', mua: 'vạn lôi', cau: 'lôi cầu', cheo: 'song long giao thoa', xoan: 'tinh vân xoáy' };
export const KIEP_EL = [5, 3, 6, 7, 0, 8];
export const KIEP_TEN = { 5: 'Lôi Kiếp', 3: 'Hỏa Kiếp', 6: 'Băng Kiếp', 7: 'Phong Kiếp', 0: 'Kim Kiếp', 8: 'Âm Kiếp' };

// ---- Kiếp sống ----
export const THIEN_DAO = {
  binh: ['Thiên Đạo Bình Hòa', 'Không có gì khác thường. Đây mới là điều đáng ngờ.', {}],
  mat: ['Mạt Pháp Thời Đại', 'Linh khí khô cạn: bế quan −35%, nhưng kỳ ngộ cho nhiều hơn 35%.', { quan: .65, ngo: 1.35 }],
  phucto: ['Linh Khí Phục Tô', 'Bế quan +35%, nhưng thiên kiếp dài thêm một đợt.', { quan: 1.35, kiep: 1 }],
  yeu: ['Đại Yêu Thức Tỉnh', 'Kẻ địch trâu hơn 20%, chiến lợi phẩm +50%.', { ehp: 1.2, loot: 1.5 }],
  ma: ['Ma Đạo Hưng Thịnh', 'Nghiệp lực tăng gấp đôi, nhưng mỗi 10 nghiệp cho +2% công kích.', { nghiep: 2, ma: 1 }],
  nghich: ['Ngũ Hành Nghịch Loạn', 'Tương khắc đảo ngược: hệ vốn bị khắc nay lại khắc.', { nghich: 1 }],
  thoi: ['Thời Quang Loạn Lưu', 'Mỗi việc có thể tốn 0 đến 2 phần thời gian, không ai biết trước.', { thoi: 1 }],
  dan: ['Đan Đạo Thịnh Thế', 'Linh dược nhiều gấp đôi, đan dược mạnh hơn 30%.', { dan: 1.3, thao: 2 }],
  thuong: ['Thương Hội Xưng Bá', 'Phường thị rẻ hơn 35%, linh thạch kiếm được ít hơn 15%.', { gia: .65, lt: .85 }],
  chien: ['Loạn Thế Tranh Hùng', 'Giao chiến cho thêm 40% tu vi, tâm cảnh mỗi lúc một giảm.', { chien: 1.4, tam: -1 }],
  thien: ['Thiên Cơ Hé Mở', 'Kỳ ngộ dễ thành công hơn 12%, nhưng khởi đầu chỉ có 2 mệnh hồn.', { co: .12, menh: -1 }],
  doan: ['Thọ Nguyên Đoản Tuyệt', 'Thọ nguyên −20%, mọi nguồn tu vi +25%.', { tho: .8, tu: 1.25 }]
};

export const ORIGINS = {
  nongdan: { ten: 'Con nhà nông', mo: 'Khỏe mạnh, chăm chỉ. Máu +15%.', wpn: 'quyen', st: { the: 15 }, mk: 1 },
  thusinh: { ten: 'Thư sinh thi rớt', mo: 'Ngộ tính cao, thân thể yếu.', wpn: 'phu', st: { ngo: 12, the: -8 }, mk: 1 },
  thosan: { ten: 'Thợ săn miền núi', mo: 'Nhanh nhẹn, quen mùi yêu thú.', wpn: 'phi', st: { toc: 8, cong: 5 }, mk: 1 },
  nhaccong: { ten: 'Nhạc công lưu lạc', mo: 'Tâm cảnh vững, đánh đàn cũng là đánh người.', wpn: 'cam', st: { duyen: 6 }, tam: 20, mk: 1 },
  tieuthu: { ten: 'Con thế gia sa sút', mo: 'Có sẵn 300 linh thạch và một kẻ thù.', wpn: 'kiem', st: {}, lt: 300, thu: 1, mk: 1 },
  anmay: { ten: 'Kẻ ăn mày', mo: 'Không có gì, trừ vận may khó tin.', wpn: 'quyen', st: { duyen: 16, the: -5 }, mk: 1 },
  dansu: { ten: 'Dược đồng', mo: 'Mang theo linh dược và biết tính của 4 loại.', wpn: 'phu', st: { ngo: 4 }, thao: 8, biet: 4, gia: 2 },
  kiemnu: { ten: 'Đệ tử kiếm phái bị trục xuất', mo: 'Khởi đầu bằng một kiếm pháp Huyền phẩm.', wpn: 'kiem', st: { cong: 6 }, skill: 2, nghiep: 10, gia: 3 },
  trongsinh: { ten: 'Người trùng sinh', mo: 'Giữ được một công pháp của kiếp trước.', wpn: 'phi', st: { ngo: 6 }, truoc: 1, gia: 4 },
  bannguoi: { ten: 'Bán yêu', mo: 'Công, máu, tốc +8%. Người đời xa lánh.', wpn: 'quyen', st: { cong: 8, the: 8, toc: 8 }, xa: 1, gia: 4 },
  quycoc: { ten: 'Kẻ sống sót từ cổ mộ', mo: 'Có sẵn một pháp bảo Huyền phẩm, thọ nguyên −15%.', wpn: 'phu', st: {}, relic: 2, tho: .85, gia: 3 },
  hoangtu: { ten: 'Hoàng tử lưu vong', mo: '800 linh thạch, tâm cảnh bất ổn.', wpn: 'kiem', st: {}, lt: 800, tam: -20, gia: 3 },
  phatmon: { ten: 'Tiểu tăng hoàn tục', mo: 'Nghiệp nhẹ, thiên kiếp dịu hơn.', wpn: 'quyen', st: { the: 6 }, nghiep: -30, tam: 15, gia: 3 },
  tienbi: { ten: 'Tàn hồn đại năng', mo: 'Ba đạo tâm ngay từ đầu, nhưng chỉ có 1 mệnh hồn.', wpn: 'phi', st: { ngo: 10 }, perk: 3, menh1: 1, gia: 6 }
};

export const META = {
  menh: ['Mệnh Hồn', 'Thêm 1 mệnh hồn mỗi kiếp', 2, 6], tho: ['Trường Sinh', 'Thọ nguyên +6%', 3, 3], ngo: ['Túc Tuệ', 'Ngộ tính +5', 4, 2],
  duyen: ['Phúc Báo', 'Cơ duyên +5', 4, 2], lt: ['Di Sản', 'Khởi đầu thêm 150 linh thạch', 4, 2], the: ['Căn Cốt', 'Máu +6%', 4, 2],
  cong: ['Kiếm Tâm', 'Công kích +5%', 4, 2], chon: ['Thiên Nhãn', 'Thêm 1 lựa chọn mỗi lần ngộ đạo', 1, 7], doi: ['Nghịch Thiên', 'Thêm 1 lần đổi lựa chọn mỗi cảnh giới', 2, 4],
  can: ['Linh Căn', 'Linh căn tốt hơn khi đầu thai', 3, 3]
};

export const PILLS = {
  tu: ['Tụ Khí Đan', 'Tăng tu vi', '氣'], tam: ['Thanh Tâm Đan', 'Tăng tâm cảnh', '心'], the: ['Đoán Thể Đan', 'Tăng máu vĩnh viễn', '體'],
  cong: ['Phá Quân Đan', 'Tăng công kích vĩnh viễn', '力'], tho: ['Diên Thọ Đan', 'Tăng thọ nguyên', '壽'], ngo: ['Khai Tuệ Đan', 'Tăng ngộ tính', '慧'],
  ho: ['Hộ Kiếp Đan', 'Dùng khi đột phá: khiên lớn', '護'], toc: ['Khinh Thân Đan', 'Tăng tốc độ vĩnh viễn', '速']
};
export const PILL_IDS = Object.keys(PILLS);
export const PQ = ['Hạ phẩm', 'Trung phẩm', 'Thượng phẩm', 'Cực phẩm'];

// ---- Kho chữ đặt tên ----
export const HO = ['Lý', 'Trần', 'Nguyễn', 'Lâm', 'Mộ Dung', 'Diệp', 'Tô', 'Hàn', 'Vân', 'Bạch', 'Cố', 'Lục', 'Đường', 'Tiêu', 'Tần', 'Thượng Quan', 'Âu Dương', 'Phong', 'Lạc', 'Sở', 'Giang', 'Hoàng Phủ', 'Kỷ', 'Mặc', 'Ninh', 'Phùng', 'Đỗ', 'Tạ'];
export const TEN_NAM = ['Vô Trần', 'Kình Thiên', 'Thanh Phong', 'Trường Ca', 'Bất Phàm', 'Dật Vân', 'Hạo Nhiên', 'Thiên Hành', 'Tử Mặc', 'Vân Tiêu', 'Huyền Cơ', 'Minh Viễn', 'Trọng Sơn', 'Cô Hồng', 'Tịch Dương', 'Phá Quân', 'An Nhiên', 'Kiếm Nhất', 'Lãnh Huyết', 'Tùng Bách', 'Thừa Phong', 'Quân Lâm'];
export const TEN_NU = ['Thanh Nguyệt', 'Tuyết Nhi', 'Linh Lung', 'Tử Yên', 'Vũ Đồng', 'Băng Tâm', 'Hồng Lăng', 'Nhược Lan', 'Mộng Dao', 'Vân Thường', 'Ngọc Hoàn', 'Thu Thủy', 'Phi Yến', 'Lạc Thần', 'Uyển Nhi', 'Cẩm Sắt', 'Diệu Âm', 'Tĩnh Hương', 'Sơ Hạ', 'Ánh Tuyết', 'Bích Dao', 'Khinh Vũ'];
export const TINH = ['hào sảng', 'lạnh lùng', 'gian xảo', 'ngây thơ', 'cuồng võ', 'mê rượu', 'nhát gan', 'trọng nghĩa', 'tham tiền', 'lắm lời', 'u sầu', 'kiêu ngạo', 'thích đùa', 'đa nghi'];
export const PL1 = ['Thanh', 'Hắc', 'Bạch', 'Vân', 'Long', 'Phượng', 'Cổ', 'Thiên', 'Huyết', 'Ngọc', 'Tinh', 'Nguyệt', 'Lạc', 'Vong', 'Tử', 'Kim', 'Thương', 'U', 'Hàn', 'Linh', 'Mộng', 'Tàn'];
export const PL2 = ['Phong', 'Hà', 'Thạch', 'Vân', 'Tuyền', 'Dương', 'Nha', 'Hồ', 'Lĩnh', 'Kiếm', 'Tâm', 'Hoa', 'Ảnh', 'Trúc', 'Sương', 'Cốt', 'Diệp', 'Vũ', 'Sa', 'Đăng'];
export const LOC = {
  thon: { han: '村', suf: ['Thôn', 'Trấn', 'Trang'], ten: 'Thôn trấn', mo: 'Người phàm và chuyện lạ' },
  cho: { han: '市', suf: ['Phường', 'Thị', 'Các'], ten: 'Phường thị', mo: 'Mua bán, nghe ngóng' },
  tong: { han: '宗', suf: ['Tông', 'Môn', 'Phái', 'Cung'], ten: 'Tông môn', mo: 'Nhiệm vụ và công pháp' },
  bi: { han: '秘', suf: ['Bí Cảnh', 'Động Thiên', 'Tiểu Giới'], ten: 'Bí cảnh', mo: 'Chuỗi trận, cuối cùng là trùm' },
  mach: { han: '脈', suf: ['Linh Mạch', 'Phúc Địa', 'Linh Tuyền'], ten: 'Linh mạch', mo: 'Bế quan nhanh gấp rưỡi' },
  duoc: { han: '藥', suf: ['Dược Cốc', 'Dược Viên'], ten: 'Dược cốc', mo: 'Hái thuốc, luyện đan' },
  mo: { han: '墓', suf: ['Cổ Mộ', 'Tiên Trủng', 'Lăng'], ten: 'Cổ mộ', mo: 'Nguy hiểm, nhiều pháp bảo' },
  son: { han: '山', suf: ['Sơn', 'Lĩnh', 'Nhai', 'Phong'], ten: 'Yêu sơn', mo: 'Săn yêu thú' },
  an: { han: '隱', suf: ['Am', 'Quán', 'Động'], ten: 'Chỗ ẩn cư', mo: 'Cao nhân, thử thách lạ' }
};
export const VUC = ['Phàm Vực', 'Linh Vực', 'Thánh Vực', 'Tiên Vực'];

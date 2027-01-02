// Danh sách bài học. Chỉ id có ở đây mới mở được bằng bai-hoc.html?id=...
// stage: chặng trong js/data/stages.js. Trong một chặng, bài đứng trước ở đây hiện trước.
// kind: 'practice' là bài luyện, chỉ có câu đoán trước và phần viết code. Bỏ trống là bài học 5 cửa.
// kind: 'challenge' là thử thách cuối chặng, count là số chương trình, verb là chữ trạng thái (mặc định "sửa"). id có dạng thu-thach-<chặng>.
const cpp = id => () => import('./luyen-cpp.js').then(m => ({ lesson: m.practices[id] }));
const vaoRa = id => () => import('./luyen-vao-ra.js').then(m => ({ lesson: m.practices[id] }));
const doPhucTap = id => () => import('./luyen-do-phuc-tap.js').then(m => ({ lesson: m.practices[id] }));
const vetCan = id => () => import('./luyen-vet-can.js').then(m => ({ lesson: m.practices[id] }));
const sapXep = id => () => import('./luyen-sap-xep.js').then(m => ({ lesson: m.practices[id] }));
const tranSo = id => () => import('./luyen-tran-so.js').then(m => ({ lesson: m.practices[id] }));
export const lessons = [
  { id: 'dot-nong', title: 'Đợt nóng dài nhất', stage: 0, summary: 'Biến, if, vòng lặp và vector trong C++, qua một bài đếm ngày nóng liên tiếp.', load: () => import('./dot-nong.js') },
  { id: 'nam-nhuan', title: 'Năm nhuận', stage: 0, kind: 'practice', summary: 'Một câu if với ba điều kiện và một ngoại lệ.', load: cpp('nam-nhuan') },
  { id: 'tong-chu-so', title: 'Tổng các chữ số', stage: 0, kind: 'practice', summary: 'Tự đọc input, rồi tách từng chữ số bằng vòng lặp while.', load: cpp('tong-chu-so') },
  { id: 'day-doi-xung', title: 'Dãy đối xứng', stage: 0, kind: 'practice', summary: 'Chỉ số của vector, và chỗ khác với Python.', load: cpp('day-doi-xung') },
  { id: 'cap-tong-s', title: 'Đếm cặp có tổng S', stage: 0, kind: 'practice', summary: 'Hai vòng lặp lồng nhau, không đếm trùng.', load: cpp('cap-tong-s') },
  { id: 'thu-khoa', title: 'Thủ khoa của lớp', stage: 0, summary: 'Đọc họ tên có dấu cách lẫn với điểm số. Tính thì dễ, đọc đúng input mới khó.', load: () => import('./thu-khoa.js') },
  { id: 'chenh-lech', title: 'Chênh lệch nhiệt độ', stage: 0, kind: 'practice', summary: 'Nhiều bộ dữ liệu trong một input. Bộ sau không được dính số của bộ trước.', load: vaoRa('chenh-lech') },
  { id: 'doc-den-het', title: 'Đọc đến hết', stage: 0, kind: 'practice', summary: 'Không cho biết trước có bao nhiêu số. Dừng đọc đúng lúc.', load: vaoRa('doc-den-het') },
  { id: 'diem-trung-binh', title: 'Điểm trung bình', stage: 0, kind: 'practice', summary: 'In số thực với đúng hai chữ số sau dấu chấm.', load: vaoRa('diem-trung-binh') },
  { id: 'so-quy', title: 'Sổ quỹ lớp', stage: 0, kind: 'practice', summary: 'Các lệnh có độ dài khác nhau: đọc phần đầu rồi mới biết đọc gì tiếp.', load: vaoRa('so-quy') },
  { id: 'tong-tien', title: 'Tổng tiền đơn hàng', stage: 0, summary: 'Tính tổng tiền của 1.000 đơn hàng. Công thức rất dễ, nhưng code dễ cho ra số sai.', load: () => import('./tong-tien.js') },
  { id: 'doi-mili-giay', title: 'Đổi ngày ra mili giây', stage: 0, kind: 'practice', summary: 'Một dãy phép nhân ngắn. Thứ tự các thừa số quyết định đúng hay sai.', load: tranSo('doi-mili-giay') },
  { id: 'dem-cap', title: 'Đếm cặp bằng nhau', stage: 0, kind: 'practice', summary: 'Dữ liệu toàn số nhỏ, nhưng đáp án thì không.', load: tranSo('dem-cap') },
  { id: 'so-sanh-phan-so', title: 'So sánh hai phân số', stage: 0, kind: 'practice', summary: 'Hai phân số lệch nhau rất ít. Chia ra số thập phân là sai.', load: tranSo('so-sanh-phan-so') },
  { id: 'tich-chia-du', title: 'Tích ba số chia lấy dư', stage: 0, kind: 'practice', summary: 'Lần này long long cũng không đủ chứa.', load: tranSo('tich-chia-du') },
  { id: 'thu-thach-0', title: 'Sửa 5 chương trình lỗi', stage: 0, kind: 'challenge', count: 5, summary: 'Năm chương trình trông ổn nhưng đều có lỗi. Tìm dòng sai rồi sửa.', load: () => import('./thu-thach-0.js') },
  { id: 'hang-rao', title: 'Hàng rào ngắn nhất', stage: 1, summary: 'Cùng một bài, ba cách làm: hàng trăm triệu năm, gần 3 giờ, hay 10 mili giây.', load: () => import('./hang-rao.js') },
  { id: 'nhieu-uoc', title: 'Số nhiều ước nhất', stage: 1, kind: 'practice', summary: 'Hai vòng lặp lồng nhau, nhưng không phải n² bước.', load: doPhucTap('nhieu-uoc') },
  { id: 'nhieu-nguyen-to', title: 'Nhiều số nguyên tố', stage: 1, kind: 'practice', summary: 'Có 1.000 câu hỏi thì số bước cũng nhân lên 1.000.', load: doPhucTap('nhieu-nguyen-to') },
  { id: 'xep-hang', title: 'Xếp hàng mua vé', stage: 1, kind: 'practice', summary: 'Một dòng code có thể giấu cả triệu bước.', load: doPhucTap('xep-hang') },
  { id: 'ghe-da-ngoi', title: 'Ghế đã ngồi', stage: 1, kind: 'practice', summary: 'Đánh dấu bằng mảng thay vì tìm lại từ đầu.', load: doPhucTap('ghe-da-ngoi') },
  { id: 'tram-trau', title: 'Trăm trâu trăm cỏ', stage: 1, summary: 'Thử hết mọi cách chia, rồi bớt dần số vòng lặp từ ba xuống một.', load: () => import('./tram-trau.js') },
  { id: 'tam-giac', title: 'Ba que thành tam giác', stage: 1, kind: 'practice', summary: 'Thử mọi bộ ba, mỗi bộ đúng một lần.', load: vetCan('tam-giac') },
  { id: 'chia-keo', title: 'Chia kẹo', stage: 1, kind: 'practice', summary: 'Thử mọi tập con: 20 gói chỉ có khoảng 1 triệu cách chia.', load: vetCan('chia-keo') },
  { id: 'tham-ban', title: 'Đường đi thăm bạn', stage: 1, kind: 'practice', summary: 'Thử mọi thứ tự, vì đi tới nhà gần nhất chưa chắc đã ngắn nhất.', load: vetCan('tham-ban') },
  { id: 'hai-den', title: 'Hai ngọn đèn', stage: 1, kind: 'practice', summary: 'Vét cạn phải biết nhảy bao xa và lúc nào thì dừng.', load: vetCan('hai-den') },
  { id: 'thu-thach-1', title: 'Đoán code nào quá giờ', stage: 1, kind: 'challenge', count: 5, verb: 'xong', summary: 'Năm chương trình đều đúng, nhưng không phải chương trình nào cũng kịp giờ.', load: () => import('./thu-thach-1.js') },
  { id: 'chieu-cao', title: 'Hai bạn cao gần bằng nhau nhất', stage: 2, summary: 'Xếp dãy trước, rồi chỉ cần so hai bạn đứng cạnh nhau.', load: () => import('./chieu-cao.js') },
  { id: 'bang-xep-hang', title: 'Bảng xếp hạng', stage: 2, kind: 'practice', summary: 'Viết hàm so sánh: điểm cao đứng trước, bằng điểm thì so tên.', load: sapXep('bang-xep-hang') },
  { id: 'chon-doi', title: 'Chọn đội đều nhau', stage: 2, kind: 'practice', summary: 'Xếp xong thì đội đều nhất là một đoạn liền nhau.', load: sapXep('chon-doi') },
  { id: 'diem-hen', title: 'Điểm hẹn', stage: 2, kind: 'practice', summary: 'Chọn chỗ gặp để tổng quãng đường ngắn nhất. Trung bình cộng không phải đáp án.', load: sapXep('diem-hen') },
  { id: 'phong-hoc', title: 'Phòng học sáng đèn', stage: 2, kind: 'practice', summary: 'Gộp các khoảng thời gian chồng lên nhau.', load: sapXep('phong-hoc') },
  { id: 'doan-con-tong-k', title: 'Đoạn con có tổng K', stage: 2, summary: 'Đếm đoạn con có tổng bằng K, với 200.000 số có cả số âm.', load: () => import('./doan-con-tong-k.js') }
];
export const lessonUrl = id => `bai-hoc.html?id=${encodeURIComponent(id)}`;

// Thẻ ghi nhớ, mỗi chủ đề một thẻ. Hiện ở cuối bài học và trong sổ dấu hiệu, sau khi học xong bài đó.
export const cards = [
  { lesson: 'dot-nong', title: 'C++ cho người đã biết Python', items: [
    ['vector a có n phần tử. Phần tử cuối là gì? a[-1] thì sao?', 'Phần tử cuối là a[n - 1]. a[-1] là truy cập ngoài mảng: C++ không có chỉ số âm.'],
    ['7 / 2 và -7 % 2 trong C++ bằng mấy?', '7 / 2 = 3, vì hai số int chia nhau thì bỏ phần lẻ. -7 % 2 = -1, trong khi Python cho 1.'],
    ['Muốn kiểm tra x nằm giữa 1 và 5, viết 1 < x < 5 được không?', 'Không. C++ so sánh từng cặp từ trái sang, nên nghĩa khác hẳn Python. Viết 1 < x && x < 5.'],
    ['int s; rồi dùng ngay s += x; thì s bắt đầu từ mấy?', 'Không biết trước được. Biến int khai báo trong hàm không tự bằng 0. Viết int s = 0;']
  ] },
  { lesson: 'thu-khoa', title: 'Vào và ra', items: [
    ['Đọc n bằng cin >> rồi đọc tên bằng getline. Thiếu gì ở giữa?', 'cin.ignore(). cin >> để lại dấu xuống dòng, và getline sẽ lấy phải một dòng rỗng.'],
    ['Không biết trước có bao nhiêu số thì đọc thế nào?', 'while (cin >> x) { ... }. Đừng dùng while (!cin.eof()), vì nó thường chạy thừa một lần.'],
    ['In số thực x với đúng 2 chữ số sau dấu chấm?', 'cout << fixed << setprecision(2) << x; Thiếu fixed thì số chữ số tính cả phần nguyên.'],
    ['Khi nào nên dùng "\\n" thay cho endl?', 'Khi in nhiều dòng. endl ép ghi ra ngay ở mỗi dòng nên chậm. Trên trang này gần như không thấy khác, nhưng ở LQDOJ hay VNOJ, in hàng trăm nghìn dòng bằng endl có thể quá giờ. Khi đọc nhiều số, thêm ios::sync_with_stdio(false); cin.tie(nullptr); ở đầu main.']
  ] },
  { lesson: 'tong-tien', title: 'Tràn số', items: [
    ['int và long long chứa được tới khoảng bao nhiêu?', 'int tới khoảng 2,1 tỷ. long long tới khoảng 9,2 tỷ tỷ, tức 9,2 × 10¹⁸.'],
    ['a và b là int, đều bằng 100.000. long long s = a * b; có tràn không?', 'Có. int nhân int được tính bằng int, rồi mới cất vào s. Sửa thành (long long)a * b.'],
    ['n là int, bằng 50.000. int s = n * (n - 1) / 2; đáp án vừa int. Có tràn không?', 'Có. Máy nhân trước, và n * (n - 1) là khoảng 2,5 tỷ. Sửa thành 1LL * n * (n - 1) / 2.'],
    ['Khi tràn số, chương trình có báo lỗi không?', 'Không. Nó chạy tiếp với một số sai, thường là số âm hoặc số trông vô lý.']
  ] },
  { lesson: 'hang-rao', title: 'Độ phức tạp', items: [
    ['n cỡ nào thì dùng được cách nào, trong khoảng 1 giây?', 'n tới 500: O(n³). Tới 10.000: O(n²). Tới 1 triệu: O(n log n). Tới 100 triệu: O(n). Lớn hơn nữa: O(√n) hoặc O(log n).'],
    ['Hai vòng lặp lồng nhau có phải luôn là O(n²)?', 'Không. Hãy cộng số lần chạy của vòng trong. Ví dụ j nhảy từng bước i thì tổng chỉ là O(n log n).'],
    ['Đo tốc độ của code có break bằng input nào?', 'Input làm break không xảy ra, hoặc xảy ra muộn nhất. Ví dụ số nguyên tố, khi code dừng ở ước đầu tiên.'],
    ['Lệnh nào trông như một bước nhưng tốn tới n bước?', 'erase và insert ở đầu vector, find trên vector, s = s + c với chuỗi dài, và sort (n log n bước).']
  ] },
  { lesson: 'tram-trau', title: 'Vét cạn', items: [
    ['n cỡ nào thì thử được mọi tập con? Mọi thứ tự?', 'Mọi tập con: n tới khoảng 20. Mọi thứ tự: n tới khoảng 9 hoặc 10. Thấy n nhỏ như vậy trong đề, hãy nghĩ tới vét cạn.'],
    ['Chọn ba vị trí khác nhau, mỗi bộ đúng một lần, thì viết vòng lặp thế nào?', 'i từ 0, j từ i + 1, k từ j + 1. Nếu cả ba đều chạy từ 0 thì mỗi bộ bị đếm 6 lần.'],
    ['Khi nào bớt được một vòng lặp?', 'Khi có điều kiện dạng "tổng bằng". Biết các biến kia thì suy ra biến cuối, rồi kiểm tra nó có nguyên và có nằm trong khoảng cho phép không.'],
    ['Dùng next_permutation mà ra thiếu trường hợp. Vì sao?', 'Vì không bắt đầu từ thứ tự nhỏ nhất. Hãy xếp tăng dần trước, rồi dùng do { ... } while (next_permutation(...)).']
  ] },
  { lesson: 'chieu-cao', title: 'Sắp xếp', items: [
    ['Khi nào nên nghĩ tới việc xếp dãy trước?', 'Khi đề hỏi về cặp gần nhau nhất, số trùng nhau, số đứng giữa, hoặc các khoảng chồng lên nhau, và thứ tự ban đầu không quan trọng.'],
    ['Vì sao xếp xong chỉ cần so hai phần tử cạnh nhau để tìm cặp gần nhất?', 'Vì nếu có phần tử đứng giữa a và c thì nó gần a không kém gì c. Cặp không cạnh nhau luôn bỏ qua được.'],
    ['Hàm so sánh của sort trả lời câu hỏi gì? Điều gì bị cấm?', 'Nó trả lời: a có phải đứng trước b không? Khi hai phần tử ngang nhau thì phải trả về false, nên không dùng <= hoặc >=.'],
    ['sort một dãy n phần tử tốn bao nhiêu bước? n tới bao nhiêu thì kịp?', 'Khoảng n log n bước. n = 200.000 chỉ cần khoảng 3,6 triệu bước, và n = 1 triệu vẫn kịp.']
  ] }
];

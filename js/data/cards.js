// Thẻ ghi nhớ, mỗi chủ đề một thẻ. Hiện ở cuối bài học và trong sổ dấu hiệu, sau khi học xong bài đó.
export const cards = [
  { lesson: 'dot-nong', title: 'C++ cho người đã biết Python', items: [
    ['vector a có n phần tử. Phần tử cuối là gì? a[-1] thì sao?', 'Phần tử cuối là a[n - 1]. a[-1] là truy cập ngoài mảng: C++ không có chỉ số âm.'],
    ['7 / 2 và -7 % 2 trong C++ bằng mấy?', '7 / 2 = 3, vì hai số int chia nhau thì bỏ phần lẻ. -7 % 2 = -1, trong khi Python cho 1.'],
    ['Muốn kiểm tra x nằm giữa 1 và 5, viết 1 < x < 5 được không?', 'Không. C++ so sánh từng cặp từ trái sang, nên nghĩa khác hẳn Python. Viết 1 < x && x < 5.'],
    ['int s; rồi dùng ngay s += x; thì s bắt đầu từ mấy?', 'Không biết trước được. Biến int khai báo trong hàm không tự bằng 0. Viết int s = 0;']
  ] },
  { lesson: 'tong-tien', title: 'Tràn số', items: [
    ['int và long long chứa được tới khoảng bao nhiêu?', 'int tới khoảng 2,1 tỷ. long long tới khoảng 9,2 tỷ tỷ, tức 9,2 × 10¹⁸.'],
    ['a và b là int, đều bằng 100.000. long long s = a * b; có tràn không?', 'Có. int nhân int được tính bằng int, rồi mới cất vào s. Sửa thành (long long)a * b.'],
    ['n là int, bằng 50.000. int s = n * (n - 1) / 2; đáp án vừa int. Có tràn không?', 'Có. Máy nhân trước, và n * (n - 1) là khoảng 2,5 tỷ. Sửa thành 1LL * n * (n - 1) / 2.'],
    ['Khi tràn số, chương trình có báo lỗi không?', 'Không. Nó chạy tiếp với một số sai, thường là số âm hoặc số trông vô lý.']
  ] }
];

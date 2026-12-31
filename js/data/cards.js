// Thẻ ghi nhớ, mỗi chủ đề một thẻ. Hiện ở cuối bài học và trong sổ dấu hiệu, sau khi học xong bài đó.
export const cards = [
  { lesson: 'tong-tien', title: 'Tràn số', items: [
    ['int và long long chứa được tới khoảng bao nhiêu?', 'int tới khoảng 2,1 tỷ. long long tới khoảng 9,2 tỷ tỷ, tức 9,2 × 10¹⁸.'],
    ['a và b là int, đều bằng 100.000. long long s = a * b; có tràn không?', 'Có. int nhân int được tính bằng int, rồi mới cất vào s. Sửa thành (long long)a * b.'],
    ['n là int, bằng 50.000. int s = n * (n - 1) / 2; đáp án vừa int. Có tràn không?', 'Có. Máy nhân trước, và n * (n - 1) là khoảng 2,5 tỷ. Sửa thành 1LL * n * (n - 1) / 2.'],
    ['Khi tràn số, chương trình có báo lỗi không?', 'Không. Nó chạy tiếp với một số sai, thường là số âm hoặc số trông vô lý.']
  ] }
];

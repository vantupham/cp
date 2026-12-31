// Danh sách bài học. Chỉ id có ở đây mới mở được bằng bai-hoc.html?id=...
// stage: chặng trong js/data/stages.js. Trong một chặng, bài đứng trước ở đây hiện trước.
export const lessons = [
  { id: 'doan-con-tong-k', title: 'Đoạn con có tổng K', stage: 2, summary: 'Đếm đoạn con có tổng bằng K, với 200.000 số có cả số âm.', load: () => import('./doan-con-tong-k.js') }
];
export const lessonUrl = id => `bai-hoc.html?id=${encodeURIComponent(id)}`;

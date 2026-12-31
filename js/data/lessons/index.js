// Danh sách bài học. Chỉ id có ở đây mới mở được bằng bai-hoc.html?id=...
// name: cách gọi bài trong sổ dấu hiệu, bỏ trống thì dùng tên bài.
export const lessons = [
  { id: 'doan-con-tong-k', title: 'Đoạn con có tổng K', name: 'bài mẫu', load: () => import('./doan-con-tong-k.js') }
];
export const lessonUrl = id => `bai-hoc.html?id=${encodeURIComponent(id)}`;

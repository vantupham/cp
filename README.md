# Nghĩ Rồi Code (bản thử)

Trang luyện tư duy lập trình thi đấu C++ cho học sinh THPT. Trang tĩnh hoàn toàn, không cần máy chủ, không cần bước build.

## Đăng lên GitHub Pages

1. Tạo repository mới trên GitHub, chọn **Public**.
2. Đưa toàn bộ nội dung thư mục này lên, sao cho `index.html` nằm ở thư mục gốc của repository.
   - Bằng lệnh:
     ```
     git init -b main
     git add .
     git commit -m "Bản thử Nghĩ Rồi Code"
     git remote add origin https://github.com/TEN-CUA-BAN/TEN-REPO.git
     git push -u origin main
     ```
   - Hoặc trên web: **Add file > Upload files**, kéo thả tất cả file và thư mục. File lớn nhất khoảng 22,5 MB, dưới mức 25 MB của cách tải lên này. File ẩn `.nojekyll` có thể bị trình duyệt bỏ sót; nếu thiếu, tạo một file trống tên đó.
3. Vào **Settings > Pages**, mục **Source** chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`, bấm **Save**.
4. Đợi vài phút rồi mở `https://TEN-CUA-BAN.github.io/TEN-REPO/`.

## Xem thử trên máy

Bấm đúp vào `index.html` sẽ không chạy. Trong thư mục này, gõ `python3 -m http.server 8000` rồi mở http://localhost:8000.

## Sửa nội dung

| Muốn sửa | File |
|---|---|
| Các màn Bẻ Code | `js/data/levels.js` |
| Đề, câu hỏi, test, lời giải của một bài | `js/data/lessons/<id>.js` |
| Bài luyện của từng chủ đề | `js/data/lessons/luyen-*.js` |
| Bảng đối chiếu Python và C++ | `js/reference.js` |
| Thẻ ghi nhớ | `js/data/cards.js` |
| Danh sách bài, chặng của từng bài (`stage`) | `js/data/lessons/index.js` |
| Tên các chặng | `js/data/stages.js` |
| Khung bài học và bài luyện | `js/lesson.js` |
| Màu sắc, phông chữ | `css/style.css` |

Thêm một màn: chép một mục trong `levels`, sửa `cpp` (code sai hiển thị), `wrong` (bản JS chạy y hệt) và `right` (đáp án đúng). Thêm bộ sinh input và vét cạn tương ứng vào `tests/kiem-tra.mjs`, rồi chạy `node tests/kiem-tra.mjs` (cần Node và g++).

## Chuyển tiến độ sang máy khác

Ở trang chủ, mục **Sổ dấu hiệu**: bấm **Tải tiến độ về máy**, chép file sang máy mới rồi bấm **Nhập từ file**. Nhập file sẽ thay toàn bộ tiến độ đang có ở máy mới, và có nút hoàn tác. File chứa code và ghi chú của học sinh.

## Kiểm tra trước khi đăng

Cần Node và g++. Học sinh không cần cài gì, phần này chỉ dành cho người sửa trang.

```
npm install                                        # lần đầu
npx playwright install chromium webkit firefox     # lần đầu, vài trăm MB
npm test                # nội dung thuật toán và Chromium, khoảng nửa phút
npm run test:tat-ca     # thêm WebKit (nhân của Safari) và Firefox
```

## Phiếu quan sát khi cho 5 đến 10 học sinh dùng thử

Trang không thu thập dữ liệu, nên hãy ngồi cạnh và ghi lại:

- Mất bao lâu để bẻ được màn 1? Có cần gợi ý không?
- Dừng lại ở cửa nào? Các em nói gì lúc đó?
- Lần tải trình biên dịch mất bao lâu, trên máy và mạng nào?
- Có xong bài mẫu không? (mục tiêu: ít nhất 70%)
- Có tự mở lại trong tuần không? (mục tiêu: ít nhất một nửa)
- Trước và sau khi học: đưa 5 đề ngắn, chỉ hỏi "chọn thuật toán nào, vì sao".

## Giới hạn đã biết

- Lần chạy C++ đầu tiên tải khoảng 27 MB. GitHub Pages có mức mềm 100 GB mỗi tháng, tương đương khoảng 3.700 lượt tải lần đầu.
- Giới hạn 3 giây tính trên máy của học sinh, nên máy yếu có thể bị quá giờ sớm hơn.
- Không hỗ trợ `try/throw`, `long` có 32 bit (dùng `long long`), và chỉ có libc++, không có `__gnu_pbds`.
- Cần trình duyệt mới: Chrome, Edge, Firefox bản gần đây hoặc Safari 16.4 trở lên.
- Học sinh có thể đọc được test trong mã nguồn. Đây là trang luyện tập, không dùng để thi.

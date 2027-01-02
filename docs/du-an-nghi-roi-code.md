# Nghĩ Rồi Code: tài liệu dự án

Cập nhật: 31/12/2026. Trạng thái: **bản thử đã xong, chưa cho học sinh dùng thử**.

## 1. Mục tiêu

Trang web tĩnh giúp học sinh THPT Việt Nam làm quen và luyện lập trình thi đấu bằng C++, đăng trên GitHub Pages.

**Điểm khác biệt:** đây là phòng tập tư duy, không phải kho bài. Trang dạy phần từ lúc đọc đề đến lúc biết phải viết gì. Học xong một chủ đề, học sinh sang LQDOJ, VNOJ, CSES để luyện thêm số lượng.

**Không làm:** bảng xếp hạng, đăng nhập, kho hàng nghìn bài, tổ chức thi chính thức.

## 2. Nguyên tắc bắt buộc

1. **Trang tĩnh hoàn toàn.** Không máy chủ, không API chấm bài bên ngoài.
2. **Không cần bước build.** HTML, CSS, JS thuần (ES modules). Đưa lên GitHub là chạy.
3. **Không thu thập dữ liệu học sinh.** Tiến độ chỉ nằm trong `localStorage`.
4. **Đường dẫn tương đối.** Trang chạy ở `ten.github.io/ten-repo/`, nên không dùng đường dẫn bắt đầu bằng `/`.
5. **Nghĩ trước, code sau.** Tính năng mới phải bắt học sinh dự đoán hoặc chứng minh, không chỉ đọc.
6. **Mọi nội dung thuật toán phải qua kiểm tra tự động** (mục 8) trước khi đăng.
7. **Đề bài tự soạn**, không chép từ trang khác.
8. Trình biên dịch nặng khoảng 27 MB: chỉ tải khi học sinh bấm chạy, không tải sẵn.

## 3. Đã có gì

| Phần | Nội dung | Trạng thái |
|---|---|---|
| Trang chủ | 15 màn Bẻ Code (hiện 3 màn một lúc), giới thiệu 5 cửa, sổ dấu hiệu | Xong |
| Bài mẫu | "Đoạn con có tổng K", đủ 5 cửa | Xong |
| Chạy C++ | Clang trong trình duyệt, chấm theo subtask | Xong |
| Chẩn đoán lỗi | Quá giờ, tràn số, lỗi chạy, lỗi cú pháp bằng tiếng Việt | Xong |
| Hồ sơ tư duy, thử thách mỗi ngày | | Chưa làm |
| Xuất/nhập tiến độ | Tải file JSON, nhập ở máy khác, hoàn tác | Xong |
| Danh sách bài | Theo chặng, có trạng thái và bài nên làm tiếp | Xong |
| Nội dung chặng 0 đến 7 | Xong cả ba chủ đề của chặng 0: C++ tối thiểu, vào/ra, tràn số. Đã có thử thách cuối chặng 0. Chặng 1 xong độ phức tạp, vét cạn và thử thách cuối chặng. Chặng 2 xong sắp xếp, có sẵn 1 bài học về tổng tiền tố. Có sẵn 2 màn Bẻ Code ở chặng 4 | Đang làm |

**5 cửa:** Hiểu đề, Đọc giới hạn, Chọn hướng, Viết code, Nhìn lại. Cửa sau mở khi qua cửa trước. Nút ở cửa 4 đang khóa cho phép vào thẳng phần viết code.

**Bẻ Code:** trang đưa một chương trình sai, học sinh nhập input làm nó ra kết quả sai. Bẻ được thì xem lý do, cách sửa, và nhận một dấu hiệu vào sổ.

## 4. Cấu trúc mã nguồn

```
index.html               Trang chủ
danh-sach.html           Danh sách bài theo chặng
bai-hoc.html             Trang bài học, mở bằng ?id=<id>
bai-mau.html             Chuyển hướng link cũ sang bài mẫu
css/style.css            Giao diện; css/fonts.css khai báo phông
js/home.js               Trang chủ: tab các màn, sổ dấu hiệu
js/lesson.js             Khung bài học: gate1() đến gate5(); khung bài luyện: step1(), step2()
js/judge.js              Ô viết code, chạy thử, chấm điểm, chẩn đoán
js/challenge.js          Khung thử thách cuối chặng: chạy thử, chỉ ra dòng lỗi, sửa; hoặc đoán quá giờ, chạy thật, sửa nếu chậm
js/compare.js            So output với đáp án, tìm dòng lệch đầu tiên
js/card.js               Hiện thẻ ghi nhớ
js/reference.js          Bảng đối chiếu Python và C++
js/widgets/              Phần tương tác: pick-segments, race, prefix-scope, fill-in, int-ruler, cast-steps, pick-run, trace (chạy từng dòng, dùng được cho mọi bài duyệt một dãy), reader (xem từng lệnh đọc lấy ký tự nào), growth (đoán số bước tăng thế nào khi n gấp đôi), cases (kiểu vét cạn nào còn kịp với n này), near (tìm cặp gần nhau nhất; xem ai đứng giữa hai phần tử)
js/list.js               Danh sách bài
js/next.js               Bài nên làm tiếp, chữ trạng thái; dùng chung cho 3 trang
js/break.js              Trò Bẻ Code, dùng chung cho mọi màn
js/runner.js             compile(), run(), explainCrash(), readErrors()
js/store.js              Đọc, ghi localStorage
js/backup.js             Tạo và kiểm tra file tiến độ khi xuất, nhập
js/dom.js                h() tạo phần tử, codeBlock() tô màu code tĩnh, fmt(), calm()
js/data/levels.js        Dữ liệu các màn Bẻ Code
js/data/cards.js         Thẻ ghi nhớ, mỗi chủ đề một thẻ
js/data/practice.js      Khung code và hàm sinh test dùng chung cho bài luyện
js/data/random.js        Số ngẫu nhiên có hạt giống để sinh test
js/data/stages.js        8 chặng: id, title, topics
js/data/input.js         nums(), list(): đọc dãy số học sinh nhập
js/data/lessons/index.js Danh sách bài học
js/data/lessons/<id>.js  Đề, câu hỏi, test, lời giải của một bài
js/workers/compile.worker.js   Biên dịch C++ sang WebAssembly
js/workers/run.worker.js       Chạy chương trình với một input
vendor/clang/            Trình biên dịch (đã nén)
vendor/editor.js         CodeMirror 6 đã đóng gói
vendor/licenses/         Giấy phép của phần bên thứ ba
fonts/                   Phông tự lưu trữ
tests/kiem-tra.mjs       Kiểm tra nội dung thuật toán
tests/trinh-duyet/       Kiểm tra trong trình duyệt bằng Playwright
tests/may-chu.mjs        Máy chủ cho test, đặt trang ở /cp/ như GitHub Pages
playwright.config.mjs    Cấu hình Playwright
package.json             Chỉ dùng để kiểm tra, trang không cần build
.nojekyll                Tắt Jekyll trên GitHub Pages, giữ lại file này
```

## 5. Chạy trên máy

```
python3 -m http.server 8000     # mở http://localhost:8000
node tests/kiem-tra.mjs         # cần Node và g++
npm test                        # thêm kiểm tra trên Chromium, cần npm install trước
npm run test:tat-ca             # thêm WebKit và Firefox
```

Mở thẳng `index.html` bằng cách bấm đúp sẽ không chạy, vì trình duyệt chặn module và worker từ `file://`.

## 6. Trình biên dịch C++ hoạt động ra sao

- Dùng gói npm `@yowasp/clang` 22.0.0-git20695-13. `llvm.core.wasm` và `llvm-resources.tar` được nén gzip, đổi đuôi thành `.bin`.
- `compile.worker.js` thay `self.fetch` để giải nén hai file này khi tải, rồi giữ bản nén trong Cache API. Khi đổi phiên bản, phải đổi tên hằng `CACHE`.
- File lớn nhất khoảng 22,5 MB. Giữ mỗi file dưới 25 MB để tải lên được qua giao diện web của GitHub.
- `bits/stdc++.h` là file ảo do worker tạo (hằng `BITS`), không phải bản đầy đủ của GCC.
- Cờ biên dịch: `-O1 -std=c++17 -fno-exceptions`, libc++ có bật kiểm tra phạm vi, stack 16 MB, bộ nhớ tối đa 256 MB.
- Mỗi test chạy trong một worker mới. Quá 3 giây thì luồng chính tắt worker, nên lặp vô hạn không làm treo trang.
- Mỗi test cũng biên dịch lại module WebAssembly từ `wasm`. Đừng dùng chung một module cho nhiều test: WebKit có lúc chạy chậm hơn khoảng 10 lần, làm code đúng bị báo quá giờ.
- Không dùng `SharedArrayBuffer`, vì GitHub Pages không cho đặt header COOP/COEP.
- So output: bỏ qua dấu cách cuối dòng và dòng trống ở đầu, cuối. Sai chỗ xuống dòng vẫn tính là sai, và có lời báo riêng.
- Trên trang này `endl` và `"\n"` nhanh gần như nhau (đo 200.000 dòng: khoảng 350 và 340 ms), nên không ra bài bắt lỗi `endl`.
- Máy chạy vòng lặp đơn giản nhanh hơn mốc "100 triệu bước mỗi giây" tới hơn 10 lần. Bài chấm theo tốc độ phải có cách chậm cần ít nhất 15 giây và lời giải mẫu dưới 0,3 giây, đo trong trình duyệt. Nên cho input ngắn: đọc 1 triệu số bằng `cin` đã mất khoảng 1 giây.
- Trình biên dịch có thể rút vòng lặp chỉ đếm bước thành công thức, nên bài "mô phỏng vòng lặp đếm" không phân biệt được nhanh và chậm.
- `int` tràn trong điều kiện lặp như `a * a <= S` có khi vẫn cho kết quả đúng. Đặt `recheck` (số thứ tự test) trong `problem` để dò lại tràn số sau khi được 100 điểm; trang chỉ cảnh báo, không trừ điểm.
- Cảnh báo của trình biên dịch chỉ hiện khi có lời dịch trong `WARNINGS` (`js/runner.js`). So sánh nối tiếp kiểu `1 < x < 5` là lỗi biên dịch ở bản Clang này.
- `cin` đọc số quá lớn vào `int` thì ra 2147483647 và bản dò không thấy. Khi test sai có số vượt `int`, trang nhắc kiểm tra biến đọc input.
- Khi một test ra kết quả sai, trang biên dịch lại với chế độ dò tràn số. Nếu bản đó dừng giữa chừng, trang báo "Tràn số". Code cố ý để tràn `int` có dấu, ví dụ hash, có thể bị báo nhầm.

**Giới hạn đã biết**
- Không có `try/throw` và `__gnu_pbds`. `long` chỉ 32 bit, cần dùng `long long`.
- Thời gian tính trên máy học sinh, máy yếu có thể quá giờ sớm hơn.
- Test nằm trong mã nguồn nên học sinh đọc được. Chấp nhận, vì đây là trang luyện.
- GitHub Pages có mức mềm 100 GB mỗi tháng, đủ khoảng 3.700 lượt tải lần đầu.

**Tạo lại phần vendor** (làm ở thư mục tạm, ngoài repository)

```
npm i @yowasp/clang@22.0.0-git20695-13 esbuild codemirror @codemirror/view \
  @codemirror/commands @codemirror/lang-cpp @codemirror/language @lezer/highlight
G=node_modules/@yowasp/clang/gen; V=/duong-dan/repo/vendor
gzip -9 -n -c $G/llvm.core.wasm     > $V/clang/llvm.core.wasm.bin
gzip -9 -n -c $G/llvm-resources.tar > $V/clang/llvm-resources.tar.bin
cp $G/bundle.js $G/llvm.core[234].wasm $V/clang/
npx esbuild cm.js --bundle --minify --format=esm --outfile=$V/editor.js
```

`cm.js` chưa nằm trong repository. File này phải export `createEditor(parent, doc, onChange)`, trả về `{get(), set(s), focus()}`. Khi cần sửa ô soạn code, hãy viết lại nó và lưu ở `tools/cm.js`.

## 7. Định dạng dữ liệu

### Một màn Bẻ Code (`js/data/levels.js`)

| Trường | Ý nghĩa |
|---|---|
| `id`, `title`, `tag` | Mã không dấu, tên, chủ đề |
| `stage` | Chặng trong `stages.js` |
| `task`, `rules` | Đề bài, giới hạn input |
| `fields` | Các ô nhập: `key`, `label`, `value` (mặc định), `small`, `lines` |
| `parse(f)` | Đọc ô nhập, trả về input đã kiểm tra hoặc `{error}` bằng tiếng Việt |
| `cpp` | Code sai hiển thị, không gồm `#include` và `main` |
| `wrong(p)` | Bản JS cho kết quả **y hệt** `cpp` |
| `right(p)` | Đáp án đúng |
| `stdin(p)` | Input dạng văn bản, để kiểm tra với `cpp` |
| `size(p)`, `unit`, `par` | Độ lớn phản ví dụ, đơn vị, mức nhỏ nhất có thể |
| `hints` | Gợi ý, từ mơ hồ đến gần như lộ đáp án |
| `why`, `fix`, `sign` | Vì sao sai, cách sửa, dấu hiệu ghi vào sổ |
| `amount(s)` | Tùy chọn: cách viết độ lớn, thay cho số kèm `unit`, ví dụ `S = 4` |
| `detail(p)`, `timeline(p)` | Tùy chọn: giải thích thêm, hình dòng thời gian |

Input mặc định phải làm code sai chạy **đúng**, để học sinh thấy nó trông ổn.

### Một bài học (`js/data/lessons/<id>.js`, export `lesson`)

| Trường | Ý nghĩa |
|---|---|
| `id`, `title` | Phải khớp với `index.js` |
| `statement` | Đề bài dạng HTML |
| `problem` | `makeTests()`, `subtasks`, `sample`, `starter`, `solution`; `describe(t)` mô tả test khi báo sai. Tùy chọn: `size(t)` là n của test, `slowHint`, `overflowHint`, `selfRead` khi học sinh tự đọc input, `revisit: { score, gate, text }` để hiện nút xem lại một cửa khi được đúng số điểm đó, và `ok(t)` trong mỗi subtask để kiểm tra ràng buộc |
| `understand` | Cửa 1: `widget`, `params`, `after` (lời kết) |
| `limits` | Cửa 2: `intro`, `widget`, `params`, `questions` |
| `approach` | Cửa 3: `question`, `why` (`title`, `text`; tùy chọn `steps` là các bước biến đổi `[công thức, giải thích]`, `after`, `lab`), `widget`, `params` |
| `tips` | Gợi ý ở cửa 4 |
| `review` | Cửa 5: `level` (một màn Bẻ Code), `question` |

Câu hỏi có dạng `{ q, options: [[nhãn, đúng?, giải thích], ...] }`. Widget là hàm `(box, params, done)`; chỉ widget ở cửa 1 cần gọi `done()`.

### Một bài luyện

Trong `index.js` có `kind: 'practice'`. Dữ liệu gồm `id`, `title`, `statement`, `problem`, `tips` như bài học, thêm `predict` (câu đoán trước, dạng `{ q, options }`) và `after` (lời kết khi được 100 điểm). Các bài luyện của một chủ đề nằm chung một file, ví dụ `luyen-tran-so.js`. Thêm `reference: 'python'` (cả ở bài học) để hiện bảng đối chiếu Python và C++. Tiến độ dùng chung cấu trúc với bài học: `gate` 1 hoặc 2, `done` khi được 100 điểm.

### Một thử thách

Trong `index.js` có `kind: 'challenge'` và `count` (số chương trình); `id` có dạng `thu-thach-<chặng>`. Dữ liệu gồm `id`, `title`, `statement`, `after` và `programs`. Mỗi chương trình có:
- `title`, `statement`, `problem`, `tips` như bài luyện. `problem.starter` là code sai, `problem.solution` chỉ đổi đúng một dòng cho mỗi lỗi.
- `bugs`: mỗi lỗi gồm `at` (các dòng được tính là chỉ đúng) và `why`.
- `innocent`: lời giải thích cho từng dòng không sai. Thiếu dòng nào thì `kiem-tra.mjs` báo.
- `sign`, `back` (link về bài liên quan).

Trang chỉ báo test sai, không nói nguyên nhân (`quiet` trong `judge.js`). Tiến độ của từng chương trình lưu như một bài riêng, khóa `thu-thach-0-1` đến `thu-thach-0-5`: `gate` 2 khi đã chỉ đúng dòng lỗi, `done` khi được 100 điểm. Mục `thu-thach-0` có `done` khi xong cả 5.

**Thử thách đoán quá giờ** (`thu-thach-1`): mọi chương trình đều cho kết quả đúng. Trong `index.js` thêm `verb: 'xong'`. Mỗi chương trình có thêm:
- `guess`: `steps` là các mức số bước `[nhãn, đúng?, giải thích]`, `why` là kết luận sau khi chạy.
- `problem.heavy`: số thứ tự test lớn dùng để chạy thật sau khi đoán.
- Có `bugs` là chương trình chậm: `at` là dòng tốn thời gian nhất, code gốc phải được 40 điểm. Không có `bugs` là chương trình kịp giờ: `solution` trùng `starter`, đoán xong là `done`.

Tiến độ của từng chương trình có thêm `first`: lần đoán đầu đúng cả số bước lẫn kết luận hay không. Đoán sai vẫn đi tiếp được.

### Thẻ ghi nhớ (`js/data/cards.js`)

`{ lesson, title, items: [[câu hỏi, đáp án], ...] }`. Hiện ở cuối bài `lesson` và trong sổ dấu hiệu sau khi học xong.

**Đáp án vượt 2^53** thì tính bằng `BigInt` trong JS, nếu không đáp án sẽ sai.

**Thêm một bài:** tạo file trên, thêm một dòng vào `index.js` (`id`, `title`, `stage`, `summary`, `load`), rồi thêm vét cạn vào `slowLesson`, cùng `gen` và `brute` của màn Bẻ Code vào `tests/kiem-tra.mjs`.

**Bài nên làm tiếp** (`js/next.js`): bài đang học dở đầu tiên theo chặng, rồi tới bài chưa học đầu tiên. Không khóa bài nào. Chặng chưa có nội dung tự gom vào dòng "Đang soạn".

Link `index.html?man=<id>` mở thẳng một màn Bẻ Code.

### Tiến độ (`localStorage`, khóa `nghi-roi-code-v2`)

```
{ broken: { [idMan]: { size, sign, title } },
  lessons: { [idBai]: { gate: 1..5, code, note, done, first? } } }
```

Chưa có `v2` thì `store.js` đọc `v1` và chuyển vào bài `doan-con-tong-k`. Khóa `v1` được giữ làm bản dự phòng, nút xóa tiến độ xóa mọi khóa.

`rev` (tùy chọn) đổi mỗi khi toàn bộ tiến độ bị thay do nhập file hoặc hoàn tác. Các tab đang mở nghe sự kiện `storage`: tab bài học tự mở lại khi `rev` đổi, để code cũ không ghi đè dữ liệu vừa nhập.

### File tiến độ (`js/backup.js`)

```
{ app: "nghi-roi-code", version: 2, exportedAt, data: { broken, lessons } }
```

Nhập file sẽ **thay toàn bộ** tiến độ. Bản trước đó nằm ở khóa `nghi-roi-code-truoc-khi-nhap` để hoàn tác một lần. File sai định dạng, lớn hơn 1 MB hoặc từ phiên bản mới hơn bị từ chối, dữ liệu cũ giữ nguyên. Khi đổi cấu trúc tiến độ, tăng `VERSION` và viết phần chuyển đổi từ file cũ.

## 8. Kiểm tra

`tests/kiem-tra.mjs` làm ba việc:
1. Biên dịch `cpp` của từng màn bằng g++, so với `wrong()` trên input ngẫu nhiên.
2. Kiểm tra mỗi test đúng ràng buộc của subtask, và so `right()` và lời giải bài mẫu với vét cạn.
3. Xác nhận `par` đúng là phản ví dụ nhỏ nhất tìm được, và input mặc định không làm lộ lỗi.

Mỗi màn mới cần thêm bộ sinh input vào `gen` và vét cạn vào `brute`. Mỗi bài mới cần thêm vét cạn vào `slowLesson`.

Máy không có `bits/stdc++.h` (macOS) thì script tự tạo bản thay thế trong thư mục tạm.

**Kết quả đã đo trong Chrome, dùng làm mốc so sánh**

| Bài nộp | Kết quả cần có |
|---|---|
| Lời giải mẫu | 100 điểm |
| Tổng tiền tố nhưng `int ans` | 80 điểm, báo tràn số |
| Duyệt mọi đoạn O(n²) | 60 điểm, báo quá giờ |
| Hai con trỏ | 20 điểm, đưa phản ví dụ `1 -1 1` |
| Truy cập ngoài mảng | 0 điểm, báo lỗi chạy |
| Thiếu dấu `;` | Báo đúng dòng, bằng tiếng Việt |
| Lặp vô hạn | Dừng sau 3 giây |

Bảng này được kiểm tra tự động trong `tests/trinh-duyet/cham-bai.spec.mjs`, đạt trên Chromium, WebKit và Firefox của Playwright. **Chưa thử:** Safari thật, điện thoại thật, GitHub Pages thật.

**Kiểm tra trình duyệt** (`tests/trinh-duyet/`):
- `cham-bai`: bảng trên. `bai-hoc`: đi hết 5 cửa, `id` sai, link cũ. `tien-do`: chuyển v1 sang v2, dữ liệu hỏng, xóa tiến độ. `trang-chu`: bẻ mọi màn. `xuat-nhap`: xuất, nhập, file hỏng, hoàn tác, hai tab. `danh-sach`: chặng, trạng thái, bài tiếp theo (dùng danh sách giả nhiều bài). `tran-so`, `luyen-tap`: bài học, bài luyện và thẻ ghi nhớ của chủ đề tràn số, và bài luyện của mọi chủ đề. `cpp-toi-thieu`: bài "Đợt nóng dài nhất". `vao-ra`: bài "Thủ khoa của lớp" và cách báo sai với output nhiều dòng. `do-phuc-tap`: bài "Hàng rào ngắn nhất". `vet-can`: bài "Trăm trâu trăm cỏ". `sap-xep`: bài "Hai bạn cao gần bằng nhau nhất". `thu-thach`, `thu-thach-1`: thử thách cuối chặng 0 và 1. `canh-bao`: cảnh báo cho người mới. Cách viết sai của bài luyện chỉ chạy trên Chromium, vì điểm không phụ thuộc trình duyệt.
- Test nào cũng hỏng nếu trang có lỗi JavaScript, thiếu file, hoặc gọi ra ngoài.
- Màn Bẻ Code mới cần thêm phản ví dụ nhỏ nhất vào `PHA` trong `trang-chu.spec.mjs`.
- Chạy 3 luồng và không tự chạy lại. Máy đang bận có thể gây quá giờ giả.

## 9. Giao diện và giọng văn

- **Ý tưởng:** vở ô ly, mực tím, lời phê bút đỏ, bảng xanh cho code.
- **Màu:** tím `#3D2A8C`, chữ `#221B47`, đỏ `#C01530`, vàng `#FFE45C`, bảng xanh `#1E463B`. Khai báo ở `:root` trong `style.css`.
- **Phông:** Bricolage Grotesque cho tiêu đề, Be Vietnam Pro cho nội dung, JetBrains Mono cho code, Pangolin chỉ cho lời phê. Phông mới phải thử với "Bẻ, Đủ, được, chứng".
- **Tắt ligature trong code**, để `!=` và `<<` hiện đúng từng ký tự.
- Xưng "bạn", câu ngắn. Thông báo sai phải nói rõ sai ở đâu và làm gì tiếp, không chê.
- Vừa màn hình 375 px, dùng được bằng bàn phím, tôn trọng `prefers-reduced-motion`.

## 10. Việc tiếp theo

### Bước 0. Dùng thử với 5 đến 10 học sinh
Phiếu quan sát nằm trong `README.md`. Nên làm trước khi viết thêm nhiều nội dung. Ngưỡng đề xuất để đi tiếp:
- ít nhất 70% hoàn thành bài mẫu;
- ít nhất một nửa tự quay lại trong tuần;
- điểm bài kiểm tra "chọn thuật toán" tăng so với trước khi học.

### Giai đoạn A. Nền tảng cho nhiều bài
- [x] **A1. Tách bài học khỏi mã.** Chuyển nội dung 5 cửa sang `js/data/lessons/<id>.js` và mở bằng `bai-hoc.html?id=...`. Lưu tiến độ theo từng bài, chuyển dữ liệu từ khóa `v1` sang `v2`. *Xong khi:* bài mẫu chạy như cũ và bảng ở mục 8 không đổi.
- [x] **A2. Kiểm tra trình duyệt tự động** bằng Playwright, lưu trong `tests/`, bao phủ bảng ở mục 8.
- [x] **A3. Xuất và nhập tiến độ** bằng file JSON. *Xong khi:* chuyển được tiến độ sang trình duyệt khác, file hỏng không làm mất dữ liệu cũ.
- [x] **A4. Trang danh sách bài** theo chặng, hiện bài đã xong và bài nên làm tiếp.

### Giai đoạn B. Bản đầu: chặng 0 đến 2
Mỗi chủ đề gồm 1 bài học tương tác, 4 bài luyện, 2 màn Bẻ Code, 1 thẻ ghi nhớ.

| Chặng | Chủ đề | Thử thách cuối chặng |
|---|---|---|
| 0. Khởi động | C++ tối thiểu, vào/ra, tràn số | Sửa 5 chương trình lỗi |
| 1. Đo lường | Độ phức tạp, vét cạn | Đoán code nào quá giờ |
| 2. Dãy số | Sắp xếp, tổng tiền tố, hai con trỏ | Bẻ 3 lời giải sai |

- [ ] **B1.** Nội dung chặng 0, 1, 2. Làm từng chủ đề một, duyệt nội dung rồi mới sang chủ đề sau.
  - [x] Chặng 0: C++ tối thiểu (học sinh đã biết Python cơ bản)
  - [x] Chặng 0: vào/ra (chưa có đọc ghi file, để sang chặng 7)
  - [x] Chặng 0: tràn số
  - [x] Chặng 1: độ phức tạp
  - [x] Chặng 1: vét cạn (bằng vòng lặp, bit và `next_permutation`; đệ quy quay lui để ở chặng 4)
  - [x] Chặng 2: sắp xếp (gọi `sort` và viết hàm so sánh, không bắt tự viết thuật toán sắp xếp)
  - [ ] Chặng 2: tổng tiền tố (đã có 1 bài học); hai con trỏ
  - [x] Thử thách cuối chặng 0
  - [x] Thử thách cuối chặng 1
  - [ ] Thử thách cuối chặng 2
  - [x] Trang chủ chỉ hiện 3 màn, ưu tiên màn chưa bẻ
- [ ] **B2. Hồ sơ tư duy:** 6 kỹ năng là đọc đề, ước lượng, chọn thuật toán, cài đặt, trường hợp biên, gỡ lỗi. Gắn mỗi câu hỏi với một kỹ năng, tính theo số lần đúng ngay lần đầu, gợi ý bài theo kỹ năng yếu nhất. Chưa đủ dữ liệu thì nói rõ, không vẽ điểm giả.
- [ ] **B3. Thử thách mỗi ngày:** một câu 5 phút, chọn theo ngày nên cả lớp gặp cùng một câu. Nghỉ một ngày không mất hết chuỗi.

### Giai đoạn C. Mở rộng

| Chặng | Chủ đề | Thử thách cuối chặng |
|---|---|---|
| 3. Tìm kiếm | Nhị phân, nhị phân đáp án | Tự chứng minh tính đơn điệu |
| 4. Lựa chọn | Tham lam, quay lui | Tìm phản ví dụ cho tham lam |
| 5. Quy hoạch động | Trạng thái, chuyển, truy vết | Tự thiết kế trạng thái |
| 6. Đồ thị | BFS, DFS, Dijkstra, DSU | Biến đề lời văn thành đồ thị |
| 7. Phòng thi | Đề tổng hợp có subtask | Thi 150 phút, xem báo cáo |

- [ ] **C1.** Nếu lượt truy cập tăng, chuyển `vendor/clang` sang CDN riêng.
- [ ] **C2.** Hướng dẫn để thầy cô đóng góp bài.

## 11. Quyết định đã chốt

| Quyết định | Lý do |
|---|---|
| HTML/JS thuần, bỏ Astro | Không cần build, dễ đăng và dễ sửa. Xem lại nếu số trang tăng nhiều |
| Tự lưu Clang, không gọi API chấm bài | API công khai của Piston đã giới hạn từ 15/2/2026 |
| Bẻ Code chạy bằng JS, không biên dịch | Vào chơi ngay, không phải tải 27 MB |
| Widget của bài viết riêng, chưa làm bộ "xem từng bước" tổng quát | Mới có một bài, chưa rõ các bài sau cần gì |
| Playwright chỉ là công cụ kiểm tra, chạy trên máy, chưa dùng GitHub Actions | Trang vẫn không cần build. Xem lại khi có nhiều người cùng sửa |
| Nhập file thì thay toàn bộ, có hoàn tác, không gộp | Gộp sẽ phải tự bỏ một bản code khi hai máy khác nhau |
| Thử thách không nói nguyên nhân lỗi, phải chỉ đúng dòng lỗi mới được sửa, xong khi đủ 5/5 | Giống lúc đi thi, tránh sửa mò. Đã có gợi ý 3 mức và chặng sau không bị khóa |
| Thử thách chặng 1 có 2 chương trình kịp giờ, đoán sai vẫn đi tiếp, chương trình chậm phải sửa | Nếu chương trình nào cũng chậm thì không cần nghĩ. Đoán để học, sửa để luyện |
| Đăng bằng nhánh `main`, thư mục gốc | Ít bước nhất, không cần GitHub Actions |

**Lưu ý:** với cách đăng này, file trong `docs/` cũng truy cập được công khai. Không ghi thông tin riêng của học sinh vào đây.

## 12. Khi làm việc với Claude Code

- Đọc file này trước. Nếu mã nguồn khác tài liệu, tin mã nguồn rồi cập nhật tài liệu.
- Mỗi lần làm một việc trong mục 10. Giai đoạn A đã xong.
- Sau khi sửa `js/data/`, chạy `node tests/kiem-tra.mjs`.
- Sau khi sửa phần chấm bài hoặc giao diện, chạy `npm test`. Trước khi đăng, chạy `npm run test:tat-ca`.
- Không sửa tay file trong `vendor/`.
- Xong việc thì đánh dấu ở mục 10 và ghi quyết định mới vào mục 11.

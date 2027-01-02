// Bài luyện: lời giải mẫu chạy trên mọi trình duyệt. Các cách viết sai chỉ cần Chromium, vì điểm không phụ thuộc trình duyệt.
import { test, expect, datTienDo, doc, baiV2, nop, V2 } from './chung.mjs';
import { practices as tranSo } from '../../js/data/lessons/luyen-tran-so.js';
import { practices as cpp } from '../../js/data/lessons/luyen-cpp.js';
import { practices as vaoRa } from '../../js/data/lessons/luyen-vao-ra.js';
import { practices as phucTap } from '../../js/data/lessons/luyen-do-phuc-tap.js';
import { practices as vetCan } from '../../js/data/lessons/luyen-vet-can.js';
import { practices as sapXep } from '../../js/data/lessons/luyen-sap-xep.js';
const practices = { ...cpp, ...vaoRa, ...tranSo, ...phucTap, ...vetCan, ...sapXep };
const viet = (id, code) => { const s = practices[id].problem.starter, r = s.replace(/ {4,8}\/\/ (Viết phần của bạn ở đây|Nếu x là số nguyên tố thì tăng dem)\n/, () => `    ${code}\n`); if (r === s) throw new Error('Không thấy chỗ viết code'); return r; };
const kq = page => page.locator('#cua-2 .result');
async function cham(page, id, code, diem) {
  await datTienDo(page, baiV2(2, code, id));
  await page.goto('bai-hoc.html?id=' + id);
  await nop(page).click();
  await expect(kq(page).locator('> .remark')).toHaveText(diem === 100 ? '100 điểm. Trọn vẹn!' : `${diem} điểm.`, { timeout: 45_000 });
  await expect(nop(page)).toBeEnabled({ timeout: 20_000 });
}
for (const [id, { problem, after }] of Object.entries(practices))
  test(`${id}: lời giải mẫu 100 điểm`, async ({ page }) => {
    await cham(page, id, problem.solution, 100);
    await expect(page.locator('#cua-2')).toContainText(after);
    expect((await doc(page, V2)).lessons[id].done).toBe(true);
  });

const cheo = (kieu, l, r) => `${kieu} x = ${l}, y = ${r}; cout << (x < y ? "<" : x > y ? ">" : "=");`;
const kiem = (dk, dau = 'ok = false') => `bool ok = true; for (int i = 0; i < n; i++) if (${dk}) ${dau}; cout << (ok ? "YES" : "NO");`;
const capS = j => `int dem = 0; for (int i = 0; i < n; i++) for (int j = ${j}; j < n; j++) if (a[i] + a[j] == S) dem++; cout << dem;`;
const nhietDo = (truoc, trong, cuoi) => `int t; cin >> t; ${truoc} while (t--) { int n; cin >> n; ${trong} for (int i = 0; i < n; i++) { int x; cin >> x; a = max(a, x); b = min(b, x); } cout << a - b${cuoi}; }`;
const diemTB = ra => `int n; cin >> n; int tong = 0; for (int i = 0; i < n; i++) { int x; cin >> x; tong += x; } ${ra}`;
const quy = than => `int q; cin >> q; int quy = 0; while (q--) { ${than} }`;
const nt = dk => `bool ok = x > 1; for (int i = 2; ${dk}; i++) if (x % i == 0) { ok = false; break; } if (ok) dem++;`;
const uoc = (dk, cong, hon = '>') => `int b = 0, r = 0; for (int x = 1; x <= n; x++) { int d = 0; for (int i = 1; ${dk}; i++) if (x % i == 0) d += ${cong}; if (d ${hon} b) { b = d; r = x; } } cout << r;`;
const que = (dk, j = 'i + 1', k = 'j + 1', bo = 'false') => `int dem = 0; for (int i = 0; i < n; i++) for (int j = ${j}; j < n; j++) for (int k = ${k}; k < n; k++) { if (${bo}) continue; if (${dk}) dem++; } cout << dem;`, BA = 'a[i] + a[j] > a[k] && a[j] + a[k] > a[i] && a[k] + a[i] > a[j]';
const duong = dau => `int dai = ${dau}; for (int i = 1; i < n; i++) dai += abs(x[p[i]] - x[p[i - 1]]) + abs(y[p[i]] - y[p[i - 1]]); best = min(best, dai);`;
const gop = moi => `sort(v.begin(), v.end()); int tong = 0, s = v[0].first, e = v[0].second; for (auto p : v) { if (p.first > e) { tong += e - s; s = p.first; e = p.second; } else ${moi}; } tong += e - s; cout << tong;`;
for (const [id, ten, code, diem, bao] of [
  ['bang-xep-hang', 'chỉ so điểm', 'return a.diem > b.diem;', 40, 'Các bạn Lan 8, Minh 9, Chi 8, Nam 5: ở dòng 2 của output, cần Chi, code in ra Lan.'],
  ['bang-xep-hang', 'so tên trước', 'if (a.ten != b.ten) return a.ten < b.ten; return a.diem > b.diem;', 0, 'cần Minh, code in ra Chi.'],
  ['bang-xep-hang', 'điểm tăng dần', 'if (a.diem != b.diem) return a.diem < b.diem; return a.ten < b.ten;', 0, 'cần Minh, code in ra Lan.'],
  ['chon-doi', 'chọn k bạn thấp nhất', 'sort(a.begin(), a.end()); cout << a[k - 1] - a[0];', 0, 'k = 3, chiều cao 170, 150, 161, 160, 162: cần 2, code in ra 11.'],
  ['chon-doi', 'duyệt cả đoạn để tìm cao nhất, thấp nhất', 'sort(a.begin(), a.end()); int best = INT_MAX; for (int i = 0; i + k <= n; i++) { int lo = a[i], hi = a[i]; for (int j = i; j < i + k; j++) { if (a[j] < lo) lo = a[j]; if (a[j] > hi) hi = a[j]; } best = min(best, hi - lo); } cout << best;', 40, 'Với n = 200.000, code chạy quá 3 giây.'],
  ['diem-hen', 'trung bình cộng', 'long long t = 0; for (int x : a) t += x; t /= n; long long r = 0; for (int x : a) r += abs(x - t); cout << r;', 0, 'Các nhà 11, 0, 1: cần 11, code in ra 14.'],
  ['diem-hen', 'tổng kiểu int', 'sort(a.begin(), a.end()); int r = 0; for (int x : a) r += abs(x - a[n / 2]); cout << r;', 40, 'Tràn số.'],
  ['diem-hen', 'thử từng nhà', 'long long best = LLONG_MAX; for (int p : a) { long long r = 0; for (int x : a) r += abs((long long)x - p); best = min(best, r); } cout << best;', 40, 'Với n = 200.000, code chạy quá 3 giây.'],
  ['phong-hoc', 'quên khoảng nằm gọn bên trong', gop('e = p.second'), 30, 'Các khoảng (8, 12), (1, 10), (2, 5): cần 11, code in ra 8.'],
  ['phong-hoc', 'gộp từng đoạn rồi cộng', gop('e = max(e, p.second)'), 100],
  ['phong-hoc', 'cộng hết các khoảng', 'long long r = 0; for (auto p : v) r += p.second - p.first; cout << r;', 0, 'cần 11, code in ra 16.'],
  ['phong-hoc', 'đánh dấu từng thời điểm', 'int m = 0; for (auto p : v) m = max(m, p.second); vector<bool> sang(m + 1); for (auto p : v) for (int i = p.first; i < p.second; i++) sang[i] = true; long long r = 0; for (int i = 0; i <= m; i++) r += sang[i]; cout << r;', 30, 'Với n = 100.000, code chạy quá 3 giây.'],
  ['tam-giac', 'một bất đẳng thức', que('a[i] + a[j] > a[k]'), 40, 'Các que 5, 3, 2, 4: cần 3, code in ra 4.'],
  ['tam-giac', 'xếp tăng dần rồi xét một bất đẳng thức', 'sort(a.begin(), a.end()); ' + que('a[i] + a[j] > a[k]'), 100],
  ['tam-giac', 'đếm mỗi bộ 6 lần', que(BA, '0', '0', 'i == j || j == k || i == k'), 0, 'Các que 2, 3, 4, 5: cần 3, code in ra 18.'],
  ['tam-giac', 'dùng dấu >=', que(BA.replaceAll('>', '>=')), 0, 'cần 3, code in ra 4.'],
  ['chia-keo', 'chia tham lam', 'sort(a.rbegin(), a.rend()); int p = 0, q = 0; for (int v : a) if (p <= q) p += v; else q += v; best = abs(p - q); break;', 40, 'Các gói 3, 3, 2, 2, 2: cần 0, code in ra 2.'],
  ['chia-keo', 'chỉ cộng một phần', 'int p = 0; for (int i = 0; i < n; i++) if (m >> i & 1) p += a[i]; best = min(best, p);', 0, 'Các gói 4, 7, 2: cần 1, code in ra 0.'],
  ['tham-ban', 'luôn tới nhà gần nhất', 'vector<bool> da(n, false); int u = 0, v = 0, dai = 0; for (int b = 0; b < n; b++) { int c = -1; for (int i = 0; i < n; i++) if (!da[i] && (c < 0 || abs(x[i] - u) + abs(y[i] - v) < abs(x[c] - u) + abs(y[c] - v))) c = i; dai += abs(x[c] - u) + abs(y[c] - v); u = x[c]; v = y[c]; da[c] = true; } best = dai; break;', 40, 'Các nhà (1, 0), (-2, 0), (5, 0): cần 9, code in ra 11.'],
  ['tham-ban', 'quên đoạn đi từ trường', duong('0'), 0, 'Các nhà (3, 4): cần 7, code in ra 0.'],
  ['hai-den', 'thử từng giây', 'for (long long t = 0; t < a * b; t++) if (t % a == x && t % b == y) { cout << t; return 0; } cout << -1;', 40, 'a = 1.000.000, x = 0, b = 999.998, y = 1, code chạy quá 3 giây.'],
  ['hai-den', 'không có điểm dừng', 'long long t = x; while (t % b != y) t += a; cout << t;', 0, 'a = 4, x = 0, b = 6, y = 1, code chạy quá 3 giây.'],
  ['nhieu-uoc', 'thử mọi i tới x', uoc('i <= x', '1'), 30, 'n = 300.000, code chạy quá 3 giây. Đang đếm ước của từng số'],
  ['nhieu-uoc', 'thử i tới căn của x', uoc('i * i <= x', '1 + (i * i != x)'), 60, 'n = 12.000.000, code chạy quá 3 giây.'],
  ['nhieu-uoc', 'lấy số lớn hơn khi bằng nhau', uoc('i <= x', '1', '>='), 0, 'cần 6, code in ra 10.'],
  ['nhieu-nguyen-to', 'thử mọi i tới x', nt('i < x'), 40, '1.000 số, lớn nhất là 999.999.937, code chạy quá 3 giây.'],
  ['nhieu-nguyen-to', 'bỏ sót bình phương', nt('i * i < x'), 0, 'Các số 7, 1, 9, 2: cần 2, code in ra 3.'],
  ['nhieu-nguyen-to', 'coi 1 là số nguyên tố', nt('i * i <= x').replace('x > 1', 'true'), 0, 'Các số 7, 1, 9, 2: cần 2, code in ra 3.'],
  ['xep-hang', 'xóa ở đầu vector', 'vector<int> a; for (int i = 1; i <= n; i++) a.push_back(i); while (a.size() > 1) { a.erase(a.begin()); a.push_back(a[0]); a.erase(a.begin()); } cout << a[0];', 40, 'n = 1.000.000, code chạy quá 3 giây. Nếu bạn dùng erase'],
  ['xep-hang', 'dời vị trí đầu thay vì xóa', 'vector<int> a; for (int i = 1; i <= n; i++) a.push_back(i); size_t d = 0; while (a.size() - d > 1) { int x = a[d + 1]; a.push_back(x); d += 2; } cout << a[d];', 100],
  ['ghe-da-ngoi', 'tìm lại từ đầu', 'vector<int> v; int x = 0; while (find(v.begin(), v.end(), x) == v.end()) { v.push_back(x); x = (a * x + c) % m; } cout << v.size();', 40, 'm = 1.000.000, a = 21, c = 7, code chạy quá 3 giây.'],
  ['ghe-da-ngoi', 'dùng set', 'set<int> v; int x = 0; while (v.insert(x).second) x = (a * x + c) % m; cout << v.size();', 100],
  ['ghe-da-ngoi', 'chỉ dừng khi về ghế 0', 'int x = c % m, d = 1; while (x != 0) { d++; x = (a * x + c) % m; } cout << d;', 0, 'm = 10, a = 2, c = 1, code chạy quá 3 giây.'],
  ['chenh-lech', 'quên đặt lại biến', nhietDo('int a = -100, b = 100;', '', ' << "\\n"'), 40, 'ở dòng 2 của output, cần 1, code in ra 13.'],
  ['chenh-lech', 'quên xuống dòng', nhietDo('', 'int a = -100, b = 100;', ''), 40, 'sai chỗ xuống dòng hoặc dấu cách. Output cần đúng 2 dòng.'],
  ['chenh-lech', 'in cách nhau dấu cách', nhietDo('', 'int a = -100, b = 100;', ' << " "'), 40, 'Output cần đúng 2 dòng.'],
  ['chenh-lech', 'nóng nhất bắt đầu từ 0', nhietDo('', 'int a = 0, b = 100;', ' << "\\n"'), 0, 'nhiệt độ -5, -9: cần 4, code in ra 9.'],
  ['doc-den-het', 'dùng eof', 'int x, d = 0, s = 0; while (!cin.eof()) { cin >> x; d++; s += x; } cout << d << " " << s;', 0, 'Input 5 7: cần 2 12, code in ra 3'],
  ['doc-den-het', 'chỉ đọc một dòng', 'string l; getline(cin, l); stringstream in(l); int x, d = 0, s = 0; while (in >> x) { d++; s += x; } cout << d << " " << s;', 40, 'Input 4 7 ⏎ -1 2 3: cần 5 15, code in ra 2 11.'],
  ['diem-trung-binh', 'chia hai số int', diemTB('double tb = tong / n; cout << fixed << setprecision(2) << tb;'), 40, 'Điểm 8, 9, 9: cần 8.67, code in ra 8.00.'],
  ['diem-trung-binh', 'quên fixed', diemTB('cout << setprecision(2) << (double)tong / n;'), 0, 'Điểm 7, 8, 9: cần 8.00, code in ra 8.'],
  ['so-quy', 'lệnh nào cũng đọc x', quy('string l; int x; cin >> l >> x; if (l == "HOI") cout << quy << "\\n"; else if (l == "THU") quy += x; else quy -= x;'), 40, 'Các lệnh THU 50, HOI, CHI 20, THU 5, HOI: ở dòng 2 của output, cần 35'],
  ['so-quy', 'chỉ in số cuối cùng', quy('string l; cin >> l; if (l != "HOI") { int x; cin >> x; quy += l == "THU" ? x : -x; }') + ' cout << quy;', 40, 'cần 50, code in ra 35.'],
  ['nam-nhuan', 'chỉ xét chia hết cho 4', 'cout << (y % 4 == 0 ? "YES" : "NO");', 40, 'Năm 1900: cần NO, code in ra YES.'],
  ['nam-nhuan', 'quên ngoại lệ 400', 'cout << (y % 4 == 0 && y % 100 != 0 ? "YES" : "NO");', 70, 'Năm 2000: cần YES, code in ra NO.'],
  ['tong-chu-so', 'đọc vào int', 'int x; cin >> x; int s = 0; while (x > 0) { s += x % 10; x /= 10; } cout << s;', 40, 'Kiểm tra biến đọc input.'],
  ['tong-chu-so', 'đọc bằng chuỗi', 'string s; cin >> s; int r = 0; for (char c : s) r += c - \'0\'; cout << r;', 100],
  ['tong-chu-so', 'cộng mã ký tự', 'string s; cin >> s; int r = 0; for (char c : s) r += c; cout << r;', 0, 'x = 2.026: cần 10'],
  ['day-doi-xung', 'chỉ so hai đầu', 'cout << (a[0] == a[n - 1] ? "YES" : "NO");', 40, 'Dãy 1, 2, 3, 1: cần NO, code in ra YES.'],
  ['day-doi-xung', 'chỉ số a[n - i]', kiem('a[i] != a[n - i]'), 0, 'truy cập ngoài mảng'],
  ['day-doi-xung', 'chỉ số âm như Python', kiem('a[i] != a[-1 - i]'), 0, 'truy cập ngoài mảng'],
  ['day-doi-xung', 'đặt lại thành true', 'bool ok = true; for (int i = 0; i < n; i++) { if (a[i] == a[n - 1 - i]) ok = true; else ok = false; } cout << (ok ? "YES" : "NO");', 40, 'cần NO, code in ra YES.'],
  ['cap-tong-s', 'ghép một số với chính nó', capS('i'), 40, 'Dãy 3, 3, 3 với S = 6: cần 3, code in ra 6.'],
  ['cap-tong-s', 'đếm mỗi cặp hai lần', capS('0'), 0, 'Dãy 1, 4, 2, 3 với S = 5: cần 2, code in ra 4.'],
  ['doi-mili-giay', 'toàn int', 'long long ms = d * 24 * 60 * 60 * 1000; cout << ms;', 40, 'Tràn số.'],
  ['doi-mili-giay', '1000LL ở cuối', 'long long ms = d * 24 * 60 * 60 * 1000LL; cout << ms;', 70, 'thừa số long long phải đứng đầu'],
  ['dem-cap', 'đáp án int', 'vector<int> c(1001); int ans = 0; for (int x : a) ans += c[x]++; cout << ans;', 70, 'Tràn số.'],
  ['dem-cap', 'công thức với int', 'vector<int> c(1001); for (int x : a) c[x]++; long long ans = 0; for (int k : c) ans += k * (k - 1) / 2; cout << ans;', 70, 'Tràn số.'],
  ['dem-cap', 'duyệt mọi cặp', 'long long ans = 0; for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) ans += a[i] == a[j]; cout << ans;', 40, 'Duyệt mọi cặp cần khoảng 20 tỷ bước.'],
  ['so-sanh-phan-so', 'nhân chéo bằng int', cheo('int', 'a * d', 'c * b'), 40, 'Tràn số.'],
  ['so-sanh-phan-so', 'chia bằng double', cheo('double', '1.0 * a / b', '1.0 * c / d'), 40, '999.999.998/999.999.999 và 999.999.999/1.000.000.000'],
  ['tich-chia-du', 'toàn int', 'cout << a * b * c % m;', 30, 'Tràn số.'],
  ['tich-chia-du', 'long long nhưng không lấy dư giữa chừng', 'cout << (long long)a * b * c % m;', 60, 'Lấy dư ngay sau mỗi phép nhân.'],
])
  test(`${id}, ${ten}: ${diem} điểm`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium');
    await cham(page, id, viet(id, code), diem);
    if (bao) await expect(kq(page).locator('.diag')).toContainText(bao);
    expect((await doc(page, V2)).lessons[id].done).toBe(diem === 100);
  });

test('bài luyện: đoán trước rồi mới được viết code, trạng thái ở danh sách', async ({ page }) => {
  const id = 'doi-mili-giay', muc = page.locator('.items li').filter({ hasText: 'Đổi ngày ra mili giây' });
  await page.goto('danh-sach.html'); await expect(muc.locator('.status')).toHaveText('Chưa làm'); await expect(muc).toContainText('Bài luyện.');
  await muc.getByRole('link').click();
  await expect(page.locator('.gate .num')).toHaveText(['Bước 1', 'Bước 2']);
  await expect(page.locator('#cua-2')).toHaveClass(/locked/); await expect(page.locator('#cua-2')).toContainText('Mở sau khi bạn qua bước 1.');
  await page.getByRole('button', { name: '1000LL' }).click(); await expect(page.locator('#cua-2')).toHaveClass(/locked/);
  await page.getByRole('button', { name: '1LL * d' }).click(); await page.getByRole('button', { name: 'Sang bước 2: Viết code' }).click();
  await expect(page.locator('#cua-2 .cm-content')).toBeVisible();
  await page.goto('danh-sach.html'); await expect(muc.locator('.status')).toHaveText('Đang làm'); await expect(page.locator('#next .btn')).toHaveText('Làm tiếp bài luyện');
  await datTienDo(page, { [V2]: { broken: {}, lessons: { [id]: { gate: 2, code: null, note: '', done: true } } } });
  await page.goto('danh-sach.html'); await expect(muc.locator('.status')).toHaveText('Đã xong');
  await page.setViewportSize({ width: 375, height: 800 }); await page.goto('bai-hoc.html?id=' + id);
  await expect(page.getByRole('link', { name: 'Bài tiếp theo: Đợt nóng dài nhất' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

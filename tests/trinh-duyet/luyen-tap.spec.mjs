// Bài luyện: lời giải mẫu chạy trên mọi trình duyệt. Các cách viết sai chỉ cần Chromium, vì điểm không phụ thuộc trình duyệt.
import { test, expect, datTienDo, doc, baiV2, nop, V2 } from './chung.mjs';
import { practices as tranSo } from '../../js/data/lessons/luyen-tran-so.js';
import { practices as cpp } from '../../js/data/lessons/luyen-cpp.js';
const practices = { ...cpp, ...tranSo };
const viet = (id, code) => { const s = practices[id].problem.starter, r = s.replace('    // Viết phần của bạn ở đây\n', `    ${code}\n`); if (r === s) throw new Error('Không thấy chỗ viết code'); return r; };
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
for (const [id, ten, code, diem, bao] of [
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

// Bảng kết quả ở mục 8 của tài liệu dự án.
import { test, expect, datTienDo, baiV2, nop, TRANG_BAI } from './chung.mjs';
import { lesson } from '../../js/data/lessons/doan-con-tong-k.js';
import { lesson as donHang } from '../../js/data/lessons/tong-tien.js';
const { starter, solution } = lesson.problem;

function thay(src, tu, den) { if (!src.includes(tu)) throw new Error(`Không thấy "${tu}" trong code mẫu`); return src.replace(tu, den); }
const than = code => thay(starter, '    // Viết phần của bạn ở đây\n', code + '\n');

const BANG = [
  { ten: 'lời giải mẫu', code: solution, diem: 100, subtask: ['30/30', '30/30', '20/20', '20/20'] },
  { ten: 'int ans', code: thay(solution, 'long long ans', 'int ans'), diem: 80, subtask: ['30/30', '30/30', '20/20', '0/20'], bao: ['Tràn số.'] },
  { ten: 'duyệt mọi đoạn O(n²)', code: than('for (int i = 0; i < n; i++) { long long s = 0; for (int j = i; j < n; j++) { s += a[j]; if (s == K) ans++; } }'),
    diem: 60, subtask: ['30/30', '30/30', '0/20', '0/20'], bao: ['Với n = 200.000, code chạy quá 3 giây'] },
  { ten: 'hai con trỏ', code: than('long long s = 0; int l = 0; for (int r = 0; r < n; r++) { s += a[r]; while (l <= r && s > K) s -= a[l++]; if (l <= r && s == K) ans++; }'),
    diem: 20, subtask: ['0/30', '0/30', '20/20', '0/20'], bao: ['Dãy 1, -1, 1 với K = 1: cần 3, code in ra 2.'] },
  { ten: 'truy cập ngoài mảng', code: than('ans = a[n + 5];'), diem: 0, subtask: ['0/30', '0/30', '0/20', '0/20'], bao: ['Chương trình dừng đột ngột', 'truy cập ngoài mảng'] },
];
for (const { ten, code, diem, subtask, bao = [] } of BANG) {
  test(`${ten}: ${diem} điểm`, async ({ page }) => {
    await datTienDo(page, baiV2(4, code));
    await page.goto(TRANG_BAI);
    await nop(page).click();
    const kq = page.locator('#cua-4 .result');
    await expect(kq.locator('> .remark')).toHaveText(diem === 100 ? '100 điểm. Trọn vẹn!' : `${diem} điểm.`, { timeout: 45_000 });
    await expect(kq.locator('tbody td:last-child')).toHaveText(subtask);
    for (const x of bao) await expect(kq.locator('.diag')).toContainText(x, { timeout: 20_000 });
    await expect(nop(page)).toBeEnabled({ timeout: 20_000 });
    if (!bao.includes('Tràn số.')) await expect(kq).not.toContainText('Tràn số.');
    await expect(page.locator('#cua-5')).toHaveClass(diem === 100 ? 'gate' : 'gate locked');
  });
}

test('thiếu dấu ;: báo đúng dòng, bằng tiếng Việt', async ({ page }) => {
  const code = than('    int x = 5\n    ans = x;'), dong = code.split('\n').findIndex(l => l.includes('int x = 5')) + 1;
  await datTienDo(page, baiV2(4, code));
  await page.goto(TRANG_BAI);
  await nop(page).click();
  const kq = page.locator('#cua-4 .result');
  await expect(kq).toContainText('Code chưa biên dịch được.', { timeout: 45_000 });
  await expect(kq.locator('li').first()).toContainText(`Dòng ${dong}. Thiếu dấu ;`);
});

test('lặp vô hạn: dừng sau 3 giây, trang không treo', async ({ page }) => {
  await datTienDo(page, baiV2(4, than('volatile int z = 0; while (true) z = z + 1;')));
  await page.goto(TRANG_BAI);
  await nop(page).click();
  const kq = page.locator('#cua-4 .result');
  await expect(kq.locator('table')).toBeVisible({ timeout: 45_000 });
  await page.locator('#cua-4').getByRole('button', { name: 'Gợi ý' }).click({ timeout: 2_000 });
  await expect(page.locator('#cua-4 .hints li')).toHaveCount(1, { timeout: 2_000 });
  await expect(nop(page)).toBeDisabled(); // vẫn đang chấm
  await expect(kq.locator('.mark.tle').first()).toBeVisible({ timeout: 6_000 });
  await expect(kq.locator('> .remark')).toHaveText('0 điểm.', { timeout: 30_000 });
  await expect(kq.locator('.diag')).toContainText('code chạy quá 3 giây');
});

test('đọc số quá lớn vào int: nhắc kiểm tra biến đọc input', async ({ page }) => {
  await datTienDo(page, baiV2(4, thay(solution, 'long long K', 'int K')));
  await page.goto(TRANG_BAI);
  await nop(page).click();
  await expect(page.locator('#cua-4 .diag')).toContainText('Test này có số 100.000.000.000.000, lớn hơn giới hạn của int.', { timeout: 45_000 });
  await expect(page.locator('#cua-4 .result > .remark')).toHaveText('80 điểm.');
});

// Bài "Tổng tiền đơn hàng": mỗi mức điểm ứng với một chỗ tràn số.
const TT = donHang.problem, tt = code => thay(TT.starter, '    // Viết phần của bạn ở đây\n', `    ${code}\n`);
const vong = (kieu, bieuThuc) => tt(`${kieu} tong = 0; for (int i = 0; i < n; i++) tong += ${bieuThuc}; cout << tong;`);
for (const { ten, code, diem, subtask, bao } of [
  { ten: 'lời giải mẫu', code: TT.solution, diem: 100, subtask: ['40/40', '30/30', '30/30'] },
  { ten: 'mọi biến int', code: vong('int', 'a[i] * b[i]'), diem: 40, subtask: ['40/40', '0/30', '0/30'], bao: 'Các đơn 1.000 × 1.000.000, 1.000 × 1.000.000, 1.000 × 1.000.000: cần 3.000.000.000' },
  { ten: 'long long nhưng không ép kiểu', code: vong('long long', 'a[i] * b[i]'), diem: 70, subtask: ['40/40', '30/30', '0/30'], bao: 'Các đơn 1.000.000 × 1.000.000: cần 1.000.000.000.000' },
  { ten: 'ép kiểu sau khi nhân', code: vong('long long', '(long long)(a[i] * b[i])'), diem: 70, subtask: ['40/40', '30/30', '0/30'], bao: 'hai số int nhân nhau cho ra int' },
  { ten: 'ép kiểu nhưng tổng là int', code: vong('int', '(long long)a[i] * b[i]'), diem: 40, subtask: ['40/40', '0/30', '0/30'], bao: 'Các đơn 1.000 × 1.000.000' },
])
  test(`tổng tiền, ${ten}: ${diem} điểm`, async ({ page }) => {
    await datTienDo(page, baiV2(4, code, 'tong-tien'));
    await page.goto('bai-hoc.html?id=tong-tien');
    await nop(page).click();
    const kq = page.locator('#cua-4 .result');
    await expect(kq.locator('> .remark')).toHaveText(diem === 100 ? '100 điểm. Trọn vẹn!' : `${diem} điểm.`, { timeout: 45_000 });
    await expect(kq.locator('tbody td:last-child')).toHaveText(subtask);
    if (bao) { await expect(kq.locator('.diag')).toContainText('Tràn số.', { timeout: 20_000 }); await expect(kq.locator('.diag')).toContainText(bao); }
    const lai = page.getByRole('button', { name: 'Xem lại cửa 3: ép kiểu ở đâu' }); await expect(lai).toHaveCount(diem === 70 ? 1 : 0);
    if (diem === 70) { await lai.click(); await expect(page.locator('#cua-3 h2')).toBeFocused(); }
    await expect(page.locator('#cua-5')).toHaveClass(diem === 100 ? 'gate' : 'gate locked');
  });

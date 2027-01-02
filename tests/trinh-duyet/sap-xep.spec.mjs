import { test, expect, datTienDo, doc, baiV2, nop, V2 } from './chung.mjs';
import { lesson } from '../../js/data/lessons/chieu-cao.js';
const ID = 'chieu-cao', TRANG = 'bai-hoc.html?id=' + ID, { starter, solution } = lesson.problem;
const viet = c => starter.replace('    // Viết phần của bạn ở đây\n', `    int best = INT_MAX; ${c} cout << best;\n`);
const canh = 'for (int i = 1; i < n; i++) best = min(best, abs(a[i] - a[i - 1]));';

for (const [ten, code, diem, bao] of [
  ['lời giải mẫu', solution, 100],
  ['so mọi cặp', viet('for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) best = min(best, abs(a[i] - a[j]));'), 30, 'Với n = 200.000, code chạy quá 3 giây.'],
  ['quên sắp xếp', viet(canh), 30, 'Dãy 158, 171, 149, 164, 180, 169: cần 2, code in ra 11.'],
  ['tự viết sắp xếp nổi bọt', viet('for (int i = 0; i < n; i++) for (int j = 0; j + 1 < n - i; j++) if (a[j] > a[j + 1]) swap(a[j], a[j + 1]); ' + canh), 30, 'Với n = 200.000, code chạy quá 3 giây.'],
  ['so cả với chính mình', viet('sort(a.begin(), a.end()); for (int i = 0; i < n; i++) for (int j = i; j < n && j <= i + 1; j++) best = min(best, a[j] - a[i]);'), 0, 'cần 2, code in ra 0.'],
])
  test(`chiều cao, ${ten}: ${diem} điểm`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' && code !== solution);
    await datTienDo(page, baiV2(4, code, ID)); await page.goto(TRANG); await nop(page).click();
    const kq = page.locator('#cua-4 .result');
    await expect(kq.locator('> .remark')).toHaveText(diem === 100 ? '100 điểm. Trọn vẹn!' : `${diem} điểm.`, { timeout: 45_000 });
    if (bao) await expect(kq.locator('.diag')).toContainText(bao);
    await expect(page.getByRole('button', { name: lesson.problem.revisit.text })).toHaveCount(diem === 30 ? 1 : 0);
  });

test('chiều cao: đi hết 5 cửa', async ({ page }) => {
  await page.goto(TRANG); const c = k => page.locator('#cua-' + k), bam = (k, ten) => c(k).getByRole('button', { name: ten, exact: true }).click();
  const chon = async (k, day, ...v) => { for (const x of v) await c(k).locator('.cells').nth(day).locator('.cell').filter({ hasText: String(x) }).click(); };
  const hai = c(1).locator('.cells').nth(1); await expect(hai).toBeHidden();
  await chon(1, 0, 158, 158); await expect(c(1).locator('.cell.sel')).toHaveCount(0); // bấm lại thì bỏ chọn
  await chon(1, 0, 158, 153); await expect(c(1)).toContainText('158 và 153 lệch 5 cm. Còn cặp khác gần hơn.'); await expect(hai).toBeHidden();
  await chon(1, 0, 169, 171); await expect(c(1)).toContainText('Bạn đã thử 2 cặp.'); await expect(c(2)).toHaveClass(/locked/);
  await chon(1, 1, 163, 160); await expect(c(1)).toContainText('Lần này bạn thử 1 cặp, lần trước 2 cặp.');

  await page.locator('#n').press('End'); await expect(c(2).locator('.lane.late .name')).toHaveText(['So mọi cặp']);
  await bam(2, '20 tỷ'); await bam(2, '30 điểm');
  await bam(3, 'Ở hai đầu hàng'); await expect(c(3)).toContainText('Chưa phải.'); await bam(3, 'Cạnh nhau, ở một chỗ nào đó'); await expect(c(3).locator('.derive li')).toHaveCount(3);
  await chon(3, 0, 164, 149); await expect(c(3)).toContainText('Giữa 149 và 164 có 153. Bạn này chỉ cách 149 có 4 cm, gần hơn 15 cm.'); await chon(3, 0, 169, 171); await expect(c(3)).toContainText('Cặp này phải xét. Không có ai đứng giữa 169 và 171.');

  await c(4).locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(solution);
  await nop(page).click(); await expect(c(4).locator('.result')).toContainText('100 điểm', { timeout: 45_000 });
  await page.locator('#quen-sap-xep-a').fill('1 9 2'); await bam(5, 'Chạy thử'); await expect(c(5)).toContainText('Phản ví dụ gọn nhất có thể');
  await page.locator('#note').fill('Xếp xong thì so hai số cạnh nhau'); await bam(5, 'Ghi vào sổ'); await expect(c(5)).toContainText('Đã ghi vào sổ.'); await expect(c(5).locator('.card details')).toHaveCount(4);
  expect((await doc(page, V2)).lessons[ID].done).toBe(true);
});

test('chiều cao: 375 px không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 }); await datTienDo(page, baiV2(5, null, ID)); await page.goto(TRANG);
  await expect(page.locator('#cua-3 .cells')).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

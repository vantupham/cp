import { test, expect, datTienDo, doc, baiV2, nop, V2 } from './chung.mjs';
import { lesson } from '../../js/data/lessons/hang-rao.js';
const TRANG = 'bai-hoc.html?id=hang-rao', { starter, solution } = lesson.problem;
const viet = c => starter.replace('    // Viết phần của bạn ở đây\n', `    long long best = 4e18; ${c} cout << best;\n`);

for (const [ten, code, diem, bao] of [
  ['lời giải mẫu', solution, 100],
  ['thử mọi cặp', viet('for (long long a = 1; a <= S; a++) for (long long b = 1; b <= S; b++) if (a * b == S) best = min(best, 2 * (a + b));'), 30, 'S = 100.000.000, code chạy quá 3 giây.'],
  ['thử mọi a', viet('for (long long a = 1; a <= S; a++) if (S % a == 0) best = min(best, 2 * (a + S / a));'), 60, 'S = 1.000.000.000.000, code chạy quá 3 giây.'],
  ['a là int nên a * a tràn', viet('for (int a = 1; a * a <= S; a++) if (S % a == 0) best = min(best, 2 * (a + S / a));'), 100, 'S = 1.000.000.000.000: có phép nhân vượt quá sức chứa của int.'],
  ['bỏ sót hình vuông', viet('for (long long a = 1; a * a < S; a++) if (S % a == 0) best = min(best, 2 * (a + S / a));'), 0, 'S = 36: cần 24, code in ra 26.'],
])
  test(`hàng rào, ${ten}: ${diem} điểm`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' && code !== solution);
    await datTienDo(page, baiV2(4, code, 'hang-rao')); await page.goto(TRANG); await nop(page).click();
    const kq = page.locator('#cua-4 .result');
    await expect(kq.locator('> .remark')).toHaveText(diem === 100 ? '100 điểm. Trọn vẹn!' : `${diem} điểm.`, { timeout: 45_000 });
    await expect(nop(page)).toBeEnabled({ timeout: 20_000 }); // đợi cả phần dò tràn số
    if (bao) await expect(kq.locator(diem === 100 ? '.warns' : '.diag')).toContainText(bao); else await expect(kq.locator('.warns')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Xem lại cửa 3: dừng ở đâu' })).toHaveCount(diem === 60 ? 1 : 0);
  });

test('hàng rào: đi hết 5 cửa', async ({ page }) => {
  await page.goto(TRANG); const c = k => page.locator('#cua-' + k), bam = (k, ten) => c(k).getByRole('button', { name: ten, exact: true }).click();
  for (const [i, v] of ['26', '16', '14', '26'].entries()) await page.locator(`#dien-${i + 1}`).fill(v);
  await bam(1, 'Kiểm tra'); await expect(c(1)).toContainText('Hai cạnh được phép bằng nhau.'); await page.locator('#dien-4').fill('24'); await page.keyboard.press('Enter');

  await bam(2, 'Gấp đôi'); await expect(c(2)).toContainText('Đúng, gấp đôi.'); await expect(c(2).locator('.grow')).toContainText('400 bước'); await bam(2, 'Đoạn tiếp theo');
  await bam(2, 'Gấp đôi'); await expect(c(2)).toContainText('Chưa phải, gấp bốn.'); await expect(c(2).locator('.grow')).toContainText('160.000 bước'); await bam(2, 'Đoạn tiếp theo');
  await bam(2, 'Gấp khoảng 1,4 lần'); await expect(c(2)).toContainText('Đúng, gấp khoảng 1,4 lần.'); await bam(2, 'Đoạn tiếp theo');
  await bam(2, 'Thêm 1 bước'); await expect(c(2)).toContainText('Bạn đoán lệch 1 lần.');
  await bam(2, 'Gần 3 giờ'); await bam(2, '30 điểm');

  await bam(3, 'Khi a × a vượt quá S'); await expect(c(3)).toContainText('So ba cách'); await page.locator('#n').press('End');
  await expect(c(3).locator('output')).toHaveText('S = 1.000.000.000.000'); await expect(c(3).locator('.lane.late .name')).toHaveText(['O(S²)', 'O(S)']); await expect(c(3).locator('.lane').last()).toContainText('10 mili giây');

  await c(4).locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(solution);
  await nop(page).click(); await expect(c(4).locator('.result')).toContainText('100 điểm', { timeout: 45_000 });
  await page.locator('#quen-hinh-vuong-s').fill('4'); await bam(5, 'Chạy thử'); await expect(c(5)).toContainText('Phản ví dụ gọn nhất có thể: S = 4.');
  await page.locator('#note').fill('Ước đi theo cặp thì chỉ cần thử tới căn'); await bam(5, 'Ghi vào sổ'); await expect(c(5)).toContainText('Đã ghi vào sổ.'); await expect(c(5).locator('.card details')).toHaveCount(4);
  expect((await doc(page, V2)).lessons['hang-rao'].done).toBe(true);
});

test('hàng rào: 375 px không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 }); await datTienDo(page, baiV2(5, null, 'hang-rao')); await page.goto(TRANG);
  await page.locator('#cua-2').getByRole('button', { name: 'Gấp bốn' }).click(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  for (const x of await page.locator('.grow span').all()) { const b = await x.boundingBox(); expect(b.x + b.width).toBeLessThanOrEqual(375); }
});

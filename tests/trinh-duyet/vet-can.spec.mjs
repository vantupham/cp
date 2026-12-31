import { test, expect, datTienDo, doc, baiV2, nop, V2 } from './chung.mjs';
import { lesson } from '../../js/data/lessons/tram-trau.js';
const TRANG = 'bai-hoc.html?id=tram-trau', { starter, solution } = lesson.problem;
const viet = c => starter.replace('    // Viết phần của bạn ở đây\n', `    int dem = 0; ${c} cout << dem;\n`);
const hai = (tu, dk) => viet(`for (int x = ${tu}; x <= n; x++) for (int y = ${tu}; x + y <= n; y++) { int z = n - x - y; if (${dk}) dem++; }`), DU = 'z % 3 == 0 && 5 * x + 3 * y + z / 3 == m';

for (const [ten, code, diem, bao] of [
  ['lời giải mẫu', solution, 100],
  ['ba vòng lặp', viet('for (int x = 0; x <= n; x++) for (int y = 0; y <= n; y++) for (int z = 0; z <= n; z += 1) if (x + y + z == n && z % 3 == 0 && 5 * x + 3 * y + z / 3 == m) dem++;'), 30, 'n = 10.000, m = 30.000, code chạy quá 3 giây.'],
  ['hai vòng lặp', hai(0, DU), 60, 'n = 10.000.000, m = 30.000.000, code chạy quá 3 giây.'],
  ['bắt đầu từ 1', hai(1, DU), 0, 'n = 100, m = 100: cần 4, code in ra 3.'],
  ['quên chia hết cho 3', hai(0, '5 * x + 3 * y + z / 3 == m'), 0, 'n = 100, m = 100: cần 4, code in ra 7.'],
])
  test(`trăm trâu, ${ten}: ${diem} điểm`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' && code !== solution);
    await datTienDo(page, baiV2(4, code, 'tram-trau')); await page.goto(TRANG); await nop(page).click();
    const kq = page.locator('#cua-4 .result');
    await expect(kq.locator('> .remark')).toHaveText(diem === 100 ? '100 điểm. Trọn vẹn!' : `${diem} điểm.`, { timeout: 45_000 });
    if (bao) await expect(kq.locator('.diag')).toContainText(bao);
    await expect(page.getByRole('button', { name: 'Xem lại cửa 3: bớt thêm một vòng' })).toHaveCount(diem === 60 ? 1 : 0);
  });

test('trăm trâu: đi hết 5 cửa', async ({ page }) => {
  await page.goto(TRANG); const c = k => page.locator('#cua-' + k), bam = (k, ten) => c(k).getByRole('button', { name: ten, exact: true }).click();
  for (const [i, v] of ['78', '74', '78', '100'].entries()) await page.locator(`#dien-${i + 1}`).fill(v);
  await bam(1, 'Kiểm tra'); await expect(c(1)).toContainText('Ba con một bó'); await page.locator('#dien-3').fill('26'); await page.keyboard.press('Enter');

  const doan = async (...ten) => { for (const t of ten) await bam(2, t); await bam(2, 'Kiểm tra'); };
  await doan('Mọi cặp', 'Mọi bộ ba', 'Mọi tập con', 'Mọi thứ tự'); await expect(c(2)).toContainText('Đúng cả bốn.'); await expect(c(2).locator('.marks')).toContainText('3.628.800'); await bam(2, 'Tiếp: n = 20');
  await doan('Mọi cặp', 'Mọi bộ ba', 'Mọi thứ tự'); await expect(c(2)).toContainText('Lệch 2 chỗ.'); await expect(c(2).locator('.mark')).toHaveText(['Kịp', 'Kịp', 'Kịp', 'Quá giờ']); await bam(2, 'Tiếp: n = 500');
  await doan('Mọi cặp', 'Mọi tập con', 'Mọi bộ ba', 'Mọi tập con'); await expect(c(2)).toContainText('Đúng cả bốn.'); await bam(2, 'Tiếp: n = 5.000'); // bấm lần hai là bỏ chọn
  await doan('Mọi cặp'); await expect(c(2)).toContainText('Tổng cộng bạn đoán lệch 2 chỗ.');
  await bam(2, '30 điểm'); await bam(2, 'Từ 0');

  await bam(3, 'Tính luôn z = n - x - y'); await expect(c(3).locator('.derive li')).toHaveCount(5); await expect(c(3).locator('.derive li').nth(3)).toContainText('14x + 8y = 3m − n'); await page.locator('#n').press('End'); await expect(c(3).locator('.lane.late .name')).toHaveText(['3 vòng', '2 vòng']);
  await c(4).locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(solution);
  await nop(page).click(); await expect(c(4).locator('.result')).toContainText('100 điểm', { timeout: 45_000 });
  await page.locator('#quen-chia-het-n').fill('2'); await page.locator('#quen-chia-het-m').fill('3'); await bam(5, 'Chạy thử'); await expect(c(5)).toContainText('Phản ví dụ gọn nhất có thể: n = 2.');
  await page.locator('#note').fill('Biến cuối suy ra được thì đừng thử'); await bam(5, 'Ghi vào sổ'); await expect(c(5)).toContainText('Đã ghi vào sổ.'); await expect(c(5).locator('.card details')).toHaveCount(4);
  expect((await doc(page, V2)).lessons['tram-trau'].done).toBe(true);
});

test('trăm trâu: 375 px không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 }); await datTienDo(page, baiV2(5, null, 'tram-trau')); await page.goto(TRANG); const c2 = page.locator('#cua-2');
  for (const n of ['20', '500', '5.000', '']) { await c2.getByRole('button', { name: 'Kiểm tra' }).click(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375); const b = await c2.locator('table').boundingBox(); expect(b.x + b.width).toBeLessThanOrEqual(375); if (n) await c2.getByRole('button', { name: 'Tiếp: n = ' + n, exact: true }).click(); }
});

import { test, expect, datTienDo, doc, baiV2, nop, V2 } from './chung.mjs';
import { lessons } from '../../js/data/lessons/index.js';
import { lesson } from '../../js/data/lessons/tong-tien.js';
const TRANG = 'bai-hoc.html?id=tong-tien';

test('tổng tiền: đi hết 5 cửa', async ({ page }) => {
  await datTienDo(page, { [V2]: { broken: {}, lessons: Object.fromEntries(lessons.slice(0, lessons.findIndex(l => l.id === 'tong-tien')).map(l => [l.id, { gate: 5, code: null, note: '', done: true }])) } });
  await page.goto(TRANG);
  const c1 = page.locator('#cua-1'), dien = async (...v) => { for (const [i, x] of v.entries()) await page.locator(`#dien-${i + 1}`).fill(x); };
  await dien('1000', '3000', '750', '');
  await c1.getByRole('button', { name: 'Kiểm tra' }).click(); await expect(c1).toContainText('Còn thiếu: Tổng tiền.');
  await page.locator('#dien-4').fill('4000'); await page.keyboard.press('Enter'); await expect(c1).toContainText('Tổng tiền: chưa đúng.');
  await page.locator('#dien-4').fill('4.750'); await page.keyboard.press('Enter'); await expect(c1).toContainText('Đúng cả bốn ô.');

  await expect(page.locator('#cua-2 .lane.late')).toHaveCount(0);
  await page.locator('#keo-a').fill('6'); await page.locator('#keo-b').fill('6');
  await expect(page.locator('#cua-2 .lane .val')).toHaveText(['1.000.000.000.000, vượt int', '10.000.000.000.000, vượt int']);
  await page.locator('#keo-n').fill('3'); await expect(page.locator('#cua-2 .lane .val').last()).toHaveText('1.000.000.000.000.000, vượt int');
  await page.getByRole('button', { name: '1 triệu tỷ' }).click(); await page.getByRole('button', { name: 'Tiền của một đơn và tổng tiền' }).click();

  const c3 = page.locator('#cua-3');
  await c3.getByRole('button', { name: 'tong += (long long)(a * b);' }).click(); await expect(page.locator('#cua-4')).toHaveClass(/locked/);
  await c3.getByRole('button', { name: 'tong += (long long)a * b;' }).click();
  const khong = c3.getByRole('button', { name: 'Không, ra một số khác' }), co = c3.getByRole('button', { name: 'Có, đúng 10.000.000.000' });
  await khong.click(); await expect(c3.locator('.ask')).toContainText('Đoán đúng.');
  await co.click(); await expect(c3.locator('.ask')).toContainText('Chưa phải.');
  await co.click(); await expect(c3.locator('.ask')).toContainText('Chỉ z đúng.');
  await expect(c3.locator('.vars dd')).toHaveText(['1.410.065.408', '1.410.065.408', '10.000.000.000']);
  await page.locator('#ep-a').fill('30'); await page.locator('#ep-b').fill('40'); await c3.getByRole('button', { name: 'Chạy lại từ đầu' }).click();
  for (let i = 0; i < 3; i++) await c3.getByRole('button', { name: 'Có, đúng 1.200' }).click();
  await expect(c3.locator('.ask')).toContainText('Lần này cả ba đều đúng');

  await page.locator('#cua-4 .cm-content').click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(lesson.problem.solution);
  await nop(page).click(); await expect(page.locator('#cua-4 .result')).toContainText('100 điểm', { timeout: 45_000 });

  const c5 = page.locator('#cua-5');
  await page.locator('#quen-ep-kieu-v').fill('50000 50000'); await c5.getByRole('button', { name: 'Chạy thử' }).click();
  await expect(c5).toContainText('Phản ví dụ gọn nhất có thể: 1 đơn.');
  await page.locator('#note').fill('Nhân hai số lớn thì ép kiểu trước'); await c5.getByRole('button', { name: 'Ghi vào sổ' }).click();
  await expect(c5.getByRole('link', { name: 'Bài tiếp theo: Đổi ngày ra mili giây' })).toBeVisible();
  const the = c5.locator('.card'); await expect(the.locator('details')).toHaveCount(4); await expect(the.getByText('9,2 tỷ tỷ')).toBeHidden();
  await the.locator('summary').first().click(); await expect(the.getByText('9,2 tỷ tỷ')).toBeVisible();
  await page.reload(); await expect(the).toBeVisible();
  await page.goto('./'); await expect(page.locator('#cards .card')).toHaveCount(2); await expect(page.locator('#cards .card').last()).toContainText('Thẻ ghi nhớ: Tràn số');
  await expect(page.locator('#lesson-link')).toHaveText('Vào bài luyện'); await expect(page.locator('#lesson-summary')).toContainText('Bài luyện "Đổi ngày ra mili giây".');
  expect((await doc(page, V2)).lessons['tong-tien'].done).toBe(true);
});

test('tổng tiền: 375 px không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await datTienDo(page, baiV2(5, null, 'tong-tien'));
  await page.goto(TRANG);
  await expect(page.locator('#cua-4 .cm-content')).toBeVisible();
  for (const nut of ['Không, ra một số khác', 'Không, ra một số khác', 'Có, đúng 10.000.000.000']) await page.getByRole('button', { name: nut }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

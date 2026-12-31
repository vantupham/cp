import { test, expect, doc, V2 } from './chung.mjs';
import { levels } from '../../js/data/levels.js';
// Phản ví dụ nhỏ nhất của từng màn. Màn mới phải thêm vào đây.
const PHA = {
  'so-lon-nhat': { a: '-5' },
  'trung-binh': { a: '1000000000 1000000000 1000000000' },
  'bat-tay': { n: '46342' },
  'doi-tien': { c: '1 3 4', s: '6' },
  'chon-hoat-dong': { v: '1 6\n6 11\n5 7' },
};

test('bẻ hết các màn, sổ dấu hiệu đầy dần', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#book')).toContainText('Sổ đang trống');
  const kq = page.locator('#stage .result');
  for (const [i, l] of levels.entries()) {
    expect(PHA[l.id], `thiếu phản ví dụ cho màn ${l.id}`).toBeTruthy();
    await page.getByRole('button', { name: `Màn ${i + 1}. ${l.title}` }).click();
    await page.getByRole('button', { name: 'Chạy thử' }).click();
    await expect(kq).toContainText('Code vẫn đúng ở đây.'); // input mặc định không làm lộ lỗi
    for (const [k, v] of Object.entries(PHA[l.id])) await page.locator(`#${l.id}-${k}`).fill(v);
    await page.getByRole('button', { name: 'Chạy thử' }).click();
    await expect(kq).toContainText('Bẻ được rồi, sau 2 lần thử!');
    await expect(kq).toContainText('Phản ví dụ gọn nhất có thể');
    await expect(page.locator('#book li')).toHaveCount(i + 1);
    await expect(page.locator('#book')).toContainText(l.sign);
  }
  expect(Object.keys((await doc(page, V2)).broken)).toEqual(levels.map(l => l.id));
  await page.getByRole('link', { name: 'Giải trọn một bài thi' }).click();
  await expect(page.locator('h1')).toHaveText('Tổng tiền đơn hàng');
});

test('nhập sai thì báo lỗi, không tính là bẻ được', async ({ page }) => {
  await page.goto('./');
  await page.locator('#so-lon-nhat-a').fill('1 hai 3');
  await page.getByRole('button', { name: 'Chạy thử' }).click();
  await expect(page.locator('#stage .err')).toHaveText('Chỉ nhập số nguyên, cách nhau bằng dấu cách.');
  await expect(page.locator('#book')).toContainText('Sổ đang trống');
});

test('375 px: trang chủ không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('./');
  await expect(page.locator('#stage form')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('375 px: kết quả dài không bị cắt', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const [man, o, v] of [['bat-tay', 'n', '50000'], ['trung-binh', 'a', '1000000000 1000000000 1000000000']]) {
    await page.goto('index.html?man=' + man);
    await page.locator(`#${man}-${o}`).fill(v); await page.getByRole('button', { name: 'Chạy thử' }).click();
    const khung = await page.locator('.bench').boundingBox();
    for (const dd of await page.locator('.versus dd').all()) {
      const rong = await dd.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; });
      expect(rong).toBeLessThanOrEqual(khung.x + khung.width);
    }
  }
});

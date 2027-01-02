import { test, expect, datTienDo, doc, V2 } from './chung.mjs';
import { levels } from '../../js/data/levels.js';
// Phản ví dụ nhỏ nhất của từng màn. Màn mới phải thêm vào đây.
const PHA = {
  'so-lon-nhat': { a: '-5' },
  'dem-so-le': { a: '-7' },
  'so-lon-nhi': { a: '5 3' },
  'dem-tu': { s: 'a ' },
  'co-so-am': { v: '-1 1\n-1' },
  'trung-binh': { a: '1000000000 1000000000 1000000000' },
  'bat-tay': { n: '46342' },
  'so-nguyen-to': { n: '103' },
  'sap-xep-chen': { a: '7 6 5 4 3 2 1' },
  'dem-bo-ba': { a: '1 2 1', s: '5' },
  'chia-hai-phan': { v: '3 3 2 2 2' },
  'xep-nhu-chu': { a: '10 9' },
  'ai-dung-dau': { a: '5 5' },
  'doi-tien': { c: '1 3 4', s: '6' },
  'chon-hoat-dong': { v: '1 6\n6 11\n5 7' },
};

test('bẻ hết các màn, sổ dấu hiệu đầy dần', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#book')).toContainText('Sổ đang trống');
  const kq = page.locator('#stage .result');
  for (const [i, l] of levels.entries()) {
    expect(PHA[l.id], `thiếu phản ví dụ cho màn ${l.id}`).toBeTruthy();
    await page.goto('index.html?man=' + l.id);
    await expect(page.locator('.tab[aria-pressed=true]')).toContainText(`Màn ${i + 1}. ${l.title}`);
    await page.getByRole('button', { name: 'Chạy thử' }).click();
    await expect(kq).toContainText('Code vẫn đúng ở đây.'); // input mặc định không làm lộ lỗi
    for (const [k, v] of Object.entries(PHA[l.id])) await page.locator(`#${l.id}-${k}`).fill(v);
    await page.getByRole('button', { name: 'Chạy thử' }).click();
    await expect(kq).toContainText('Bẻ được rồi, sau 2 lần thử!');
    await expect(kq).toContainText('Phản ví dụ gọn nhất có thể');
    if (l.id === 'co-so-am') await expect(kq).toContainText('Ở dãy 2, code lấy n = 1 từ một số còn sót');
    await expect(page.locator('#book li')).toHaveCount(i + 1);
    await expect(page.locator('#book')).toContainText(l.sign);
  }
  expect(Object.keys((await doc(page, V2)).broken)).toEqual(levels.map(l => l.id));
  await page.getByRole('link', { name: 'Giải trọn một bài thi' }).click();
  await expect(page.locator('h1')).toHaveText('Đợt nóng dài nhất');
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

test('trang chủ chỉ hiện 3 màn, ưu tiên màn chưa bẻ', async ({ page }) => {
  const da = (...ids) => ({ [V2]: { broken: Object.fromEntries(ids.map(id => [id, { size: 1, sign: 'x', title: id }])), lessons: {} } });
  const ten = i => new RegExp(`^Màn ${i + 1}\\. ${levels[i].title}`), tab = page.locator('.tab');
  await page.goto('./'); await expect(tab).toHaveText([ten(0), ten(1), ten(2)]);
  await datTienDo(page, da(levels[0].id, levels[2].id)); await page.goto('./'); await expect(tab).toHaveText([ten(1), ten(3), ten(4)]);
  await page.goto('index.html?man=' + levels[2].id); await expect(tab).toHaveText([ten(2), ten(3), ten(4)]); await expect(page.locator('.tab[aria-pressed=true]')).toHaveText(ten(2));

  // Bẻ xong thì sang màn chưa bẻ kế tiếp, vòng lại từ đầu nếu cần
  await datTienDo(page, da(...levels.slice(2).map(l => l.id))); const cuoi = levels.length - 1;
  await page.goto('index.html?man=' + levels[cuoi].id);
  for (const [k, v] of Object.entries(PHA[levels[cuoi].id])) await page.locator(`#${levels[cuoi].id}-${k}`).fill(v);
  await page.getByRole('button', { name: 'Chạy thử' }).click(); await page.getByRole('button', { name: 'Sang màn 1' }).click();
  await expect(page.locator('.tab[aria-pressed=true]')).toHaveText(ten(0));
  await page.getByRole('link', { name: `Xem tất cả ${levels.length} màn` }).click(); await expect(page.locator('h1')).toHaveText('Danh sách bài');
});

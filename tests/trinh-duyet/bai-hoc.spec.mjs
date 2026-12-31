import { test, expect, datTienDo, doc, baiV2, nop, BAI, TRANG_BAI, V2 } from './chung.mjs';
import { lesson } from '../../js/data/lessons/doan-con-tong-k.js';
const { solution } = lesson.problem;
const cua = async page => (await doc(page, V2)).lessons[BAI].gate;

test('đi hết 5 cửa rồi tải lại', async ({ page }) => {
  const taiClang = []; page.on('request', r => { if (r.url().includes('/vendor/clang/')) taiClang.push(r.url()); });
  await page.goto(TRANG_BAI);
  await expect(page).toHaveTitle('Đoạn con có tổng K | Nghĩ Rồi Code');
  await expect(page.locator('nav a[aria-current]')).toHaveText('Bài học');
  await expect(page.locator('.gate.locked')).toHaveCount(4);

  const o = page.locator('#cua-1 .cell');
  const chon = async (l, r) => { await o.nth(l).click(); await o.nth(r).click(); };
  await chon(0, 1); await expect(page.locator('#cua-1')).toContainText('có tổng 0, không phải 1');
  for (const [l, r] of [[0, 0], [2, 2], [3, 3], [0, 2], [3, 1]]) await chon(l, r); // chọn ngược cũng được
  await expect(page.locator('#cua-1')).toContainText('Đủ 5 đoạn!');
  expect(await cua(page)).toBe(2);

  await page.locator('#n').fill('5.30103');
  await expect(page.locator('.race output')).toHaveText('n = 200.000');
  await expect(page.locator('.lane.late .name')).toHaveText(['O(n³)', 'O(n²)']);
  await page.getByRole('button', { name: 'Không, cần cỡ O(n log n) trở xuống' }).click();
  expect(await cua(page)).toBe(2); // cần đúng cả hai câu
  await page.getByRole('button', { name: 'Khoảng 20 tỷ, dùng long long' }).click();
  expect(await cua(page)).toBe(3);

  await page.getByRole('button', { name: 'Duyệt mọi đoạn, cộng dồn' }).click();
  await expect(page.locator('#cua-4')).toHaveClass(/locked/);
  await page.getByRole('button', { name: 'Tổng tiền tố, đếm bằng map' }).click();
  const hoi = page.locator('#cua-3 .ask');
  await hoi.getByRole('button', { name: 'Cộng 1 vào sum' }).click();
  await hoi.getByRole('button', { name: 'Tính sum − K' }).click();
  await hoi.getByRole('button', { name: '1', exact: true }).click();
  await expect(hoi).toContainText('Đúng, 1 lần.');

  const soan = page.locator('#cua-4 .cm-content');
  await soan.click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(solution);
  expect(taiClang, 'chưa bấm chạy thì chưa được tải trình biên dịch').toEqual([]);
  await page.getByRole('button', { name: 'Chạy với input này' }).click();
  await expect(page.locator('#cua-4 .result')).toContainText('Khớp với ví dụ.', { timeout: 45_000 });
  await nop(page).click();
  await expect(page.locator('#cua-4 .result')).toContainText('100 điểm', { timeout: 45_000 });

  const c5 = page.locator('#cua-5');
  await page.locator('#thieu-so-0-a').fill('5'); await page.locator('#thieu-so-0-k').fill('5');
  await c5.getByRole('button', { name: 'Chạy thử' }).click();
  await expect(c5).toContainText('Bẻ được rồi');
  await page.locator('#note').fill('ngắn'); await c5.getByRole('button', { name: 'Ghi vào sổ' }).click();
  await expect(c5).toContainText('Viết ít nhất một câu ngắn');
  await page.locator('#note').fill('Đếm đoạn có tổng cố định'); await c5.getByRole('button', { name: 'Ghi vào sổ' }).click();
  await expect(c5).toContainText('Đã ghi vào sổ.');
  await expect(c5.getByRole('link', { name: 'Bài tiếp theo: Tổng tiền đơn hàng' })).toHaveAttribute('href', 'bai-hoc.html?id=tong-tien');

  await page.reload();
  await expect(soan).toContainText('cnt[0] = 1');
  await expect(page.locator('.gate.locked')).toHaveCount(0);
  await expect(page.locator('#note')).toHaveValue('Đếm đoạn có tổng cố định');

  await page.goto('./');
  await expect(page.locator('#book')).toContainText('Đếm đoạn có tổng cố định');
  await expect(page.locator('#book')).toContainText('Bạn tự viết sau bài "Đoạn con có tổng K"');
  await expect(page.locator('#book')).toContainText('Quên một dòng');
  await expect(page.locator('#lesson-link')).toHaveText('Vào bài học');
});

test('vào thẳng phần viết code', async ({ page }) => {
  await page.goto(TRANG_BAI);
  await page.getByRole('button', { name: 'Mình biết hướng giải rồi' }).click();
  await expect(page.locator('#cua-4 .cm-content')).toBeVisible();
  await expect(page.locator('#cua-5')).toHaveClass(/locked/);
});

for (const q of ['', '?id=khong-co', '?id=__proto__', '?id=../levels'])
  test(`id sai: "${q}"`, async ({ page }) => {
    await page.goto('bai-hoc.html' + q);
    await expect(page.locator('h1')).toHaveText('Không tìm thấy bài này');
    await expect(page.locator('.gate')).toHaveCount(0);
    await page.getByRole('link', { name: 'Về trang chủ' }).click();
    await expect(page).toHaveURL(/\/cp\/index\.html$/);
  });

test('link cũ bai-mau.html chuyển hướng, giữ phần #', async ({ page }) => {
  await page.goto('bai-mau.html#cua-1');
  await expect(page).toHaveURL(new RegExp(`/cp/bai-hoc\\.html\\?id=${BAI}#cua-1$`));
  await expect(page.locator('#cua-1 .cell')).toHaveCount(4);
});

test('375 px: bài học không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await datTienDo(page, baiV2(5));
  await page.goto(TRANG_BAI);
  await expect(page.locator('#cua-4 .cm-content')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

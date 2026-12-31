import { test, expect, datTienDo, BAI, TRANG_BAI, V1, V2 } from './chung.mjs';
import { lessons } from '../../js/data/lessons/index.js';
import { levels } from '../../js/data/levels.js';
const bai = (gate, done = false) => ({ gate, code: null, note: done ? 'ghi chú của mình' : '', done });
const luu = (lessons, broken = {}) => ({ [V2]: { broken, lessons } });
const muc = (page, ten) => page.locator('.items li').filter({ has: page.getByRole('link', { name: ten, exact: true }) });
// Danh sách giả, cố ý không xếp theo chặng. Mọi bài dùng chung nội dung của bài thật.
const GIA = `export const lessons = [
  ['${BAI}', 'Bài C', 2], ['bai-d', 'Bài D', 5], ['bai-a', 'Bài A', 0], ['bai-b', 'Bài B', 0]
].map(([id, title, stage]) => ({ id, title, stage, summary: 'Tóm tắt ' + title, load: () => import('./${BAI}.js') }));
export const lessonUrl = id => 'bai-hoc.html?id=' + encodeURIComponent(id);`;
const dungGia = page => page.route('**/js/data/lessons/index.js', r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: GIA }));

test('máy mới: chia chặng, trạng thái, bài nên làm', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('navigation').getByRole('link', { name: 'Bài học' }).click();
  await expect(page).toHaveTitle('Danh sách bài | Nghĩ Rồi Code');
  await expect(page.locator('nav a[aria-current=page]')).toHaveText('Bài học');
  await expect(page.locator('#next h2')).toHaveText('Nên làm tiếp: Đợt nóng dài nhất');
  await expect(page.locator('#next .btn')).toHaveText('Vào bài học');
  await expect(page.locator('.items li')).toHaveCount(lessons.length + levels.length);
  await expect(muc(page, 'Đoạn con có tổng K').locator('.status')).toHaveText('Chưa học');
  await expect(page.locator('#chang-4 .status')).toHaveText(['Chưa bẻ', 'Chưa bẻ']);
  await expect(page.locator('.soon')).toContainText('chặng 3 (Tìm kiếm)');
  await expect(page.locator('#chang-3')).toHaveCount(0);
  await page.locator('#next .btn').click();
  await expect(page.locator('h1')).toHaveText('Đợt nóng dài nhất');
});

test('tiến độ v1: đang học dở', async ({ page }) => {
  await datTienDo(page, { [V1]: { broken: { 'doi-tien': { size: 3, sign: 'x', title: 'Đổi tiền' } }, gate: 3, code: null, note: '', done: false } });
  await page.goto('danh-sach.html');
  await expect(page.locator('#next .btn')).toHaveText('Làm tiếp từ cửa 3');
  await expect(muc(page, 'Đoạn con có tổng K').locator('.status')).toHaveText('Đang ở cửa 3');
  await expect(muc(page, 'Đổi tiền').locator('.status')).toHaveText('Đã bẻ');
});

test('xong hết: gợi ý viết lại và luyện thêm', async ({ page }) => {
  await datTienDo(page, luu(Object.fromEntries(lessons.map(l => [l.id, bai(5, true)]))));
  await page.goto('danh-sach.html');
  await expect(page.locator('#next h2')).toHaveText('Bạn đã xong mọi bài ở đây');
  await expect(page.locator('#next a')).toHaveText(['LQDOJ', 'VNOJ', 'CSES']);
  await expect(muc(page, 'Đoạn con có tổng K').locator('.status')).toHaveText('Đã xong');
});

test('nhiều bài: xếp theo chặng, chọn đúng bài tiếp theo ở cả ba trang', async ({ page }) => {
  await dungGia(page);
  const nen = async (lessons, ten, nut) => {
    await datTienDo(page, luu(lessons));
    await page.goto('danh-sach.html');
    await expect(page.locator('#next h2')).toHaveText('Nên làm tiếp: ' + ten); await expect(page.locator('#next .btn')).toHaveText(nut);
    const href = await page.locator('#next .btn').getAttribute('href');
    await page.goto('./');
    await expect(page.locator('#lesson-link')).toHaveAttribute('href', href); await expect(page.locator('#lesson-link')).toHaveText(nut);
    await expect(page.locator('#lesson-summary')).toHaveText('Tóm tắt ' + ten);
  };
  await nen({}, 'Bài A', 'Vào bài học');
  await nen({ 'bai-a': bai(5, true) }, 'Bài B', 'Vào bài học');
  await nen({ 'bai-d': bai(2) }, 'Bài D', 'Làm tiếp từ cửa 2'); // học dở đi trước bài chưa học
  await nen({ 'bai-d': bai(2), 'bai-b': bai(4) }, 'Bài B', 'Làm tiếp từ cửa 4');
  await page.goto('danh-sach.html');
  await expect(page.locator('.stage h2')).toHaveText(['Chặng 0. Khởi động', 'Chặng 1. Đo lường', 'Chặng 2. Dãy số', 'Chặng 4. Lựa chọn', 'Chặng 5. Quy hoạch động']);
  await expect(page.locator('#chang-0 .item')).toHaveText(['Bài A', 'Bài B', ...levels.filter(l => l.stage === 0).map(l => l.title)]);

  await datTienDo(page, luu({ [BAI]: bai(5), 'bai-a': bai(5, true) }));
  await page.goto(TRANG_BAI);
  await page.locator('#note').fill('Đếm đoạn có tổng cố định'); await page.getByRole('button', { name: 'Ghi vào sổ' }).click();
  await page.getByRole('link', { name: 'Bài tiếp theo: Bài B' }).click();
  await expect(page).toHaveURL(/\?id=bai-b$/);
});

test('mở thẳng một màn bằng ?man=', async ({ page }) => {
  await page.goto('danh-sach.html');
  await muc(page, 'Đổi tiền').getByRole('link').press('Enter');
  await expect(page).toHaveURL(/\/cp\/index\.html\?man=doi-tien#play$/);
  await expect(page.locator('.tab[aria-pressed=true]')).toContainText('Đổi tiền');
  for (const q of ['khong-co', '__proto__', '']) {
    await page.goto('index.html?man=' + q);
    await expect(page.locator('.tab[aria-pressed=true]')).toContainText('Số lớn nhất');
  }
});

test('tab khác đổi tiến độ thì danh sách tự cập nhật', async ({ page, context }) => {
  await page.goto('danh-sach.html');
  const khac = await context.newPage(); await khac.goto(TRANG_BAI);
  await khac.getByRole('button', { name: 'Mình biết hướng giải rồi' }).click();
  await expect(muc(page, 'Đoạn con có tổng K').locator('.status')).toHaveText('Đang ở cửa 4');
  await expect(page.locator('#next .btn')).toHaveText('Làm tiếp từ cửa 4');
});

test('375 px: danh sách không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('danh-sach.html');
  await expect(page.locator('.items li').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

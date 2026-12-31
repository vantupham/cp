import { test, expect, datTienDo, doc, BAI, TRANG_BAI, V1, V2 } from './chung.mjs';
const cu = { broken: { 'so-lon-nhat': { size: 1, sign: 'Dấu hiệu cũ', title: 'Số lớn nhất' } }, gate: 3, code: '// code cũ', note: 'ghi chú cũ của mình', done: false };

test('chuyển v1 sang v2, rồi xóa tiến độ', async ({ page }) => {
  await datTienDo(page, { [V1]: cu });
  await page.goto('./');
  await expect(page.locator('#book')).toContainText('Dấu hiệu cũ');
  await expect(page.locator('#book')).toContainText('ghi chú cũ của mình');
  await page.getByRole('link', { name: 'Làm tiếp từ cửa 3' }).click();
  await expect(page.locator('.gate.locked')).toHaveCount(2);
  await page.getByRole('button', { name: 'Mình biết hướng giải rồi' }).click();
  await expect(page.locator('#cua-4 .cm-content')).toContainText('// code cũ');
  expect(await doc(page, V1)).toEqual(cu); // bản dự phòng còn nguyên
  expect(await doc(page, V2)).toEqual({ broken: cu.broken, lessons: { [BAI]: { gate: 4, code: cu.code, note: cu.note, done: false } } });

  await page.goto('./');
  page.once('dialog', d => d.dismiss());
  await page.locator('#reset').click();
  expect(await doc(page, V2)).not.toBeNull(); // bấm Hủy thì không mất gì
  page.once('dialog', d => d.accept());
  await page.locator('#reset').click();
  await expect(page.locator('#book')).toContainText('Sổ đang trống');
  expect(await doc(page, V1)).toBeNull();
  expect(await doc(page, V2)).toBeNull();
});

const HONG = {
  'v1 không phải JSON': [{ [V1]: '{hỏng' }, 'Vào bài mẫu'],
  'v2 là null': [{ [V2]: 'null' }, 'Vào bài mẫu'],
  'v2 sai kiểu': [{ [V2]: { broken: [1], lessons: { [BAI]: { gate: '9', code: 7, note: null }, x: 3 } } }, 'Vào bài mẫu'],
  'v2 hỏng, v1 còn tốt': [{ [V2]: '{{', [V1]: cu }, 'Làm tiếp từ cửa 3'],
};
for (const [ten, [data, nhan]] of Object.entries(HONG))
  test(`dữ liệu hỏng: ${ten}`, async ({ page }) => {
    await datTienDo(page, data);
    await page.goto('./');
    await expect(page.locator('#lesson-link')).toHaveText(nhan);
    await page.goto(TRANG_BAI);
    await expect(page.locator('#cua-1 .cell')).toHaveCount(4);
  });

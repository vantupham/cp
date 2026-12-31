import { test, expect, datTienDo, doc, BAI, TRANG_BAI, V1, V2 } from './chung.mjs';
import { readFile } from 'node:fs/promises';
const TRUOC = 'nghi-roi-code-truoc-khi-nhap';
const bai = (gate, code, note = '', done = false) => ({ gate, code, note, done });
const MAY_CU = { broken: { 'so-lon-nhat': { size: 1, sign: 'Dấu hiệu máy cũ', title: 'Số lớn nhất' } }, lessons: { [BAI]: bai(4, '// code máy cũ ≤ ế', 'ghi chú máy cũ'), 'bai-chua-biet': bai(2, null) } };
const MAY_NAY = { broken: {}, lessons: { [BAI]: bai(3, '// code máy này') } };
const file = (data, them = {}) => JSON.stringify({ app: 'nghi-roi-code', version: 2, exportedAt: '2026-12-31T00:00:00Z', data, ...them });
const tho = (page, k) => page.evaluate(k => localStorage.getItem(k), k);
const say = page => page.locator('#data-say');
/** Chọn file rồi trả lời hộp thoại. Trả về câu hỏi đã hiện, hoặc null. */
async function nhap(page, text, dongY = true) {
  let hoi = null; const nghe = d => { hoi = d.message(); return dongY ? d.accept() : d.dismiss(); };
  page.on('dialog', nghe);
  await say(page).evaluate(e => e.replaceChildren());
  // Giữ một listener suốt test: Playwright bật, tắt việc chặn hộp chọn file theo listener, và trên Firefox lần bật sau có thể đến trễ.
  if (!page.listenerCount('filechooser')) page.on('filechooser', () => {});
  const chon = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Nhập từ file' }).click();
  await (await chon).setFiles({ name: 'tien-do.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await expect(say(page)).not.toBeEmpty();
  page.off('dialog', nghe); return hoi;
}

test('xuất ở máy cũ, nhập ở trình duyệt trống khác', async ({ page, browser, baseURL }) => {
  await datTienDo(page, { [V2]: MAY_CU });
  await page.goto('./');
  const tai = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải tiến độ về máy' }).press('Enter');
  const d = await tai; expect(d.suggestedFilename()).toMatch(/^nghi-roi-code-\d{4}-\d\d-\d\d\.json$/);
  const text = await readFile(await d.path(), 'utf8');

  const ctx = await browser.newContext({ baseURL }), moi = await ctx.newPage();
  await moi.goto('./');
  await expect(moi.locator('#export')).toBeHidden(); await expect(moi.locator('#undo')).toBeHidden(); await expect(moi.locator('#reset')).toBeHidden();
  const hoi = await nhap(moi, text);
  expect(hoi).toContain('File có 1 màn đã bẻ và 2 bài học.'); expect(hoi).toContain('Máy này đang có 0 màn đã bẻ và 0 bài học.');
  await expect(say(moi)).toHaveText('Đã nhập 1 màn đã bẻ và 2 bài học.');
  const { rev, ...v2 } = await doc(moi, V2); expect(v2).toEqual(MAY_CU);
  await expect(moi.locator('#book')).toContainText('Dấu hiệu máy cũ');
  await expect(moi.locator('#book')).toContainText('ghi chú máy cũ');
  await expect(moi.locator('.tab').first()).toContainText('đã bẻ');
  await moi.getByRole('link', { name: 'Làm tiếp từ cửa 4' }).click();
  await expect(moi.locator('#cua-4 .cm-content')).toContainText('// code máy cũ ≤ ế');
  await expect(moi.locator('.gate.locked')).toHaveCount(1);
  await ctx.close();
});

test('nhập đè, hoàn tác, rồi xóa hết', async ({ page }) => {
  await datTienDo(page, { [V2]: MAY_NAY });
  await page.goto('./');
  await nhap(page, file(MAY_CU), false);
  await expect(say(page)).toContainText('Đã hủy');
  expect(await doc(page, V2)).toEqual(MAY_NAY); expect(await tho(page, TRUOC)).toBeNull();

  await nhap(page, '\uFEFF' + file(MAY_CU));
  await expect(page.locator('#lesson-link')).toHaveText('Làm tiếp từ cửa 4');
  await page.reload(); // tải lại vẫn hoàn tác được
  page.once('dialog', d => d.accept());
  await page.getByRole('button', { name: 'Hoàn tác lần nhập' }).click();
  await expect(say(page)).toContainText('Đã quay về');
  await expect(page.locator('#lesson-link')).toHaveText('Làm tiếp từ cửa 3');
  await expect(page.locator('#book')).toContainText('Sổ đang trống');
  await expect(page.locator('#undo')).toBeHidden();
  const { rev, ...v2 } = await doc(page, V2); expect(v2).toEqual(MAY_NAY);

  await nhap(page, file(MAY_CU));
  page.once('dialog', d => d.accept());
  await page.getByRole('button', { name: 'Xóa tiến độ trên máy này' }).click();
  await expect(page.locator('#reset')).toBeHidden();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test('sổ trống nhưng đã qua cửa: vẫn xuất và xóa được', async ({ page }) => {
  await datTienDo(page, { [V1]: { broken: {}, gate: 3, code: null, note: '', done: false } });
  await page.goto('./');
  await expect(page.locator('#book')).toContainText('Sổ đang trống');
  await expect(page.locator('#export')).toBeVisible(); await expect(page.locator('#reset')).toBeVisible();
});

const HONG = {
  'không phải JSON': ['{"app": "nghi-roi', 'bị hỏng'],
  'file rỗng': ['', 'bị hỏng'],
  'JSON của trang khác': ['{"broken":{},"lessons":{}}', 'không phải file tiến độ'],
  'là null': ['null', 'không phải file tiến độ'],
  'phiên bản mới hơn': [file(MAY_CU, { version: 3 }), 'phiên bản mới hơn'],
  'phiên bản lạ': [file(MAY_CU, { version: '2' }), 'thiếu dữ liệu'],
  'thiếu lessons': [file({ broken: MAY_CU.broken }), 'thiếu dữ liệu'],
  'lessons là mảng': [file({ broken: {}, lessons: [] }), 'thiếu dữ liệu'],
  'không có tiến độ': [file({ broken: {}, lessons: {} }), 'không có tiến độ nào'],
  'lớn hơn 1 MB': [file(MAY_CU, { them: 'x'.repeat(1 << 20) }), 'quá lớn'],
};
test('file hỏng: báo lý do, dữ liệu cũ còn nguyên', async ({ page }) => {
  await datTienDo(page, { [V2]: MAY_NAY });
  await page.goto('./');
  const goc = await tho(page, V2);
  for (const [ten, [text, loi]] of Object.entries(HONG)) await test.step(ten, async () => {
    expect(await nhap(page, text)).toBeNull(); // không hỏi thay dữ liệu
    await expect(say(page).locator('.err')).toContainText(loi);
    expect(await tho(page, V2)).toBe(goc); expect(await tho(page, TRUOC)).toBeNull();
  });
});

test('mục sai kiểu được làm sạch, mã HTML chỉ hiện thành chữ', async ({ page }) => {
  const doc1 = '<img src=x onerror="window.dinh=1"><script>window.dinh=1</script>';
  await page.goto('./');
  await nhap(page, file({ broken: { a: { size: 2, sign: doc1, title: doc1 }, b: 5 }, lessons: { [BAI]: { gate: 99, code: 1, note: doc1, done: 'x' }, c: null } }));
  await expect(page.locator('#book .sign')).toHaveText([doc1, doc1]);
  expect(await page.locator('#book img, #book script').count()).toBe(0);
  expect(await page.evaluate(() => window.dinh)).toBeUndefined();
  expect((await doc(page, V2)).lessons).toEqual({ [BAI]: { gate: 5, code: null, note: doc1, done: false } });
});

test('không ghi được: báo lỗi, dữ liệu cũ còn nguyên', async ({ page }) => {
  await datTienDo(page, { [V2]: MAY_NAY });
  await page.goto('./');
  const goc = await tho(page, V2);
  for (const khoa of [V2, TRUOC]) {
    await page.evaluate(k => { const cu = window.__cu ||= Storage.prototype.setItem; Storage.prototype.setItem = function (a, b) { if (a === k) throw new DOMException('hết chỗ', 'QuotaExceededError'); return cu.call(this, a, b); }; }, khoa);
    await nhap(page, file(MAY_CU));
    await expect(say(page).locator('.err')).toContainText('Trình duyệt không lưu được');
    expect(await tho(page, V2)).toBe(goc); expect(await tho(page, TRUOC)).toBeNull();
    await expect(page.locator('#lesson-link')).toHaveText('Làm tiếp từ cửa 3');
  }
});

test('hai tab: nhập ở trang chủ, tab bài học không ghi đè', async ({ page, context }) => {
  await datTienDo(page, { [V2]: MAY_NAY });
  const hoc = await context.newPage(); await hoc.goto(TRANG_BAI);
  const soan = hoc.locator('#cua-3'); await expect(soan).toBeVisible();
  await page.goto('./'); await nhap(page, file(MAY_CU));
  const o = hoc.locator('#cua-4 .cm-content'); await expect(o).toContainText('// code máy cũ');
  await o.click(); await hoc.keyboard.press('ControlOrMeta+End'); await hoc.keyboard.insertText('\n// gõ thêm');
  await expect.poll(async () => (await doc(page, V2)).lessons[BAI].code).toBe('// code máy cũ ≤ ế\n// gõ thêm');
  const v = await doc(page, V2); expect(v.broken).toEqual(MAY_CU.broken); expect(v.lessons['bai-chua-biet']).toBeTruthy();

  // Chiều ngược lại: trang chủ thấy ghi chú mới mà không cần tải lại, và không ghi đè code
  await hoc.getByRole('button', { name: 'Gợi ý' }).first().click(); // tab bài học không bị tải lại khi chỉ gõ code
  await page.getByRole('button', { name: /Đổi tiền/ }).click();
  await page.locator('#doi-tien-c').fill('1 3 4'); await page.locator('#doi-tien-s').fill('6'); await page.getByRole('button', { name: 'Chạy thử' }).click();
  const v3 = await doc(page, V2); expect(v3.lessons[BAI].code).toContain('// gõ thêm'); expect(Object.keys(v3.broken)).toHaveLength(2);
  await expect(hoc.locator('#cua-4 .hints li')).toHaveCount(1);

  page.once('dialog', d => d.accept()); await page.getByRole('button', { name: 'Xóa tiến độ trên máy này' }).click();
  await expect(hoc.locator('.gate.locked')).toHaveCount(4);
});

test('375 px: mục tiến độ không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await datTienDo(page, { [V2]: MAY_NAY, [TRUOC]: MAY_CU });
  await page.goto('./');
  for (const id of ['export', 'import', 'undo', 'reset']) await expect(page.locator('#' + id)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

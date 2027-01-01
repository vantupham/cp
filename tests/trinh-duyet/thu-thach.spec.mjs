import { readFileSync } from 'node:fs';
import { test, expect, datTienDo, doc, nop, V2 } from './chung.mjs';
import { lesson } from '../../js/data/lessons/thu-thach-0.js';
const ID = 'thu-thach-0', TRANG = 'bai-hoc.html?id=' + ID, P = lesson.programs, kq = page => page.locator('.fix .result');
const b = (gate, code = null, done = false) => ({ gate, code, note: '', done }), luu = lessons => ({ [V2]: { broken: {}, lessons } });
const thay = (s, tu, den) => { if (!s.includes(tu)) throw new Error('Không thấy ' + tu); return s.replace(tu, den); };
const diem = async (page, n) => expect(kq(page).locator('> .remark')).toHaveText(n === 100 ? '100 điểm. Trọn vẹn!' : `${n} điểm.`, { timeout: 45_000 });
const tab = (page, k) => page.locator('.tab').nth(k);

// Code ban đầu và các cách sửa dở phải ra đúng mức điểm. Không lời báo nào được nói ra nguyên nhân.
const G = P[4].problem.starter;
for (const [k, ten, code, n, bao] of [
  [0, 'code ban đầu', P[0].problem.starter, 0, 'Dãy 20, 22, 21: chương trình dừng giữa chừng.'],
  [1, 'code ban đầu', P[1].problem.starter, 40, 'Dãy -4, -7, -3: cần -3, code in ra KHONG.'],
  [2, 'code ban đầu', P[2].problem.starter, 0, 'Các tên "Tat den": cần Tat den, code in ra không gì cả.'],
  [3, 'code ban đầu', P[3].problem.starter, 40, 'Các chuỗi TTTB, HT: ở dòng 2 của output, cần 1, code in ra 3.'],
  [3, 'chỉ đặt lại best', thay(P[3].problem.starter, 'string s;', 'string s; best = 0;'), 40, 'Các chuỗi BT, TTB: ở dòng 2 của output, cần 2, code in ra 3.'],
  [4, 'code ban đầu', G, 40, 'cần 10.67, code in ra 10.00.'],
  [4, 'chỉ sửa phép chia', thay(G, 'tien / soLuong', '(double)tien / soLuong'), 70, '1.000.000 cái giá 1.000.000: cần 1000000.00'],
  [4, 'chỉ sửa phép nhân', thay(G, 'a * b', '1LL * a * b'), 40, 'cần 10.67, code in ra 10.00.'],
])
  test(`thử thách ${k + 1}, ${ten}: ${n} điểm`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium');
    await datTienDo(page, luu({ [ID]: b(2), [`${ID}-${k + 1}`]: b(2, code) })); await page.goto(TRANG); await tab(page, k).click();
    await nop(page).click(); await diem(page, n); await expect(nop(page)).toBeEnabled({ timeout: 20_000 });
    await expect(kq(page).locator('.diag')).toContainText(bao);
    await expect(kq(page)).not.toContainText(/Tràn số|ngoài mảng|Kiểm tra biến|đáng ngờ/);
  });

test('thử thách: tìm lỗi, sửa cả 5, rồi xong', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(TRANG); const sua = page.locator('.fix'), dong = t => sua.locator('.line').filter({ hasText: t });
  await expect(page.locator('.tab')).toHaveCount(5); await expect(tab(page, 0)).toHaveAttribute('aria-pressed', 'true');
  await sua.getByRole('button', { name: 'Chạy thử' }).click(); await expect(kq(page)).toContainText('Chương trình dừng giữa chừng với input này.', { timeout: 45_000 });
  await dong('int dem = 0;').click(); await expect(sua).toContainText('Chưa phải dòng này.'); await expect(sua).toContainText('Biến đếm bắt đầu từ 0 là đúng.'); await expect(nop(page)).toHaveCount(0);

  // Chạy thử: input của ví dụ thì trang so giúp, input khác thì tự so
  await tab(page, 2).click(); const chay = sua.getByRole('button', { name: 'Chạy thử' });
  await chay.click(); await expect(kq(page)).toContainText('Khớp với ví dụ trong đề.', { timeout: 45_000 });
  await page.locator('#own').fill('1\nSo do'); await chay.click(); await expect(kq(page)).toContainText('Tự tính đáp án'); await tab(page, 0).click();

  for (const [k, p] of P.entries()) {
    await expect(sua.locator('> h2')).toHaveText(p.title);
    for (const [i, loi] of p.bugs.entries()) { await dong(loi.at[0]).first().click(); if (i + 1 < p.bugs.length) { await expect(sua).toContainText('Còn lỗi nữa.'); await expect(nop(page)).toHaveCount(0); } }
    await expect(sua.locator('h3').first()).toBeFocused(); for (const loi of p.bugs) await expect(sua).toContainText(loi.why); await expect(sua).not.toContainText('[object');
    await sua.locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(p.problem.solution);
    await nop(page).click(); await diem(page, 100); await expect(sua.locator('.after')).toContainText(`Bạn chỉ đổi ${p.bugs.length} dòng, gọn như cách sửa mẫu.`);
    await expect(tab(page, k)).toContainText('đã sửa'); await expect(nop(page)).toBeEnabled();
    if (k === 0) { // quay lại danh sách giữa chừng
      await page.goto('danh-sach.html'); await expect(page.locator('.items li').filter({ hasText: lesson.title }).locator('.status')).toHaveText('Đã sửa 1/5'); await expect(page.locator('#next .btn')).toHaveText('Làm tiếp thử thách');
      await page.goto(TRANG);
    } else if (k < 4) await sua.getByRole('button', { name: `Sang chương trình ${k + 2}` }).click();
  }
  await expect(page.locator('#lesson')).toContainText('Sửa xong cả 5 chương trình!'); await expect(page.locator('#lesson > div').last()).not.toContainText(/false|undefined|null/); await expect(page.getByRole('link', { name: /^Bài tiếp theo/ })).toBeVisible();
  expect((await doc(page, V2)).lessons[ID].done).toBe(true);
  await page.goto('danh-sach.html'); await expect(page.locator('.items li').filter({ hasText: lesson.title }).locator('.status')).toHaveText('Đã xong');
});

test('thử thách: các dòng code thẳng hàng, kể cả dòng đã tìm đúng', async ({ page }) => {
  await datTienDo(page, luu({})); await page.goto(TRANG); await tab(page, 4).click(); await page.locator('.line').filter({ hasText: 'tien += a * b;' }).click();
  const li = await page.locator('.fix .code li').evaluateAll(x => x.map(e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(), n = w.nextNode(); r.setStart(n, 0); r.setEnd(n, 1); return { cao: e.getBoundingClientRect().height, trai: r.getBoundingClientRect().left }; }));
  for (const k of ['cao', 'trai']) { const v = li.map(x => x[k]); expect(Math.max(...v) - Math.min(...v), k).toBeLessThan(1); }
});

test('thử thách: tiến độ xuất ra và nhập lại được', async ({ page }) => {
  await datTienDo(page, luu({ [ID]: b(2), [`${ID}-1`]: b(2, '// bản của mình', true), [`${ID}-2`]: b(2, '// đang sửa') })); await page.goto('./');
  const tai = page.waitForEvent('download'); await page.getByRole('button', { name: /^(Tải|Xuất)/ }).click(); const file = await (await tai).path(), truoc = (await doc(page, V2)).lessons;
  await page.evaluate(() => localStorage.clear()); await page.goto('./'); let hoi = ''; page.on('dialog', d => { hoi = d.message(); d.accept(); });
  await page.locator('input[type=file]').setInputFiles({ name: 'a.json', mimeType: 'application/json', buffer: readFileSync(file) });
  await expect.poll(async () => (await doc(page, V2))?.lessons).toEqual(truoc); expect(hoi).toContain('0 màn đã bẻ và 1 bài học');
});

test('thử thách: 375 px không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 }); await datTienDo(page, luu({ [ID]: b(2), [`${ID}-2`]: b(2) })); await page.goto(TRANG);
  for (let k = 0; k < 5; k++) { await tab(page, k).click(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375); }
});

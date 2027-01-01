// Thử thách chặng 1: đoán số bước, chạy thật, rồi sửa chương trình chậm.
import { test, expect, datTienDo, doc, nop, V2 } from './chung.mjs';
import { lesson } from '../../js/data/lessons/thu-thach-1.js';
const ID = lesson.id, TRANG = 'bai-hoc.html?id=' + ID, P = lesson.programs, SO = P.length;
const b = (gate, them = {}) => ({ gate, code: null, note: '', done: false, ...them }), luu = lessons => ({ [V2]: { broken: {}, lessons } });
const tab = (page, k) => page.locator('.tab').nth(k), nut = (page, name) => page.locator('.fix').getByRole('button', { name, exact: true });
const diem = async (page, n) => expect(page.locator('.fix .result > .remark')).toHaveText(n === 100 ? '100 điểm. Trọn vẹn!' : `${n} điểm.`, { timeout: 45_000 });
const buoc = (p, dung) => p.guess.steps.find(x => x[1] === dung)[0];
async function doan(page, p, dungBuoc, dungGio) {
  await nut(page, buoc(p, dungBuoc)).click(); await expect(nut(page, 'Chốt và chạy thật')).toBeDisabled();
  await nut(page, !!p.bugs === dungGio ? 'Quá giờ' : 'Kịp').click(); await nut(page, 'Chốt và chạy thật').click();
  await expect(page.locator('.ran')).toContainText(p.bugs ? 'quá 3 giây, đã dừng.' : 'chạy xong sau', { timeout: 45_000 });
}

test('đoán quá giờ: đi hết, đoán sai chương trình đầu', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(TRANG); const sua = page.locator('.fix');
  await expect(page.locator('.tab')).toHaveCount(SO);
  for (const [k, p] of P.entries()) {
    await expect(sua.locator('> h2')).toHaveText(p.title); await expect(sua).not.toContainText(p.guess.why);
    await doan(page, p, k > 0, k > 0);
    await expect(page.locator('.ran').locator('..')).not.toContainText(/false|undefined|null|\[object/); await expect(sua).toContainText(k ? 'Đoán đúng cả hai!' : 'Chưa đúng, nhưng giờ bạn biết rồi.'); await expect(sua).toContainText(p.guess.why); await expect(sua).toContainText(p.guess.steps.find(x => x[1])[2]);
    expect((await doc(page, V2)).lessons[`${ID}-${k + 1}`]).toMatchObject({ first: k > 0, done: !p.bugs });
    if (p.bugs) {
      await nut(page, 'Tìm dòng tốn thời gian nhất').click();
      const [dong, loi] = Object.entries(p.innocent).at(-2); await sua.locator('.line').filter({ hasText: dong }).first().click(); await expect(sua).toContainText('Chưa phải dòng này.'); await expect(sua).toContainText(loi); await expect(nop(page)).toHaveCount(0);
      await sua.locator('.line').filter({ hasText: p.bugs[0].at[0] }).click(); await expect(sua.locator('h3').first()).toBeFocused(); await expect(sua).toContainText('Code chậm đã có sẵn');
      await sua.locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(p.problem.solution);
      await nop(page).click(); await diem(page, 100); await expect(sua.locator('.after')).toContainText('gọn như cách sửa mẫu.');
    }
    await expect(tab(page, k)).toContainText('đã xong'); await expect(sua.locator('.after')).toContainText(p.sign); await expect(sua).not.toContainText('[object');
    if (k + 1 < SO) await nut(page, `Sang chương trình ${k + 2}`).click();
    if (k === 0) {
      await page.goto('danh-sach.html'); await expect(page.locator('.items li').filter({ hasText: lesson.title }).locator('.status')).toHaveText(`Đã xong 1/${SO}`); await page.goto(TRANG);
      await expect(tab(page, 1)).toHaveAttribute('aria-pressed', 'true'); await tab(page, 0).click(); await expect(sua).toContainText('Chương trình này kịp giờ.'); await tab(page, 1).click();
    }
  }
  await expect(page.locator('#lesson')).toContainText(`Xong cả ${SO} chương trình!`); await expect(page.locator('#lesson')).toContainText(`Bạn đoán đúng ngay lần đầu ${SO - 1} trên ${SO} chương trình`);
  await expect(page.locator('#lesson > div').last()).not.toContainText(/false|undefined|null/); expect((await doc(page, V2)).lessons[ID].done).toBe(true);
});

for (const [k, p] of P.entries()) if (p.bugs) test(`đoán quá giờ, chương trình ${k + 1}: code ban đầu được 40 điểm`, async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  await datTienDo(page, luu({ [ID]: b(2), [`${ID}-${k + 1}`]: b(2, { first: true }) })); await page.goto(TRANG); await tab(page, k).click();
  await nop(page).click(); await diem(page, 40); await expect(page.locator('.fix .diag')).toContainText('code chạy quá 3 giây.');
});

const sua = (k, tu, den) => { const s = P[k].problem.starter; if (!s.includes(tu)) throw new Error('Không thấy ' + tu); return s.replace(tu, den); };
const Z = P[2].problem.starter.match(/ *for \(int z[^]*?\n {12}\}\n/)[0];
for (const [k, ten, code, n, bao] of [
  [1, 'sắp xếp rồi so hai bên', sua(1, 'if (count(a.begin(), a.end(), a[i]) == 1) dem++;', 'if (i == 0) sort(a.begin(), a.end()); if ((i == 0 || a[i - 1] != a[i]) && (i == n - 1 || a[i + 1] != a[i])) dem++;'), 100],
  [2, 'bỏ vòng z nhưng vẫn duyệt hết y', sua(2, Z, 'int con = s - x * a - y * b; if (con >= 0 && con % c == 0) dem++;'), 100],
  [2, 'bỏ vòng z, quên kiểm tra con âm', sua(2, Z, 'int con = s - x * a - y * b; if (con % c == 0) dem++;'), 0, 's = 10, giá 2, 3, 5: cần 4, code in ra'],
  [4, 'dừng ở n / 2', sua(4, 'i < n;', 'i <= n / 2;'), 40, 'n = 999.999.999.989, code chạy quá 3 giây.'],
  [4, 'quên dấu bằng', sua(4, 'i < n;', 'i * i < n;'), 0, 'n = 4: cần KHONG, code in ra CO.'],
]) test(`đoán quá giờ, chương trình ${k + 1}, ${ten}: ${n} điểm`, async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  await datTienDo(page, luu({ [ID]: b(2), [`${ID}-${k + 1}`]: b(2, { first: true, code }) })); await page.goto(TRANG); await tab(page, k).click();
  await nop(page).click(); await diem(page, n); if (bao) await expect(page.locator('.fix .diag')).toContainText(bao);
});

test('đoán quá giờ: tải lại sau khi đoán thì tìm dòng tiếp, file tiến độ giữ lần đoán đầu', async ({ page }) => {
  const k = P.findIndex(p => p.bugs); await datTienDo(page, luu({ [ID]: b(2), [`${ID}-${k + 1}`]: b(1, { first: false }) })); await page.goto(TRANG); await tab(page, k).click();
  await expect(page.locator('.fix')).toContainText('Chương trình này quá giờ.'); await expect(nut(page, 'Chốt và chạy thật')).toHaveCount(0);
  const r = await page.evaluate(async id => { const { toText, parse } = await import('/cp/js/backup.js'), s = JSON.parse(localStorage.getItem('nghi-roi-code-v2')); s.lessons.cu = { gate: 2, code: null, note: '', done: false }; const { data } = parse(toText(s)); return [data.lessons[id], data.lessons.cu]; }, `${ID}-${k + 1}`);
  expect(r).toEqual([b(1, { first: false }), b(2)]);
});

test('đoán quá giờ: 375 px không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 }); await page.goto(TRANG);
  for (let k = 0; k < SO; k++) { await tab(page, k).click(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375); }
});

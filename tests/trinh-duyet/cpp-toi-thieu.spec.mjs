import { test, expect, datTienDo, doc, baiV2, nop, V2 } from './chung.mjs';
import { lesson } from '../../js/data/lessons/dot-nong.js';
const TRANG = 'bai-hoc.html?id=dot-nong', { starter, solution } = lesson.problem;
const viet = code => { const r = starter.replace('    // Viết phần của bạn ở đây\n', `    ${code}\n`); if (r === starter) throw new Error('Không thấy chỗ viết code'); return r; };
const lap = (than, sau = '') => viet(`int dem = 0, best = 0; for (int i = 0; i < n; i++) { ${than} } ${sau} cout << best;`);

for (const [ten, code, diem, bao] of [
  ['lời giải mẫu', solution, 100],
  ['quên đặt lại về 0', lap('if (t[i] >= 35) dem++; best = max(best, dem);'), 30, 'Dãy 36, 35, 30, 37, 38, 39, 31: cần 3, code in ra 5.'],
  ['quên đợt nóng cuối', lap('if (t[i] >= 35) dem++; else { best = max(best, dem); dem = 0; }'), 60, 'Dãy 30, 36, 37: cần 2, code in ra 0.'],
  ['cập nhật thêm sau vòng lặp', lap('if (t[i] >= 35) dem++; else { best = max(best, dem); dem = 0; }', 'best = max(best, dem);'), 100],
  ['35 không tính là nóng', lap('if (t[i] > 35) dem++; else dem = 0; best = max(best, dem);'), 0, 'Dãy 30, 35, 36, 31, 33: cần 2, code in ra 1.'],
  ['chỉ số chạy quá n', viet('int dem = 0, best = 0; for (int i = 0; i <= n; i++) { if (t[i] >= 35) dem++; else dem = 0; best = max(best, dem); } cout << best;'), 0, 'truy cập ngoài mảng'],
])
  test(`đợt nóng, ${ten}: ${diem} điểm`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' && code !== solution);
    await datTienDo(page, baiV2(4, code, 'dot-nong'));
    await page.goto(TRANG); await nop(page).click();
    const kq = page.locator('#cua-4 .result');
    await expect(kq.locator('> .remark')).toHaveText(diem === 100 ? '100 điểm. Trọn vẹn!' : `${diem} điểm.`, { timeout: 45_000 });
    if (bao) await expect(kq.locator('.diag')).toContainText(bao);
  });

test('đợt nóng: đi hết 5 cửa', async ({ page }) => {
  await page.goto(TRANG);
  const c1 = page.locator('#cua-1'), o = c1.locator('.cell'), chon = async (l, r) => { await o.nth(l).click(); await o.nth(r).click(); };
  await chon(1, 5); await expect(c1).toContainText('Ngày 4 chỉ có 31 độ');
  await chon(1, 2); await expect(c1).toContainText('đợt nóng 2 ngày, nhưng còn đợt khác dài hơn');
  await chon(4, 5); await expect(c1).toContainText('còn kéo dài thêm được');
  await chon(6, 4); await expect(c1).toContainText('Đúng, 3 ngày liên tiếp!');

  const c2 = page.locator('#cua-2');
  for (const [i, v] of ['3', '0', '0', '1'].entries()) await page.locator(`#dien-${i + 1}`).fill(v);
  await c2.getByRole('button', { name: 'Kiểm tra' }).click(); await expect(c2).toContainText('30 36 37: chưa đúng.');
  await page.locator('#dien-3').fill('2'); await page.keyboard.press('Enter'); await expect(c2).toContainText('Đúng cả bốn dãy.');
  await c2.getByRole('button', { name: 'Đủ', exact: true }).click(); await c2.getByRole('button', { name: 'Quên đợt nóng kéo tới ngày cuối' }).click();

  const c3 = page.locator('#cua-3'), hoi = c3.locator('.ask'), doan = v => hoi.getByRole('button', { name: String(v), exact: true }).click();
  await c3.getByRole('button', { name: 'Đặt lại về 0' }).click();
  await expect(hoi).toContainText('dem bằng mấy?'); await doan(1); await expect(hoi).toContainText('Đúng, dem = 1.');
  await doan(0); await expect(hoi).toContainText('Chưa phải, best = 1.');
  for (const v of [0, 1, 1, 1, 2, 2]) await doan(v); // 30, 35, 38
  await expect(hoi).toContainText('Đợt nóng dài nhất là 2 ngày.'); await expect(hoi).toContainText('Bạn đoán lệch 1 lần.');
  await page.locator('#chay-day').fill('99'); await c3.getByRole('button', { name: 'Chạy lại từ đầu' }).click(); await expect(c3.locator('.err')).toContainText('Mỗi số phải nằm trong khoảng');

  const c4 = page.locator('#cua-4');
  await c4.getByText('Bảng đối chiếu Python và C++').click(); await expect(c4.locator('.ref')).toContainText('-7 % 2 trong Python là 1');
  await c4.locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(solution);
  await nop(page).click(); await expect(c4.locator('.result')).toContainText('100 điểm', { timeout: 45_000 });

  const c5 = page.locator('#cua-5');
  await page.locator('#quen-cuoi-day-a').fill('35'); await c5.getByRole('button', { name: 'Chạy thử' }).click(); await expect(c5).toContainText('Phản ví dụ gọn nhất có thể: 1 ngày.');
  await page.locator('#note').fill('Đếm liên tiếp thì thử đợt ở cuối'); await c5.getByRole('button', { name: 'Ghi vào sổ' }).click();
  await expect(c5.getByRole('link', { name: 'Bài tiếp theo: Năm nhuận' })).toBeVisible(); await expect(c5.locator('.card details')).toHaveCount(4);
  expect((await doc(page, V2)).lessons['dot-nong'].done).toBe(true);
});

test('đợt nóng: 375 px không tràn ngang, bảng đối chiếu không bị cắt', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await datTienDo(page, baiV2(5, null, 'dot-nong'));
  await page.goto(TRANG);
  await page.locator('#cua-4').getByText('Bảng đối chiếu Python và C++').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(await page.locator('.ref code').evaluateAll(x => Math.max(...x.map(e => e.getBoundingClientRect().right)))).toBeLessThanOrEqual(375);
});

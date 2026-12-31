import { test, expect, datTienDo, doc, baiV2, nop, V2 } from './chung.mjs';
import { lesson } from '../../js/data/lessons/thu-khoa.js';
const TRANG = 'bai-hoc.html?id=thu-khoa', { starter, solution } = lesson.problem;
const viet = (doc1, doc2, sau = '') => starter.replace('    // Viết phần của bạn ở đây\n', `    int n; cin >> n; ${doc1} string tk; int nhat = -1; for (int i = 0; i < n; i++) { string ten; int a, b, c; ${doc2} cin >> a >> b >> c; ${sau} if (a + b + c > nhat) { nhat = a + b + c; tk = ten; } } cout << tk;\n`);

for (const [ten, code, diem, bao] of [
  ['lời giải mẫu', solution, 100],
  ['đọc tên bằng cin >>', viet('', 'cin >> ten;'), 40, 'cần Trần Chi, code in ra Lê.'],
  ['quên cin.ignore()', viet('', 'getline(cin, ten);'), 0, 'cần Chi, code in ra không gì cả.'],
  ['chỉ ignore một lần', viet('cin.ignore();', 'getline(cin, ten);'), 0, 'Lớp có An (8, 9, 7); Chi (9, 9, 9): cần Chi, code in ra An.'],
  ['getline với ws', viet('', 'getline(cin >> ws, ten);'), 100],
  ['bằng điểm lấy em sau', viet('', 'getline(cin >> ws, ten);').replace('> nhat', '>= nhat'), 0, 'cần Bình, code in ra Hà.'],
])
  test(`thủ khoa, ${ten}: ${diem} điểm`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' && code !== solution);
    await datTienDo(page, baiV2(4, code, 'thu-khoa')); await page.goto(TRANG); await nop(page).click();
    const kq = page.locator('#cua-4 .result');
    await expect(kq.locator('> .remark')).toHaveText(diem === 100 ? '100 điểm. Trọn vẹn!' : `${diem} điểm.`, { timeout: 45_000 });
    if (bao) await expect(kq.locator('.diag')).toContainText(bao);
  });

test('thủ khoa: đi hết 5 cửa', async ({ page }) => {
  await page.goto(TRANG);
  const c1 = page.locator('#cua-1'), c2 = page.locator('#cua-2'), c3 = page.locator('#cua-3'), c4 = page.locator('#cua-4'), c5 = page.locator('#cua-5');
  for (const [i, v] of ['24', '27', '27', '3'].entries()) await page.locator(`#dien-${i + 1}`).fill(v);
  await c1.getByRole('button', { name: 'Kiểm tra' }).click(); await expect(c1).toContainText('Hai em bằng điểm thì lấy em đứng trước.');
  await page.locator('#dien-4').fill('2'); await page.keyboard.press('Enter');

  const doan = async (c, v) => c.locator('.ask').getByRole('button', { name: v, exact: true }).click();
  await expect(c2.locator('.ch.sel')).toHaveText('2'); await doan(c2, '2'); await expect(c2.locator('.ch.sel')).toHaveText('⏎');
  await doan(c2, 'Lê An'); await expect(c2.locator('.ask')).toContainText('Chưa phải, ten = chuỗi rỗng.'); await expect(c2.locator('.ch.sel')).toHaveText('L');
  await expect(c2.locator('.ask')).toContainText('Bạn đoán lệch 1 lần.');
  await c2.locator('.choice').getByRole('button', { name: 'Lê', exact: true }).click(); await c2.locator('.choice').getByRole('button', { name: '40', exact: true }).click();

  await c3.getByRole('button', { name: 'cin.ignore()', exact: true }).click();
  for (const v of ['2', '⏎', 'Lê An', '8, 9, 7', '⏎', 'Trần Chi', '9, 9, 9']) await doan(c3, v);
  await expect(c3.locator('.ask')).toContainText('Bạn đoán đúng mọi bước.');

  await expect(c4).toContainText('Lần này bạn tự viết cả phần đọc input.');
  await c4.locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(solution);
  await page.getByRole('button', { name: 'Chạy với input này' }).click(); await expect(c4.locator('.result')).toContainText('Khớp với ví dụ.', { timeout: 45_000 });
  await nop(page).click(); await expect(c4.locator('.result')).toContainText('100 điểm', { timeout: 45_000 });

  await page.locator('#ignore-mot-lan-v').fill('An\n1\nChi'); await c5.getByRole('button', { name: 'Chạy thử' }).click(); await expect(c5.locator('.err').first()).toContainText('mỗi em đúng hai dòng');
  await page.locator('#ignore-mot-lan-v').fill('An\n1\nLê Chi\n2'); await c5.getByRole('button', { name: 'Chạy thử' }).click(); await expect(c5).toContainText('Phản ví dụ gọn nhất có thể: 2 học sinh.');
  await page.locator('#note').fill('getline sau cin thì phải ignore'); await c5.getByRole('button', { name: 'Ghi vào sổ' }).click();
  await expect(c5).toContainText('Đã ghi vào sổ.'); await expect(c5.locator('.card details')).toHaveCount(4); expect((await doc(page, V2)).lessons['thu-khoa'].done).toBe(true);
});

test('thủ khoa: 375 px không tràn ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 }); await datTienDo(page, baiV2(5, null, 'thu-khoa')); await page.goto(TRANG);
  await expect(page.locator('.stream')).toHaveCount(2); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(await page.locator('.ch').evaluateAll(x => Math.max(...x.map(e => e.getBoundingClientRect().right)))).toBeLessThanOrEqual(375);
});

// Phần chấm với output nhiều dòng: dùng một bài giả, vì cách so không phụ thuộc bài nào.
const GIA = `export const lesson = { id: 'thu-khoa', title: 'Bài giả', statement: '<p>Giả</p>', tips: ['x'], after: 'Xong.', predict: { q: 'x', options: [['a', true, 'b']] },
  problem: { subtasks: [{ points: 100, text: 'Tất cả' }], sample: { stdin: '2', want: '1\\n2' }, makeTests: () => [{ sub: 0, stdin: '2\\n', want: '1\\n2' }], starter: '', solution: '', describe: () => 'n = 2' } };`;
test('output nhiều dòng: chỉ đúng dòng bị lệch', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  await page.route('**/js/data/lessons/thu-khoa.js', r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: GIA }));
  await page.route('**/js/data/lessons/index.js', async r => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace("id: 'thu-khoa',", "id: 'thu-khoa', kind: 'practice',") }); });
  await datTienDo(page, baiV2(2, '//', 'thu-khoa')); await page.goto(TRANG);
  const soan = page.locator('.cm-content'), kq = page.locator('#cua-2 .result');
  for (const [ra, cho] of [
    ['1 \\n2\\n\\n', '100 điểm. Trọn vẹn!'], ['1 2', 'sai chỗ xuống dòng hoặc dấu cách. Output cần đúng 2 dòng.'], ['1\\n5', 'n = 2: ở dòng 2 của output, cần 2, code in ra 5.'],
    ['1', 'ở dòng 2 của output, cần 2, code in ra không gì cả.'], ['1\\n2\\n3', 'output chỉ có 2 dòng, code in thừa dòng "3".'],
    ['12', 'sai chỗ xuống dòng hoặc dấu cách'],
  ]) {
    await soan.click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(`#include <bits/stdc++.h>\nint main() { std::cout << "${ra}"; }`);
    await nop(page).click(); await expect(nop(page)).toBeEnabled({ timeout: 45_000 }); await expect(kq, ra).toContainText(cho);
  }
});

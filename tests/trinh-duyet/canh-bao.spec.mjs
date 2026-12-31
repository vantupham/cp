// Cảnh báo cho người mới: code biên dịch được nhưng nhiều khả năng sai ý. Biên dịch giống nhau ở mọi trình duyệt nên chỉ cần Chromium.
import { test, expect, datTienDo, baiV2, TRANG_BAI } from './chung.mjs';
import { lessons } from '../../js/data/lessons/index.js';
test.skip(({ browserName }) => browserName !== 'chromium');
const main = c => `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    int n; cin >> n;\n    ${c}\n}\n`;

test('mỗi lỗi hay gặp có lời nhắc đúng dòng', async ({ page }) => {
  await datTienDo(page, baiV2(4)); await page.goto(TRANG_BAI);
  const soan = page.locator('#cua-4 .cm-content'), kq = page.locator('#cua-4 .result'), nut = page.getByRole('button', { name: 'Chạy với input này' });
  for (const [c, loi] of [
    ['if (n = 5) cout << 1;', 'Dòng 5. Dấu = trong điều kiện là phép gán.'],
    ['int s; for (int i = 0; i < n; i++) s += i; cout << s;', 'Dòng 5. Biến "s" được dùng khi chưa có giá trị ban đầu.'],
    ['int s; if (n > 1) s = 2; cout << s;', 'Dòng 5. Biến "s" được dùng khi chưa có giá trị ban đầu.'],
    ['int s = 0; for (int i = 0; i < n; i++); s++; cout << s;', 'Dòng 5. Có dấu ; ngay sau for (...)'],
    ['if (n > 5); cout << 1;', 'Dòng 5. Có dấu ; ngay sau if (...)'],
    ['n == 5; cout << n;', 'Dòng 5. Dòng này chỉ so sánh rồi bỏ kết quả.'],
    ['cout << (10 ^ 9);', 'Dòng 5. Dấu ^ không phải lũy thừa'],
    ['if (1 < n < 5) cout << 1;', 'Dòng 5. C++ không hiểu so sánh nối tiếp như Python.'],
  ]) {
    await soan.click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(main(c));
    await nut.click(); await expect(nut).toBeEnabled({ timeout: 45_000 });
    await expect(kq, c).toContainText(loi);
  }
  await soan.click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.insertText(main('int s = 0; for (int i = 0; i < n; i++) s += i; cout << s;'));
  await nut.click(); await expect(nut).toBeEnabled(); await expect(kq.locator('.warns')).toHaveCount(0);
});

// Chia nhóm 5 bài để mỗi test không vượt giới hạn thời gian khi số bài tăng.
for (let i = 0; i < lessons.length; i += 5) test(`khung ban đầu và lời giải mẫu không bị cảnh báo: bài ${i + 1} đến ${Math.min(i + 5, lessons.length)}`, async ({ page }) => {
  const code = []; for (const l of lessons.slice(i, i + 5)) { const { lesson } = await l.load(); for (const { problem: p } of lesson.programs || [lesson]) code.push([l.id + ', khung', p.starter], [l.id + ', lời giải', p.solution]); }
  await page.goto('css/style.css');
  const loi = await page.evaluate(async code => { const { compile, readWarnings } = await import('/cp/js/runner.js'), o = []; for (const [ten, c] of code) { const r = await compile(c); if (!r.ok || readWarnings(r.log).length) o.push(ten + ': ' + r.log); } return o; }, code);
  expect(loi).toEqual([]);
});

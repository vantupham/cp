// Thử thách cuối chặng: sửa các chương trình lỗi. Mỗi chương trình: chạy thử, chỉ ra dòng lỗi, rồi sửa.
import { h, codeBlock } from './dom.js';
import * as store from './store.js';
import { compile, run, progress } from './runner.js';
import { same } from './compare.js';
import { mountJudge } from './judge.js';
import { partId } from './next.js';

const linesOf = s => s.split('\n').map(x => x.trim()).filter(Boolean);
/** Số dòng khác nhau giữa hai bản code, không tính dòng trống và thụt dòng. Sửa một dòng tính là 1. */
export function changedLines(a, b) {
  const x = linesOf(a), y = linesOf(b), d = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) d[i][j] = x[i] === y[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  return Math.max(x.length, y.length) - d[0][0];
}
/** Dòng chọn được: bỏ dòng trống, dấu ngoặc và phần khung chương trình nào cũng có. */
export const pickable = line => !/^(|[{}]+|else|#include.*|using namespace std;|int main\(\) \{)$/.test(line.trim());
const remark = (t, bad) => h('p', { class: 'remark' + (bad ? ' bad' : '') }, t);

export function mountChallenge(root, lesson, { nextButton }) {
  const { programs } = lesson, key = k => partId(lesson.id, k), at = k => store.getLesson(key(k));
  const save = (k, patch) => { store.setLesson(key(k), patch); if (store.getLesson(lesson.id).gate < 2) store.setLesson(lesson.id, { gate: 2 }); };
  const tabs = programs.map((p, k) => h('button', { type: 'button', class: 'tab', onclick: () => open(k) })), panel = h('section', { class: 'fix' }), end = h('div', { 'aria-live': 'polite' });
  root.replaceChildren(h('div', { class: 'tabs' }, tabs), panel, end);
  let cur;

  function drawTabs() {
    tabs.forEach((b, k) => { b.setAttribute('aria-pressed', k === cur); b.replaceChildren(`${k + 1}. ${programs[k].title}`, at(k).done ? h('span', { class: 'done' }, ' đã sửa') : ''); });
    const n = programs.filter((_, k) => at(k).done).length;
    if (n === programs.length && !store.getLesson(lesson.id).done) store.setLesson(lesson.id, { done: true });
    end.replaceChildren(...(n === programs.length ? [remark(`Sửa xong cả ${n} chương trình!`), h('p', {}, lesson.after), h('div', { class: 'row' }, nextButton(), h('a', { class: 'btn second', href: 'danh-sach.html' }, 'Danh sách bài'))] : []));
  }
  function open(k, focus) {
    cur = k; const p = programs[k], title = h('h2', { tabindex: '-1' }, p.title), body = h('div');
    panel.replaceChildren(title, h('div', { class: 'statement', html: p.statement }), body);
    drawTabs(); (at(k).gate > 1 ? fix : find)(k, body);
    if (focus) title.focus();
  }

  // Bước 1 và 2: chạy thử rồi chỉ ra dòng lỗi
  function find(k, body) {
    const { bugs, innocent, problem, tips } = programs[k], src = problem.starter, found = new Set(); let hint = 0;
    const code = codeBlock(src, 'Code có lỗi, bấm vào dòng để chọn'), say = h('div', { 'aria-live': 'polite' });
    src.trim().split('\n').forEach((line, i) => {
      if (!pickable(line)) return;
      const li = code.children[i], b = h('button', { type: 'button', class: 'line', onclick: () => pick(line.trim(), li) }); b.append(...li.childNodes); li.append(b);
    });
    function pick(line, li) {
      [...code.children].forEach(x => x.classList.remove('hot')); li.classList.add('hot');
      const i = bugs.findIndex(b => b.at.includes(line));
      if (i < 0) return say.replaceChildren(remark('Chưa phải dòng này.', true), h('p', {}, innocent[line]));
      found.add(i); li.classList.add('spotted');
      if (found.size < bugs.length) return say.replaceChildren(remark(`Đúng, đây là lỗi thứ ${found.size} trong ${bugs.length} lỗi.`), h('p', {}, bugs[i].why), h('p', {}, 'Còn lỗi nữa. Tìm tiếp nhé.'));
      save(k, { gate: 2 }); body.replaceChildren(); fix(k, body, true);
    }
    const hintBox = h('ol', { class: 'hints' }), bHint = h('button', { type: 'button', class: 'quiet', onclick: () => { hintBox.append(h('li', {}, tips[hint++])); if (hint >= tips.length) bHint.remove(); } }, 'Gợi ý');
    body.append(h('p', {}, h('strong', {}, `Code dưới đây có ${bugs.length === 1 ? 'một' : bugs.length} chỗ sai. `), 'Chạy thử vài input, rồi bấm vào dòng mà bạn cho là sai.'),
      h('div', { class: 'scope' }, h('div', {}, h('div', { class: 'board' }, code)), h('div', {}, say, h('div', { class: 'row' }, bHint), hintBox, tryBox(problem))));
  }
  function tryBox({ starter, sample }) {
    let wasm, busy = false;
    const input = h('textarea', { id: 'own', rows: Math.min(8, sample.stdin.trim().split('\n').length + 1), spellcheck: 'false' }), out = h('div', { class: 'result', 'aria-live': 'polite' }); input.value = sample.stdin.trim();
    const b = h('button', { type: 'button', onclick: async () => {
      if (busy) return; busy = b.disabled = true; out.replaceChildren(h('p', {}, 'Đang biên dịch…'));
      progress.listener = v => out.replaceChildren(h('p', {}, `Đang chuẩn bị trình biên dịch C++: ${Math.round(v * 100)}%. Chỉ phải tải một lần.`));
      try {
        if (!wasm) { const r = await compile(starter); if (!r.ok) throw new Error('chưa tải được trình biên dịch. Kiểm tra mạng rồi bấm lại.'); wasm = r.wasm; }
        const r = await run(wasm, input.value + '\n'), isSample = input.value.trim() === sample.stdin.trim();
        out.replaceChildren(...(r.status === 'tle' ? [h('p', {}, 'Chạy quá 3 giây nên đã dừng.')] : r.status === 're' ? [h('p', {}, 'Chương trình dừng giữa chừng với input này.')] : [h('p', {}, 'Chương trình in ra:'), h('pre', {}, r.stdout.slice(0, 2000) || '(không in gì)')]),
          h('p', {}, !isSample ? 'Tự tính đáp án rồi so với kết quả trên.' : r.status === 'ok' && same(r.stdout, sample.want) ? 'Khớp với ví dụ trong đề. Thử một input khác xem.' : 'Không khớp với ví dụ trong đề.'));
      } catch (e) { out.replaceChildren(h('p', { class: 'err' }, 'Có lỗi: ' + e.message)); }
      busy = b.disabled = false;
    } }, 'Chạy thử');
    return h('div', { class: 'own' }, h('label', { for: 'own' }, 'Input để chạy thử'), input, h('p', { class: 'rules' }, 'Lần đầu sẽ tải trình biên dịch, khoảng 27 MB.'), b, out);
  }

  // Bước 3: sửa và nộp
  function fix(k, body, now) {
    const { bugs, problem, tips, sign, back } = programs[k], head = h('h3', { tabindex: '-1' }, bugs.length === 1 ? 'Tìm ra rồi. Giờ sửa nó' : 'Tìm đủ rồi. Giờ sửa chúng');
    body.append(head, ...bugs.map(b => h('p', {}, b.why)));
    const box = h('div'); body.append(box);
    const finish = foot => {
      if (foot.querySelector('.after')) return;
      const mine = changedLines(problem.starter, at(k).code || problem.starter), best = changedLines(problem.starter, problem.solution), rest = programs.findIndex((_, i) => !at(i).done);
      foot.append(h('div', { class: 'after' }, mine ? h('p', {}, mine > best ? `Bạn đã đổi ${mine} dòng. Cách sửa mẫu chỉ đổi ${best} dòng.` : `Bạn chỉ đổi ${mine} dòng, gọn như cách sửa mẫu.`) : '', h('p', {}, h('strong', {}, 'Dấu hiệu cần nhớ. '), sign),
        h('p', {}, 'Muốn xem lại: ', back.map(([href, t], i) => [i ? ', ' : '', h('a', { href }, t)]), '.'),
        rest < 0 ? '' : h('button', { type: 'button', class: 'second', onclick: () => open(rest, true) }, `Sang chương trình ${rest + 1}`)));
    };
    const foot = mountJudge(box, { problem, tips, quiet: true, code: at(k).code, save: code => save(k, { code }), onFull: foot => { save(k, { done: true }); finish(foot); drawTabs(); } });
    if (at(k).done) finish(foot);
    if (now) head.focus();
  }
  open(Math.max(0, programs.findIndex((_, k) => !at(k).done)));
}

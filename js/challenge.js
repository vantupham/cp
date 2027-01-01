// Thử thách cuối chặng. Chương trình lỗi: chạy thử, chỉ ra dòng lỗi, rồi sửa.
// Chương trình có guess: đoán số bước và kịp hay quá giờ, chạy thật, rồi chỉ ra dòng tốn nhất và sửa nếu chậm (có bugs).
import { h, codeBlock, fmt } from './dom.js';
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
  const { programs } = lesson, guessing = programs.some(p => p.guess), key = k => partId(lesson.id, k), at = k => store.getLesson(key(k));
  const save = (k, patch) => { store.setLesson(key(k), patch); if (store.getLesson(lesson.id).gate < 2) store.setLesson(lesson.id, { gate: 2 }); };
  const tabs = programs.map((p, k) => h('button', { type: 'button', class: 'tab', onclick: () => open(k) })), panel = h('section', { class: 'fix' }), end = h('div', { 'aria-live': 'polite' });
  root.replaceChildren(h('div', { class: 'tabs' }, tabs), panel, end);
  let cur;

  function drawTabs() {
    tabs.forEach((b, k) => { b.setAttribute('aria-pressed', k === cur); b.replaceChildren(`${k + 1}. ${programs[k].title}`, at(k).done ? h('span', { class: 'done' }, guessing ? ' đã xong' : ' đã sửa') : ''); });
    const n = programs.filter((_, k) => at(k).done).length;
    if (n === programs.length && !store.getLesson(lesson.id).done) store.setLesson(lesson.id, { done: true });
    end.replaceChildren(...(n === programs.length ? [remark(guessing ? `Xong cả ${n} chương trình!` : `Sửa xong cả ${n} chương trình!`), guessing ? h('p', {}, `Bạn đoán đúng ngay lần đầu ${programs.filter((_, k) => at(k).first).length} trên ${n} chương trình, tính cả số bước lẫn kết luận.`) : '', h('p', {}, lesson.after), h('div', { class: 'row' }, nextButton(), h('a', { class: 'btn second', href: 'danh-sach.html' }, 'Danh sách bài'))] : []));
  }
  function open(k, focus) {
    cur = k; const p = programs[k], title = h('h2', { tabindex: '-1' }, p.title), body = h('div');
    panel.replaceChildren(title, h('div', { class: 'statement', html: p.statement }), body);
    drawTabs(); (p.guess && at(k).first === undefined ? ask : p.guess && !p.bugs ? quick : at(k).gate > 1 ? fix : find)(k, body);
    if (focus) title.focus();
  }

  // Chương trình có guess: đoán trước, rồi chạy thật với input lớn
  function ask(k, body) {
    const { guess, bugs, problem } = programs[k], picked = [null, null], say = h('div', { 'aria-live': 'polite' });
    const group = (q, i, labels) => { const bs = labels.map((t, v) => h('button', { type: 'button', class: 'opt', 'aria-pressed': 'false', onclick: () => { picked[i] = v; bs.forEach((b, j) => b.setAttribute('aria-pressed', j === v)); go.disabled = picked.includes(null); } }, t)); return h('div', { class: 'choice', role: 'group', 'aria-label': q }, h('p', { class: 'q' }, q), h('div', { class: 'opts' }, bs)); };
    const go = h('button', { type: 'button', disabled: true, onclick: real }, 'Chốt và chạy thật');
    async function real() {
      const all = [...body.querySelectorAll('button')]; all.forEach(b => (b.disabled = true)); say.replaceChildren(h('p', {}, 'Đang biên dịch…'));
      progress.listener = v => say.replaceChildren(h('p', {}, `Đang chuẩn bị trình biên dịch C++: ${Math.round(v * 100)}%. Chỉ phải tải một lần.`));
      let r, t;
      try {
        const c = await compile(problem.starter); if (!c.ok) throw new Error('chưa tải được trình biên dịch. Kiểm tra mạng rồi bấm lại.');
        t = problem.makeTests()[problem.heavy]; say.replaceChildren(h('p', {}, `${problem.describe(t)}: đang chạy…`)); r = await run(c.wasm, t.stdin);
        if (r.status === 're') throw new Error('chương trình dừng giữa chừng. Bấm lại để thử lần nữa.');
      } catch (e) { all.forEach(b => (b.disabled = false)); return say.replaceChildren(h('p', { class: 'err' }, 'Có lỗi: ' + e.message)); }
      const [, okStep, why] = guess.steps[picked[0]], okTime = (picked[1] === 1) === !!bugs, late = r.status === 'tle';
      save(k, { first: at(k).first ?? (okStep && okTime), ...(bugs ? {} : { done: true }) }); drawTabs();
      const next = bugs ? h('button', { type: 'button', onclick: () => open(k, true) }, 'Tìm dòng tốn thời gian nhất') : after(k);
      say.replaceChildren(h('p', { class: 'ran' }, `${problem.describe(t)}: `, h('strong', {}, late ? 'quá 3 giây, đã dừng.' : `chạy xong sau ${fmt(Math.round(r.ms))} mili giây.`)),
        late !== !bugs ? '' : h('p', {}, late ? 'Máy của bạn có thể đang bận. Bình thường chương trình này chạy xong trong chưa tới 1 giây.' : 'Máy của bạn rất nhanh. Trên máy chấm thông thường, chương trình này quá giờ.'),
        remark(okStep && okTime ? 'Đoán đúng cả hai!' : okTime ? 'Kết luận đúng, số bước chưa đúng.' : okStep ? 'Số bước đúng, kết luận chưa đúng.' : 'Chưa đúng, nhưng giờ bạn biết rồi.', !okTime),
        h('p', {}, why), okStep ? '' : h('p', {}, h('strong', {}, `${guess.steps.find(x => x[1])[0]}. `), guess.steps.find(x => x[1])[2]), h('p', {}, guess.why), next);
      (bugs ? next : next.querySelector('button'))?.focus({ preventScroll: true });
    }
    body.append(h('div', { class: 'scope' }, h('div', { class: 'board' }, codeBlock(problem.starter, 'Chương trình cần đoán')),
      h('div', {}, group('Với input tệ nhất, chương trình làm khoảng bao nhiêu bước?', 0, guess.steps.map(x => x[0])), group('Trong 3 giây có kịp không?', 1, ['Kịp', 'Quá giờ']),
        h('p', { class: 'rules' }, 'Mốc để ước lượng: 100 triệu bước mỗi giây. Lần đầu chạy sẽ tải trình biên dịch, khoảng 27 MB.'), h('div', { class: 'row' }, go), say)));
  }
  /** Xem lại chương trình kịp giờ đã đoán xong. */
  function quick(k, body) {
    const { guess, problem } = programs[k], [label, , why] = guess.steps.find(x => x[1]);
    body.append(h('div', { class: 'scope' }, h('div', { class: 'board' }, codeBlock(problem.starter, 'Chương trình kịp giờ')), h('div', {}, remark('Chương trình này kịp giờ.'), h('p', {}, h('strong', {}, `${label}. `), why), h('p', {}, guess.why), after(k))));
  }
  const after = k => {
    const { sign, back } = programs[k], rest = programs.findIndex((_, i) => !at(i).done);
    return h('div', { class: 'after' }, h('p', {}, h('strong', {}, 'Dấu hiệu cần nhớ. '), sign), h('p', {}, 'Muốn xem lại: ', back.map(([href, t], i) => [i ? ', ' : '', h('a', { href }, t)]), '.'),
      rest < 0 ? '' : h('button', { type: 'button', class: 'second', onclick: () => open(rest, true) }, `Sang chương trình ${rest + 1}`));
  };

  // Bước 1 và 2: chạy thử rồi chỉ ra dòng lỗi
  function find(k, body) {
    const { bugs, innocent, problem, tips, guess } = programs[k], src = problem.starter, found = new Set(); let hint = 0;
    const code = codeBlock(src, guess ? 'Code chậm, bấm vào dòng để chọn' : 'Code có lỗi, bấm vào dòng để chọn'), say = h('div', { 'aria-live': 'polite' });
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
    body.append(guess ? h('p', {}, h('strong', {}, 'Chương trình này quá giờ. '), 'Bấm vào dòng mà bạn cho là tốn nhiều thời gian nhất.') : h('p', {}, h('strong', {}, `Code dưới đây có ${bugs.length === 1 ? 'một' : bugs.length} chỗ sai. `), 'Chạy thử vài input, rồi bấm vào dòng mà bạn cho là sai.'),
      h('div', { class: 'scope' }, h('div', {}, h('div', { class: 'board' }, code)), h('div', {}, say, h('div', { class: 'row' }, bHint), hintBox, guess ? '' : tryBox(problem))));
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
    const { bugs, problem, tips, guess } = programs[k], head = h('h3', { tabindex: '-1' }, guess ? 'Đúng dòng đó. Giờ làm cho nó nhanh hơn' : bugs.length === 1 ? 'Tìm ra rồi. Giờ sửa nó' : 'Tìm đủ rồi. Giờ sửa chúng');
    body.append(head, ...bugs.map(b => h('p', {}, b.why)));
    const box = h('div'); body.append(box);
    const finish = foot => {
      if (foot.querySelector('.after')) return;
      const mine = changedLines(problem.starter, at(k).code || problem.starter), best = changedLines(problem.starter, problem.solution), box = after(k);
      if (mine) box.prepend(h('p', {}, mine > best ? `Bạn đã đổi ${mine} dòng. Cách sửa mẫu chỉ đổi ${best} dòng.` : `Bạn chỉ đổi ${mine} dòng, gọn như cách sửa mẫu.`));
      foot.append(box);
    };
    const foot = mountJudge(box, { problem, tips, quiet: guess ? 'Code chậm' : 'Code sai', code: at(k).code, save: code => save(k, { code }), onFull: foot => { save(k, { done: true }); finish(foot); drawTabs(); } });
    if (at(k).done) finish(foot);
    if (now) head.focus();
  }
  open(Math.max(0, programs.findIndex((_, k) => !at(k).done)));
}

// So kết quả của học sinh với đáp án. Bỏ qua dấu cách cuối dòng và dòng trống ở đầu, cuối.
const lines = s => s.trim().split('\n').map(x => x.trimEnd());
export const same = (out, want) => lines(out).join('\n') === lines(want).join('\n');
/** Chỗ lệch đầu tiên: { layout: true } nếu đủ giá trị nhưng sai dấu cách hay xuống dòng (kể cả các số bị in dính nhau), còn lại { line, want, got, many }. Thiếu dòng thì want hoặc got là undefined. */
export function firstDiff(out, want) {
  const a = lines(out), b = lines(want), words = s => s.trim().split(/\s+/), x = words(out), y = words(want);
  if (x.join('') === y.join('') && (x.length < y.length || x.join(' ') === y.join(' '))) return { layout: true };
  let i = 0; while (a[i] === b[i]) i++;
  return { line: i + 1, want: b[i], got: out.trim() ? a[i] : undefined, many: b.length > 1 || a.length > 1 };
}

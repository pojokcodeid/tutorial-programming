const files = process.argv.slice(2);
for (const f0 of files) {
  const f = require('path').resolve(f0);
  const w = {};
  global.window = w;
  require('fs');
  delete require.cache[require.resolve(f)];
  require(f);
  const L = w.SIMPLEPOS_LESSONS[0];
  const lines = require('fs').readFileSync(f, 'utf8').split('\n').length;
  const sec = L.sections;
  const ex = sec.filter((s) => s.type === 'example');
  const probs = [];
  if (lines < 200 || lines > 340) probs.push(`baris ${lines}`);
  if (sec.length < 8) probs.push(`sections ${sec.length}`);
  if (L.objectives.length !== 5) probs.push(`objectives ${L.objectives.length}`);
  if (L.recap.length !== 5) probs.push(`recap ${L.recap.length}`);
  if (!sec.some((s) => s.type === 'tip')) probs.push('tanpa tip');
  if (!sec.some((s) => s.type === 'warn')) probs.push('tanpa warn');
  const v = sec.find((s) => s.type === 'vocab');
  if (!v) probs.push('tanpa vocab');
  else if (v.items.length < 7 || v.items.length > 9) probs.push(`vocab ${v.items.length}`);
  ex.forEach((e, i) => {
    if (e.output !== false) probs.push(`ex${i} output!=false`);
    if (!Array.isArray(e.explain) || e.explain.length < 3 || e.explain.length > 4)
      probs.push(`ex${i} explain ${e.explain && e.explain.length}`);
    if (!e.code) probs.push(`ex${i} tanpa code`);
  });
  if (ex.length < 3) probs.push(`contoh ${ex.length}`);
  console.log(`${f}\n  id=${L.id} chapter=${L.chapter} dur=${L.duration} lines=${lines} sections=${sec.length} examples=${ex.length} vocab=${v ? v.items.length : 0}\n  ${probs.length ? 'MASALAH: ' + probs.join(', ') : 'LULUS'}`);
}

/* ============================================================
   tools/md2content.js — konverter materi Markdown → file konten web

   Membaca:   materi/<topik>/*.md  (README diabaikan, kuis-40-soal.md → quiz)
   Menulis:   content/<topik>/<nn>-<slug>.js dan content/<topik>/quiz-questions.js

   Pemakaian:
     node tools/md2content.js <topik> [NAMESPACE]
     node tools/md2content.js rust RUST

   Format keluaran mengikuti konvensi repo (lihat content/nginx/):
     window.<NS>_LESSONS.push({ id, title, chapter, duration, intro,
                                objectives, sections, recap });
     window.<NS>_QUIZ_POOL.push({ id, q, options, answer, explain });
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TOPIC = process.argv[2];
if (!TOPIC) {
  console.error('pakai: node tools/md2content.js <topik> [NAMESPACE]');
  process.exit(1);
}
const SRC = path.join(ROOT, 'materi', TOPIC);
const OUT = path.join(ROOT, 'content', TOPIC);
const NS = (process.argv[3] || TOPIC).toUpperCase().replace(/[^A-Z0-9]+/g, '_');
const PREFIX = TOPIC.replace(/[^a-z0-9]/g, '');   // id kuis: rust01, rust02, ...

/* Bab/roadmap per nomor pelajaran, dipetakan per topik. */
const CHAPTERS = {
  /* Rust dasar: 6 fase pada roadmap_belajar_rust_0_sampai_mahir.md */
  rust: n =>
    n <= 4  ? 'Fase 1 — Dasar & Tooling' :
    n <= 7  ? 'Fase 2 — Ownership & Borrowing' :
    n <= 12 ? 'Fase 3 — Data & Error Handling' :
    n <= 17 ? 'Fase 4 — Generics & Lifetimes' :
    n <= 22 ? 'Fase 5 — Fungsional & Konkurensi' :
              'Fase 6 — Tingkat Mahir',

  /* REST API + MariaDB: 18 tahap + proyek akhir pada
     roadmap/roadmap-rust-restful-api-mariadb.md */
  rustrestapi: n =>
    n <= 2  ? 'Fondasi & Async' :
    n <= 4  ? 'HTTP Server & DTO' :
    n <= 7  ? 'Database & CRUD' :
    n <= 10 ? 'Arsitektur, Validasi & Transaksi' :
    n <= 12 ? 'Auth & Keamanan API' :
    n <= 14 ? 'Testing & Dokumentasi' :
    n <= 17 ? 'Observabilitas & Deployment' :
              'Level Mahir & Proyek Akhir'
};

/* Fallback: bab generik untuk topik tanpa peta sendiri. */
const CHAPTER = CHAPTERS[TOPIC] || (n => 'Pelajaran ' + n);

/* ---------------- util teks/HTML ---------------- */
const esc = s => String(s)
  .replace(/&/g, '&' + 'amp;')
  .replace(/</g, '&' + 'lt;')
  .replace(/>/g, '&' + 'gt;');

/* Markdown inline → HTML. Aman dipakai untuk teks yang sudah di-escape. */
function inline(raw) {
  const codes = [];
  let s = String(raw).replace(/`([^`]+)`/g, (m, c) => {
    codes.push(c);
    return '\u0001' + (codes.length - 1) + '\u0001';
  });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  // italic dulu (boleh diakhiri `***` = akhir italic + akhir bold), baru tebal
  s = s.replace(/(^|[^*\w])\*(?!\*)([^*\n]+)\*/g, '$1<i>$2</i>');
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
  return s.replace(/\u0001(\d+)\u0001/g, (m, i) => '<code>' + esc(codes[i]) + '</code>');
}

/* Kapitalisasi huruf pertama (untuk kalimat prasyarat). */
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);

/* Markdown → teks polos (untuk kuis: dirender dengan esc() di UI). */
function plain(raw) {
  return String(raw)
    .replace(/```([a-z]*)\n?([\s\S]*?)```/g, (m, lang, code) =>
      '`' + code.trim().split('\n').map(l => l.trim()).join(' ') + '`')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '`$1`')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ---------------- parser blok markdown ---------------- */
/* Mengubah isi satu bagian `##` menjadi daftar blok. */
function blocksOf(lines) {
  const blocks = [];
  let i = 0;
  const structural = l =>
    /^#{2,6}\s/.test(l) || /^```/.test(l) || /^\s*[-*]\s+/.test(l) ||
    /^\s*\d+\.\s+/.test(l) || /^\|/.test(l) || /^-{3,}\s*$/.test(l) || /^\s*>\s?/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const code = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++;                                   // tutup fence
      blocks.push({ type: 'fence', lang, code: code.join('\n') });
      continue;
    }

    const h = line.match(/^(#{2,6})\s+(.*)$/);
    if (h) {
      blocks.push({ type: 'h', level: h[1].length, text: h[2].trim() });
      i++;
      continue;
    }

    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+\.\s+/.test(lines[i]))) {
        const m = lines[i].match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
        let item = m[1];
        i++;
        while (i < lines.length && lines[i].trim() && !structural(lines[i])) item += ' ' + lines[i++].trim();
        items.push(item);
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    if (/^\|/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) {
        rows.push(lines[i].replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim()));
        i++;
      }
      const head = rows.shift() || [];
      blocks.push({ type: 'table', head, rows: rows.filter(r => !r.every(c => /^:?-{2,}:?$/.test(c))) });
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const q = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
      blocks.push({ type: 'quote', text: q.join(' ').trim() });
      continue;
    }

    if (/^-{3,}\s*$/.test(line)) { i++; continue; }

    // paragraf
    const p = [];
    while (i < lines.length && lines[i].trim() && !structural(lines[i])) p.push(lines[i++].trim());
    if (p.length) blocks.push({ type: 'para', text: p.join(' ') });
    else i++;
  }
  return blocks;
}

/* Blok → HTML (tanpa blok kode). */
function blocksToHtml(blocks) {
  const out = [];
  for (const b of blocks) {
    switch (b.type) {
      case 'h': {
        const lvl = Math.min(6, Math.max(3, b.level + 1));   // ## → h3, ### → h4, ...
        out.push(`<h${lvl}>${inline(b.text)}</h${lvl}>`);
        break;
      }
      case 'para':  out.push(`<p>${inline(b.text)}</p>`); break;
      case 'quote': out.push(`<blockquote>${inline(b.text)}</blockquote>`); break;
      case 'list': {
        const tag = b.ordered ? 'ol' : 'ul';
        out.push(`<${tag}>${b.items.map(it => `<li>${inline(it)}</li>`).join('')}</${tag}>`);
        break;
      }
      case 'table': {
        const th = b.head.map(c => `<th>${inline(c)}</th>`).join('');
        const tb = b.rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('');
        out.push(`<table><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table>`);
        break;
      }
    }
  }
  return out.join('');
}

function listItems(blocks) {
  return blocks.filter(b => b.type === 'list').flatMap(b => b.items.map(inline));
}

/* Blok → daftar section render (text / example). */
function blocksToSections(blocks) {
  const out = [];
  let buf = [];
  let lastHeading = '';
  const flush = () => {
    if (buf.length) { out.push({ type: 'text', html: buf.join('') }); buf = []; }
  };

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === 'fence') {
      // ```text setelah blok kode lain (output program / keluaran terminal / pesan
      // compiler) disatukan ke contoh sebelumnya supaya tampil sebagai "keluaran".
      const prev = out.length ? out[out.length - 1] : null;
      if (b.lang === 'text' && prev && prev.type === 'example') {
        const label = (blocks[i - 1] || {}).lang === 'rust' ? '<b>Output:</b>' : '<b>Keluaran:</b>';
        prev.explain = (prev.explain || []).concat(
          [`${label}<pre style="margin:6px 0 0;white-space:pre-wrap">${esc(b.code)}</pre>`]);
        // paragraf setelah keluaran = penjelasan tambahan contoh itu
        let j = i + 1;
        while (j < blocks.length && blocks[j].type === 'para' && prev.explain.length < 4) {
          prev.explain.push(inline(blocks[j].text));
          j++;
        }
        i = j - 1;
        continue;
      }
      flush();
      // paragraf tepat setelah blok kode = penjelasan contoh (dikonsumsi)
      const explain = [];
      let j = i + 1;
      while (j < blocks.length && blocks[j].type === 'para' && explain.length < 3) {
        explain.push(inline(blocks[j].text));
        j++;
      }
      i = j - 1;
      const title = lastHeading ? `Contoh — ${lastHeading}` : 'Contoh kode';
      const ex = {
        type: 'example',
        title: title.length > 72 ? title.slice(0, 69).trim() + '…' : title,
        lang: b.lang || 'text',
        output: false,
        code: b.code
      };
      if (explain.length) ex.explain = explain;
      out.push(ex);
      continue;
    }
    if (b.type === 'h') {
      lastHeading = b.text.replace(/[`*]/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1');
      buf.push(blocksToHtml([b]));
      continue;
    }
    buf.push(blocksToHtml([b]));
  }
  flush();
  return out;
}

/* ---------------- parser satu pelajaran ---------------- */
function parseLesson(file) {
  const num = parseInt(file.slice(0, 2), 10);
  const src = fs.readFileSync(path.join(SRC, file), 'utf8');
  const lines = src.split('\n');

  const title = (lines.find(l => l.startsWith('# ')) || '#' + file)
    .replace(/^#\s*Pelajaran\s*\d*\s*[—-]\s*/, '').replace(/^#\s*/, '').trim();

  const bq = lines.filter(l => l.startsWith('> ')).map(l => l.slice(2));
  let duration = `${num * 5} menit`;
  let prasyarat = '';
  for (const l of bq) {
    const d = l.match(/Durasi:[^±]*±\s*([0-9]+(?:\s*[–-]\s*[0-9]+)?)\s*menit/);
    if (d) duration = d[1].replace(/\s/g, '') + ' menit';
    const p = l.match(/Prasyarat:\*\*\s*(.*)$/);
    if (p) prasyarat = p[1];
  }

  // potong menjadi bagian level-2
  const parts = [];
  let cur = null;
  for (const line of lines) {
    const m = line.match(/^##\s+(.*)$/);
    if (m) {
      if (cur) parts.push(cur);
      cur = { title: m[1].trim(), lines: [] };
      continue;
    }
    if (cur) cur.lines.push(line);
  }
  if (cur) parts.push(cur);
  for (const p of parts) p.blocks = blocksOf(p.lines);

  const pick = re => parts.find(p => re.test(p.title));
  const tujuan = pick(/^Tujuan belajar/);
  const kesalahan = pick(/^Kesalahan umum/);
  const rangkuman = pick(/^Rangkuman/);
  const latihan = pick(/^Latihan/);
  const istilah = pick(/^Istilah baru/);
  const special = new Set([tujuan, kesalahan, rangkuman, latihan, istilah].filter(Boolean));
  const bodyParts = parts.filter(p => !special.has(p));

  const objectives = tujuan
    ? listItems(tujuan.blocks).length
      ? listItems(tujuan.blocks)
      : tujuan.blocks.filter(b => b.type === 'para')
          .filter(b => !/^Setelah pelajaran/i.test(b.text))
          .map(b => inline(b.text))
    : [];
  const recap = rangkuman ? listItems(rangkuman.blocks) : [];

  /* intro: 2 paragraf pertama badan materi (dikonsumsi dari section) */
  const intro = [];
  for (const p of bodyParts) {
    if (intro.length >= 2) break;
    const idx = p.blocks.findIndex(b => b.type === 'para');
    if (idx >= 0) {
      intro.push(inline(p.blocks[idx].text));
      p.blocks.splice(idx, 1);
    }
  }
  if (intro.length < 2) {
    for (const p of bodyParts) {
      const idx = p.blocks.findIndex(b => b.type === 'para');
      if (idx >= 0 && intro.length < 2) {
        intro.push(inline(p.blocks[idx].text));
        p.blocks.splice(idx, 1);
      }
    }
  }
  // judul `##` menjadi heading h3 di awal section-nya
  for (const p of bodyParts) {
    if (p.blocks.length) p.blocks.unshift({ type: 'h', level: 2, text: p.title });
  }
  // section yang jadi kosong dibuang
  const bodySections = bodyParts.filter(p => p.blocks.length).flatMap(p => blocksToSections(p.blocks));

  const sections = [];
  if (prasyarat) sections.push({ type: 'tip', title: 'Prasyarat pelajaran', text: `<p>${inline(cap(prasyarat))}</p>` });
  sections.push(...bodySections);
  if (kesalahan && kesalahan.blocks.length) {
    sections.push({ type: 'warn', title: 'Kesalahan umum', text: blocksToHtml(kesalahan.blocks) });
  }
  if (latihan && latihan.blocks.length) {
    sections.push({ type: 'text', html: '<h3>Latihan</h3>' + blocksToHtml(latihan.blocks) });
  }
  if (istilah) {
    const tbl = istilah.blocks.find(b => b.type === 'table');
    if (tbl && tbl.rows.length) {
      sections.push({ type: 'vocab', items: tbl.rows.map(r => [inline(r[0] || ''), inline(r.slice(1).join(' | ') || '')]) });
    }
  }

  return {
    file,
    num,
    id: file.replace(/^\d{2}-/, '').replace(/\.md$/, ''),
    title,
    chapter: CHAPTER(num),
    duration,
    intro,
    objectives,
    sections,
    recap
  };
}

/* ---------------- parser kuis ---------------- */
function parseQuiz() {
  const file = path.join(SRC, 'kuis-40-soal.md');
  const src = fs.readFileSync(file, 'utf8');

  const answers = {};
  for (const line of src.split('\n')) {
    const m = line.match(/^\|\s*(\d+)\s*\|\s*([A-D])\s*\|\s*(.*?)\s*\|\s*$/);
    if (m) answers[+m[1]] = { letter: m[2], explain: m[3] };
  }

  const blocks = src.split(/^### No\.\s*(\d+)\s+—\s*(.+)$/m);
  // blocks = [pre, num, judul, isi, num, judul, isi, ...]
  const pool = [];
  for (let i = 1; i + 2 < blocks.length + 1; i += 3) {
    const num = +blocks[i];
    const body = (blocks[i + 2] || '').split(/^---/m)[0];
    if (!Number.isFinite(num)) continue;

    const bl = body.split('\n');
    const qLines = [];
    const options = [];
    let seen = false;
    for (const line of bl) {
      const o = line.match(/^\s*-\s*([A-D])\.\s+(.*)$/);
      if (o) { seen = true; options.push(o[2]); continue; }
      if (seen && (line.startsWith('#') || /^\s*\|\s*No/.test(line))) break;
      if (seen && !line.trim()) continue;
      if (line.startsWith('## ')) break;
      if (!seen) qLines.push(line);
    }
    const q = plain(qLines.join(' ').trim());
    const a = answers[num];
    if (!q || options.length !== 4 || !a) {
      console.warn(`  ! soal ${num}: gagal dibaca (opsi=${options.length}, jawaban=${!!a})`);
      continue;
    }
    pool.push({
      id: PREFIX + String(num).padStart(2, '0'),
      q,
      options: options.map(o => plain(o)),
      answer: 'ABCD'.indexOf(a.letter),
      explain: inline(a.explain)
    });
  }
  return pool;
}

/* ---------------- penulisan file ---------------- */
function jsString(v) {
  if (typeof v !== 'string') return JSON.stringify(v);
  if (v.includes('\n')) {
    if (!v.includes('`') && !v.includes('${')) return '`' + v + '`';
    return JSON.stringify(v);
  }
  return JSON.stringify(v);
}

function fmt(v, ind) {
  const pad = '  '.repeat(ind);
  const pad2 = '  '.repeat(ind + 1);
  if (v === null || typeof v !== 'object') return jsString(v);
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    if (v.every(x => typeof x === 'string' && !x.includes('\n'))) {
      return '[\n' + v.map(x => pad2 + jsString(x)).join(',\n') + '\n' + pad + ']';
    }
    return '[\n' + v.map(x => pad2 + fmt(x, ind + 1)).join(',\n') + '\n' + pad + ']';
  }
  const entries = Object.keys(v).filter(k => v[k] !== undefined)
    .map(k => pad2 + (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + fmt(v[k], ind + 1));
  return '{\n' + entries.join(',\n') + '\n' + pad + '}';
}

const banner = (kind, file, extra) => `/* ============================================================
   ${kind}
   ${extra}
   ============================================================ */
'use strict';

`;

function main() {
  fs.mkdirSync(OUT, { recursive: true });

  const files = fs.readdirSync(SRC).filter(f => /^\d{2}-.+\.md$/.test(f)).sort();
  const lessons = files.map(parseLesson);

  let n = 0;
  for (const l of lessons) {
    const js = banner('Pelajaran ' + l.chapter.split('—')[0].trim() + ' — ' + l.title,
      l.file, 'Sumber: materi/' + TOPIC + '/' + l.file + ' (dihasilkan tools/md2content.js)')
      + `window.${NS}_LESSONS = window.${NS}_LESSONS || [];\n\n`
      + `window.${NS}_LESSONS.push(${fmt({
        id: l.id,
        title: l.title,
        chapter: l.chapter,
        duration: l.duration,
        intro: l.intro,
        objectives: l.objectives,
        sections: l.sections,
        recap: l.recap
      }, 0)});\n`;
    fs.writeFileSync(path.join(OUT, l.file.replace(/\.md$/, '.js')), js);
    n++;
  }

  let pool = [];
  if (fs.existsSync(path.join(SRC, 'kuis-40-soal.md'))) {
    pool = parseQuiz();
    const js = `/* ============================================================
   Soal kuis ${TOPIC} — ${pool.length} soal (${PREFIX}01–${PREFIX}${String(pool.length).padStart(2, '0')})
   Sumber: materi/${TOPIC}/kuis-40-soal.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.${NS}_QUIZ_POOL = window.${NS}_QUIZ_POOL || [];

window.${NS}_QUIZ_POOL.push(
${pool.map(q => fmt(q, 1)).join(',\n')}
);
`;
    fs.writeFileSync(path.join(OUT, 'quiz-questions.js'), js);
  }

  /* ringkasan */
  const types = {};
  lessons.forEach(l => l.sections.forEach(s => types[s.type] = (types[s.type] || 0) + 1));
  console.log(`${n} pelajaran → ${path.relative(ROOT, OUT)}/ (namespace ${NS})`);
  console.log(`kuis: ${pool.length} soal`);
  console.log('section: ' + JSON.stringify(types));
  const kurang = lessons.filter(l => l.intro.length < 2 || !l.objectives.length || !l.recap.length);
  if (kurang.length) console.log('peringatan: intro/objectives/recap kurang → ' + kurang.map(l => l.file).join(', '));
  const tanpaContoh = lessons.filter(l => !l.sections.some(s => s.type === 'example'));
  if (tanpaContoh.length) console.log('peringatan: tanpa contoh kode → ' + tanpaContoh.map(l => l.file).join(', '));
  const pendek = lessons.filter(l => l.sections.filter(s => s.type === 'example')
    .some(s => !(s.explain && s.explain.length)));
  if (pendek.length) console.log('info: contoh tanpa penjelasan di → ' + pendek.map(l => l.file).join(', '));
}

main();

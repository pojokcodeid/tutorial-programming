/* ============================================================
   Pelajaran Next.js — Bab 7: Client Components, Directive "use client", dan Hydration
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'client-component',
  title: 'Client Components, Directive use client, dan Hydration',
  chapter: 'Rendering',
  duration: '12–16 menit',
  intro: [
    'Bayangkan halaman web seperti restoran: dapur (server) memasak makanan menjadi hidangan siap saji, lalu pelayan (browser) mengantarkannya ke meja. Di App Router, hampir semua komponen dimasak di dapur — kecuali kamu menempel tanda <b>"use client"</b> di pintu masuknya, yang berarti: komponen ini juga ikut ke dapur kecil bernama <b>browser</b>, lengkap dengan resep (JavaScript) dan bahan (state) untuk membuat hidangannya bisa diklik.',
    'Masalah nyata yang sering muncul: satu baris <code>useState</code> di halaman yang tidak ditandai menghasilkan error membahayakan, atau halaman tampil sempurna di server lalu "berkedip" dan memunculkan peringatan <i>hydration mismatch</i> di console browser. Keduanya berakar dari satu hal yang sama: <b>batas antara dunia server dan browser tidak diletakkan di tempat yang tepat</b>.',
    'Di bab ini kamu akan mempelajari apa itu Client Component, kapan menempatkan directive <code>"use client"</code>, bagaimana proses <b>hydration</b> bekerja dari HTML hingga interaktif, penyebab hydration mismatch (tanggal, nilai acak, render kondisional browser-only), serta cara menghindarinya. Prasyarat: routing App Router dan dasar React (hooks, event, state) dari bab-bab sebelumnya.'
  ],
  objectives: [
    'Mengidentifikasi komponen yang benar-benar membutuhkan directive "use client"',
    'Menjelaskan siklus hydration dari HTML server hingga halaman interaktif',
    'Mendiagnosis penyebab hydration mismatch dan memilih solusi yang tepat',
    'Menjaga boundary client tetap kecil agar bundle browser tidak membengkak',
    'Membedakan prerendering server dan CSR pada komponen yang sama'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa Itu Client Component?</h3><p><b>Client Component</b> adalah komponen React yang ditandai dengan directive <code>"use client"</code> di baris paling atas berkasnya — sebelum <code>import</code> apa pun. Tanda ini bukan perintah "jangan render di server"; melainkan <b>batas (boundary)</b> yang memberi tahu kompiler Next.js: komponen beserta semua modul yang diimpornya secara transitif wajib ikut masuk ke <b>bundle browser</b> dan boleh memakai API yang hanya ada di browser.</p><p>Poin yang paling sering salah paham: <b>Client Component tetap di-render di server</b> untuk menghasilkan HTML awal. Yang membedakan adalah setelah HTML sampai di browser, React harus mengunduh JavaScript komponen itu, mencocokkannya dengan HTML yang sudah ada (proses hydration), lalu memasang event listener dan state. Jadi <code>"use client"</code> ≠ "hanya di browser", melainkan "ikut dikirim ke browser".</p>'
    },
    {
      type: 'example',
      title: 'Satu pintu, dua dunia: useState tanpa dan dengan "use client"',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH =====
// app/settings/page.tsx — Server Component secara default di App Router
import { useState } from 'react';

export default function SettingsPage() {
  const [tab, setTab] = useState('profil'); // hooks tidak tersedia di server
  return <button onClick={() => setTab('akun')}>{tab}</button>;
}

// ===== BENAR =====
// app/settings/settings-tabs.tsx
'use client'; // wajib paling atas, sebelum import

import { useState } from 'react';

export default function SettingsTabs() {
  const [tab, setTab] = useState('profil');
  return <button onClick={() => setTab('akun')}>{tab}</button>;
}

// app/settings/page.tsx — tetap Server Component, hanya anaknya yang client
import SettingsTabs from './settings-tabs';

export default function SettingsPage() {
  return (
    <main>
      <h1>Pengaturan</h1>
      <SettingsTabs /> // boundary client di titik terkecil
    </main>
  );
}`,
      explain: [
        'Server Component tidak memiliki <code>useState</code> dan <code>onClick</code>; menempatkan directive di berkas halaman memang berhasil, tetapi seluruh subtree ikut menjadi client — itulah yang ingin kamu hindari.',
        'Versi benar menandai <b>komponen daun yang benar-benar interaktif</b>, sedangkan halaman induk tetap server sehingga heading, layout, dan data tetap hemat bundle.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kapan Wajib Memakai "use client"?</h3><p>Gunakan directive ini hanya bila komponen membutuhkan salah satu dari empat hal berikut. Bila tidak ada, komponenmu lebih baik tetap Server Component.</p><table class="vocab"><tr><th>Kebutuhan</th><th>Contoh nyata</th><th>Perlu "use client"?</th></tr><tr><td><b>State lokal</b></td><td>toggle, form, accordion, wizard</td><td>Ya</td></tr><tr><td><b>Hooks</b></td><td><code>useState</code>, <code>useEffect</code>, <code>useRef</code>, <code>useSearchParams</code>, <code>useRouter</code></td><td>Ya</td></tr><tr><td><b>Event handling</b></td><td><code>onClick</code>, <code>onChange</code>, <code>onSubmit</code></td><td>Ya</td></tr><tr><td><b>Browser API</b></td><td><code>window</code>, <code>localStorage</code>, <code>matchMedia</code>, <code>IntersectionObserver</code></td><td>Ya</td></tr><tr><td>Render HTML dari data server, layout, metadata</td><td>daftar produk, artikel, header navigasi</td><td>Tidak — biarkan server</td></tr></table><p>Aturan praktisnya: <b>mulai dari Server Component, pindahkan ke client hanya bagian yang menolak</b>. Sebaliknya, mulai dari <code>"use client"</code> lalu memindahkan kembali ke server jauh lebih menyakitkan karena setiap ketergantungan client bersifat menular.</p>'
    },
    {
      type: 'text',
      html: `<h3>Hydration: Dari HTML Diam Menjadi Halaman Hidup</h3><p><b>Hydration</b> adalah proses React "mengisi ulang" HTML yang sudah dirender server dengan JavaScript agar menjadi interaktif. Urutannya berjalan seperti Gambar 7.1.</p><ul><li><b>1 · HTML server</b> — konten sudah terlihat oleh pengguna (dan mesin pencari), tetapi tombol belum berfungsi.</li><li><b>2 · Unduh bundle client</b> — browser mengambil JavaScript untuk komponen yang ditandai <code>"use client"</code>.</li><li><b>3 · Hydration</b> — React membaca DOM yang sudah ada, mencocokkannya dengan hasil render virtual DOM, lalu memasang event listener dan memulihkan state.</li><li><b>4 · Interaktif</b> — klik dan ketikan mulai bekerja; sejak inilah halaman berperilaku seperti CSR.</li></ul><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 170" width="760" role="img" aria-label="Alur hydration dari HTML server hingga halaman interaktif">
        <rect x="15" y="35" width="165" height="70" rx="10" class="u-box"/>
        <text x="97" y="63" class="u-title" text-anchor="middle">1 · HTML server</text>
        <text x="97" y="86" class="u-lbl" text-anchor="middle">terlihat, belum interaktif</text>
        <line x1="188" y1="70" x2="228" y2="70" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="232" y="35" width="165" height="70" rx="10" class="u-box"/>
        <text x="314" y="63" class="u-title" text-anchor="middle">2 · Bundle client</text>
        <text x="314" y="86" class="u-lbl" text-anchor="middle">JS komponen use client</text>
        <line x1="405" y1="70" x2="445" y2="70" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="449" y="35" width="145" height="70" rx="10" class="u-hl"/>
        <text x="521" y="63" class="u-title" text-anchor="middle">3 · Hydration</text>
        <text x="521" y="86" class="u-lbl" text-anchor="middle">cocokkan DOM + pasang event</text>
        <line x1="602" y1="70" x2="642" y2="70" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="646" y="35" width="100" height="70" rx="10" class="u-box"/>
        <text x="696" y="63" class="u-title" text-anchor="middle">4 · Aktif</text>
        <text x="696" y="86" class="u-lbl" text-anchor="middle">klik berfungsi</text>
        <rect x="15" y="125" width="731" height="34" rx="8" class="u-box"/>
        <text x="380" y="147" class="u-lbl" text-anchor="middle">Bila hasil render browser ≠ HTML server, muncul hydration mismatch</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 7.1</b> — Hydration menyatukan HTML server dengan JavaScript client; perbedaan di langkah 3 memicu mismatch</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Hydration mismatch: waktu, tanggal, dan nilai acak',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH: server dan browser menghasilkan teks berbeda =====
'use client';

export default function JamTerakhir() {
  return <p>Diperbarui {new Date().toLocaleTimeString()}</p>; // mismatch
}

// Nilai acak juga mustahil sama antara dua proses render:
export function KodeUndangan() {
  return <span>{Math.random().toString(36).slice(2, 8)}</span>; // mismatch
}

// ===== BENAR: render stabil di server, isi nilai setelah terpasang =====
'use client';

import { useEffect, useState } from 'react';

export default function JamTerakhir() {
  const [jam, setJam] = useState('');
  useEffect(() => setJam(new Date().toLocaleTimeString()), []);

  return <p>Diperbarui {jam || '—'}</p>; // server dan browser sama: '—'
}`,
      explain: [
        'Kunci solusinya: <b>kedua sisi harus merender HTML yang identik pada kunjungan pertama</b>. Dengan state awal kosong, server mengirim tanda hubung, browser juga mengirim tanda hubung, lalu jam baru muncul setelah hydration selesai.',
        'Untuk timestamp yang memang tidak kritis (misal waktu publikasi artikel), <code>suppressHydrationWarning</code> pada elemen itu adalah jalan keluar yang sah — tetapi ia hanya menekan peringatan, bukan membuat nilainya sama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Penyebab Mismatch dan Cara Menghindarinya</h3><p>Hydration mismatch selalu berarti satu hal: <b>fungsi render menghasilkan output berbeda di server dan di browser</b>. Empat penyebab paling sering:</p><ol><li><b>Date/time dan locale</b> — <code>toLocaleString()</code>, zona waktu, dan format negara berbeda antara server (biasanya UTC) dan browser pengguna.</li><li><b>Nilai acak</b> — <code>Math.random()</code>, <code>crypto.randomUUID()</code>, atau ID yang dibuat saat render.</li><li><b>Render kondisional browser-only</b> — <code>typeof window !== "undefined" ? ... : ...</code> di dalam fungsi render, sehingga server dan browser sengaja menghasilkan cabang berbeda.</li><li><b>HTML tidak valid</b> — tag yang dibungkus elemen salah (misal <code>&lt;div&gt; di dalam &lt;p&gt;</code>) membuat browser "memperbaiki" DOM sebelum React membacanya; ekstensi browser yang menyuntikkan atribut juga bisa menjadi pemicu.</li></ol><p>Cara menghindari: (a) ganti sumber nilai tak deterministik dengan state yang diisi di <code>useEffect</code>; (b) pakai <code>suppressHydrationWarning</code> hanya untuk teks yang memang boleh beda; (c) pindahkan kode yang menyentuh <code>window</code> ke efek atau komponen yang dimuat dinamis; (d) periksa struktur HTML-mu agar valid.</p>'
    },
    {
      type: 'example',
      title: 'Kode browser-only: salah membaca window saat render, benar mengukur setelah mount',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH: server tidak punya window =====
'use client';

export default function LebarLayar() {
  const lebar = typeof window !== 'undefined' ? window.innerWidth : 0;
  return <p>Lebar layar: {lebar}px</p>; // server: 0, browser: 1280 → mismatch
}

// ===== BENAR: ukur setelah komponen terpasang di browser =====
'use client';

import { useEffect, useState } from 'react';

export default function LebarLayar() {
  const [lebar, setLebar] = useState<number | null>(null);

  useEffect(() => {
    const ukur = () => setLebar(window.innerWidth);
    ukur();
    window.addEventListener('resize', ukur);
    return () => window.removeEventListener('resize', ukur);
  }, []);

  if (lebar === null) return <p>Mengukur layar…</p>; // sama di server & browser
  return <p>Lebar layar: {lebar}px</p>;
}`,
      explain: [
        'Pola <i>render stabil → ukur di efek → tampilkan hasil</i> adalah standar untuk semua nilai yang hanya diketahui browser: lebar layar, tema sistem, preferensi bahasa perangkat.',
        'Untuk komponen berat yang benar-benar tidak boleh dirender di server (peta, editor canvas), gunakan <code>next/dynamic</code> dengan <code>ssr: false</code> — tetapi di App Router opsi itu hanya boleh ditulis di dalam Client Component.'
      ]
    },
    {
      type: 'tip',
      title: 'Taruh "use client" Sesedikit Mungkin',
      text: 'Setiap directive menambah JavaScript yang harus diunduh dan di-hydrate browser. Tandai hanya komponen daun yang benar-benar interaktif, lalu teruskan data sebagai props dari induk Server Component. Cara cepat memeriksanya: bila berkasnya tidak memakai state, efek, event, atau browser API, berarti ia tidak membutuhkan directive.'
    },
    {
      type: 'warn',
      title: 'Jangan Menempel "use client" di Root Layout atau Halaman Secara Blind',
      text: 'Menaruh directive di <code>layout.tsx</code> atau <code>page.tsx</code> paling atas membuat seluruh subtree di bawahnya menjadi client — Server Component di bawahnya kehilangan kemampuan membaca database, secret keys ikut terancam bocor ke bundle, dan SEO/performance yang kamu kejar lenyap seketika. Tandai boundary serendah mungkin, dan gunakan paket <code>server-only</code> agar import secret ke Client Component langsung gagal saat build.'
    },
    {
      type: 'vocab',
      items: [
        ['Client Component', 'Komponen React yang ditandai "use client", ikut dikirim ke browser, dan boleh memakai state, efek, event, serta browser API.'],
        ['Directive "use client"', 'Penanda di baris pertama berkas yang menandai batas antara modul server dan modul bundle client.'],
        ['Hydration', 'Proses React mencocokkan HTML hasil render server dengan virtual DOM lalu memasang listener dan state agar interaktif.'],
        ['Hydration mismatch', 'Peringatan saat HTML yang dirender browser berbeda dari HTML server, misal karena waktu, nilai acak, atau kondisi browser-only.'],
        ['Client bundle', 'Kumpulan JavaScript komponen client yang harus diunduh browser sebelum halaman bisa berinteraksi.'],
        ['Boundary client', 'Titik terkecil tempat directive "use client" dipasang; semua di bawahnya ikut menjadi client.'],
        ['Prerendering', 'Proses merender komponen menjadi HTML di server sebelum atau saat request diterima.'],
        ['Browser API', 'Fitur yang hanya ada di lingkungan browser seperti window, localStorage, dan IntersectionObserver.'],
        ['Mounting', 'Saat komponen terpasang di DOM dan efek pertamanya dijalankan; hydration adalah mounting di atas HTML server.'],
        ['suppressHydrationWarning', 'Prop React yang menekan peringatan mismatch pada elemen tertentu, bukan membuat outputnya sama.'],
        ['Server-only code', 'Kode yang hanya boleh berjalan di server, misalnya modul database atau secret; dijaga paket server-only.']
      ]
    }
  ],
  recap: [
    'Client Component ditandai "use client" di baris paling atas; tanpa penanda itu, semua komponen di App Router adalah Server Component.',
    '"use client" bukan "hanya di browser": komponen tetap dirender server untuk HTML awal, lalu di-hydration agar interaktif.',
    'Butuh client hanya bila ada state, hooks, event handling, atau browser API; selebihnya biarkan server.',
    'Hydration mismatch berarti render server dan browser tidak identik — penyebab utamanya date/time, nilai acak, kondisi browser-only, dan HTML tidak valid.',
    'Solusinya: isi nilai tak deterministik lewat useEffect, pakai state awal yang identik, dan jaga boundary client tetap kecil.',
    'Menempel "use client" di root layout mematikan manfaat Server Components untuk seluruh subtree; hindari dengan komposisi anak yang interaktif saja.'
  ]
});

/* ============================================================
   Pelajaran Svelte — Tahap 11: Testing Component Svelte
   ============================================================ */
'use strict';

window.SVELTE_LESSONS = window.SVELTE_LESSONS || [];

window.SVELTE_LESSONS.push({
  id: 'testing-component',
  title: 'Testing Component & Runes Logic dengan Vitest & Testing Library',
  chapter: 'TypeScript & Kualitas',
  duration: '20 menit',
  intro: [
    'Mengklik aplikasi secara manual setiap kali mengubah satu baris kode tidak akan bertahan lama. Saat aplikasi membesar, kita butuh jaring pengaman otomatis yang memastikan perubahan di satu komponen tidak diam-diam merusak form validasi, filter daftar, atau tombol penutup modal.',
    'Di ekosistem Svelte 5, alat pengujian standar adalah <b>Vitest</b> bersama <b>@testing-library/svelte</b> dan <b>@testing-library/user-event</b>. Menariknya, di Svelte 5 kita juga bisa menguji state logic berbasis Runes langsung dalam file tes <code>.svelte.test.ts</code> menggunakan <code>$effect.root</code> dan <code>flushSync()</code> tanpa perlu me-render komponen UI tiruan!',
    'Di pelajaran ini kamu akan mempelajari strategi testing (unit logic vs component test), menguji file <code>.svelte.test.ts</code>, menguji props, callback props, binding, rendering kondisional/daftar, lifecycle cleanup, UI asinkron, serta menulis assertion berbasis perilaku pengguna.'
  ],
  objectives: [
    'Membedakan unit test state/logic (.svelte.test.ts) dan component test DOM (@testing-library/svelte)',
    'Menggunakan flushSync() dan $effect.root saat menguji runes di luar komponen',
    'Menyimulasikan interaksi pengguna (click, type, Escape) menggunakan userEvent',
    'Menguji props, callback props, bindings, daftar terfilter, cleanup, dan state async (loading/error)',
    'Menulis test yang stabil berbasis role/teks aksesibilitas dan bukan detail implementasi internal'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Strategi Testing &amp; Setup Vitest untuk Svelte 5</h3><p>Pisahkan pengujian menjadi dua lapis yang saling melengkapi:</p><ul><li><b>Unit test logika/state (<code>.svelte.test.ts</code>)</b> — menguji class/controller runes (<code>CartStore</code>, <code>CatalogStore</code>, fungsi validasi). Cepat sekali karena tidak butuh DOM penuh. Wajib memanggil <code>flushSync()</code> dari <code>\'svelte\'</code> apabila menguji <code>$effect</code> secara sinkron.</li><li><b>Component test (<code>@testing-library/svelte</code>)</b> — me-render komponen sungguhan ke <code>jsdom</code> (atau Vitest Browser Mode), menekan tombol seperti pengguna nyata, lalu memeriksa output DOM dan callback.</li></ul>'
    },
    {
      type: 'example',
      title: 'Unit test state runes di file .svelte.test.ts',
      lang: 'ts',
      output: false,
      code: `// src/lib/state/counter.svelte.test.ts
import { describe, expect, it } from 'vitest';
import { flushSync } from 'svelte';
import { CounterController } from './counter.svelte';

describe('CounterController', () => {
  it('menghitung angka & nilai derived isEven dengan tepat', () => {
    const c = new CounterController(0, 1);
    expect(c.count).toBe(0);
    expect(c.isEven).toBe(true);

    c.inc();
    expect(c.count).toBe(1);
    expect(c.isEven).toBe(false);
  });

  it('menjalankan $effect secara sinkron saat memakai $effect.root + flushSync', () => {
    const log: number[] = [];
    const cleanup = $effect.root(() => {
      const c = new CounterController(0, 2);
      $effect(() => {
        log.push(c.count);
      });

      flushSync(); // paksa efek awal berjalan sekarang
      c.inc();
      flushSync(); // paksa efek setelah mutasi berjalan
    });

    expect(log).toEqual([0, 2]);
    cleanup();
  });
});`,
      explain: [
        'Menambahkan <code>.svelte.test.ts</code> memberi tahu plugin Vite Svelte untuk mengompilasi rune di dalam file test itu sendiri.',
        '<code>flushSync()</code> sangat penting ketika kamu menguji <code>$effect</code> atau pembaruan DOM sinkron sebelum melakukan <code>expect(...)</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Component Testing: Props, Callback, Binding, &amp; Interaksi Pengguna</h3><p>Di <code>@testing-library/svelte</code>, gunakan <code>render(Komponen, { props })</code> untuk memasang komponen, lalu cari elemen berdasarkan perannya di mata pengguna (<code>screen.getByRole(\'button\', { name: /simpan/i })</code>, <code>getByLabelText</code>, <code>getByText</code>) — hindari mencari CSS class internal seperti <code>.btn-primary-v2</code> agar test tidak rapuh saat styling berubah.</p>'
    },
    {
      type: 'example',
      title: 'Menguji Button, Form Validasi, dan List Filter',
      lang: 'ts',
      output: false,
      code: `// src/lib/ui/LoginForm.test.ts
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import LoginForm from './LoginForm.svelte';

describe('LoginForm', () => {
  it('menampilkan error validasi jika disubmit kosong, lalu memanggil onSubmit saat valid', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(LoginForm, { props: { onSubmit: handleSubmit } });

    const submitBtn = screen.getByRole('button', { name: /masuk/i });
    await user.click(submitBtn);

    // Pastikan error muncul dan callback tidak dipanggil
    expect(screen.getByText(/email wajib diisi/i)).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();

    // Isi form lewat label aksesibel
    await user.type(screen.getByLabelText(/email/i), 'budi@contoh.id');
    await user.type(screen.getByLabelText(/password/i), 'rahasia123');
    await user.click(submitBtn);

    expect(handleSubmit).toHaveBeenCalledWith({
      email: 'budi@contoh.id',
      password: 'rahasia123'
    });
  });
});`,
      explain: [
        '<code>userEvent.setup()</code> menyimulasikan ketikan dan klik secara realistis (termasuk focus, blur, keydown, dan input event) lebih akurat dibanding <code>fireEvent</code>.',
        'Memakai <code>getByLabelText(/email/i)</code> sekaligus menguji bahwa input memang memiliki <code>&lt;label&gt;</code> yang terhubung dengan benar!'
      ]
    },
    {
      type: 'example',
      title: 'Menguji Async UI (Loading/Error), Lifecycle Cleanup, dan Modal',
      lang: 'ts',
      output: false,
      code: `// Contoh ringkas test async UI dan lifecycle cleanup
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import Modal from './Modal.svelte';
import UserBadge from './UserBadge.svelte';

it('menutup modal saat tombol Escape ditekan dan melepas listener saat unmount', async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  const spyRemove = vi.spyOn(window, 'removeEventListener');

  const { unmount } = render(Modal, {
    props: { open: true, title: 'Konfirmasi', onClose }
  });

  expect(screen.getByRole('dialog', { name: 'Konfirmasi' })).toBeInTheDocument();
  await user.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledTimes(1);

  unmount();
  expect(spyRemove).toHaveBeenCalledWith('keydown', expect.any(Function));
});

it('menampilkan state loading lalu gagal saat fetch menolak', async () => {
  const fetcher = vi.fn().mockRejectedValue(new Error('Network down'));
  render(UserBadge, { props: { fetcher } });

  expect(screen.getByText(/memuat/i)).toBeInTheDocument();
  await waitFor(() => {
    expect(screen.getByRole('alert')).toHaveTextContent(/gagal memuat/i);
  });
});`,
      explain: [
        '<code>waitFor</code> (atau <code>await screen.findByRole(...)</code>) menunggu hingga state asinkron berubah dari loading ke hasil sukses atau error.',
        'Menguji <code>unmount()</code> memastikan komponen tidak meninggalkan event listener menggantung di <code>window</code> atau <code>document</code>.'
      ]
    },
    {
      type: 'warn',
      title: 'Jangan Menguji Detail Implementasi Internal',
      text: 'Jika test-mu gagal hanya karena kamu mengganti nama variabel lokal atau mengubah struktur tag <code>&lt;div&gt;</code> menjadi <code>&lt;section&gt;</code> padahal tampilan dan fungsinya sama persis, berarti test itu terlalu terikat detail implementasi. Selalu uji kontrak publik komponen: <b>props masuk -> apa yang dilihat/diklik pengguna -> callback/DOM keluar</b>.'
    },
    {
      type: 'text',
      html: '<h3>Mini-Project Tahap 11: Test Suite Project Sebelumnya</h3><p>Pasang Vitest dan <code>@testing-library/svelte</code> di project latihanmu, lalu tulis minimal lima berkas test yang menguji: (1) <code>Button.svelte</code> (variant, disabled, click), (2) <code>FormValidasi</code> (error per field, submit valid), (3) <code>Modal.svelte</code> (fokus, Escape, cleanup), (4) <code>CatalogFilter</code> (pencarian &amp; kondisi kosong), dan (5) komponen async yang menampilkan loading, data, serta error retry.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Vitest', 'Test runner cepat berbasis Vite yang menjadi standar pengujian di ekosistem Svelte.'],
        ['@testing-library/svelte', 'Library helper untuk me-render komponen Svelte di test dan query DOM dari sudut pandang pengguna.'],
        ['flushSync()', 'Fungsi Svelte 5 untuk memaksa pembaruan efek dan DOM berjalan segera dalam konteks test sinkron.'],
        ['userEvent', 'Utilitas simulasi interaksi pengguna nyata (klik, ketik, keyboard Escape/Tab) secara asinkron.'],
        ['waitFor / findBy*', 'Utilitas Testing Library untuk menunggu DOM memperbarui diri setelah operasi asinkron.']
      ]
    }
  ],
  recap: [
    'Gunakan file .svelte.test.ts bersama $effect.root dan flushSync() untuk menguji logika state runes secara terisolasi.',
    'Gunakan @testing-library/svelte dan userEvent untuk menguji komponen lewat query aksesibel (getByRole, getByLabelText).',
    'Selalu uji alur async (loading -> success/error) dan pembersihan resource saat unmount().',
    'Test yang baik fokus pada perilaku yang dirasakan pengguna sehingga tetap hijau saat kode di-refactor.'
  ]
});

import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import api, { pesanGalat } from '../api/client';
import type { Category, Envelope, Paginated, Product } from '../api/types';
import { formatRupiah } from '../components/ProductCard';

/* ===== Halaman Produk (admin) =====

   Tabel data + modal form tambah/dua. Dua detail penting untuk tutorial:
   1. Input barcode diberi autoFocus — scanner fisik HID mengetik ke input
      yang sedang fokus, jadi mendaftar produk baru bisa tanpa menyentuh
      keyboard sama sekali.
   2. Indikator stok menipis (≤5) membuat admin sadar sebelum rak kosong. */

const LIMIT = 10;

interface FormState {
  barcode: string;
  name: string;
  price: string;
  stock: string;
  category_id: string;
  image_url: string;
}

const FORM_KOSONG: FormState = {
  barcode: '',
  name: '',
  price: '',
  stock: '0',
  category_id: '',
  image_url: '',
};

export default function Products() {
  const [kategori, setKategori] = useState<Category[]>([]);
  const [data, setData] = useState<Paginated<Product> | null>(null);
  const [search, setSearch] = useState('');
  const [searchTertunda, setSearchTertunda] = useState('');
  const [kategoriId, setKategoriId] = useState<number | ''>('');
  const [page, setPage] = useState(1);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);

  const [formBuka, setFormBuka] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(FORM_KOSONG);
  const [formGalat, setFormGalat] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    api
      .get<Envelope<Category[]>>('/categories')
      .then((res) => setKategori(res.data.data))
      .catch((err) => setGalat(pesanGalat(err, 'Gagal memuat kategori')));
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setSearchTertunda(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let batal = false;
    setMemuat(true);
    const params: Record<string, string | number> = { page, limit: LIMIT };
    if (searchTertunda) params.search = searchTertunda;
    if (kategoriId !== '') params.category_id = kategoriId;

    api
      .get<Envelope<Paginated<Product>>>('/products', { params })
      .then((res) => {
        if (!batal) {
          setData(res.data.data);
          setGalat(null);
        }
      })
      .catch((err) => {
        if (!batal) setGalat(pesanGalat(err, 'Gagal memuat produk'));
      })
      .finally(() => {
        if (!batal) setMemuat(false);
      });

    return () => {
      batal = true;
    };
  }, [searchTertunda, kategoriId, page]);

  const totalHalaman = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1;
  const namaKategori = (id: number | null) =>
    kategori.find((k) => k.id === id)?.name ?? '—';

  function bukaTambah() {
    setEditing(null);
    setForm(FORM_KOSONG);
    setFormGalat(null);
    setFormBuka(true);
  }

  function bukaEdit(p: Product) {
    setEditing(p);
    setForm({
      barcode: p.barcode,
      name: p.name,
      price: String(p.price),
      stock: String(p.stock),
      category_id: p.category_id === null ? '' : String(p.category_id),
      image_url: p.image_url ?? '',
    });
    setFormGalat(null);
    setFormBuka(true);
  }

  async function simpan(e: FormEvent) {
    e.preventDefault();
    setFormGalat(null);

    // Validasi ringan di klien: memberi umpan balik instan tanpa menunggu
    // round-trip; backend tetap memvalidasi ulang (sumber kebenaran).
    if (!form.barcode.trim() || !form.name.trim()) {
      setFormGalat('Barcode dan nama produk wajib diisi.');
      return;
    }
    // Harga harus > 0 dan stok >= 0 — aturan yang sama dengan backend
    // (validateProduct), supaya umpan baliknya instan dan tidak berbeda
    // pesan. Number('') adalah 0, jadi kolom kosong ikut tertangkap di sini.
    if (Number(form.price) <= 0 || Number(form.stock) < 0) {
      setFormGalat('Harga harus lebih besar dari nol dan stok tidak boleh negatif.');
      return;
    }

    // "Tidak ada kategori" dikirim sebagai 0 dan "tanpa gambar" sebagai
    // string kosong — BUKAN null. Backend memakai pointer: null berarti
    // field tidak dikirim sehingga nilainya dipertahankan (perilaku PATCH
    // di balik PUT). Karena itu kosongkan memakai sentinel yang memang
    // ditangani normalizeCategoryID(0) dan normalizeImageURL("").
    const body = {
      barcode: form.barcode.trim(),
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      category_id: form.category_id ? Number(form.category_id) : 0,
      image_url: form.image_url.trim(),
    };

    setMenyimpan(true);
    try {
      if (editing) {
        await api.put(`/products/${editing.id}`, body);
      } else {
        await api.post('/products', body);
      }
      setFormBuka(false);
      // Muat ulang halaman aktif agar baris baru langsung terlihat.
      const params: Record<string, string | number> = { page, limit: LIMIT };
      if (searchTertunda) params.search = searchTertunda;
      if (kategoriId !== '') params.category_id = kategoriId;
      const res = await api.get<Envelope<Paginated<Product>>>('/products', { params });
      setData(res.data.data);
    } catch (err) {
      setFormGalat(pesanGalat(err, 'Gagal menyimpan produk'));
    } finally {
      setMenyimpan(false);
    }
  }

  async function hapus(p: Product) {
    if (!window.confirm(`Hapus produk "${p.name}"?`)) return;
    try {
      await api.delete(`/products/${p.id}`);
      const params: Record<string, string | number> = { page, limit: LIMIT };
      if (searchTertunda) params.search = searchTertunda;
      if (kategoriId !== '') params.category_id = kategoriId;
      const res = await api.get<Envelope<Paginated<Product>>>('/products', { params });
      setData(res.data.data);
    } catch (err) {
      setGalat(pesanGalat(err, 'Gagal menghapus produk'));
    }
  }

  /* Scanner mengirim karakter + Enter. Kalau Enter dibiarkan, form langsung
     ter-submit saat barcode selesai diketik (sebelum admin mengisi nama).
     Enter di kolom barcode sengaja dibatalkan. */
  function cegahEnterScanner(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') e.preventDefault();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Produk</h1>
          <p className="text-sm text-slate-500">
            {data ? `${data.total} produk terdaftar` : 'Memuat…'}
          </p>
        </div>
        <button
          onClick={bukaTambah}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + Tambah Produk
        </button>
      </div>

      {/* Filter: pencarian (debounce) + kategori */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama atau barcode…"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
        <select
          value={kategoriId}
          onChange={(e) => {
            setKategoriId(e.target.value === '' ? '' : Number(e.target.value));
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        >
          <option value="">Semua kategori</option>
          {kategori.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </select>
      </div>

      {galat && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{galat}</p>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Barcode</th>
              <th className="px-4 py-3">Nama Produk</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3 text-right">Harga</th>
              <th className="px-4 py-3 text-center">Stok</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {memuat ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Memuat produk…
                </td>
              </tr>
            ) : data && data.items.length > 0 ? (
              data.items.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {p.barcode}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {namaKategori(p.category_id)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700">
                    Rp{formatRupiah(p.price)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        p.stock === 0
                          ? 'bg-red-100 text-red-700'
                          : p.stock <= 5
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {p.stock === 0 ? 'Habis' : p.stock <= 5 ? `⚠ ${p.stock}` : p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => bukaEdit(p)}
                      className="mr-3 font-medium text-emerald-600 hover:underline"
                    >
                      Ubah
                    </button>
                    <button
                      onClick={() => void hapus(p)}
                      className="font-medium text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Tidak ada produk.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination sederhana: prev/next + info halaman */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Halaman {page} dari {totalHalaman}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-40"
          >
            ← Sebelumnya
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalHalaman, p + 1))}
            disabled={page >= totalHalaman}
            className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-40"
          >
            Berikutnya →
          </button>
        </div>
      </div>

      {/* ================= Modal form ================= */}
      {formBuka && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={simpan}
            className="no-print max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-slate-800">
                {editing ? 'Ubah Produk' : 'Tambah Produk'}
              </h2>
              <button
                type="button"
                onClick={() => setFormBuka(false)}
                aria-label="Tutup"
                className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                Barcode / SKU
                <input
                  value={form.barcode}
                  onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                  onKeyDown={cegahEnterScanner}
                  autoFocus
                  placeholder="Arahkan scanner ke sini"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Nama Produk
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Kopi Susu Gula Aren"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-medium text-slate-700">
                  Harga (Rp)
                  <input
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Stok
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </label>
              </div>

              <label className="block text-sm font-medium text-slate-700">
                Kategori
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">— Tanpa kategori —</option>
                  {kategori.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium text-slate-700">
                URL Gambar (opsional)
                <input
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://…"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </label>

              {formGalat && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formGalat}
                </p>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormBuka(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={menyimpan}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {menyimpan ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

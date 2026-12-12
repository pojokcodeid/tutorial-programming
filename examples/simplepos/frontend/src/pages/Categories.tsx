import { useEffect, useState, type FormEvent } from 'react';
import api, { pesanGalat } from '../api/client';
import type { Category, Envelope } from '../api/types';

/* ===== Halaman Kategori (admin) =====

   CRUD paling sederhana di aplikasi: daftar + satu input nama.
   Menambah/mengubah kategori lewat modal dinilai berlebihan untuk satu
   field, jadi form selalu terlihat (inline) — lebih sedikit state, lebih
   sedikit jalan pintas rusak.

   Hapus kategori aman walaupun masih dipakai produk: foreign key di
   database memakai ON DELETE SET NULL, produk otomatis jadi "tanpa
   kategori" (lihat bab CRUD backend). */

export default function Categories() {
  const [daftar, setDaftar] = useState<Category[]>([]);
  const [nama, setNama] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [namaEdit, setNamaEdit] = useState('');
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  async function muat() {
    try {
      const res = await api.get<Envelope<Category[]>>('/categories');
      setDaftar(res.data.data);
      setGalat(null);
    } catch (err) {
      setGalat(pesanGalat(err, 'Gagal memuat kategori'));
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    void muat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function tambah(e: FormEvent) {
    e.preventDefault();
    if (!nama.trim()) return;
    setMenyimpan(true);
    try {
      await api.post('/categories', { name: nama.trim() });
      setNama('');
      await muat();
    } catch (err) {
      setGalat(pesanGalat(err, 'Gagal menambah kategori'));
    } finally {
      setMenyimpan(false);
    }
  }

  async function simpanEdit(id: number) {
    if (!namaEdit.trim()) return;
    try {
      await api.put(`/categories/${id}`, { name: namaEdit.trim() });
      setEditingId(null);
      await muat();
    } catch (err) {
      setGalat(pesanGalat(err, 'Gagal mengubah kategori'));
    }
  }

  async function hapus(k: Category) {
    if (
      !window.confirm(
        `Hapus kategori "${k.name}"? Produk di dalamnya tidak ikut terhapus, hanya kategorinya dikosongkan.`
      )
    ) {
      return;
    }
    try {
      await api.delete(`/categories/${k.id}`);
      await muat();
    } catch (err) {
      setGalat(pesanGalat(err, 'Gagal menghapus kategori'));
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Kategori</h1>
        <p className="text-sm text-slate-500">
          Kelompokkan produk agar kasir bisa memfilter dengan cepat di layar POS.
        </p>
      </div>

      {galat && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{galat}</p>
      )}

      {/* Form tambah selalu terlihat (inline) */}
      <form onSubmit={tambah} className="flex gap-2">
        <input
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Nama kategori baru, mis. Minuman"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
        <button
          type="submit"
          disabled={menyimpan || !nama.trim()}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          + Tambah
        </button>
      </form>

      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
        {memuat ? (
          <li className="px-4 py-6 text-center text-sm text-slate-400">Memuat…</li>
        ) : daftar.length === 0 ? (
          <li className="px-4 py-6 text-center text-sm text-slate-400">
            Belum ada kategori.
          </li>
        ) : (
          daftar.map((k) => (
            <li key={k.id} className="flex items-center gap-2 px-4 py-3">
              {editingId === k.id ? (
                <>
                  <input
                    value={namaEdit}
                    onChange={(e) => setNamaEdit(e.target.value)}
                    autoFocus
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    onClick={() => void simpanEdit(k.id)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Simpan
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm font-medium text-slate-800">
                    {k.name}
                  </span>
                  <button
                    onClick={() => {
                      setEditingId(k.id);
                      setNamaEdit(k.name);
                    }}
                    className="text-sm font-medium text-emerald-600 hover:underline"
                  >
                    Ubah
                  </button>
                  <button
                    onClick={() => void hapus(k)}
                    className="text-sm font-medium text-red-600 hover:underline"
                  >
                    Hapus
                  </button>
                </>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

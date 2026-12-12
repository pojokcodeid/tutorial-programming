import { useEffect, useState } from 'react';
import api, { pesanGalat } from '../api/client';
import type { Envelope, Paginated, Transaction, TransactionSummary } from '../api/types';
import { formatRupiah } from '../components/ProductCard';
import ReceiptModal from '../components/ReceiptModal';

/* ===== Halaman Riwayat Transaksi =====

   Filter tanggal dikirim apa adanya (YYYY-MM-DD) ke backend — validasi dan
   sanitasi parameter terjadi di server (422 bila format rusak), frontend
   hanya menyediakan input type="date" sehingga formatnya sudah benar
   sejak awal.

   Struk dicetak ulang dengan mengambil DETAIL transaksi (bukan baris
   ringkasan) karena struk butuh daftar item — endpoint
   GET /transactions/:id memang disediakan untuk itu. */

const LIMIT = 10;

export default function Transactions() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<TransactionSummary> | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [memuatDetail, setMemuatDetail] = useState(false);

  useEffect(() => {
    let batal = false;
    setMemuat(true);
    const params: Record<string, string | number> = { page, limit: LIMIT };
    if (start) params.start_date = start;
    if (end) params.end_date = end;

    api
      .get<Envelope<Paginated<TransactionSummary>>>('/transactions', { params })
      .then((res) => {
        if (!batal) {
          setData(res.data.data);
          setGalat(null);
        }
      })
      .catch((err) => {
        if (!batal) setGalat(pesanGalat(err, 'Gagal memuat riwayat transaksi'));
      })
      .finally(() => {
        if (!batal) setMemuat(false);
      });

    return () => {
      batal = true;
    };
  }, [start, end, page]);

  const totalHalaman = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1;

  async function lihatStruk(id: number) {
    setMemuatDetail(true);
    try {
      // Backend membungkus detail dengan {transaction:{...}} — sama seperti
      // POST /transactions. Membaca data langsung membuat transaction.items
      // undefined dan cetak struk dari halaman ini melempar TypeError.
      const res = await api.get<Envelope<{ transaction: Transaction }>>(`/transactions/${id}`);
      setDetail(res.data.data.transaction);
    } catch (err) {
      setGalat(pesanGalat(err, 'Gagal memuat detail transaksi'));
    } finally {
      setMemuatDetail(false);
    }
  }

  const metodeLabel = (m: string) =>
    m === 'cash' ? '💵 Tunai' : '📱 QRIS';

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Riwayat Transaksi</h1>
        <p className="text-sm text-slate-500">
          {data ? `${data.total} transaksi` : 'Memuat…'} — struk bisa dicetak
          ulang kapan saja dari baris ini.
        </p>
      </div>

      {/* Filter tanggal */}
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <label className="text-sm text-slate-600">
          Dari
          <input
            type="date"
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              setPage(1);
            }}
            className="ml-2 rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </label>
        <label className="text-sm text-slate-600">
          Sampai
          <input
            type="date"
            value={end}
            onChange={(e) => {
              setEnd(e.target.value);
              setPage(1);
            }}
            className="ml-2 rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </label>
        {(start || end) && (
          <button
            onClick={() => {
              setStart('');
              setEnd('');
              setPage(1);
            }}
            className="text-sm font-medium text-slate-500 hover:text-slate-700 hover:underline"
          >
            Hapus filter
          </button>
        )}
      </div>

      {galat && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{galat}</p>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Kasir</th>
              <th className="px-4 py-3">Metode</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {memuat ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Memuat…
                </td>
              </tr>
            ) : data && data.items.length > 0 ? (
              data.items.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                    {t.invoice_number}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(t.created_at).toLocaleString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{t.cashier ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {metodeLabel(t.payment_method)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800">
                    Rp{formatRupiah(t.total_amount)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => void lihatStruk(t.id)}
                      disabled={memuatDetail}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
                    >
                      🧾 Lihat & Cetak Struk
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Tidak ada transaksi pada rentang ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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

      {/* Pratinjau + cetak struk (komponen yang sama dengan halaman POS). */}
      <ReceiptModal detail={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

import { useEffect, useState } from 'react';
import api, { pesanGalat } from '../api/client';
import type {
  Envelope,
  Paginated,
  ReportCharts,
  ReportSummary,
  Transaction,
  TransactionSummary,
} from '../api/types';
import { formatRupiah } from '../components/ProductCard';
import ReceiptModal from '../components/ReceiptModal';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

/* ===== Dashboard & Laporan (admin only) =====

   Empat baris layout sesuai PRD:
   1. Filter rentang tanggal + tombol unduh CSV/XLSX.
   2. Kartu KPI dari /reports/summary (metrik hari ini).
   3. Dua grafik berdampingan dari /reports/charts (tren + top produk).
   4. Tabel riwayat pada rentang terpilih + aksi cetak struk.

   Guard peran TIDAK ditulis di halaman ini — cukup di App.tsx (AdminOnly).
   Satu penjaga di satu tempat lebih mudah diaudit daripada menyebarnya. */

/** Default rentang: 7 hari terakhir, agar grafik langsung terisi saat
    aplikasi baru saja di-seed. */
function hariLalu(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function hariIni(): string {
  return new Date().toISOString().slice(0, 10);
}

const rupiahShort = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString('id-ID')} jt` : formatRupiah(n);

export default function Dashboard() {
  const [start, setStart] = useState(hariLalu(7));
  const [end, setEnd] = useState(hariIni());

  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [charts, setCharts] = useState<ReportCharts | null>(null);
  const [list, setList] = useState<Paginated<TransactionSummary> | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [mengunduh, setMengunduh] = useState<string | null>(null);

  /* Summary = metrik HARI INI, tidak ikut filter tanggal → cukup sekali. */
  useEffect(() => {
    api
      .get<Envelope<ReportSummary>>('/reports/summary')
      .then((res) => setSummary(res.data.data))
      .catch((err) => setGalat(pesanGalat(err, 'Gagal memuat ringkasan')));
  }, []);

  /* Grafik + tabel mengikuti rentang tanggal yang dipilih. */
  useEffect(() => {
    let batal = false;
    setMemuat(true);
    const params = { start_date: start, end_date: end };

    Promise.all([
      api.get<Envelope<ReportCharts>>('/reports/charts', { params }),
      api.get<Envelope<Paginated<TransactionSummary>>>('/transactions', {
        params: { ...params, page: 1, limit: 10 },
      }),
    ])
      .then(([chartRes, listRes]) => {
        if (batal) return;
        setCharts(chartRes.data.data);
        setList(listRes.data.data);
        setGalat(null);
      })
      .catch((err) => {
        if (!batal) setGalat(pesanGalat(err, 'Gagal memuat laporan'));
      })
      .finally(() => {
        if (!batal) setMemuat(false);
      });

    return () => {
      batal = true;
    };
  }, [start, end]);

  /* Unduh laporan: respons adalah BINARY (blob), bukan JSON, jadi
     responseType:'blob' wajib — kalau tidak, isi file akan jadi
     karakter rusak. Token tetap terkirim otomatis oleh interceptor. */
  async function unduh(format: 'csv' | 'xlsx') {
    setMengunduh(format);
    try {
      const res = await api.get('/reports/export', {
        params: { format, start_date: start, end_date: end },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([res.data as BlobPart]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan-${start}-${end}.${format}`;
      a.click();
      // URL dicabut setelah klik agar memori browser tidak bocor.
      URL.revokeObjectURL(url);
    } catch (err) {
      setGalat(pesanGalat(err, 'Gagal mengunduh laporan'));
    } finally {
      setMengunduh(null);
    }
  }

  async function lihatStruk(id: number) {
    try {
      // Sama seperti POST /transactions: data dibungkus {transaction:{...}}.
      const res = await api.get<Envelope<{ transaction: Transaction }>>(`/transactions/${id}`);
      setDetail(res.data.data.transaction);
    } catch (err) {
      setGalat(pesanGalat(err, 'Gagal memuat detail transaksi'));
    }
  }

  const kpi = [
    {
      label: 'Pendapatan Hari Ini',
      value: `Rp${formatRupiah(summary?.today_revenue ?? 0)}`,
      ikon: '💰',
      warna: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Jumlah Transaksi',
      value: String(summary?.today_transactions ?? 0),
      ikon: '🧾',
      warna: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Rata-rata Keranjang',
      value: `Rp${formatRupiah(summary?.avg_cart ?? 0)}`,
      ikon: '🛒',
      warna: 'bg-violet-50 text-violet-700',
    },
    {
      label: 'Item Terjual',
      value: String(summary?.today_items ?? 0),
      ikon: '📦',
      warna: 'bg-amber-50 text-amber-700',
    },
  ];

  const adaGrafik = (charts?.revenue.length ?? 0) > 0;
  const adaTopProduk = (charts?.top_products.length ?? 0) > 0;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-slate-900">Dashboard & Laporan</h1>

      {galat && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{galat}</p>
      )}

      {/* ============ Baris 1: filter tanggal + unduh laporan ============ */}
      <div className="no-print flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <label className="text-sm text-slate-600">
          Dari
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="ml-2 rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </label>
        <label className="text-sm text-slate-600">
          Sampai
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="ml-2 rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </label>

        <div className="ml-auto flex gap-2">
          <button
            onClick={() => void unduh('csv')}
            disabled={mengunduh !== null}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            📄 Unduh CSV
          </button>
          <button
            onClick={() => void unduh('xlsx')}
            disabled={mengunduh !== null}
            className="rounded-lg border border-emerald-600 bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            📊 Unduh Excel
          </button>
        </div>
      </div>

      {/* ============ Baris 2: kartu KPI ============ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpi.map((k) => (
          <div
            key={k.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{k.label}</p>
              <span
                className={`rounded-lg px-2 py-1 text-lg ${k.warna}`}
                aria-hidden
              >
                {k.ikon}
              </span>
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900">{k.value}</p>
            <p className="text-xs text-slate-400">Hari ini</p>
          </div>
        ))}
      </div>

      {/* ============ Baris 3: dua grafik berdampingan ============ */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 font-semibold text-slate-800">
            📈 Tren Pendapatan
          </h2>
          {memuat ? (
            <p className="py-24 text-center text-sm text-slate-400">Memuat…</p>
          ) : adaGrafik ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={charts?.revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v: string) =>
                    v.length >= 10 ? v.slice(5).replace('-', '/') : v
                  }
                />
                {/* Dua sumbu: pendapatan (kiri) dan jumlah transaksi (kanan)
                    punya satuan berbeda, dipaksa satu sumbu akan membuat
                    garis transaksi mendatar. */}
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value, name) =>
                    name === 'Pendapatan'
                      ? [rupiahShort(Number(value)), name]
                      : [value, name]
                  }
                />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  name="Pendapatan"
                  stroke="#059669"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="transactions"
                  name="Transaksi"
                  stroke="#2563EB"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-24 text-center text-sm text-slate-400">
              Tidak ada penjualan pada rentang ini.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 font-semibold text-slate-800">
            🏆 Produk Terlaris
          </h2>
          {memuat ? (
            <p className="py-24 text-center text-sm text-slate-400">Memuat…</p>
          ) : adaTopProduk ? (
            <ResponsiveContainer width="100%" height={260}>
              {/* layout="vertical" → batang mendatar: nama produk panjang
                  jadi lebih terbaca daripada label tegak di bawah sumbu X. */}
              <BarChart
                data={charts?.top_products}
                layout="vertical"
                margin={{ left: 8, right: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip formatter={(value, name) => [value, name]} />
                <Bar dataKey="qty" name="Terjual" fill="#F59E0B" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-24 text-center text-sm text-slate-400">
              Belum ada data produk.
            </p>
          )}
        </div>
      </div>

      {/* ============ Baris 4: tabel riwayat + cetak struk ============ */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="font-semibold text-slate-800">Riwayat Transaksi</h2>
          <span className="text-xs text-slate-400">
            {list ? `${list.total} transaksi` : ''}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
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
              ) : list && list.items.length > 0 ? (
                list.items.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      {t.invoice_number}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(t.created_at).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{t.cashier ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {t.payment_method === 'cash' ? '💵 Tunai' : '📱 QRIS'}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-800">
                      Rp{formatRupiah(t.total_amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => void lihatStruk(t.id)}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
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
      </div>

      <ReceiptModal detail={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

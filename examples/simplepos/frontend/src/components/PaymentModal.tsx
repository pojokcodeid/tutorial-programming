import { useEffect, useState } from 'react';
import type { PaymentMethod } from '../api/types';

/* ===== PaymentModal — layar pembayaran =====

   Dua metode yang didukung:
   - Tunai : input uang diterima + kalkulator kembalian otomatis.
   - Non-Tunai (QRIS): simulasi — di aplikasi nyata ini memakai callback
     dari payment gateway; di contoh kita cukup menampilkan kode QR palsu.

   Modal ini TIDAK memanggil API sendiri. Ia hanya menyiapkan input dan
   meneruskan keputusan ke halaman POS lewat onConfirm — memisahkan
   "menampilkan form" dari "menyimpan transaksi" membuat alur mudah
   diuji dan tidak ada state pembayaran yang terjebak di dalam modal. */

interface Props {
  open: boolean;
  total: number;
  submitting?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: (method: PaymentMethod, cashReceived: number) => void;
}

const CEPAT = [20000, 50000, 100000];

export default function PaymentModal({
  open,
  total,
  submitting = false,
  error = null,
  onClose,
  onConfirm,
}: Props) {
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [cash, setCash] = useState('');

  /* Reset setiap modal dibuka: sisa uang diterima dari transaksi sebelumnya
     tidak boleh bocor ke transaksi berikutnya. */
  useEffect(() => {
    if (open) {
      setMethod('cash');
      setCash('');
    }
  }, [open]);

  const cashNumber = Number(cash) || 0;
  const kembalian = cashNumber - total;
  const tunaiCukup = method === 'qris' || cashNumber >= total;

  if (!open) return null;

  const format = (n: number) => new Intl.NumberFormat('id-ID').format(n);

  return (
    <div className="no-print fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h3 className="font-semibold text-slate-800">💳 Pembayaran</h3>
          <button
            onClick={onClose}
            aria-label="Tutup"
            disabled={submitting}
            className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100 disabled:opacity-40"
          >
            ×
          </button>
        </div>

        <div className="space-y-4 px-5 py-4">
          {/* Total tagihan — angka paling penting, diberi penekanan besar. */}
          <div className="rounded-lg bg-slate-900 px-4 py-3 text-white">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Total Tagihan
            </p>
            <p className="text-2xl font-bold">Rp{format(total)}</p>
          </div>

          {/* Pilih metode bayar */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['cash', '💵 Tunai'],
                ['qris', '📱 Non-Tunai (QRIS)'],
              ] as [PaymentMethod, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMethod(value)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  method === value
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {method === 'cash' ? (
            <>
              <label className="block text-sm font-medium text-slate-700">
                Uang Diterima
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={cash}
                  autoFocus
                  onChange={(e) => setCash(e.target.value)}
                  placeholder="Contoh: 50000"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-lg focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </label>

              {/* Tombol nominal cepat: mempercepat kasir yang menerima
                  pecahan uang tanpa harus mengetik. */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCash(String(total))}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
                >
                  Uang Pas
                </button>
                {CEPAT.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCash(String(n))}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
                  >
                    {format(n)}
                  </button>
                ))}
              </div>

              {/* Kembalian dihitung otomatis — sumber angka kesalahan
                  kasir paling sering di sini, jadi jangan minta ketik. */}
              <div
                className={`rounded-lg px-4 py-3 text-center ${
                  kembalian >= 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <p className="text-xs uppercase tracking-wide">Kembalian</p>
                <p className="text-xl font-bold">
                  {kembalian >= 0 ? `Rp${format(kembalian)}` : '—'}
                </p>
              </div>
            </>
          ) : (
            /* QRIS simulasi: di proyek nyata, bagian ini diganti gambar QR
               dari payment gateway beserta polling status pembayaran. */
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-slate-300 p-4">
              <div className="grid h-36 w-36 grid-cols-5 gap-0.5 rounded bg-white p-2 shadow-inner">
                {Array.from({ length: 25 }).map((_, i) => (
                  <span
                    key={i}
                    className={(i * 7) % 3 === 0 ? 'bg-slate-900' : 'bg-white'}
                  />
                ))}
              </div>
              <p className="text-sm font-semibold text-slate-700">QRIS (Simulasi)</p>
              <p className="text-center text-xs text-slate-500">
                Tunjukkan QR ini kepada pelanggan untuk dipindai aplikasi
                pembayaran mereka.
              </p>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-2 border-t border-slate-200 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(method, method === 'cash' ? cashNumber : 0)}
            disabled={!tunaiCukup || submitting}
            className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? 'Memproses…'
              : method === 'cash' && cashNumber < total
                ? 'Uang kurang dari total'
                : 'Selesaikan Pembayaran'}
          </button>
        </div>
      </div>
    </div>
  );
}

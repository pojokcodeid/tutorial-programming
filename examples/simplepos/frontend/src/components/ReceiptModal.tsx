import Receipt from './Receipt';
import type { Transaction } from '../api/types';

/* Modal pratinjau struk + tombol cetak.

   Dipakai bersama oleh halaman Transaksi, Dashboard, dan POS agar alur
   "ambil detail → pratinjau → window.print()" hanya ditulis sekali.

   Struktur saat dicetak:
   - Overlay diberi class .no-print → seluruh isi modal (termasuk tombol dan
     pratinjau) disembunyikan oleh @media print di index.css.
   - Karena ancestor tersembunyi, pratinjau ikut hilang; itulah kenapa ada
     salinan kedua di luar overlay dengan class `hidden print:block` yang
     justru muncul saat dicetak. */

interface Props {
  detail: Transaction | null;
  onClose: () => void;
}

export default function ReceiptModal({ detail, onClose }: Props) {
  if (!detail) return null;

  return (
    <>
      <div className="no-print fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
        <div className="flex max-h-[90vh] w-full max-w-sm flex-col overflow-hidden rounded-xl bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h3 className="font-semibold text-slate-800">
              🧾 {detail.invoice_number}
            </h3>
            <button
              onClick={onClose}
              aria-label="Tutup"
              className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-slate-100 p-4">
            <div className="mx-auto w-fit shadow-md">
              {/* Pratinjau layar — salinan ini tidak ikut tercetak karena
                  seluruh ancestor-nya berclass .no-print. */}
              <Receipt transaction={detail} className="block" />
            </div>
          </div>

          <div className="flex gap-2 border-t border-slate-200 px-4 py-3">
            <button
              onClick={() => window.print()}
              className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              🖨️ Cetak Struk
            </button>
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>

      {/* Salinan cetak: tersembunyi di layar, tampil hanya saat print. */}
      <Receipt transaction={detail} />
    </>
  );
}

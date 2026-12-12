import type { Transaction } from '../api/types';

/* ===== Receipt — struk thermal 58mm/80mm =====

   Satu komponen melayani dua kebutuhan sekaligus:
   1. Pratinjau di layar (modal "Lihat & Cetak Struk").
   2. Salinan cetak yang otomatis muncul saat window.print() dipanggil —
      di layar disembunyikan oleh class `hidden print:block`.

   Lebar default 58mm sesuai printer thermal yang umum di kasir kecil;
   lewat prop `width` bisa diganti 80mm. Font monospace dipilih agar
   kolom harga rapat dan baris tidak "melompat" antar struk. */

interface Props {
  transaction: Transaction;
  /** 58 (default) atau 80 — lebar kertas printer. */
  width?: 58 | 80;
  /** `hidden print:block` untuk salinan cetak (default),
      `block` untuk pratinjau di layar. */
  className?: string;
  /** Nama kasir; fallback ke field cashier dari respons bila tersedia. */
  cashierName?: string;
}

/** Angka gaya struk: "14.000" tanpa simbol agar hemat lebar kertas. */
function angka(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

const METODE: Record<string, string> = {
  cash: 'TUNAI',
  qris: 'QRIS',
};

export default function Receipt({
  transaction,
  width = 58,
  className = 'hidden print:block',
  cashierName,
}: Props) {
  const dibuat = new Date(transaction.created_at);
  const tanggal = dibuat.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const jam = dibuat.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const garis = 'border-t border-dashed border-slate-400';

  return (
    <div
      className={`receipt-print ${className}`}
      style={{ width: `${width}mm` }}
    >
      <div className="bg-white p-3 font-mono text-[11px] leading-snug text-black">
        {/* Header toko */}
        <div className="text-center">
          <p className="text-sm font-bold tracking-widest">SimplePOS</p>
          <p className="text-[10px]">Aplikasi Kasir Fullstack</p>
        </div>

        <div className={`my-2 ${garis}`} />

        {/* Identitas transaksi */}
        <div className="space-y-0.5">
          <div className="flex justify-between gap-2">
            <span>Invoice</span>
            <span className="font-bold">{transaction.invoice_number}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Tanggal</span>
            <span>
              {tanggal} {jam}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Kasir</span>
            <span>{cashierName ?? transaction.cashier ?? '-'}</span>
          </div>
        </div>

        <div className={`my-2 ${garis}`} />

        {/* Daftar item */}
        <div className="space-y-1">
          {transaction.items.map((item) => (
            <div key={item.product_id} className="leading-tight">
              <p className="truncate">{item.product_name}</p>
              <div className="flex justify-between gap-2">
                <span>
                  {item.quantity} x {angka(item.unit_price)}
                </span>
                <span>{angka(item.subtotal)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className={`my-2 ${garis}`} />

        {/* Ringkasan pembayaran */}
        <div className="space-y-0.5">
          <div className="flex justify-between font-bold">
            <span>TOTAL</span>
            <span>{angka(transaction.total_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span>{METODE[transaction.payment_method] ?? transaction.payment_method}</span>
            <span>{angka(transaction.cash_received)}</span>
          </div>
          <div className="flex justify-between">
            <span>KEMBALIAN</span>
            <span>{angka(transaction.change_amount)}</span>
          </div>
        </div>

        <div className={`my-2 ${garis}`} />

        <p className="text-center text-[10px]">
          Terima kasih sudah berbelanja
          <br />
          Barang yang sudah dibeli tidak dapat ditukar
        </p>
      </div>
    </div>
  );
}

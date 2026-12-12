import type { Product } from '../api/types';

/* Kartu produk pada grid POS. Dibuat sebagai tombol (bukan div + onClick)
   agar bisa diakses lewat keyboard dan mendapat perilaku fokus gratis. */

interface Props {
  product: Product;
  quantityInCart: number;
  onAdd: (product: Product) => void;
}

/** Format harga gaya Indonesia tanpa simbol rupiah agar kartu tetap ringkas
    (Rp ditampilkan pada panel keranjang). */
export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

export default function ProductCard({ product, quantityInCart, onAdd }: Props) {
  const habis = product.stock === 0;
  const menipis = product.stock > 0 && product.stock <= 5;

  return (
    <button
      type="button"
      disabled={habis}
      onClick={() => onAdd(product)}
      className={`group flex flex-col overflow-hidden rounded-xl border bg-white text-left shadow-sm transition ${
        habis
          ? 'cursor-not-allowed border-slate-200 opacity-60'
          : 'border-slate-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md'
      }`}
    >
      {/* Gambar opsional; placeholder mencegah layout melompat bila
          image_url kosong atau gambar gagal dimuat. */}
      <div className="flex h-24 items-center justify-center bg-slate-100 text-3xl">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <span aria-hidden>🛍️</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800">
          {product.name}
        </p>
        <p className="text-sm font-bold text-emerald-600">
          Rp{formatRupiah(product.price)}
        </p>

        <div className="mt-auto flex items-center justify-between text-xs">
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              habis
                ? 'bg-red-100 text-red-700'
                : menipis
                  ? 'bg-orange-100 text-orange-700'
                  : 'bg-slate-100 text-slate-600'
            }`}
          >
            {habis ? 'Habis' : `Stok ${product.stock}`}
          </span>
          {/* Penanda jumlah di keranjang agar kasir tahu item sudah dipilih
              tanpa harus melihat panel kanan. */}
          {quantityInCart > 0 && (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-semibold text-white">
              {quantityInCart} di keranjang
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

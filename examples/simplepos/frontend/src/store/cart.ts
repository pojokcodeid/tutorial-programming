import { create } from 'zustand';
import type { Product } from '../api/types';

/* Store keranjang (Zustand).

   Keranjang dipisah dari store auth karena umurnya berbeda: token bertahan
   selama sesi, keranjang hidup selama layar POS terbuka dan dikosongkan
   setelah pembayaran. Zustand membuat keranjang bisa dibaca dari mana saja
   (hook scanner, PaymentModal, halaman POS) tanpa prop drilling. */

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  /** Tambah produk baru atau +1 bila sudah ada.
      Mengembalikan false bila stok tidak cukup — pemanggil menampilkan
      pesan, jadi validasi stok tetap punya satu sumber kebenaran (store)
      sebelum divalidasi ulang oleh backend dalam transaksi ACID. */
  addItem: (product: Product) => boolean;
  /** +1 dengan validasi stok yang sama. */
  inc: (productId: number) => boolean;
  /** -1; quantity terakhir yang tersisa dihapus otomatis dari keranjang. */
  dec: (productId: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
}

export const useCart = create<CartState>((set, get) => ({
  items: [],

  addItem: (product) => {
    const items = get().items;
    const existing = items.find((i) => i.product.id === product.id);
    const sekarang = existing?.quantity ?? 0;
    if (sekarang >= product.stock) return false;

    set({
      items: existing
        ? // Snapshot produk di-refresh agar harga terbaru yang terpakai
          // (bila admin mengubah harga sementara keranjang masih terbuka).
          items.map((i) =>
            i.product.id === product.id
              ? { product, quantity: i.quantity + 1 }
              : i
          )
        : [...items, { product, quantity: 1 }],
    });
    return true;
  },

  inc: (productId) => {
    const items = get().items;
    const item = items.find((i) => i.product.id === productId);
    if (!item) return false;
    if (item.quantity >= item.product.stock) return false;
    set({
      items: items.map((i) =>
        i.product.id === productId ? { ...i, quantity: i.quantity + 1 } : i
      ),
    });
    return true;
  },

  dec: (productId) => {
    set({
      items: get()
        .items.map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0),
    });
  },

  remove: (productId) => {
    set({ items: get().items.filter((i) => i.product.id !== productId) });
  },

  clear: () => set({ items: [] }),
}));

/* Selector total: fungsi murni di luar store agar bisa dipakai dengan
   useCart(selectTotal). React membandingkan hasil selector dan hanya
   re-render saat nilai total benar-benar berubah — bukan saat objek
   items diganti referensi. */
export const selectTotal = (state: CartState): number =>
  state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

/** Jumlah seluruh unit barang di keranjang (untuk label ikon keranjang). */
export const selectJumlahItem = (state: CartState): number =>
  state.items.reduce((sum, i) => sum + i.quantity, 0);

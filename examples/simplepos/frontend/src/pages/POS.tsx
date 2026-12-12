import { useEffect, useMemo, useRef, useState } from 'react';
import api, { pesanGalat } from '../api/client';
import type {
  Category,
  Envelope,
  Paginated,
  Product,
  Transaction,
} from '../api/types';
import { useBarcodeScanner, lookupBarcode } from '../hooks/useBarcodeScanner';
import { selectJumlahItem, selectTotal, useCart } from '../store/cart';
import CameraScanner from '../components/CameraScanner';
import PaymentModal from '../components/PaymentModal';
import ProductCard, { formatRupiah } from '../components/ProductCard';
import ReceiptModal from '../components/ReceiptModal';

/* ===== Halaman POS (split-screen) =====

   Panel kiri ±65% : katalog (filter kategori, pencarian, scan kamera, grid).
   Panel kanan ±35%: keranjang + pembayaran.

   Karena POS adalah layar yang dipakai berjam-jam, keranjang dibuat sticky
   dan scrollable secara terpisah agar kasir tidak kehilangan tombol Bayar
   saat katalog panjang. */

const DEBOUNCE_MS = 300;

export default function POS() {
  const items = useCart((s) => s.items);
  const total = useCart(selectTotal);
  const jumlahItem = useCart(selectJumlahItem);

  const [kategori, setKategori] = useState<Category[]>([]);
  const [produk, setProduk] = useState<Product[]>([]);
  const [memuatProduk, setMemuatProduk] = useState(true);
  const [search, setSearch] = useState('');
  const [kategoriId, setKategoriId] = useState<number | ''>('');

  const [kameraBuka, setKameraBuka] = useState(false);
  const [bayarBuka, setBayarBuka] = useState(false);
  const [memproses, setMemproses] = useState(false);
  const [galatBayar, setGalatBayar] = useState<string | null>(null);
  const [struk, setStruk] = useState<Transaction | null>(null);
  const [pesan, setPesan] = useState<{ text: string; kind: 'ok' | 'error' } | null>(null);
  const pesanTimer = useRef<number | null>(null);

  /* Scanner HID dinonaktifkan selama modal terbuka: kamera/bayar adalah
     konteks "modal" dan scan di tengah pembayaran hanya membingungkan. */
  const statusScan = useBarcodeScanner({
    enabled: !kameraBuka && !bayarBuka && !struk,
  });

  function tampilkanPesan(text: string, kind: 'ok' | 'error') {
    setPesan({ text, kind });
    if (pesanTimer.current) window.clearTimeout(pesanTimer.current);
    pesanTimer.current = window.setTimeout(() => setPesan(null), 2500);
  }

  useEffect(() => {
    api
      .get<Envelope<Category[]>>('/categories')
      .then((res) => setKategori(res.data.data))
      .catch(() => tampilkanPesan('Gagal memuat kategori', 'error'));
  }, []);

  /* Debounce pencarian: setiap ketikan (apalagi dari scanner yang mengetik
     cepat ke kolom ini) tidak boleh langsung memicu request — bunyi
     jaringan dan layar berkedip akan mengganggu kasir. */
  const [searchTertunda, setSearchTertunda] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setSearchTertunda(search), DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let batal = false;
    setMemuatProduk(true);
    const params: Record<string, string | number> = { page: 1, limit: 60 };
    if (searchTertunda) params.search = searchTertunda;
    if (kategoriId !== '') params.category_id = kategoriId;

    api
      .get<Envelope<Paginated<Product>>>('/products', { params })
      .then((res) => {
        if (!batal) setProduk(res.data.data.items);
      })
      .catch((err) => {
        if (!batal) tampilkanPesan(pesanGalat(err, 'Gagal memuat produk'), 'error');
      })
      .finally(() => {
        if (!batal) setMemuatProduk(false);
      });

    return () => {
      batal = true;
    };
  }, [searchTertunda, kategoriId]);

  /* Peta quantity di keranjang → dipakai ProductCard menampilkan penanda
    "N di keranjang" tanpa prop drilling daftar lengkap. */
  const qtyPerProduk = useMemo(() => {
    const map = new Map<number, number>();
    for (const i of items) map.set(i.product.id, i.quantity);
    return map;
  }, [items]);

  function tambahKeKeranjang(p: Product) {
    const ok = useCart.getState().addItem(p);
    if (!ok) tampilkanPesan(`Stok ${p.name} tidak cukup`, 'error');
  }

  function handleScan(code: string) {
    setKameraBuka(false);
    // Jalur kamera: perilaku lookup identik dengan scanner fisik karena
    // memakai fungsi lookupBarcode yang sama.
    void lookupBarcode(code).then((hasil) =>
      tampilkanPesan(hasil.text, hasil.ok ? 'ok' : 'error')
    );
  }

  async function selesaikanBayar(
    method: 'cash' | 'qris',
    cashReceived: number
  ) {
    setMemproses(true);
    setGalatBayar(null);
    try {
      const res = await api.post<Envelope<{ transaction: Transaction }>>(
        '/transactions',
        {
          payment_method: method,
          cash_received: cashReceived,
          items: items.map((i) => ({
            product_id: i.product.id,
            quantity: i.quantity,
          })),
        }
      );
      const trx = res.data.data.transaction;
      // Tutup modal bayar, kosongkan keranjang, lalu tampilkan struk.
      setBayarBuka(false);
      useCart.getState().clear();
      setStruk(trx);
      tampilkanPesan(`Transaksi ${trx.invoice_number} berhasil`, 'ok');
      // Muat ulang katalog: stok sudah berkurang di server.
      void refreshProduk();
    } catch (err) {
      // 422 dari backend (stok kurang / uang kurang) ditampilkan di dalam
      // modal agar kasir bisa mengoreksi tanpa kehilangan isi keranjang.
      setGalatBayar(pesanGalat(err, 'Gagal memproses transaksi'));
    } finally {
      setMemproses(false);
    }
  }

  function refreshProduk() {
    const params: Record<string, string | number> = { page: 1, limit: 60 };
    if (searchTertunda) params.search = searchTertunda;
    if (kategoriId !== '') params.category_id = kategoriId;
    return api
      .get<Envelope<Paginated<Product>>>('/products', { params })
      .then((res) => setProduk(res.data.data.items))
      .catch(() => undefined);
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      {/* ================= Panel kiri: katalog ================= */}
      <section className="flex flex-col gap-3 lg:w-[65%]">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama produk / barcode…"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          <button
            onClick={() => setKameraBuka(true)}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            📷 Scan Kamera
          </button>
        </div>

        {/* Filter kategori: chip mendatar, muat penuh tanpa scroll vertikal. */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setKategoriId('')}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium ${
              kategoriId === ''
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200'
            }`}
          >
            Semua
          </button>
          {kategori.map((k) => (
            <button
              key={k.id}
              onClick={() => setKategoriId(k.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium ${
                kategoriId === k.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200'
              }`}
            >
              {k.name}
            </button>
          ))}
        </div>

        {memuatProduk ? (
          <p className="py-10 text-center text-sm text-slate-500">Memuat produk…</p>
        ) : produk.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Tidak ada produk yang cocok.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {produk.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                quantityInCart={qtyPerProduk.get(p.id) ?? 0}
                onAdd={tambahKeKeranjang}
              />
            ))}
          </div>
        )}
      </section>

      {/* ============ Panel kanan: keranjang + bayar ============ */}
      <section className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:w-[35%]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="font-semibold text-slate-800">
            🛒 Keranjang{' '}
            <span className="text-sm font-normal text-slate-500">
              ({jumlahItem} item)
            </span>
          </h2>
          {items.length > 0 && (
            <button
              onClick={() => useCart.getState().clear()}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Kosongkan
            </button>
          )}
        </div>

        {/* Daftar item: scroll terpisah agar total & tombol Bayar tetap
            terlihat berapa pun panjang keranjang. */}
        <div className="min-h-32 flex-1 divide-y divide-slate-100 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex h-full min-h-32 flex-col items-center justify-center gap-1 px-4 py-8 text-center">
              <span className="text-3xl">🧺</span>
              <p className="text-sm font-medium text-slate-600">Keranjang kosong</p>
              <p className="text-xs text-slate-400">
                Pindai barcode atau klik produk untuk mulai menjual
              </p>
            </div>
          ) : (
            items.map((i) => (
              <div key={i.product.id} className="flex items-start gap-2 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {i.product.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Rp{formatRupiah(i.product.price)} × {i.quantity} ={' '}
                    <b className="text-slate-700">
                      Rp{formatRupiah(i.product.price * i.quantity)}
                    </b>
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => useCart.getState().dec(i.product.id)}
                    aria-label={`Kurangi ${i.product.name}`}
                    className="h-7 w-7 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100"
                  >
                    −
                  </button>
                  <span className="w-7 text-center text-sm font-semibold">
                    {i.quantity}
                  </span>
                  <button
                    onClick={() => {
                      if (!useCart.getState().inc(i.product.id)) {
                        tampilkanPesan(`Stok ${i.product.name} tidak cukup`, 'error');
                      }
                    }}
                    aria-label={`Tambah ${i.product.name}`}
                    className="h-7 w-7 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => useCart.getState().remove(i.product.id)}
                  aria-label={`Hapus ${i.product.name}`}
                  className="ml-1 text-slate-400 hover:text-red-600"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>

        <div className="space-y-3 border-t border-slate-200 px-4 py-3">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Jumlah item</span>
            <span>{jumlahItem}</span>
          </div>
          <div className="flex items-center justify-between text-lg font-bold text-slate-900">
            <span>Total</span>
            <span className="text-emerald-600">Rp{formatRupiah(total)}</span>
          </div>
          <button
            onClick={() => {
              setGalatBayar(null);
              setBayarBuka(true);
            }}
            disabled={items.length === 0}
            className="w-full rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Bayar Sekarang
          </button>
        </div>
      </section>

      {/* ================= Overlay & modal ================= */}
      <CameraScanner
        open={kameraBuka}
        onScan={handleScan}
        onClose={() => setKameraBuka(false)}
      />

      <PaymentModal
        open={bayarBuka}
        total={total}
        submitting={memproses}
        error={galatBayar}
        onClose={() => setBayarBuka(false)}
        onConfirm={selesaikanBayar}
      />

      <ReceiptModal detail={struk} onClose={() => setStruk(null)} />

      {/* Toast feedback: status scan (dari hook) maupun pesan lokal
          ditampilkan di sudut yang sama agar kasir cukup melihat satu tempat. */}
      {(statusScan ?? pesan) && (
        <div className="no-print pointer-events-none fixed bottom-4 right-4 z-50">
          <span
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white shadow-lg ${
              (statusScan ?? pesan)?.kind === 'ok' ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          >
            {(statusScan ?? pesan)?.text}
          </span>
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import api, { isNotFound, pesanGalat } from '../api/client';
import type { Envelope, Product } from '../api/types';
import { useCart } from '../store/cart';

/* ===== useBarcodeScanner =====

   Scanner barcode fisik (USB/Bluetooth) bekerja sebagai keyboard: ia
   "mengetik" kode produk dalam hitungan milidetik lalu menekan Enter.
   Karena itu kita memasang keydown listener GLOBAL di window — kasir tidak
   perlu mengklik kolom pencarian dulu, cukup arahkan scanner dan tekan
   tombol.

   Tantangannya membedakan ketikan scanner (< 50 ms per karakter) dengan
   ketikan manusia (biasanya > 100 ms). Strateginya: buffer hanya dibuang
   bila ada jeda antar ketikan melebihi ambang, lalu Enter memproses isi
   buffer. Listener dibersihkan saat unmount agar tidak bocor ke halaman
   lain. */

/** Ambang jeda antar ketikan. Scanner HID jauh di bawah ini, manusia
    rata-rata di atasnya — trade-off: ketikan manusia yang sangat cepat
    bisa terbaca sebagai scan, akibatnya hanya pesan "tidak terdaftar". */
const JEDA_RESET_MS = 80;

/** Enter harus tiba tak lama setelah karakter terakhir. Scanner mengirim
    Enter hampir bersamaan; sengaja lebih longgar dari JEDA_RESET_MS karena
    sebagian scanner menahan Enter ~100-200 ms setelah kode terakhir. */
const JEDA_ENTER_MS = 300;

/** Berapa lama status scan tampil sebelum hilang sendiri. */
const STATUS_MS = 2500;

export interface ScannerStatus {
  text: string;
  kind: 'ok' | 'error';
}

/** Hasil lookup barcode: apakah produk ditemukan + pesan siap tampil. */
export interface ScanResult {
  ok: boolean;
  text: string;
}

/** Lookup barcode → tambah ke keranjang.

   Dipakai DUA jalur sekaligus: scanner fisik (di dalam hook) dan kamera
   (dipanggil halaman POS). Satu fungsi = satu perilaku: pesan 404, cek
   stok, dan penambahan ke keranjang tidak mungkin berbeda antar mode scan. */
export async function lookupBarcode(code: string): Promise<ScanResult> {
  try {
    const res = await api.get<Envelope<Product>>(
      `/products/barcode/${encodeURIComponent(code)}`
    );
    const product = res.data.data;
    // addItem sudah memvalidasi stok; false = stok tidak cukup.
    const ok = useCart.getState().addItem(product);
    return {
      ok,
      text: ok
        ? `${product.name} ditambahkan ke keranjang`
        : `Stok ${product.name} tidak cukup`,
    };
  } catch (err) {
    // 404 = produk memang tidak terdaftar; pesannya dibuat khusus agar
    // kasir tahu harus mendaftarkan barcode itu, bukan menyalahkan jaringan.
    return {
      ok: false,
      text: isNotFound(err)
        ? `Barcode ${code} tidak terdaftar`
        : pesanGalat(err, 'Gagal memeriksa barcode'),
    };
  }
}

interface Options {
  /** Nonaktifkan sementara (mis. saat modal bayar terbuka) supaya scan
      tidak menambah item di tengah pembayaran. */
  enabled?: boolean;
}

export function useBarcodeScanner({ enabled = true }: Options = {}) {
  const [status, setStatus] = useState<ScannerStatus | null>(null);
  const bufferRef = useRef('');
  const lastKeyRef = useRef(0);
  const statusTimerRef = useRef<number | null>(null);

  /* Status ditampilkan lewat setState + timer di ref: fungsi ini sengaja
     tidak masuk ke dependency useEffect agar listener cukup dipasang saat
     `enabled` berubah, bukan tiap render. */
  function tampilkanStatus(text: string, kind: ScannerStatus['kind']) {
    setStatus({ text, kind });
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => setStatus(null), STATUS_MS);
  }

  useEffect(() => {
    if (!enabled) return;

    async function prosesBarcode(code: string) {
      const hasil = await lookupBarcode(code);
      tampilkanStatus(hasil.text, hasil.ok ? 'ok' : 'error');
    }

    function handleKeydown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      // Abaikan bila fokus di kolom form: ketikan manusia di input nama/
      // barcode produk tidak boleh dianggap scan (termasuk scanner yang
      // mengetik ke input barcode saat form produk terbuka).
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      // Combo keyboard (Ctrl/Cmd/Alt) bukan bagian kode barcode.
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const now = performance.now();

      if (event.key === 'Enter') {
        const code = bufferRef.current;
        bufferRef.current = '';
        // Hanya proses bila Enter datang tepat setelah ketikan cepat;
        // Enter sendirian (tanpa ketikan sebelumnya) diabaikan.
        if (code && now - lastKeyRef.current <= JEDA_ENTER_MS) {
          void prosesBarcode(code);
        }
        return;
      }

      // Hanya karakter cetak biasa; tombol panah/Backspace/Shift dll
      // tidak ikut menyusun kode.
      if (event.key.length !== 1) return;

      // Jeda terlalu besar = ketikan manusia, buang buffer lama agar
      // hanya rangkaian cepat yang pernah sampai ke Enter.
      if (now - lastKeyRef.current > JEDA_RESET_MS) {
        bufferRef.current = '';
      }
      bufferRef.current += event.key;
      lastKeyRef.current = now;
    }

    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener('keydown', handleKeydown);
      bufferRef.current = '';
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    };
  }, [enabled]);

  return status;
}

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

/* ===== CameraScanner — scan barcode lewat kamera (webcam / HP) =====

   Scanner fisik tidak selalu tersedia, jadi tersedia mode kamera berbasis
   html5-qrcode. Dua hal kritis di komponen ini:

   1. Kamera HARUS dihentikan saat modal ditutup. Kamera adalah sumber daya
      eksklusif: bila hanya menutup modal tanpa stop(), lampu indicator
      kamera tetap menyala dan halaman lain tidak bisa memakainya.
   2. Elemen div target harus sudah ada di DOM saat objek Html5Qrcode dibuat,
      karena itu modal dirender kondisional (buka → render → effect jalan). */

interface Props {
  open: boolean;
  /** Dipanggil dengan kode hasil decode; biasanya langsung menutup modal. */
  onScan: (code: string) => void;
  onClose: () => void;
}

export default function CameraScanner({ open, onScan, onClose }: Props) {
  const [error, setError] = useState<string | null>(null);

  /* Callback disimpan di ref agar perubahan fungsi dari render berikutnya
     tidak ikut menjadi dependency effect (effect hanya bergantung `open`,
     kalau tidak, kamera akan restart tiap render). */
  const onScanRef = useRef(onScan);
  const onCloseRef = useRef(onClose);
  onScanRef.current = onScan;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    let berhenti = false;
    let scanner: Html5Qrcode | null = null;

    const mulai = async () => {
      try {
        scanner = new Html5Qrcode('simplepos-camera');
        await scanner.start(
          { facingMode: 'user' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText) => {
            if (berhenti) return;
            onScanRef.current(decodedText);
            onCloseRef.current();
          },
          /* Callback error dipanggil hampir tiap frame ketika belum ada
             barcode terbaca — bukan kegagalan, jadi diabaikan. */
          () => {}
        );
      } catch (err) {
        // Kamera ditolak/dipakai aplikasi lain — tampilkan, jangan diam.
        if (!berhenti) {
          setError(
            err instanceof Error
              ? `Gagal membuka kamera: ${err.message}`
              : 'Gagal membuka kamera. Pastikan izin kamera diberikan.'
          );
        }
      }
    };

    void mulai();

    /* Cleanup: stop() melepaskan stream kamera, clear() menghapus sisa
       konfigurasi. Urutannya penting — stop dulu baru clear. */
    return () => {
      berhenti = true;
      const s = scanner;
      if (!s) return;
      s.stop()
        .catch(() => {
          /* stop() menolak bila start() belum sempat selesai; tetap lanjut
             ke clear() agar tidak ada sisa state. */
        })
        .finally(() => {
          try {
            s.clear();
          } catch {
            /* sudah bersih — abaikan */
          }
        });
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold text-slate-800">📷 Scan Barcode</h3>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        <div className="bg-slate-900 p-4">
          {/* Div ini "kanvas" html5-qrcode: library menanamkan <video> ke
              dalamnya. Tinggi eksplisit (h-60) diberikan agar kontainer
              punya ukuran sejak awal — library tidak bisa mengukur kamera
              pada elemen berukuran nol. Jangan beri children apa pun. */}
          <div
            id="simplepos-camera"
            className="mx-auto h-60 w-full overflow-hidden rounded-lg"
          />
          {error && (
            <p className="mt-3 rounded-lg bg-red-900/60 px-3 py-2 text-center text-sm text-red-100">
              {error}
            </p>
          )}
        </div>

        <p className="px-4 py-3 text-center text-sm text-slate-500">
          Arahkan kamera ke barcode EAN-13, UPC, atau QR Code produk.
        </p>
      </div>
    </div>
  );
}

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/* Konfigurasi Vite untuk SimplePOS.

   Dua keputusan penting di file ini:
   1. Plugin @tailwindcss/vite — Tailwind v4 tidak lagi memakai
      tailwind.config.js; seluruh deteksi kelas utility dilakukan langsung
      saat build lewat plugin ini (lihat src/index.css).
   2. Proxy /api — saat pengembangan, frontend jalan di :5173 sementara
      backend Go di :8081. Tanpa proxy, browser akan memblokir permintaan
      lintas origin (CORS). Di produksi peran proxy ini diambil alih nginx
      (lihat nginx.conf), sehingga kode aplikasi tetap memakai URL relatif. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        /* Pisahkan library berat ke chunk sendiri: recharts (grafik) dan
           html5-qrcode (kamera) hanya dibutuhkan di halaman tertentu, dan
           pemisahan ini membuat bundle awal aplikasi lebih ringan diunduh
           kasir yang hanya memakai layar POS. */
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          qr: ['html5-qrcode'],
        },
      },
    },
  },
});

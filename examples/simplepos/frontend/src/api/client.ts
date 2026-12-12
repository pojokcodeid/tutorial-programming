import axios, { AxiosError } from 'axios';
import { useAuthStore } from '../store/auth';
import type { Envelope } from './types';

/* Instance axios untuk SELURUH aplikasi.

   baseURL "/api/v1" dibuat relatif (tanpa host) supaya satu kode yang sama
   berfungsi di dua lingkungan:
   - dev  : Vite proxy meneruskan /api → http://localhost:8081
   - prod : nginx meneruskan /api  → http://api:8081 (lihat nginx.conf)
   Karena origin sama, tidak ada urusan CORS. */
const api = axios.create({ baseURL: '/api/v1' });

/* Interceptor request: menyisipkan token JWT dari store tanpa perlu setiap
   halaman mengingat untuk melakukannya — satu titik kendali, satu peluang
   salah lupa. */
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* Interceptor response: 401 berarti token kedaluwarsa/dicabut.
   Alih-alih membiarkan setiap halaman menangani kasus ini, kita paksa
   logout dan kembali ke /login. Redirect pakai window.location agar
   seluruh state (store, cache halaman) ikut dibersihkan, bukan hanya
   data reaktif React. */
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<Envelope<never>>) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/** Ambil pesan galat yang manusiawi dari respons backend.

   Backend selalu membalas { success:false, message:"..." } sehingga cukup
   membaca message; fallback dipakai bila jaringan putus sehingga tidak ada
   respons sama sekali. */
export function pesanGalat(err: unknown, fallback = 'Terjadi kesalahan'): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message ?? err.message ?? fallback;
  }
  return err instanceof Error ? err.message : fallback;
}

/** True bila backend menjawab 404 — dipakai hook scanner untuk pesan
    "barcode tidak terdaftar" yang berbeda dengan galat jaringan. */
export function isNotFound(err: unknown): boolean {
  return axios.isAxiosError(err) && err.response?.status === 404;
}

export default api;

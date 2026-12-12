import { create } from 'zustand';
import api from '../api/client';
import type { Envelope, LoginResponse, Role, User } from '../api/types';

/* Store autentikasi: menyimpan token + profil user yang sedang login.

   Token juga disimpan ke localStorage agar refresh halaman tidak langsung
   melempar pengguna ke /login. Pilihan ini (bukan cookie) konsisten dengan
   backend yang mengirim JWT lewat header Authorization. */

const STORAGE_KEY = 'simplepos.session';

interface Session {
  token: string;
  user: User;
}

/** Baca sesi lama dari localStorage — gagal parse diabaikan (return null)
    agar aplikasi tetap bisa dibuka meski ada sisa data rusak. */
function muatSesi(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed.token && parsed.user ? parsed : null;
  } catch {
    return null;
  }
}

function simpanSesi(sesi: Session | null): void {
  if (sesi) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sesi));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

interface AuthState {
  token: string | null;
  user: User | null;
  /** Login ke backend, simpan sesi, dan kembalikan user (untuk penentuan
      redirect peran di halaman Login). Melempar bila gagal. */
  login: (username: string, password: string) => Promise<User>;
  logout: () => void;
}

const sesiAwal = muatSesi();

export const useAuthStore = create<AuthState>((set) => ({
  token: sesiAwal?.token ?? null,
  user: sesiAwal?.user ?? null,

  login: async (username, password) => {
    const res = await api.post<Envelope<LoginResponse>>('/auth/login', {
      username,
      password,
    });
    const { token, user } = res.data.data;
    simpanSesi({ token, user });
    set({ token, user });
    return user;
  },

  logout: () => {
    simpanSesi(null);
    set({ token: null, user: null });
  },
}));

/** Selector kecil: dipakai komponen yang hanya butuh peran (guard rute,
    menu sidebar) agar tidak re-render saat field user lain berubah. */
export const selectRole = (state: AuthState): Role | undefined => state.user?.role;

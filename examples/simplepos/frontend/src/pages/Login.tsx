import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { pesanGalat } from '../api/client';
import { useAuthStore } from '../store/auth';
import type { Role } from '../api/types';

/** Tujuan setelah login ditentukan peran: admin langsung melihat laporan,
    kasir langsung masuk ke layar penjualan. */
export function pathPeran(role: Role | undefined): string {
  return role === 'admin' ? '/dashboard' : '/pos';
}

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const login = useAuthStore((s) => s.login);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  // Sudah login? Tidak perlu menampilkan form lagi.
  if (user) return <Navigate to={pathPeran(user.role)} replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const hasil = await login(username, password);
      navigate(pathPeran(hasil.role), { replace: true });
    } catch (err) {
      // Pesan backend (mis. "username atau password salah") langsung
      // ditampilkan — pengguna tidak perlu menebak-nebak.
      setError(pesanGalat(err, 'Login gagal. Coba lagi.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-800 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-6 text-center">
          <p className="text-3xl">🧮</p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">SimplePOS</h1>
          <p className="text-sm text-slate-500">Masuk untuk mulai berjualan</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              autoComplete="username"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              placeholder="admin"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              placeholder="••••••••"
            />
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? 'Memeriksa…' : 'Masuk'}
          </button>
        </form>

        {/* Kredensial dari seeder — memudahkan pembaca tutorial mencoba
            kedua peran tanpa membuka file SQL. */}
        <div className="mt-5 rounded-lg bg-slate-50 p-3 text-center text-xs text-slate-500">
          <p className="mb-1 font-semibold text-slate-600">Akun demo (seed)</p>
          <p>
            admin / admin123 · kasir / kasir123
          </p>
        </div>
      </div>
    </div>
  );
}

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import type { Role } from '../api/types';

/* Layout utama: sidebar navigasi + topbar (nama user, tombol keluar) +
   <Outlet/> untuk halaman aktif.

   Menu difilter berdasarkan peran — inilah sisi klien dari RBAC. Penjaga
   sesungguhnya tetap di backend (middleware RequireRole), tetapi menyembunyikan
   menu yang tidak berhak membuat pengalaman kasir lebih jujur: ia tidak
   melihat tombol yang akan selalu ditolak. */

interface MenuItem {
  to: string;
  label: string;
  ikon: string;
  roles: Role[];
}

const MENU: MenuItem[] = [
  { to: '/dashboard', label: 'Dashboard', ikon: '📊', roles: ['admin'] },
  { to: '/pos', label: 'Kasir (POS)', ikon: '🛒', roles: ['admin', 'cashier'] },
  { to: '/products', label: 'Produk', ikon: '📦', roles: ['admin'] },
  { to: '/categories', label: 'Kategori', ikon: '🏷️', roles: ['admin'] },
  { to: '/transactions', label: 'Transaksi', ikon: '🧾', roles: ['admin', 'cashier'] },
];

export default function Layout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const role = user?.role ?? 'cashier';
  const menu = MENU.filter((m) => m.roles.includes(role));

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar: sticky agar tetap terlihat saat konten panjang di-scroll. */}
      <aside className="no-print sticky top-0 hidden h-screen w-56 shrink-0 flex-col bg-slate-900 text-slate-100 md:flex">
        <div className="border-b border-slate-800 px-5 py-4">
          <span className="text-lg font-bold tracking-wide">🧮 SimplePOS</span>
          <p className="mt-0.5 text-xs text-slate-400">Aplikasi Kasir Fullstack</p>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {menu.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-emerald-600 font-semibold text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <span aria-hidden>{m.ikon}</span>
              {m.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-3 text-xs text-slate-400">
          Masuk sebagai <b className="text-slate-200">{user?.name}</b>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="min-w-0">
            <span className="font-bold text-slate-900 md:hidden">🧮 SimplePOS</span>
            <span className="hidden text-sm text-slate-500 md:inline">
              Selamat bekerja, {user?.name}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                role === 'admin'
                  ? 'bg-violet-100 text-violet-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {role === 'admin' ? 'Admin' : 'Kasir'}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Keluar
            </button>
          </div>
        </header>

        {/* Navigasi versi layar kecil (sidebar tersembunyi di bawah md). */}
        <nav className="no-print flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 md:hidden">
          {menu.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-1 text-sm ${
                  isActive
                    ? 'bg-emerald-600 font-semibold text-white'
                    : 'bg-slate-100 text-slate-600'
                }`
              }
            >
              {m.ikon} {m.label}
            </NavLink>
          ))}
        </nav>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

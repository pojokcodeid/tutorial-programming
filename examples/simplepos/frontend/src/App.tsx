import { Navigate, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import Layout from './components/Layout';
import { selectRole, useAuthStore } from './store/auth';
import Categories from './pages/Categories';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import POS from './pages/POS';
import Products from './pages/Products';
import Transactions from './pages/Transactions';

/* ===== Guard rute =====

   Dua penjaga berlapis, keduanya sengaja sederhana:

   1. RequireAuth — belum login? ke /login. Cek `token` saja; profil user
      ikut tersimpan bersamanya di store, tidak perlu dipanggil ulang.
   2. RequireAdmin — kasir membuka halaman admin (mis. mengetik /dashboard
      langsung di address bar) → dialihkan ke /pos. Tanpa ini kasir melihat
      layar kosong/error dari endpoint laporan yang menolaknya.

   Penjaga SESUNGGUHNYA tetap di backend (middleware RequireRole); ini
   murni demi pengalaman pengguna. */

function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const role = useAuthStore(selectRole);
  if (role !== 'admin') return <Navigate to="/pos" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Semua halaman yang butuh login berada di dalam Layout agar
          sidebar + header tampil konsisten. */}
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/pos" replace />} />
        <Route path="/pos" element={<POS />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route
          path="/products"
          element={
            <RequireAdmin>
              <Products />
            </RequireAdmin>
          }
        />
        <Route
          path="/categories"
          element={
            <RequireAdmin>
              <Categories />
            </RequireAdmin>
          }
        />
        <Route
          path="/dashboard"
          element={
            <RequireAdmin>
              <Dashboard />
            </RequireAdmin>
          }
        />
      </Route>

      {/* Rute tak dikenal: arahkan ke POS (dan dari sana guard akan
          meneruskan ke /login bila belum bersesi). */}
      <Route path="*" element={<Navigate to="/pos" replace />} />
    </Routes>
  );
}

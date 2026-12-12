import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

/* BrowserRouter (bukan HashRouter) dipakai karena nginx sudah dikonfigurasi
   dengan try_files ... /index.html — setiap rute path dikembalikan ke
   index.html sehingga server tidak perlu tahu daftar rute React. */

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

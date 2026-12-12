/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 10: Frontend POS & Keranjang
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-frontend',
  title: 'Frontend POS & Keranjang (Zustand)',
  chapter: 'Frontend',
  duration: '17 menit',
  intro: [
    'Backend SimplePOS sudah lengkap sejak bab 9: login JWT, RBAC, CRUD produk, transaksi ACID, sampai ekspor laporan. Bab ini kita beri <b>wajahnya</b> — layar kasir yang benar-benar bisa dipakai berjam-jam. Tumpukan teknologinya: <b>Vite + React 18 + TypeScript + Tailwind CSS v4</b> untuk antarmuka, <b>Axios</b> sebagai satu-satunya pintu keluar HTTP, dan <b>Zustand</b> untuk dua potong state yang tidak bisa hidup di satu komponen: sesi login dan keranjang belanja.',
    'Yang dibangun di bab ini bukan sekadar halaman cantik. Kamu akan memasang interceptor yang menyisipkan <code>Authorization: Bearer</code> ke SELURUH permintaan dan menangani 401 sekali untuk selamanya; menyusun store keranjang dengan aksi <code>addItem/inc/dec/remove/clear</code> beserta selector total; menyusun layar POS split-screen ±65% katalog dan ±35% keranjang; lalu mengunci halaman admin dengan guard rute <code>RequireAuth</code> dan <code>RequireAdmin</code>.',
    'Di akhir bab aplikasi sudah bisa diajari ke kasir: login, memilih kategori, mengetik nama produk, menambah ke keranjang, melihat total, dan menekan <b>Bayar Sekarang</b> — semuanya lewat satu instance axios dengan <code>baseURL: "/api/v1"</code> yang tidak pernah menyimpan alamat host.'
  ],
  objectives: [
    'Menyusun kerangka Vite + React 18 + TypeScript dengan plugin @tailwindcss/vite tanpa tailwind.config.js',
    'Menghubungkan frontend ke backend lewat satu instance axios: baseURL /api/v1, interceptor Bearer, dan penanganan 401',
    'Menerapkan store Zustand untuk sesi (auth) dan keranjang (addItem/inc/dec/remove/clear) beserta selector total',
    'Membangun layar POS split-screen 65/35 dengan filter kategori, pencarian ber-debounce, dan tombol Scan Kamera',
    'Mengunci akses halaman lewat RequireAuth/RequireAdmin serta menu sidebar yang menyesuaikan peran'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta Frontend: Satu Aplikasi, Enam Halaman</h3><p>Seluruh kode antarmuka berada di <code>frontend/src</code> dan dibagi menurut tugas, bukan menurut jenis file: <code>api/</code> untuk panggilan HTTP dan tipe DTO, <code>store/</code> untuk state lintas komponen, <code>hooks/</code> untuk perilaku yang bisa dipakai ulang (scanner barcode), <code>components/</code> untuk potongan UI bersama (Layout, ProductCard, Receipt, modal), dan <code>pages/</code> untuk enam halaman: Login, POS, Products, Categories, Transactions, Dashboard. Enam halaman itu dipetakan oleh React Router di <code>App.tsx</code>, dan seluruhnya melewati lapisan <code>api/client.ts</code> — komponen tidak pernah menulis URL maupun menyimpan token.</p>'
    },
    {
      type: 'example',
      title: 'vite.config.ts: Tailwind v4, proxy /api, dan pemisahan chunk',
      lang: 'typescript',
      output: false,
      code: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:8081', changeOrigin: true } },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'], qr: ['html5-qrcode'],
        },
      },
    },
  },
});`,
      explain: [
        'Plugin <code>tailwindcss()</code> adalah wajah baru Tailwind v4: tidak ada <code>tailwind.config.js</code> sama sekali — plugin itu yang mendeteksi kelas utility langsung dari file sumber saat build berjalan.',
        'Proxy <code>/api</code> menyelesaikan masalah lintas origin saat pengembangan: browser hanya bicara ke Vite di <code>:5173</code>, Vite meneruskan ke <code>localhost:8081</code>. Karena <code>changeOrigin: true</code> menyamakan header <code>Host</code>, backend Go tidak menyadari sedang dibelakangi — kode aplikasi tetap memakai URL relatif yang sama persis dengan mode produksi.',
        '<code>manualChunks</code> memisahkan <code>recharts</code> (grafik dashboard) dan <code>html5-qrcode</code> (kamera) ke file tersendiri. Kasir yang hanya membuka layar POS tidak pernah mengunduhnya — bundle awal jadi ringan tanpa mengorbankan halaman admin.',
        'Port 5173 adalah bawaan Vite yang sengaja dipertahankan; nginx produksi tetap memakai 8080. Dua port, satu kode, tanpa kondisi <code>if (dev)</code> di dalam komponen.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tailwind CSS v4: Cukup Satu Import</h3><p>Perubahan terbesar Tailwind v4 adalah hilangnya berkas konfigurasi. Seluruh kelas utility (<code>flex</code>, <code>lg:w-[65%]</code>, <code>bg-emerald-600</code>) kini ditemukan plugin saat build membaca file sumber. Yang tersisa hanyalah satu baris import dan — bila perlu — blok <code>@layer base</code> untuk menyentuh gaya dasar. Konsekuensinya: menambah kelas baru tidak pernah butuh restart konfigurasi, dan kelas yang tidak dipakai tidak ikut terkompilasi ke CSS akhir.</p>'
    },
    {
      type: 'example',
      title: 'src/index.css: seluruh konfigurasi Tailwind v4',
      lang: 'css',
      output: false,
      code: `/* Tailwind CSS v4: cukup satu baris import ini.
   Tidak ada tailwind.config.js — plugin @tailwindcss/vite di vite.config.ts
   yang mendeteksi kelas utility langsung dari file sumber saat build. */
@import "tailwindcss";

@layer base {
  body { @apply bg-slate-100 text-slate-900 antialiased; }
}`,
      explain: [
        '<code>@import "tailwindcss"</code> menarik seluruh kerangka v4 sekaligus aturan bawaan light/dark — inilah pengganti tiga baris <code>@tailwind base/components/utilities</code> pada versi lama.',
        '<code>@apply</code> di dalam <code>@layer base</code> hanya dipakai untuk gaya global satu tempat (latar dan warna teks body); sisanya kelas utility ditulis langsung di JSX agar tetap terbaca di sekitar elemennya.',
        'File ini juga menampung aturan <code>@media print</code> untuk cetak struk — dibahas tuntas di bab 11, karena di situlah letak jebakan <code>display:none</code> versus <code>visibility</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Satu Pintu Keluar: Lapisan Axios</h3><p>Bayangkan 6 halaman masing-masing menulis <code>axios.get("http://localhost:8081/api/v1/...")</code>: satu perubahan port akan menyentuh puluhan titik, dan setiap halaman bisa lupa menyisipkan token. SimplePOS menghindarinya dengan satu instance di <code>api/client.ts</code> — <code>baseURL</code> relatif, satu interceptor request untuk token, dan satu interceptor response untuk 401. Halaman cukup memanggil <code>api.get(\'/products\')</code>.</p>'
    },
    {
      type: 'example',
      title: 'api/client.ts: interceptor token dan penanganan 401',
      lang: 'typescript',
      output: false,
      code: `const api = axios.create({ baseURL: '/api/v1' });

/* Interceptor request: menyisipkan token dari store — satu titik kendali. */
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = \`Bearer \${token}\`;
  return config;
});

/* Interceptor response: 401 = token kedaluwarsa/dicabut → paksa logout. */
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

export function pesanGalat(err: unknown, fallback = 'Terjadi kesalahan'): string {
  if (axios.isAxiosError(err)) return err.response?.data?.message ?? err.message ?? fallback;
  return err instanceof Error ? err.message : fallback;
}`,
      explain: [
        'Interceptor request memakai <code>useAuthStore.getState()</code> — bentuk imperatif Zustand — karena interceptor berjalan di luar siklus render React. Membaca store lewat hook di sini tidak akan pernah menyebabkan render ulang.',
        'Penanganan 401 memakai <code>window.location.href</code>, bukan <code>navigate()</code>: pindah halaman lewat router hanya mengganti tampilan, sedangkan reload penuh ikut membuang seluruh cache halaman dan state komponen — sesi benar-benar bersih. Syarat <code>!pathname.startsWith(\'/login\')</code> mencegah redirect berulang saat 401 datang dari halaman login sendiri.',
        '<code>pesanGalat()</code> membaca field <code>message</code> dari envelope backend, sehingga pesan seperti "username atau password salah" tampil apa adanya — bukan teks generik "Request failed with status 401".'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kenapa Keranjang Tidak Cukup dengan useState?</h3><p>Andai keranjang disimpan dengan <code>useState</code> di <code>POS.tsx</code>, masalahnya langsung muncul: <b>penambah item bukan hanya POS</b>. Hook <code>useBarcodeScanner</code> (listener global, bab 11) harus menambah item saat scanner menekan Enter, <code>ProductCard</code> butuh menampilkan "N di keranjang", dan <code>PaymentModal</code> harus mengosongkan keranjang setelah bayar. Semua itu akan memaksa prop drilling bertingkat — state turun sebagai prop, callback naik sebagai prop, dan satu komponen di tengah harus tahu soal keranjang padahal tidak menggunakannya.</p><p>Zustand menyimpan state <b>di luar tree React</b>: siapa pun bisa membaca lewat <code>useCart((s) => s.items)</code> atau mengubah lewat <code>useCart.getState().addItem(p)</code> tanpa menjadi anak dari komponen mana pun. Store keranjang juga sengaja dipisah dari store autentikasi karena umurnya berbeda — token bertahan selama sesi, keranjang hidup selama layar POS terbuka dan dikosongkan setelah pembayaran.</p>'
    },
    {
      type: 'example',
      title: 'store/cart.ts: aksi keranjang dan selector total',
      lang: 'typescript',
      output: false,
      code: `export interface CartItem { product: Product; quantity: number; }

interface CartState {
  items: CartItem[];
  addItem: (product: Product) => boolean;   // false bila stok tidak cukup
  inc: (productId: number) => boolean;      // +1 dengan validasi stok sama
  dec: (productId: number) => void;         // quantity 0 otomatis terhapus
  remove: (productId: number) => void;
  clear: () => void;                        // dipanggil SETELAH pembayaran
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  addItem: (product) => {
    const items = get().items;
    const existing = items.find((i) => i.product.id === product.id);
    if ((existing?.quantity ?? 0) >= product.stock) return false;
    set({
      items: existing
        ? items.map((i) => i.product.id === product.id
            ? { product, quantity: i.quantity + 1 } : i)
        : [...items, { product, quantity: 1 }],
    });
    return true;
  },
  inc: (productId) => {
    const item = get().items.find((i) => i.product.id === productId);
    if (!item || item.quantity >= item.product.stock) return false;
    set({ items: get().items.map((i) => i.product.id === productId
      ? { ...i, quantity: i.quantity + 1 } : i) });
    return true;
  },
  dec: (productId) => set({
    items: get().items
      .map((i) => i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i)
      .filter((i) => i.quantity > 0),
  }),
  remove: (productId) => set({ items: get().items.filter((i) => i.product.id !== productId) }),
  clear: () => set({ items: [] }),
}));

/* Selector total: fungsi murni di luar store — hanya re-render saat
   total benar-benar berubah, bukan saat referensi items diganti. */
export const selectTotal = (state: CartState): number =>
  state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);`,
      explain: [
        'Aksi mengembalikan <code>boolean</code> karena validasi stok punya dua panggung: store menolak lebih dulu (umpan balik instan tanpa request), lalu backend mengunci baris dengan <code>SELECT ... FOR UPDATE</code> saat checkout. Angka stok di browser hanyalah pratinjau; keputusan sah tetap milik server.',
        '<code>addItem</code> menyegarkan objek <code>product</code> setiap kali qty bertambah, sehingga harga terbaru yang terpakai — bila admin mengubah harga di tab lain sementara keranjang masih terbuka, total ikut menyesuaikan.',
        '<code>dec</code> memakai <code>filter((i) => i.quantity &gt; 0)</code> dalam satu <code>set</code>: baris dengan quantity 0 lenyap seketika, sehingga tidak pernah ada "ghost item" yang tetap muncul di panel kanan. Selector <code>selectTotal</code> sengaja diletakkan di luar store sebagai fungsi murni — kalau dihitung inline di komponen, React membandingkan referensi objek <code>items</code> yang berganti setiap kali keranjang disentuh.'
      ]
    },
    {
      type: 'example',
      title: 'store/auth.ts: sesi bertahan di localStorage',
      lang: 'typescript',
      output: false,
      code: `const STORAGE_KEY = 'simplepos.session';
/** Baca sesi lama dari localStorage — gagal parse diabaikan (return null). */
function muatSesi(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Session) : null;
    return parsed?.token && parsed?.user ? parsed : null;
  } catch { return null; }
}
export const useAuthStore = create<AuthState>((set) => ({
  token: sesiAwal?.token ?? null,
  user: sesiAwal?.user ?? null,
  login: async (username, password) => {
    const res = await api.post<Envelope<LoginResponse>>('/auth/login', { username, password });
    const { token, user } = res.data.data;
    simpanSesi({ token, user });
    set({ token, user });
    return user;
  },
  logout: () => { simpanSesi(null); set({ token: null, user: null }); },
}));

/** Selector peran: komponen hanya re-render saat peran berubah. */
export const selectRole = (state: AuthState): Role | undefined => state.user?.role;`,
      explain: [
        'Token disimpan ke <code>localStorage</code> agar refresh halaman (F5) tidak langsung melempar kasir ke <code>/login</code> di tengah antrean pelanggan. Pilihan ini konsisten dengan backend yang mengirim JWT lewat header, bukan cookie. Blok <code>try/catch</code> pada <code>muatSesi()</code> membuat aplikasi tetap terbuka walau ada sisa data rusak — cukup mulai tanpa sesi, bukan menampilkan layar kosong.',
        '<code>login()</code> mengembalikan <code>user</code> agar halaman Login bisa langsung menentukan tujuan: <code>pathPeran()</code> mengarahkan admin ke <code>/dashboard</code> dan kasir ke <code>/pos</code>.',
        '<code>selectRole</code> adalah selector khusus peran; memakai <code>useAuthStore((s) =&gt; s.user)</code> justru membuat komponen re-render setiap kali objek user berubah, walau perannya tetap sama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Layout POS: Split-Screen 65/35</h3><p>Layar kasir adalah layar yang dipakai berjam-jam, jadi tata letaknya menyesuaikan dua hal: katalog harus lega (itu tempat mencari), keranjang harus selalu terlihat (itu tempat memastikan). <code>POS.tsx</code> membagi <code>lg:flex-row</code> dengan lebar <code>lg:w-[65%]</code> untuk katalog dan <code>lg:w-[35%]</code> untuk keranjang yang <code>sticky</code> — daftar produk bisa sangat panjang, tetapi total dan tombol <b>Bayar Sekarang</b> tidak pernah turun dari layar. Di bawah lebar <code>lg</code> keduanya menumpuk vertikal, sehingga POS tetap terpakai di tablet kasir.</p>'
    },
    {
      type: 'example',
      title: 'pages/POS.tsx: katalog, debounce pencarian, dan panel keranjang',
      lang: 'jsx',
      output: false,
      code: `const DEBOUNCE_MS = 300;

export default function POS() {
  const items = useCart((s) => s.items);
  const total = useCart(selectTotal);
  const jumlahItem = useCart(selectJumlahItem);
  /* Debounce: ketikan (apalagi dari scanner) tidak boleh langsung memicu request. */
  useEffect(() => {
    const t = window.setTimeout(() => setSearchTertunda(search), DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [search]);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      {/* Panel kiri ±65%: pencarian + Scan Kamera + chip kategori + grid */}
      <section className="flex flex-col gap-3 lg:w-[65%]">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama produk / barcode…" className="flex-1 …" />
        <button onClick={() => setKameraBuka(true)}>📷 Scan Kamera</button>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {produk.map((p) => (
            <ProductCard key={p.id} product={p} quantityInCart={qtyPerProduk.get(p.id) ?? 0} onAdd={tambahKeKeranjang} />
          ))}
        </div>
      </section>
      {/* Panel kanan ±35%: sticky, scroll terpisah, total + tombol bayar */}
      <section className="… lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:w-[35%]">
        <div className="flex items-center justify-between text-lg font-bold …">
          <span>Total</span>
          <span className="text-emerald-600">Rp{formatRupiah(total)}</span>
        </div>
        <button disabled={items.length === 0}>Bayar Sekarang</button>
      </section>
    </div>
  );
}`,
      explain: [
        'Debounce 300 ms memisahkan ketikan manusia dari permintaan: mengetik "Nasi Goreng" menghasilkan SATU request, bukan lima. Tanpa ini, scanner yang mengetik cepat akan membanjiri endpoint <code>/products</code> dan membuat layar berkedip di tengah antrean.',
        'Keranjang diberi <code>lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]</code>: daftar katalog bisa bergulir sejauh apa pun, panel kanan tetap menempel di bawah topbar dan tombol bayar tidak pernah hilang dari pandangan kasir.',
        '<code>qtyPerProduk</code> adalah peta hasil <code>useMemo</code> dari isi keranjang — <code>ProductCard</code> cukup menerima satu angka (<code>quantityInCart</code>) dan tidak perlu tahu struktur keranjang. Tombol <b>Bayar Sekarang</b> dinonaktifkan saat <code>items.length === 0</code>: mengirim <code>POST /transactions</code> dengan daftar kosong hanyalah permintaan yang pasti ditolak server — mencegah lebih baik daripada menampilkan galat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Guard Rute dan Menu Sesuai Peran</h3><p>Dua penjaga diletakkan di <code>App.tsx</code>, keduanya sederhana dan sengaja: <code>RequireAuth</code> memeriksa <code>token</code> (bila kosong → <code>/login</code>), <code>RequireAdmin</code> memeriksa peran (kasir yang mengetik <code>/dashboard</code> langsung di address bar → <code>/pos</code>). Penjaga ini <b>bukan</b> keamanan — penjaga sesungguhnya tetap middleware <code>RequireRole</code> di backend — melainkan pengalaman pengguna: kasir tidak boleh melihat layar kosong dari endpoint laporan yang menolaknya. Di sisi tampilan, <code>Layout.tsx</code> menyaring menu memakai daftar <code>roles</code> yang sama, sehingga kasir tidak pernah melihat tombol yang akan selalu gagal.</p>'
    },
    {
      type: 'example',
      title: 'App.tsx (guard) dan Layout.tsx (menu peran)',
      lang: 'jsx',
      output: false,
      code: `function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const role = useAuthStore(selectRole);
  if (role !== 'admin') return <Navigate to="/pos" replace />;
  return <>{children}</>;
}

/* Layout.tsx — menu disaring menurut peran pengguna saat ini */
const MENU: MenuItem[] = [
  { to: '/dashboard',    label: 'Dashboard',    ikon: '📊', roles: ['admin'] },
  { to: '/pos',          label: 'Kasir (POS)',  ikon: '🛒', roles: ['admin', 'cashier'] },
  { to: '/products',     label: 'Produk',       ikon: '📦', roles: ['admin'] },
  { to: '/categories',   label: 'Kategori',     ikon: '🏷️', roles: ['admin'] },
  { to: '/transactions', label: 'Transaksi',    ikon: '🧾', roles: ['admin', 'cashier'] },
];`,
      explain: [
        '<code>Navigate replace</code> mengganti entri riwayat: pengguna menekan "kembali" tidak akan kembali ke halaman yang baru saja ia tinggalkan karena ditolak guard. Guard juga membaca token <b>saja</b> — profil user sudah ikut tersimpan di store yang sama, jadi tidak ada request <code>/auth/me</code> tambahan hanya untuk memutuskan apakah boleh masuk.',
        'Urutan pembungkusannya penting: <code>RequireAuth</code> membungkus <code>Layout</code>, lalu <code>RequireAdmin</code> membungkus halaman admin di dalamnya. Sidebar tetap tampil sama hanya isi rute yang berganti, dan halaman admin mendapat dua pemeriksaan bertingkat.',
        'Daftar <code>MENU</code> memakai tipe <code>Role[]</code>, sehingga menulis peran <code>"superadmin"</code> akan ditolak compiler TypeScript sebelum aplikasi berjalan — kontrak peran tidak lagi bisa salah ketik diam-diam.'
      ]
    },
    {
      type: 'tip',
      title: 'Mode Pengembangan Tanpa Membangun Ulang Container',
      text: 'Untuk mengubah tampilan dengan cepat, nyalakan hanya data dan API di container, lalu jalankan Vite langsung: <code>podman compose up -d mariadb api</code>, masuk ke <code>frontend/</code>, <code>npm install</code>, lalu <code>npm run dev</code> — Vite hidup di <code>http://localhost:5173</code> dengan proxy <code>/api</code> → <code>:8081</code>, dan setiap penyimpanan file langsung terlihat tanpa build ulang. Setelah tampilan mantap, kembali ke <code>podman compose up --build</code> agar build produksi (yang dijalankan <code>tsc -b &amp;&amp; vite build</code>) ikut memeriksa kode TypeScript-mu.'
    },
    {
      type: 'warn',
      title: 'Keranjang Hanyalah Pratinjau',
      text: 'Total, kuantitas, dan kembalian yang dihitung di browser <b>tidak pernah</b> dipercaya server. Saat kasir menekan Bayar, frontend hanya mengirim <code>payment_method</code>, <code>cash_received</code>, dan daftar <code>{product_id, quantity}</code> — backend menghitung ulang total dari harga yang terkunci di database (bab 7) dan memotong stok dengan <code>SELECT ... FOR UPDATE</code>. Karena itu jangan pernah menambahkan "perbaikan" berupa menyisipkan total hasil hitungan klien ke dalam body request: satu orang dengan DevTools bisa membeli apa pun dengan harga apa pun.'
    },
    {
      type: 'vocab',
      items: [
        ['Vite', 'Server pengembangan & alat build frontend berbasis ES modules — menyajikan modul langsung saat dev dan menghasilkan bundel ber-hash saat build.'],
        ['Tailwind CSS v4', 'Versi Tailwind tanpa berkas konfigurasi: kelas utility dideteksi langsung dari file sumber oleh plugin <code>@tailwindcss/vite</code> saat build.'],
        ['Axios interceptor', 'Kait pada lapisan HTTP yang berjalan sebelum/sesudah setiap permintaan — di SimplePOS dipakai menyisipkan Bearer token dan menangani 401 sekali untuk semua halaman.'],
        ['Zustand', 'Pustaka state minimal yang menyimpan data di luar tree React: bisa dibaca hook maupun <code>getState()</code>, tanpa prop drilling maupun provider.'],
        ['Selector', 'Fungsi yang mengekstrak sebagian state (mis. <code>selectTotal</code>) agar komponen hanya re-render ketika nilai yang ia pakai benar-benar berubah.'],
        ['Prop drilling', 'Penerusan prop bertingkat hanya agar komponen menengah meneruskan data — gejala state diletakkan terlalu tinggi, solusinya store bersama.'],
        ['Guard rute', 'Komponen pembungkus yang menolak/mengalihkan akses ke rute tertentu; di SimplePOS RequireAuth dan RequireAdmin murni demi pengalaman, keamanan tetap di backend.'],
        ['Debounce', 'Penundaan singkat sebelum sebuah aksi dijalankan (300 ms pada pencarian) agar serangkaian ketikan cepat hanya menghasilkan satu permintaan.']
      ]
    }
  ],
  recap: [
    'Frontend SimplePOS memakai Vite + React 18 + TypeScript + Tailwind CSS v4: plugin @tailwindcss/vite menggantikan tailwind.config.js, dan proxy /api di vite.config.ts menutup selisih origin saat pengembangan.',
    'Seluruh panggilan HTTP lewat SATU instance axios dengan baseURL "/api/v1": interceptor request menyisipkan Bearer token, interceptor response menangani 401 dengan logout + pindah halaman penuh ke /login.',
    'Dua store Zustand dengan umur berbeda: auth (token + user, bertahan di localStorage) dan cart (addItem/inc/dec/remove/clear + selector selectTotal) — keranjang hidup lintas halaman tanpa prop drilling.',
    'Layar POS split-screen: katalog ±65% dengan pencarian ber-debounce 300 ms, chip kategori, dan tombol Scan Kamera; keranjang ±35% sticky dengan total dan tombol Bayar Sekarang yang selalu terlihat.',
    'Guard RequireAuth/RequireAdmin mengarahkan rute sesuai sesi dan peran, sedangkan menu sidebar menyaring item memakai daftar roles yang sama — keduanya pelengkap, bukan pengganti middleware RequireRole di backend.'
  ]
});

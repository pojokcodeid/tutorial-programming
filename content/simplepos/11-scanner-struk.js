/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 11: Scanner Barcode & Cetak Struk
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-scanner',
  title: 'Scanner Barcode & Cetak Struk Thermal',
  chapter: 'Frontend',
  duration: '17 menit',
  intro: [
    'Dua perangkat yang membuat aplikasi kasir terasa profesional bukan layar, melainkan <b>pemindai barcode</b> dan <b>printer thermal</b>. Bab ini memasang keduanya ke stack yang sudah ada: scanner fisik HID yang "mengetik" kode lalu menekan <code>Enter</code>, kamera laptop/HP lewat <code>html5-qrcode</code>, serta struk 58mm/80mm yang hanya muncul saat tombol cetak ditekan — bukan saat halaman diprint.',
    'Tantangan utamanya adalah <b>bedanya dua cara masuk barcode</b>. Scanner HID mengirim ketikan dalam hitungan milidetik, sementara manusia mengetik di kolom form setiap hari — keduanya harus dibedakan tanpa membuat kasir mengklik kolom pencarian dulu. Tantangan kedua lebih licik: kamera adalah sumber daya eksklusif, jadi modal yang ditutup tanpa <code>stop()</code> akan meninggalkan lampu kamera menyala terus dan mengunci halaman lain.',
    'Di akhir bab rantai kasir utuh: scan → produk masuk keranjang → bayar dengan kembalian otomatis → struk tercetak di kertas termal — plus kemampuan mencetak ulang struk lama dari halaman riwayat.'
  ],
  objectives: [
    'Menjelaskan cara kerja scanner HID dan menulis hook useBarcodeScanner dengan buffer, ambang jeda, dan Enter',
    'Mencegah scan palsu dengan mengabaikan ketikan saat fokus berada di input, textarea, select, atau contentEditable',
    'Mengelola siklus hidup modal kamera html5-qrcode: start saat dibuka, stop + clear saat ditutup',
    'Membangun layar pembayaran dengan kalkulator kembalian otomatis dan simulasi QRIS',
    'Menyusun struk 58mm/80mm dan aturan @media print agar hanya struk yang tercetak'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dua Pintu Masuk, Satu Perilaku</h3><p>Scanner barcode fisik (USB/Bluetooth) bekerja sebagai <b>keyboard semu</b>: ia mengetik angka kode dalam hitungan milidetik lalu menekan <code>Enter</code> — disebut mode HID (Human Interface Device). Karena itu listener-nya dipasang <b>global</b> di <code>window</code>: kasir cukup mengarahkan scanner dan menekan tombol, tanpa perlu mengklik kolom pencarian lebih dulu. Mode kedua memakai kamera lewat modal <code>CameraScanner</code> untuk kasir yang tidak punya scanner fisik.</p><p>Keduanya memanggil <b>satu fungsi yang sama</b>, <code>lookupBarcode()</code>: pesan "barcode tidak terdaftar", pengecekan stok, dan penambahan ke keranjang tidak mungkin berbeda antar mode scan. Alurnya: <code>GET /api/v1/products/barcode/:code</code> → bila 404 tampilkan pesan khusus, bila cocok panggil <code>useCart.getState().addItem(product)</code>.</p>'
    },
    {
      type: 'example',
      title: 'hooks/useBarcodeScanner.ts: listener global HID + lookupBarcode',
      lang: 'typescript',
      output: false,
      code: `const JEDA_RESET_MS = 80;    // scanner HID jauh di bawah ini; manusia rata-rata di atasnya
const JEDA_ENTER_MS = 300;   // Enter kadang ditahan scanner 100-200 ms setelah kode terakhir
const STATUS_MS = 2500;

export function useBarcodeScanner({ enabled = true }: Options = {}) {
  const [status, setStatus] = useState<ScannerStatus | null>(null);
  const bufferRef = useRef('');
  const lastKeyRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    async function prosesBarcode(code: string) {
      const hasil = await lookupBarcode(code);
      tampilkanStatus(hasil.text, hasil.ok ? 'ok' : 'error');
    }

    function handleKeydown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      // Fokus di kolom form = ketikan manusia (atau scanner ke input produk) → bukan scan.
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' || target.isContentEditable)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const now = performance.now();
      if (event.key === 'Enter') {
        const code = bufferRef.current;
        bufferRef.current = '';
        // Enter sendirian (tanpa ketikan sebelumnya) diabaikan.
        if (code && now - lastKeyRef.current <= JEDA_ENTER_MS) prosesBarcode(code);
        return;
      }
      if (event.key.length !== 1) return;   // panah/Backspace/Shift bukan bagian kode
      // Jeda terlalu besar = ketikan manusia → buang buffer lama.
      if (now - lastKeyRef.current > JEDA_RESET_MS) bufferRef.current = '';
      bufferRef.current += event.key;
      lastKeyRef.current = now;
    }

    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener('keydown', handleKeydown);
      bufferRef.current = '';
    };
  }, [enabled]);

  return status;
}

/* Lookup barcode → tambah ke keranjang. Dipakai DUA jalur sekaligus:
   scanner fisik (dari dalam hook) dan kamera (dipanggil halaman POS). */
export async function lookupBarcode(code: string): Promise<ScanResult> {
  try {
    const res = await api.get<Envelope<Product>>(
      \`/products/barcode/\${encodeURIComponent(code)}\`
    );
    const product = res.data.data;
    const ok = useCart.getState().addItem(product);
    return { ok, text: ok
      ? \`\${product.name} ditambahkan ke keranjang\`
      : \`Stok \${product.name} tidak cukup\` };
  } catch (err) {
    return { ok: false, text: isNotFound(err)
      ? \`Barcode \${code} tidak terdaftar\`
      : pesanGalat(err, 'Gagal memeriksa barcode') };
  }
}`,
      explain: [
        'Listener dipasang pada <code>window</code> sehingga scan berfungsi di halaman mana pun tanpa fokus kolom tertentu — persis seperti scanner fisik yang mengetik ke mana pun kursor berada. <code>enabled</code> dipakai POS untuk mematikan scan selama modal bayar terbuka, dan status hasil scan dikembalikan sebagai satu nilai siap tampil.',
        'Pemisahan scanner dan manusia berbasis <b>waktu</b>, bukan karakter: buffer dibuang bila jeda antar ketikan melebihi <code>JEDA_RESET_MS</code> (80 ms) — trade-off yang ditulis jujur di komentar: ketikan manusia yang sangat cepat bisa terbaca sebagai scan, akibatnya hanya pesan "tidak terdaftar". Penjaga <code>target.tagName === \'INPUT\' | \'TEXTAREA\' | \'SELECT\'</code> dipasang lebih dulu agar mengetik nama produk di form admin tidak ikut memicu lookup.',
        '<code>encodeURIComponent(code)</code> dipakai walau barcode umumnya angka: kode internal SKU boleh berisi karakter khusus, dan tanpa pelarian ini satu SKU aneh bisa mematahkan URL. Pesan 404 dibuat khusus — <code>"Barcode … tidak terdaftar"</code> — lewat <code>isNotFound()</code> agar kasir tahu ia perlu mendaftarkan barcode itu, bukan menyalahkan jaringan.',
        'Stok divalidasi di store lewat <code>addItem()</code> yang mengembalikan <code>boolean</code> (bila sudah ada, qty-nya bertambah +1), dan nilai itu langsung menjadi pesan. Karena fungsi ini dipakai dua jalur, perilaku scan fisik dan kamera identik by construction; pemeriksaan kedua tetap terjadi di server saat checkout.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kamera: Sumber Daya yang Harus Dilepas</h3><p>Modal <code>CameraScanner</code> memakai pustaka <code>html5-qrcode</code> yang menanamkan elemen <code>&lt;video&gt;</code> ke dalam sebuah <code>div</code> ber-id <code>simplepos-camera</code>. Dua hal kritis menyangkut siklus hidupnya. <b>Pertama</b>, modal dirender kondisional (<code>if (!open) return null</code>) supaya elemen target sudah ada di DOM ketika objek <code>Html5Qrcode</code> dibuat — library tidak bisa mengukur kamera pada elemen berukuran nol. <b>Kedua</b>, <b>kamera wajib dihentikan saat modal ditutup</b>: kalau tidak, lampu indicator kamera tetap menyala, halaman lain tidak bisa memakai kamera, dan pengguna merasa aplikasinya sedang mengawasinya.</p>'
    },
    {
      type: 'example',
      title: 'components/CameraScanner.tsx: start saat dibuka, stop + clear saat ditutup',
      lang: 'jsx',
      output: false,
      code: `useEffect(() => {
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
        /* Dipanggil hampir tiap frame ketika belum ada barcode terbaca — bukan kegagalan. */
        () => {}
      );
    } catch (err) {
      if (!berhenti) setError('Gagal membuka kamera. Pastikan izin kamera diberikan.');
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
      .catch(() => { /* stop() menolak bila start() belum selesai */ })
      .finally(() => { try { s.clear(); } catch { /* sudah bersih */ } });
  };
}, [open]);`,
      explain: [
        'Dependency effect hanya <code>[open]</code>. Callback <code>onScan</code>/<code>onClose</code> disimpan di ref (<code>onScanRef.current = onScan</code> di tiap render) agar perubahan fungsi dari render berikutnya tidak ikut menjadi dependensi — kalau tidak, kamera akan berhenti dan menyala ulang tiap render.',
        'Bendera <code>berhenti</code> mencegah race: pengguna bisa menutup modal tepat saat <code>start()</code> masih menunggu izin kamera; tanpa penanda itu, callback decode tetap memanggil <code>onScan</code> setelah modal tertutup.',
        'Komentar pada callback error keempat menjelaskan perilaku library: ia dipanggil hampir tiap frame ketika belum ada barcode yang cocok. Menganggapnya sebagai kegagalan akan membanjiri layar dengan pesan merah palsu.',
        '<code>stop()</code> lalu <code>clear()</code> — urutannya tidak boleh dibalik: <code>stop()</code> melepaskan stream kamera (lampu padam), <code>clear()</code> membuang elemen video sisa. <code>stop()</code> yang menolak saat <code>start()</code> belum selesai tetap diteruskan ke <code>clear()</code> lewat <code>finally</code> agar tidak ada sisa state tertinggal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>PaymentModal: Kembalian Dihitung, Bukan Ditebak</h3><p>Kesalahan kasir yang paling mahal adalah menghitung kembalian. Karena itu modal pembayaran <b>tidak pernah meminta kasir mengetik kembalian</b>: ia hanya menerima uang yang diterima, lalu mengurangi total sendiri. Modal ini juga sengaja <b>tidak memanggil API</b> — ia hanya menyiapkan input dan meneruskan keputusan ke halaman POS lewat <code>onConfirm(method, cashReceived)</code>, sehingga tidak ada state pembayaran yang terjebak di dalam modal.</p>'
    },
    {
      type: 'example',
      title: 'components/PaymentModal.tsx: kembalian otomatis & QRIS simulasi',
      lang: 'jsx',
      output: false,
      code: `const CEPAT = [20000, 50000, 100000];

/* Reset setiap modal dibuka: sisa uang dari transaksi sebelumnya tidak
   boleh bocor ke transaksi berikutnya. */
useEffect(() => {
  if (open) { setMethod('cash'); setCash(''); }
}, [open]);

const cashNumber = Number(cash) || 0;
const kembalian = cashNumber - total;
const tunaiCukup = method === 'qris' || cashNumber >= total;

<button onClick={() => setCash(String(total))}>Uang Pas</button>
{/* Kembalian dihitung otomatis — sumber angka kesalahan kasir paling sering. */}
<div className={kembalian >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}>
  <p className="text-xs uppercase tracking-wide">Kembalian</p>
  <p className="text-xl font-bold">{kembalian >= 0 ? \`Rp\${format(kembalian)}\` : '—'}</p>
</div>

<button
  onClick={() => onConfirm(method, method === 'cash' ? cashNumber : 0)}
  disabled={!tunaiCukup || submitting}
>
  {submitting ? 'Memproses…'
    : method === 'cash' && cashNumber < total ? 'Uang kurang dari total' : 'Selesaikan Pembayaran'}
</button>`,
      explain: [
        '<code>Number(cash) || 0</code> menangani input yang masih kosong atau berisi angka rusak — kembalian tidak pernah menjadi <code>NaN</code> yang tercetak di layar di depan pelanggan.',
        'Tombol konfirmasi dinonaktifkan dengan label yang menjelaskan dirinya: saat uang kurang, teks tombol berubah menjadi "Uang kurang dari total" alih-alih hanya memudar tanpa keterangan — kasir tahu apa yang harus dilakukan.',
        'Metode QRIS memakai <code>tunaiCukup = true</code> sehingga <code>cash_received</code> dikirim 0; di produksi bagian ini diganti gambar QR dari payment gateway beserta polling status pembayaran — struk tetap tercetak dengan metode QRIS.',
        'Tombol nominal cepat (Uang Pas, 20.000, 50.000, 100.000) mempercepat kasir yang menerima pecahan uang: dua klik tanpa mengetik satu angka pun, dan kembalian tetap hasil hitungan sistem.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Receipt: Satu Komponen, Dua Keperluan</h3><p>Komponen <code>Receipt</code> melayani pratinjau di layar <b>dan</b> salinan yang benar-benar tercetak. Lebar diatur lewat prop <code>width</code> — <code>58</code> (bawaan, printer thermal kasir kecil) atau <code>80</code> — dengan <code>style={{ width: …mm }}</code>, dan seluruh isi memakai <code>font-mono</code> serta angka tanpa simbol rupiah (<code>14.000</code>) agar hemat lebar kertas dan kolom harga rapat. Isinya mengikuti kontrak transaksi: header toko, invoice, tanggal/jam, kasir, daftar item beserta <code>unit_price</code> hasil snapshot, total, metode bayar, dan kembalian.</p><p>Prop <code>className</code>-nya adalah kunci: bawaan <code>\'hidden print:block\'</code> untuk salinan cetak, dan <code>\'block\'</code> untuk pratinjau di dalam modal. Salinan kedua inilah yang membuat cetak ulang dari riwayat bekerja tanpa menambah logika apa pun.</p>'
    },
    {
      type: 'example',
      title: 'components/Receipt.tsx: struk 58mm/80mm berfont monospace',
      lang: 'jsx',
      output: false,
      code: `export default function Receipt({
  transaction, width = 58, className = 'hidden print:block', cashierName,
}: Props) {
  const dibuat = new Date(transaction.created_at);
  const tanggal = dibuat.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const jam = dibuat.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const garis = 'border-t border-dashed border-slate-400';

  return (
    <div className={\`receipt-print \${className}\`} style={{ width: \`\${width}mm\` }}>
      <div className="bg-white p-3 font-mono text-[11px] leading-snug text-black">
        <div className="text-center"><p className="text-sm font-bold tracking-widest">SimplePOS</p>
          <p className="text-[10px]">Aplikasi Kasir Fullstack</p></div>
        <div className={\`\${garis} my-2\`} />
        <div className="space-y-0.5">
          <div className="flex justify-between gap-2"><span>Invoice</span><span className="font-bold">{transaction.invoice_number}</span></div>
          <div className="flex justify-between gap-2"><span>Tanggal</span><span>{tanggal} {jam}</span></div>
          <div className="flex justify-between gap-2"><span>Kasir</span><span>{cashierName ?? transaction.user_name ?? '-'}</span></div>
        </div>
        {/* daftar item: {item.quantity} x {angka(item.unit_price)} … {angka(item.subtotal)} */}
        <div className={\`\${garis} my-2\`} />
        <div className="flex justify-between font-bold"><span>TOTAL</span><span>{angka(transaction.total_amount)}</span></div>
        <div className="flex justify-between"><span>KEMBALIAN</span><span>{angka(transaction.change_amount)}</span></div>
      </div>
    </div>
  );
}`,
      explain: [
        'Class <code>receipt-print</code> adalah jangkar aturan cetak di <code>index.css</code>; <code>className</code> yang diteruskan memutus apakah komponen ini tampil di layar atau hanya saat dicetak — dua keperluan dari satu komponen yang sama, tanpa duplikasi markup struk.',
        'Lebar ditulis dalam satuan <code>mm</code> langsung dari prop, sehingga mengganti printer 80mm cukup dengan <code>&lt;Receipt width={80} /&gt;</code> — tidak ada piksel yang harus ditebak untuk tiap perangkat.',
        '<code>font-mono</code> dan angka tanpa simbol rupiah membuat kolom rapi: struk termal hanya 58mm, dan satu kata yang melompat bisa membuat pelanggan salah membaca total.',
        'Kasir diambil dari <code>cashierName ?? transaction.user_name</code>: halaman riwayat dan dashboard mengirim nama dari daftar transaksi, sedangkan POS memakai nama sesi berjalan — struk tetap benar walau respons tidak membawa <code>user_name</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>@media print: Menyembunyikan Seluruh Chrome UI</h3><p>Saat <code>window.print()</code> dipanggil, browser mencetak <b>seluruh halaman</b> — sidebar, topbar, tabel, tombol, semuanya. Karena itu ada tiga langkah di <code>index.css</code>: (1) sembunyikan semua elemen berkelas <code>.no-print</code> dengan <code>display: none !important</code>; (2) setel <code>visibility: hidden</code> pada <code>body *</code> sebagai jaring pengaman bila ada elemen yang lupa diberi <code>.no-print</code>; (3) tampilkan kembali subtree <code>.receipt-print</code> dengan <code>visibility: visible</code> dan geser ke <code>top: 0; left: 0</code>. Margin browser juga dibuang total karena printer thermal sudah mengatur margin kertasnya sendiri.</p><p>Di sinilah jebakan paling sering terjadi: <b><code>display: none</code> mengalahkan <code>visibility</code></b>. Anak dari elemen yang <code>display: none</code> tidak akan pernah muncul kembali walau diberi <code>visibility: visible</code>. Karena itu salinan struk cetak <b>tidak boleh berada di dalam ancestor <code>.no-print</code></b> — itulah alasan komponen struk berada di luar overlay modal.</p>'
    },
    {
      type: 'example',
      title: 'src/index.css: aturan cetak struk thermal',
      lang: 'css',
      output: false,
      code: `@media print {
  .no-print {
    display: none !important;
  }
  body * {
    visibility: hidden;
  }
  .receipt-print,
  .receipt-print * {
    visibility: visible;
  }
  .receipt-print {
    position: absolute;
    top: 0;
    left: 0;
    display: block !important;
    box-shadow: none !important;
  }
  html,
  body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
  }
}`,
      explain: [
        'Dua mekanisme bekerja bergantian: <code>display: none</code> menyapu chrome UI secara permanen, sedangkan <code>visibility</code> pada <code>body *</code> lalu dibalikkan pada <code>.receipt-print</code> menjadi "cukup tampilkan yang ini" — jaring pengaman terakhir untuk elemen yang lupa ditandai.',
        '<code>display: block !important</code> pada <code>.receipt-print</code> mengembalikan struk yang mungkin ikut tersembunyi, tetapi tetap tidak berdaya bila <b>leluhurnya</b> <code>display: none</code> — aturan CSS tidak pernah menembus ancestor yang tersembunyi. Itulah sebabnya struk kedua dirender di luar overlay modal.',
        '<code>position: absolute; top: 0; left: 0</code> menarik struk ke sudut kiri atas lembar cetak, terlepas dari tinggi sidebar yang membuat dokumen bergeser.',
        'Margin dan latar direset ke putih karena printer thermal 58mm sudah punya margin bawaan: margin browser hanya menambahkan baris kosong di atas struk, dan latar abu-abu layar bisa tercetak sebagai blok gelap pada kertas termal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>ReceiptModal: Dua Salinan, Satu Tombol Cetak</h3><p>Modal ini merender komponen struk <b>dua kali</b> dengan data yang sama. Pratinjau <code>&lt;Receipt transaction={detail} className="block" /&gt;</code> berada di dalam overlay berclass <code>no-print</code> — hanya untuk mata. Salinan kedua <code>&lt;Receipt transaction={detail} /&gt;</code> memakai bawaan <code>hidden print:block</code> dan berada di <b>luar</b> overlay — satu-satunya yang keluar ke kertas. Tombol <code>🖨️ Cetak Struk</code> cukup memanggil <code>window.print()</code>: browser memicu aturan <code>@media print</code>, overlay lenyap, dan salinan kedua muncul. Tidak ada pustaka cetak sama sekali.</p><p>Komponen yang sama dipakai POS (struk setelah bayar), Transaksi (cetak ulang), dan Dashboard — alur "ambil detail → pratinjau → cetak" hanya ditulis sekali. Untuk cetak ulang, halaman Transaksi mengambil <b>detail</b> lewat <code>GET /api/v1/transactions/:id</code> (bukan baris ringkasan) karena struk membutuhkan daftar item. Alternatif bila proyekmu lebih kompleks: <code>react-to-print</code> — ia melakukan hal yang sama tanpa menulis aturan CSS sendiri.</p>'
    },
    {
      type: 'tip',
      title: 'Menyesuaikan Ambang Waktu Scanner',
      text: 'Bila scanner barumu terasa lambat (misal menahan Enter lebih dari 300 ms), naikkan <code>JEDA_ENTER_MS</code> — bukan <code>JEDA_RESET_MS</code>. Ambang kedua yang justru harus dijaga ketat: membesarkan <code>JEDA_RESET_MS</code> membuat ketikan manusia yang cepat ikut tersusun menjadi buffer panjang, dan satu kata seperti <code>minuman</code> + Enter akan menghasilkan lookup "barcode tidak terdaftar" yang membingungkan. Sebaliknya, bila ada kasir yang mengetik barcode manual sangat cepat, kebalikannya berlaku — dan kasus itu memang lebih baik dilayani mode kamera atau kolom pencarian biasa.'
    },
    {
      type: 'warn',
      title: 'Kamera yang Tidak Diberhentikan',
      text: 'Menutup modal kamera cukup dengan <code>setKameraBuka(false)</code> — tetapi tanpa <code>stop()</code> dan <code>clear()</code> di fungsi cleanup <code>useEffect</code>, stream kamera tetap hidup: lampu indicator menyala terus (pengguna mengira sedang dipantau), aplikasi lain tidak bisa memakai kamera, dan modal berikutnya gagal membuka dengan galat "kamera sedang dipakai". Aturan yang sama berlaku untuk sumber daya eksklusif lain — interval, koneksi WebSocket, dan listener global seperti <code>useBarcodeScanner</code> semuanya wajib dibersihkan saat komponen bongkar atau opsi <code>enabled</code> berubah.'
    },
    {
      type: 'vocab',
      items: [
        ['Scanner HID', 'Pemindai barcode yang menyamar sebagai keyboard: ia mengetik kode lalu menekan Enter, sehingga cukup ditangkap listener <code>keydown</code> global tanpa koneksi khusus.'],
        ['Ambang waktu scan', 'Batas jeda antar ketikan yang membedakan scanner (di bawah 80 ms) dari manusia (di atasnya); Enter diberi ambang lebih longgar (300 ms) karena kadang ditahan scanner.'],
        ['html5-qrcode', 'Pustaka JavaScript untuk membaca barcode/QR lewat kamera perangkat; di SimplePOS dipakai modal CameraScanner dengan <code>facingMode: \'user\'</code>.'],
        ['Sumber daya eksklusif', 'Akses yang hanya boleh dimiliki satu pemilik pada satu waktu — kamera, mikrofon, atau satu interval; pemilik lama wajib melepas sebelum pemilik baru mengambil.'],
        ['Struk thermal', 'Nota pada kertas termal 58mm/80mm; di web dirender sebagai komponen sempit berfont monospace yang hanya tercetak lewat aturan <code>@media print</code>.'],
        ['@media print', 'Blok aturan CSS yang hanya berlaku saat dokumen dicetak — tempat menyembunyikan chrome UI dan menampilkan struk.'],
        ['display vs visibility', '<code>display: none</code> menghapus elemen dan seluruh keturunannya dari tata letak; <code>visibility: hidden</code> menyembunyikan sementara — anak yang ditampilkan ulang tidak akan muncul bila leluhurnya <code>display: none</code>.'],
        ['window.print()', 'API bawaan browser yang membuka dialog cetak atas seluruh halaman; aturan <code>@media print</code> yang menentukan bagian mana yang benar-benar keluar ke kertas.']
      ]
    }
  ],
  recap: [
    'Scanner HID ditangkap listener keydown global: buffer menampung ketikan cepat (<80 ms per karakter), Enter memproses, dan ketikan di input/textarea/select/contentEditable diabaikan agar form tidak ikut memicu.',
    'lookupBarcode() adalah satu-satunya jalur lookup: GET /products/barcode/:code, 404 → pesan "barcode tidak terdaftar", cocok → addItem ke keranjang dengan validasi stok.',
    'Modal CameraScanner wajib stop() + clear() saat ditutup agar lampu kamera padam; callback disimpan di ref dan effect hanya bergantung pada open agar kamera tidak restart tiap render.',
    'PaymentModal menghitung kembalian sendiri, menyediakan tombol nominal cepat, dan simulasi QRIS — modal hanya menyiapkan input, penyimpanan transaksi tetap di halaman POS lewat onConfirm.',
    'Receipt 58mm/80mm + @media print: chrome UI disembunyikan dengan .no-print, salinan struk kedua (hidden print:block) berada di LUAR overlay karena display:none mengalahkan visibility; cetak ulang mengambil GET /transactions/:id, dengan react-to-print sebagai alternatif.'
  ]
});

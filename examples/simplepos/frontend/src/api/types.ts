/* Tipe DTO (Data Transfer Object) — cermin dari kontrak API backend.

   Menyimpannya terpisah dari kode UI membuat refaktor lebih aman: bila
   backend mengganti nama field, error akan muncul di kompilator TypeScript
   (strict mode), bukan sebagai data undefined saat aplikasi berjalan. */

export type Role = 'admin' | 'cashier';
export type PaymentMethod = 'cash' | 'qris';

/** Bentuk bungkus respons backend: { success, data, message? }. */
export interface Envelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface User {
  id: number;
  name: string;
  username: string;
  role: Role;
}

/** Hasil POST /auth/login. */
export interface LoginResponse {
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  category_id: number | null;
  barcode: string;
  name: string;
  price: number;
  stock: number;
  image_url: string | null;
}

/** Bungkus halamanan: GET /products, GET /transactions. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

/** Baris pada tabel keranjang struk — harga adalah snapshot saat jual. */
export interface TransactionItem {
  product_id: number;
  /** Nama produk diisi lewat JOIN products; tag JSON-nya product_name. */
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

/** Detail lengkap transaksi (respons POST /transactions & GET /transactions/:id). */
export interface Transaction {
  id: number;
  invoice_number: string;
  total_amount: number;
  payment_method: PaymentMethod;
  cash_received: number;
  change_amount: number;
  created_at: string;
  /** Nama kasir hasil JOIN users; tag JSON-nya cashier (kolom ekspor juga cashier). */
  cashier?: string;
  items: TransactionItem[];
}

/** Baris ringkas pada riwayat (GET /transactions) — tanpa items. */
export interface TransactionSummary {
  id: number;
  invoice_number: string;
  total_amount: number;
  payment_method: PaymentMethod;
  created_at: string;
  cashier?: string;
}

/** GET /reports/summary — metrik hari ini (admin). */
export interface ReportSummary {
  today_revenue: number;
  today_transactions: number;
  today_items: number;
  avg_cart: number;
}

/** GET /reports/charts — deret tren pendapatan per tanggal. */
export interface RevenuePoint {
  date: string;
  revenue: number;
  transactions: number;
}

/** GET /reports/charts — peringkat produk terlaris. */
export interface TopProduct {
  name: string;
  qty: number;
  revenue: number;
}

export interface ReportCharts {
  revenue: RevenuePoint[];
  top_products: TopProduct[];
}

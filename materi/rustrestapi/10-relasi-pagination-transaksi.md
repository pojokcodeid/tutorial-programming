# Pelajaran 10 — Query Relasional, Pagination & Transaksi

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 7 (CRUD) dan Pelajaran 9 (validasi & error handling), paham dasar `JOIN` dan `SELECT` SQL

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menulis query `JOIN` dan memetakan hasilnya ke DTO response.
- Menjelaskan relasi one-to-one, one-to-many, dan many-to-many serta memilih bentuknya.
- Mendeteksi dan menghindari masalah N+1 query.
- Membuat pagination `LIMIT`/`OFFSET`, memahami batasnya, dan mengenal cursor pagination.
- Membuat filter query parameter dan sorting dengan whitelist kolom.
- Menjalankan transaksi SQLx `begin` → `commit`/`rollback` beserta locking untuk race condition.

---

## Dari satu tabel ke banyak tabel

Sampai di pelajaran sebelumnya setiap operasi bekerja pada satu tabel, tetapi order nyata tidak bisa begitu: satu order berisi banyak produk, satu produk punya satu kategori, dan setiap perubahan stok wajib tercatat. Begitu data harus dibaca dari beberapa tabel sekaligus, query tunggal tidak lagi cukup dan masalah baru muncul: urutan tulis yang salah bisa membuat stok dan order tidak sinkron.

Karena itu rancangan skema sample project diperluas dengan tiga tabel baru: `stock_movements`, `orders`, dan `order_items`. **Hubungan antar tabel inilah yang membuat query harus memakai `JOIN`, transaksi, dan kunci baris.**

```text
users ──1:N── orders ──1:N── order_items ──N:1── products ──N:1── categories

stock_movements ──N:1── products
```

Diagram itu dibaca begini: satu user bisa membuat banyak order (one-to-many), satu order berisi banyak item, dan `order_items` menjadi jembatan many-to-many antara `orders` dan `products`. Tabel `categories` berelasi one-to-many dengan `products` — setiap produk jatuh ke satu kategori.

---

## JOIN: produk beserta kategorinya

Endpoint `GET /api/products/{id}` seharusnya mengembalikan nama kategori bersama produknya. Kalaupun bisa dipecah jadi dua query, jauh lebih efisien menanyakannya ke MariaDB sekali saja dengan `JOIN`.

```sql
SELECT p.id, p.category_id, p.name, p.price, p.stock,
       p.created_at, p.updated_at,
       c.name AS category_name
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.id = ?
LIMIT 1;
```

Klausa `AS category_name` penting: nama kolom hasil `JOIN` sengaja disamakan dengan nama field DTO sehingga `sqlx::query_as` bisa memetakannya tanpa atribut tambahan. `JOIN` biasa (inner) sudah cukup karena `category_id` dideklarasikan `NOT NULL` di Pelajaran 6.

---

## Memetakan JOIN ke DTO

Hasil `JOIN` bukan model entity — ia adalah kebutuhan response yang membawa gabungan dua tabel. Karena itu dibuat DTO terpisah supaya kontrak API tidak ikut berubah ketika skema internal berubah.

```rust
#[derive(sqlx::FromRow, serde::Serialize)]
pub struct ProductWithCategory {
    pub id: i64,
    pub category_id: i64,
    pub name: String,
    pub price: i64,
    pub stock: i32,
    pub category_name: String,
}

let rows = sqlx::query_as::<_, ProductWithCategory>(
    "SELECT p.id, p.category_id, p.name, p.price, p.stock, c.name AS category_name
     FROM products p JOIN categories c ON c.id = p.category_id
     ORDER BY p.id LIMIT 20",
)
.fetch_all(&self.pool)
.await?;
```

Karena seluruh kolom sudah diberi alias yang cocok, `query_as` langsung terisi tanpa konfigurasi apa pun — dan response `GET /api/products` cukup memuat `category_name` tanpa perlu menyusun object bersarang.

---

## Menghindari N+1 query

Kesalahan paling mahal pada sistem relasional bukan query lambat, melainkan query yang dipanggil berulang tanpa sadar karena datanya diproses per baris.

```text
GET /api/products?page=1  →  1 query (ambil 20 produk)
  ├─ ambil kategori produk 1   →  SELECT ... WHERE id = 1
  ├─ ambil kategori produk 2   →  SELECT ... WHERE id = 2
  ├─ ...
  └─ ambil kategori produk 20  →  SELECT ... WHERE id = 20
Total: 21 query untuk satu request
```

Perhitungan di atas menunjukkan pola N+1: satu query pembuka, lalu N query kecil di dalam perulangan. Solusinya sudah kamu lihat di bagian sebelumnya — satukan dengan `JOIN` dalam satu query, atau bila benar-benar perlu, kumpulkan semua ID lalu tanya sekali dengan `WHERE id IN (?, ?, ...)`.

```rust
// satu query untuk halaman penuh, tanpa perulangan di dalam handler
let products: Vec<ProductWithCategory> = sqlx::query_as(&sql)
    .bind(per_page)
    .bind(offset)
    .fetch_all(&self.pool)
    .await?;
```

Dengan `LIMIT` dan `OFFSET` ikut serta dalam query, satu permintaan halaman benar-benar berarti satu ronde perjalanan ke database.

---

## Pagination dengan LIMIT dan OFFSET

Pagination menumpuk dua manfaat sekaligus: response tetap ringan dan beban database terbatas. Kolom `page` dan `per_page` datang dari query parameter `GET /api/products?page=1&per_page=20`.

```rust
pub async fn find_page(
    &self,
    category_id: Option<i64>,
    page: i64,
    per_page: i64,
) -> Result<Vec<ProductWithCategory>, sqlx::Error> {
    let offset = (page - 1) * per_page;
    let sql = "SELECT p.id, p.category_id, p.name, p.price, p.stock,
                      c.name AS category_name
               FROM products p JOIN categories c ON c.id = p.category_id
               WHERE (? IS NULL OR p.category_id = ?)
               ORDER BY p.id LIMIT ? OFFSET ?";

    sqlx::query_as::<_, ProductWithCategory>(sql)
        .bind(category_id)
        .bind(category_id)
        .bind(per_page)
        .bind(offset)
        .fetch_all(&self.pool)
        .await
}
```

Pendekatan ini punya batas yang jelas, jadi penting menimbang sisi gelapnya sebelum dipakai untuk dataset besar.

| Kelebihan `LIMIT`/`OFFSET` | Kekurangan `LIMIT`/`OFFSET` |
|---------------------------|------------------------------|
| Sederhana, bisa loncat ke halaman mana pun | `OFFSET` besar tetap harus membaca lalu membuang baris |
| Cocok untuk panel admin yang butuh nomor halaman | Baris bisa terlewat/duplikat saat data berubah di tengah request |
| Bisa dipadukan `COUNT(*)` untuk total halaman | `COUNT(*)` menambah satu query berat di setiap halaman |

---

## Cursor pagination untuk dataset besar

Untuk feed yang terus bertambah, pengganti offset pagination adalah cursor: klien tidak mengirim nomor halaman, melainkan **penanda posisi terakhir** yang sudah dilihat.

```sql
-- halaman pertama: tidak ada kursor
SELECT id, name, price, stock
FROM products
ORDER BY id ASC
LIMIT 20;

-- halaman berikutnya: kirim id terakhir yang sudah diterima
SELECT id, name, price, stock
FROM products
WHERE id > ?
ORDER BY id ASC
LIMIT 20;
```

Karena pencarian langsung melompat ke posisi kursor lewat index `id`, database tidak perlu melewati baris-baris sebelumnya — biaya tiap halaman tetap konstan berapa pun panjang tabelnya.

| Aspek | Offset pagination | Cursor pagination |
|-------|-------------------|-------------------|
| Parameter | `page`, `per_page` | `after=<id>` |
| Loncat halaman | Bisa | Tidak bisa |
| Biaya halaman jauh | Naik terus | Tetap konstan |
| Data berubah saat scroll | Rawan selisih | Konsisten |
| Cocok untuk | Panel admin, laporan | Feed, API publik, dataset besar |

---

## Filtering dan sorting yang aman

Filter datang dari query parameter, sedangkan kolom untuk pengurutan harus selalu melewati **whitelist** — jangan pernah menyisipkan nilai user langsung ke string SQL.

```rust
pub struct ProductQuery {
    pub category_id: Option<i64>,
    pub min_price: Option<i64>,
    pub max_price: Option<i64>,
    pub page: Option<i64>,
    pub sort: Option<String>,
}

// kolom diurutkan hanya boleh dari daftar ini
fn order_clause(sort: &str) -> &'static str {
    match sort {
        "name" => "p.name ASC",
        "price" => "p.price ASC",
        "-price" => "p.price DESC",
        _ => "p.id DESC", // nilai tak dikenal jatuh ke default
    }
}
```

Dengan `match` seperti ini, permintaan `?sort=price;DROP TABLE users` tidak pernah menjadi SQL — ia hanya string yang tidak cocok dengan whitelist sehingga jatuh ke default `p.id DESC`. Filter angka seperti `min_price` tetap aman karena dikirim lewat *bind parameter*, bukan lewat penyatuan string.

---

## Transaksi dengan SQLx

Ketika satu aksi harus menulis ke beberapa tabel, konsistensinya hanya bisa dijamin oleh transaksi: semuanya berhasil, atau semuanya dibatalkan.

```rust
let mut tx = self.pool.begin().await?;

sqlx::query("INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, 'pending')")
    .bind(user_id)
    .bind(total)
    .execute(&mut *tx)
    .await?;

match self.insert_items(&mut tx, order_id, items).await {
    Ok(()) => {
        tx.commit().await?;
        tracing::info!(order_id, "order berhasil dibuat");
        Ok(order_id)
    }
    Err(err) => {
        tx.rollback().await?;
        tracing::error!(order_id, error = %err, "order gagal, transaksi dibatalkan");
        Err(err)
    }
}
```

Dua aturan praktis: `commit` hanya dipanggil ketika **semua** langkah sukses, dan `rollback` wajib ketika satu langkah gagal — jika dibiarkan, `Drop` akan rollback secara diam-diam tetapi alasan kegagalannya hilang dari log. Batasi juga waktu transaksi, misalnya 5 detik, supaya satu koneksi yang macet tidak menahan pool.

---

## Race condition, locking, dan isolation level

Stok adalah medan paling rawan balapan: dua request membaca `stock = 1` bersamaan, lalu keduanya berhasil mengurangi stok menjadi 0 dan -1. Kuncinya adalah mengunci baris produk **sebelum** membacanya.

```sql
BEGIN;
SELECT id, name, price, stock
FROM products
WHERE id = 1
FOR UPDATE;                      -- baris dikunci sampai COMMIT/ROLLBACK

UPDATE products SET stock = stock - 2 WHERE id = 1;
COMMIT;
```

Tanpa `FOR UPDATE`, pembacaan kedua tidak melihat pengurangan dari pembacaan pertama sampai ia commit — dan begitu terbaca, stok sudah terlanjur minus. Isolation level menentukan seberapa ketat aturan itu ditegakkan.

| Isolation level | Fenomena yang dicegah | Dampak ke aplikasi |
|-----------------|----------------------|--------------------|
| `READ UNCOMMITTED` | Tidak ada | Bisa membaca data belum commit (dirty read) |
| `READ COMMITTED` | Dirty read | Default MySQL/MariaDB |
| `REPEATABLE READ` | Snapshot konsisten | Default PostgreSQL, cukup untuk kebanyakan kasus |
| `SERIALIZABLE` | Semuanya | Paling aman, paling banyak menunggu |

Untuk sample project, kombinasi `READ COMMITTED` (default MariaDB) plus `SELECT ... FOR UPDATE` pada baris stok sudah cukup untuk mencegah overselling.

---

## Studi kasus: membuat order dalam satu transaksi

Semua yang tadi dibahas dipakai bersama di endpoint `POST /api/orders`: validasi DTO, `JOIN` untuk membaca detail, transaksi untuk menulis dua tabel, dan locking untuk stok.

```rust
pub async fn create_order(
    &self,
    user_id: i64,
    dto: CreateOrderRequest,
) -> Result<OrderResponse, AppError> {
    let mut tx = self.pool.begin().await?;

    let order_id = sqlx::query(
        "INSERT INTO orders (user_id, total_amount, status) VALUES (?, 0, 'pending')",
    )
    .bind(user_id)
    .execute(&mut *tx)
    .await?
    .last_insert_id();

    for item in &dto.items {
        let product = sqlx::query_as::<_, Product>(
            "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        )
        .bind(item.product_id)
        .fetch_optional(&mut *tx)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Produk {}", item.product_id)))?;

        if product.stock < item.quantity {
            return Err(AppError::BadRequest(format!(
                "Stok {} tidak mencukupi",
                product.name
            )));
        }

        sqlx::query("UPDATE products SET stock = stock - ? WHERE id = ?")
            .bind(item.quantity)
            .bind(product.id)
            .execute(&mut *tx)
            .await?;

        sqlx::query(
            "INSERT INTO order_items (order_id, product_id, quantity, unit_price)
             VALUES (?, ?, ?, ?)",
        )
        .bind(order_id)
        .bind(product.id)
        .bind(item.quantity)
        .bind(product.price)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;
    self.find_order(order_id).await.map_err(Into::into)
}
```

Urutan di dalam loop adalah kunci keamanannya: baris produk dikunci dan dibaca dulu, stok dicek, baru stok dikurangi dan item dicatat. Jika satu pun langkah gagal — stok kurang, produk hilang, koneksi putus — blok `?` akan menyerahkan error, transaksi dibatalkan, dan tidak ada satu pun order, item, atau pengurangan stok yang tersimpan setengah jadi.

---

## Lab

Uji pagination, filter, dan kegagalan transaksi langsung terhadap API:

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health

# 1) produk: pagination + filter kategori + sort harga
curl -s "http://localhost:8080/api/products?page=1&per_page=2&category_id=1&min_price=10000&sort=-price"

# 2) buat order yang valid
curl -s -X POST http://localhost:8080/api/orders -H "Content-Type: application/json" \
  -d '{"items":[{"product_id":1,"quantity":2}]}'

# 3) paksa kegagalan: quantity melebihi stok → seluruh transaksi batal
curl -s -o /dev/null -w "status=%{http_code}\n" -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"items":[{"product_id":1,"quantity":9999}]}'

# 4) periksa stok tidak berubah setelah kegagalan
curl -s http://localhost:8080/api/products/1
```

**Ekspektasi:** permintaan pertama mengembalikan maksimal `per_page` produk lengkap dengan `category_name`, order pertama `201` dengan ID order, order gagal membalas `400` "Stok tidak mencukupi", dan stok produk di langkah terakhir tetap sama seperti sebelum transaksi gagal dijalankan.

---

## Kesalahan umum

- Memproses hasil query di dalam perulangan dengan query tambahan — itulah N+1, dan ia baru terasa ketika data sudah ribuan baris.
- Menggabungkan nilai query parameter langsung ke string SQL untuk urutan sort — pakai whitelist kolom atau bind parameter.
- Memakai `OFFSET` sangat besar untuk feed publik; gunakan cursor pagination supaya biaya tiap halaman tetap konstan.
- Mengurangi stok tanpa `SELECT ... FOR UPDATE`, sehingga dua request bersamaan membuat stok minus.
- Lupa `rollback` ketika satu langkah transaksi gagal, atau malah memanggil `commit` di kedua cabang percabangan.
- Menjalankan banyak query `UPDATE` kecil di luar transaksi karena "toh nilainya sama" — begitu ada yang gagal di tengah, data jadi tidak konsisten.

---

## Rangkuman

- `JOIN` menggabungkan beberapa tabel dalam satu ronde query; hasilnya dipetakan ke DTO response, bukan ke entity mentah.
- N+1 query = satu query pembuka lalu N query kecil dalam perulangan; solusinya `JOIN` atau `IN (...)`.
- Pagination `LIMIT`/`OFFSET` sederhana tetapi mahal untuk offset besar; cursor pagination memakai penanda posisi dan biayanya konstan.
- Filter dikirim sebagai query parameter lewat bind parameter; sorting memakai whitelist kolom.
- Transaksi SQLx: `begin` → kerja → `commit` jika sukses, `rollback` jika ada satu langkah gagal.
- Race condition stok dicegah dengan `SELECT ... FOR UPDATE` dan dipahami lewat isolation level database.
- Endpoint `POST /api/orders` menerapkan seluruhnya: order dan `order_items` ditulis bersama, stok dikurangi atomik.

---

## Latihan

1. Tuliskan query `JOIN` untuk `GET /api/orders/{id}` yang menampilkan order beserta seluruh `order_items` dan nama produknya.
2. Jelaskan dengan angka konkret berapa query terjadi pada pola N+1 untuk 50 produk, lalu bandingkan dengan versi `JOIN`.
3. Hitung perbedaan biaya `OFFSET 0` vs `OFFSET 100000` pada tabel 100 ribu baris, lalu tuliskan alternatif query cursor-nya.
4. Susun ulang langkah pada `create_order` tanpa `FOR UPDATE` dan jelaskan skenario apa yang membuat stok bisa minus.
5. Uji kasus gagal di Lab langkah 3, lalu buktikan dari response `GET /api/products/1` bahwa stok tidak ikut berkurang.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **JOIN** | Query yang menggabungkan baris dari dua tabel lewat kunci relasi. |
| **DTO response** | Tipe data khusus response yang memetakan hasil query (termasuk kolom hasil JOIN). |
| **N+1 query** | Satu query pembuka lalu satu query per baris di dalam perulangan. |
| **Pagination** | Pembagian data menjadi halaman agar response dan beban query tetap kecil. |
| **Cursor pagination** | Pagination berbasis penanda posisi terakhir, bukan nomor halaman. |
| **Whitelist kolom** | Daftar kolom yang diizinkan untuk sorting agar aman dari injeksi SQL. |
| **Transaksi** | Kumpulan operasi yang berhasil semua atau dibatalkan bersama. |
| **`FOR UPDATE`** | Kunci baris terpilih sampai transaksi selesai untuk mencegah race condition. |

**Lanjut ke [Pelajaran 11 — Authentication & Authorization →](11-authentication-authorization.md)**

# Pelajaran 16 — Testing

> **Durasi:** ± 22 menit
> **Prasyarat:** Pelajaran 11 (modul & manajemen proyek), sudah bisa membuat proyek dengan `cargo new`

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menulis *unit test* dengan `#[cfg(test)] mod tests` dan `#[test]`.
- Memakai `assert!`, `assert_eq!`/`assert_ne!` (termasuk syarat `PartialEq + Debug`), pesan error kustom, `#[should_panic]`, dan test yang mengembalikan `Result`.
- Menjalankan test dengan `cargo test` plus filter nama, `-- --nocapture`, `--show-output`, dan `--no-fail-fast`.
- Membuat *integration test* di folder `tests/` dan *doc test* pada komentar `///`.
- Mengatur kode supaya mudah ditest (fungsi murni kecil, logika di *lib crate*).
- Menjalankan `cargo test` lewat CI sederhana (opsional).

---

## Cerita pembuka: quality control di pabrik

Menulis kode tanpa test itu seperti memproduksi ribuan barang tanpa QC: laris minggu ini, lalu satu hari pelanggan menemukan cacat yang **tidak pernah kamu bayangkan**. Test adalah pabrik QC kecil yang bisa kamu jalankan **kapan saja, satu detik sekali**, dan akan berteriak begitu ada yang rusak.

**TDD (Test-Driven Development)** membalik kebiasaannya: tulis test dulu → jalankan → **gagal** → tulis kode minim supaya lulus → rapikan (*refactor*). Kedengaran ribet, tapi justru memaksa kamu memikirkan *cara pakai* fungsi sebelum mengimplementasikannya.

---

## Unit test pertama kamu

Test unit hidup **di dalam file yang sama** dengan kode, di dalam modul yang dikunci `#[cfg(test)]` — artinya kode test hanya dikompilasi saat kamu menjalankan `cargo test`, tidak ikut ke binary produksi.

```rust
// src/lib.rs
pub fn tambah(a: i32, b: i32) -> i32 {
    a + b
}

pub fn bagi(a: i32, b: i32) -> i32 {
    a / b
}

#[cfg(test)]
mod tests {
    use super::*; // membawa fungsi dari modul induk

    #[test]
    fn tes_tambah_normal() {
        assert_eq!(tambah(2, 3), 5);
    }

    #[test]
    fn tes_tambah_negatif() {
        let hasil = tambah(-2, -3);
        assert!(hasil < 0, "hasil {} seharusnya negatif", hasil);
    }

    #[test]
    fn tes_tidak_sama() {
        assert_ne!(tambah(2, 2), 5);
    }

    #[test]
    #[should_panic(expected = "attempt to divide by zero")]
    fn tes_bagi_nol_panik() {
        bagi(10, 0);
    }

    #[test]
    fn tes_bagi_pakai_result() -> Result<(), Box<dyn std::error::Error>> {
        let isi = std::fs::read_to_string("Cargo.toml")?;
        assert!(isi.contains("[package]"));
        Ok(())
    }
}
```

| Macro / atribut | Fungsi |
|---|---|
| `assert!(kondisi)` | gagal kalau kondisi `false` |
| `assert_eq!(a, b)` | butuh `a == b`; kalau gagal menampilkan nilai keduanya |
| `assert_ne!(a, b)` | kebalikan `assert_eq!` |
| `assert!(x, "pesan {}", y)` | pesan kustom — **selalu pakai ini** kalau artinya tidak jelas |
| `#[should_panic(expected = "...")]` | test lulus kalau kode memang panik dengan pesan itu |
| `-> Result<(), E>` | test lulus kalau `Ok(())`, otomatis gagal kalau `Err` |

> `assert_eq!` butuh dua trait: **`PartialEq`** (untuk `==`) dan **`Debug`** (untuk mencetak nilai saat gagal). Struct buatanmu harus `#[derive(Debug, PartialEq)]` dulu — kalau lupa, kamu dapat **E0277** `the trait bound ... is not satisfied`.

---

## Menjalankan test

```bash
cargo test                    # jalankan semua test
cargo test tes_tambah         # hanya test yang namanya mengandung "tes_tambah"
cargo test -- --nocapture     # tampilkan println! yang dijalankan di dalam test
cargo test -- --show-output   # tampilkan stdout test yang LULUS (default disembunyikan)
cargo test --no-fail-fast     # jangan berhenti saat test pertama gagal
cargo test -- --ignored       # jalankan test yang diberi #[ignore]
```

Contoh output `cargo test`:

```text
   Compiling minikalk v0.1.0 (/path/minikalk)
    Finished `test` profile [unoptimized + debuginfo] target(s) in 0.51s
     Running unittests src/lib.rs (target/debug/deps/minikalk-8f3c...)

running 5 tests
tests::tes_bagi_nol_panik ... ok
tests::tes_bagi_pakai_result ... ok
tests::tes_ne ... ok
tests::tes_tambah_negatif ... ok
tests::tes_tambah_normal ... ok

test result: ok. 5 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; 0 finished in 0.00s
```

Dua angka yang wajib kamu perhatikan: **`passed`** dan **`failed`**. Test yang gagal menampilkan pesan assert + posisinya, dan `cargo test` mengembalikan *exit code* tidak nol — inilah yang membuatnya bisa diandalkan CI.

---

## Integration test: folder `tests/`

Kalau kamu punya **lib crate** (`src/lib.rs`), setiap file di folder `tests/` dikompilasi jadi **crate terpisah** dan hanya bisa memakai kode **publik** dari luarnya:

```text
minikalk/
├── Cargo.toml
├── src/
│   ├── lib.rs      <- unit test ada di sini
│   └── main.rs
└── tests/
    └── integrasi.rs
```

```rust
// tests/integrasi.rs — satu file = satu crate terpisah
use minikalk::{bagi, tambah};

#[test]
fn tes_dari_luar_crate() {
    assert_eq!(tambah(10, 5), 15);
    assert_eq!(bagi(20, 4), 5);
}
```

Poin penting:

- `use minikalk::...` — memakai **nama crate** (dari `Cargo.toml`), bukan `use crate::...`.
- Yang bisa diuji dari sini hanya yang `pub`. **Unit test** (`#[cfg(test)]`) tetap memakai kode privat — jadi keduanya saling melengkapi.
- Hanya biner yang dibuat dari lib crate yang punya integration test bermakna; proyek biner murni (`main.rs` saja) perlu logikanya dipindah ke `lib.rs` dulu.

### Doc test — test di dalam dokumentasi

Komentar `///` berisi blok kode (tiga backtick + `rust`) yang **ikut dijalankan** saat `cargo test`:

```rust
/// Menjumlah dua angka.
///
/// ```
/// use minikalk::tambah;
/// assert_eq!(tambah(2, 3), 5);
/// ```
pub fn tambah(a: i32, b: i32) -> i32 {
    a + b
}
```

```text
test src/lib.rs - tambah (line 1) ... ok
```

Keuntungannya: contoh di dokumentasi **tidak pernah basi** — kalau salah, test merah.

---

## Atur kode supaya mudah ditest

Test yang sulit menandakan desain yang bermasalah. Tiga kebiasaan yang membuat test jadi gampang:

1. **Pisahkan logika dari I/O.** `main.rs` hanya membaca input dan mencetak output; semua perhitungan ada di fungsi `pub` di `lib.rs`. Test tidak perlu membaca keyboard.
2. **Buat fungsi murni** — masukan sama → hasil sama, tanpa efek samping (tanpa baca file, tanpa `println!`, tanpa jam). `fn tambah(a, b)` jauh lebih mudah diuji daripada `fn proses_semua()` yang melakukan 10 hal sekaligus.
3. **Kembalikan `Result` daripada panik** di logika inti, supaya test bisa menguji jalur gagal dengan `assert!(hasil.is_err())`.

---

## CI singkat (opsional)

*CI (Continuous Integration)* = server yang menjalankan `cargo test` setiap kamu push kode. Dengan GitHub Actions, cukup satu file `.github/workflows/ci.yml`:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
      - run: cargo test --all-features
```

Sekarang tidak ada yang bisa meng-commit kode merah tanpa ketahuan. Bagian ini opsional — lewati dulu kalau belum punya repo remote.

---

## Kesalahan umum

- Menulis semua test di `main.rs` dan heran integration test tidak bisa memakainya — logika harus di `lib.rs` dulu.
- Lupa `#[cfg(test)]` — kode test ikut terkompilasi ke binary produksi dan menambah ukurannya.
- `assert_eq!` pada struct tanpa `#[derive(Debug, PartialEq)]` → **E0277**, trait tidak terpenuhi.
- `assert!(a > b)` tanpa pesan — saat gagal kamu hanya tahu `assertion failed`, tidak tahu nilainya berapa. Selalu sertakan pesan kustom.
- Menganggap `cargo test` berhenti di test pertama yang gagal — defaultnya memang berhenti; pakai `--no-fail-fast` untuk melihat semua kegagalan sekaligus.
- Test yang bergantung pada hal acak (urutan `HashMap`, waktu sistem, file sisa run sebelumnya) → flaky. Buat data test sendiri di dalam test.

---

## Rangkuman

- Test unit: `#[cfg(test)] mod tests` + `#[test]`, dijalankan `cargo test`.
- `assert!`, `assert_eq!` (butuh `PartialEq + Debug`), `assert_ne!`, pesan kustom, `#[should_panic(expected)]`, dan test `Result<(), E>`.
- Filter nama test, `-- --nocapture` (lihat `println!`), `--show-output` (lihat stdout test lulus), `--no-fail-fast`.
- Integration test di `tests/` = crate terpisah yang hanya memakai API `pub` dari lib crate.
- Doc test pada `///` menjaga contoh dokumentasi tetap benar.
- Kode yang mudah ditest = fungsi murni kecil + logika di lib + `main` yang tipis.

---

## Latihan

1. Buat lib baru (`cargo new --lib minikalk`), tulis `pub fn faktorial(n: u64) -> u64` lalu tambahkan **3 unit test**: `faktorial(0) == 1`, `faktorial(5) == 120`, dan satu test dengan **pesan kustom** untuk kasus `faktorial(1)`. Jalankan `cargo test`.
2. Pindahkan logika proyek CLI lama (Pelajaran 12) ke `lib.rs` supaya `main.rs` hanya membaca input + mencetak. Tulis **1 integration test** di `tests/integrasi.rs` yang memanggil fungsi publik itu.
3. Jalankan `cargo test -- --nocapture` dan `cargo test -- --show-output` pada proyek yang punya `println!` di test. Jelaskan dengan bahasamu sendiri kapan `println!` test terlihat dan kapan tidak.

---

## Istilah baru

| Istilah | Arti singkat |
|---|---|
| **Unit test** | Test kecil di dalam file kode, dibungkus `#[cfg(test)]`. |
| **Integration test** | Test terpisah di folder `tests/` yang memakai API publik crate. |
| **Doc test** | Test dari blok kode di komentar `///`. |
| **`#[test]`** | Atribut yang menandai fungsi sebagai test. |
| **`assert_eq!` / `assert!`** | Makro pengecek kondisi yang menggagalkan test saat salah. |
| **`should_panic`** | Atribut untuk menguji bahwa kode memang panik pada kasus tertentu. |
| **TDD** | Test-Driven Development: tulis test dulu, baru implementasi. |
| **CI** | Server yang menjalankan test otomatis tiap ada push kode. |
| **Flaky test** | Test yang hasilnya tidak stabil (kadang lulus, kadang gagal). |

**Lanjut ke [Pelajaran 17 — Proyek Fase 4: minigrep →](17-proyek-minigrep.md)**

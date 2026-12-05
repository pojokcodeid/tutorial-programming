# 🦀 Bab: Rust dari 0 sampai Mahir

> **Untuk siapa:** programmer mana pun (punya pengalaman bahasa lain atau benar-benar pemula) yang ingin belajar Rust secara **terstruktur dari nol sampai tingkat produksi**.
> **Sifat:** teori singkat + kode penuh + latihan tiap pelajaran. Semua contoh bisa dijalankan dengan `cargo`.
> **Jumlah:** 25 pelajaran + 40 soal kuis + proyek mini di tiap fase.
> **Estimasi:** ± 15–25 menit baca + praktik per pelajaran → mengikuti jadwal 12 minggu + Fase 6 di bulan ke-4.
> **Sumber rujukan:** [roadmap_belajar_rust_0_sampai_mahir.md](../../roadmap/roadmap_belajar_rust_0_sampai_mahir.md) — Fase 1 sampai Fase 6.

---

## Apa yang akan kamu bisa setelah bab ini?

1. Menjalankan tooling Rust (`rustup`, `rustc`, `cargo`, `rust-analyzer`) dan menulis program CLI dari nol.
2. Menjelaskan **ownership, borrowing, dan lifetimes** — inti bahasa Rust — serta membaca error compiler sebagai "pair programmer".
3. Memodelkan data dengan `struct`, `enum`, `Option<T>`, `Result<T, E>` dan menangani error tanpa `null`/exception.
4. Menulis kode fleksibel dengan **generics, traits, dan lifetimes** beserta *unit test* dan *integration test*.
5. Memakai fitur fungsional: **closures** dan **iterators** (termasuk *zero-cost abstraction*).
6. Mengelola memori tingkat lanjut dengan **smart pointers** (`Box`, `Rc`, `RefCell`, `Arc`).
7. Menulis program **multi-thread** yang aman: threads, channels (`mpsc`), `Mutex` + `Arc`.
8. Membangun **web server multi-thread dari nol** tanpa framework eksternal.
9. Memahami **async Rust** (`Future`, `async`/`.await`, runtime Tokio).
10. Membaca dan menulis kode `unsafe`, macros (`macro_rules!` dan *procedural*), serta FFI ke C/Python/Node.
11. Memilih jalur spesialisasi (backend, Wasm, CLI, embedded, game) dan memakai crates ekosistem produksi.

---

## Peta 25 Pelajaran

| # | Pelajaran | Inti yang dipelajari | Fase roadmap |
|---|-----------|----------------------|--------------|
| 1 | [Pengenalan Rust & Tooling](01-pengenalan-rust-dan-tooling.md) | `rustup`, `rustc`, `cargo`, `rust-analyzer`, Hello World | Fase 1 |
| 2 | [Variabel, Tipe Data & Ekspresi](02-variabel-tipe-data-dan-ekspresi.md) | `let`/`let mut`, skalar, tuple, array, ekspresi vs pernyataan | Fase 1 |
| 3 | [Fungsi & Kontrol Alur](03-fungsi-dan-kontrol-alur.md) | fungsi, `return`, `if`, `loop`, `while`, `for` | Fase 1 |
| 4 | [Proyek Fase 1: CLI Konverter Suhu & Guessing Game](04-proyek-cli-fase-1.md) | Konverter suhu + *guessing game* | Fase 1 |
| 5 | [Stack, Heap & Ownership](05-stack-heap-dan-ownership.md) | memori, aturan ownership, *move*, *clone*, *copy* | Fase 2 |
| 6 | [References & Borrowing](06-references-dan-borrowing.md) | `&T` vs `&mut T`, borrow checker, *dangling* | Fase 2 |
| 7 | [Slice: String & Array](07-slice-string-dan-array.md) | `String` vs `&str`, `&[T]`, proyek pemroses teks | Fase 2 |
| 8 | [Struct & Enum](08-struct-dan-enum.md) | `struct`, `impl`, method, `enum`, `Option<T>`, `Result` | Fase 3 |
| 9 | [Pattern Matching](09-pattern-matching.md) | `match` menyeluruh (*ekshaustif*), guard, binding, `if let`, `while let` | Fase 3 |
| 10 | [Error Handling](10-error-handling.md) | `panic!`, `Result<T, E>`, operator `?`, error custom | Fase 3 |
| 11 | [Modul & Manajemen Proyek](11-modul-dan-manajemen-proyek.md) | package/crate/module, `mod`, `pub`, `use`, `Cargo.toml` | Fase 3 |
| 12 | [Proyek Fase 3: To-Do List CLI](12-proyek-todolist-cli.md) | CRUD + penyimpanan file (teks/JSON) | Fase 3 |
| 13 | [Standard Collections](13-standard-collections.md) | `Vec<T>`, `String`, `HashMap<K, V>` | Fase 4 |
| 14 | [Generics & Traits](14-generics-dan-traits.md) | `<T>`, trait, trait bounds, `impl Trait`, derive | Fase 4 |
| 15 | [Lifetimes](15-lifetimes.md) | anotasi `'a`, elision rules, `'static` | Fase 4 |
| 16 | [Testing](16-testing.md) | unit test, integration test, doc test, `cargo test` | Fase 4 |
| 17 | [Proyek Fase 4: minigrep](17-proyek-minigrep.md) | kloning perintah `grep` | Fase 4 |
| 18 | [Closures & Function Traits](18-closures-dan-function-traits.md) | closure, `move`, `Fn`/`FnMut`/`FnOnce` | Fase 5 |
| 19 | [Iterators](19-iterators.md) | adapter, `map`/`filter`/`collect`, iterasi malas | Fase 5 |
| 20 | [Smart Pointers](20-smart-pointers.md) | `Box<T>`, `Rc<T>`, `RefCell<T>`, `Arc<T>`, `Deref`/`Drop` | Fase 5 |
| 21 | [Fearless Concurrency](21-concurrency.md) | threads, `mpsc`, `Mutex` + `Arc`, `Send`/`Sync` | Fase 5 |
| 22 | [Proyek Fase 5: Web Server Multithread](22-proyek-web-server-multithread.md) | thread pool, HTTP dari nol | Fase 5 |
| 23 | [Asynchronous Rust dengan Tokio](23-async-rust-tokio.md) | `Future`, `async`/`.await`, Tokio, `select!` | Fase 6 |
| 24 | [Unsafe, Macros & FFI](24-unsafe-macros-dan-ffi.md) | 5 kekuatan `unsafe`, `macro_rules!`, proc macro, PyO3/napi | Fase 6 |
| 25 | [Ekosistem & Jalur Spesialisasi](25-ekosistem-dan-spesialisasi.md) | Axum, Serde, clap, Wasm, Bevy, embedded + proyek akhir | Fase 6 |

Setelahnya: **[Kuis 40 Soal](kuis-40-soal.md)** untuk mengukur pemahamanmu.

---

## Urutan Belajar (12 Minggu + Fase 6)

| Minggu | Pelajaran | Output |
|---|---|---|
| 1 | 1–2 | Rust terpasang, paham variabel, tipe, dan ekspresi |
| 2 | 3–4 | Fungsi/kontrol alur + CLI konverter suhu & guessing game |
| 3 | 5 | Ownership dan *move* tanpa takut error compiler |
| 4 | 6–7 | Borrowing, slice, program pemroses teks |
| 5 | 8–9 | Struct, enum, pattern matching |
| 6 | 10–12 | Error handling, modul, To-Do List CLI |
| 7 | 13 | Vec, String, HashMap |
| 8 | 14–15 | Generics, traits, lifetimes |
| 9 | 16–17 | Testing + minigrep |
| 10 | 18–19 | Closures & iterators |
| 11 | 20 | Smart pointers |
| 12 | 21–22 | Concurrency + web server multithread |
| Bulan ke-4 ke atas | 23–25 + kuis | Async Tokio, unsafe/macros/FFI, memilih spesialisasi |

> 💡 Kerjakan berurutan. Tiap pelajaran memakai konsep dari pelajaran sebelumnya, dan tiap pelajaran ditutup dengan **rangkuman** + **latihan** yang bisa selesai kurang dari 25 menit.

---

## Prasyarat

- Dasar terminal: `cd`, menjalankan perintah, membaca output.
- Tidak wajib, tapi membantu: pengalaman logika pemrograman apa pun (variabel, perulangan, fungsi) dari bahasa lain (Python, JS, Go, Java, ...).
- Editor **VS Code** (+ ekstensi `rust-analyzer`) atau **RustRover**.
- **Rust via rustup** — instal di pelajaran 1.

---

## Pemetaan ke Roadmap

| Fase di roadmap | Pelajaran di bab ini |
|---|---|
| Fase 1 — Persiapan & Dasar-Dasar Rust (Minggu 1–2) | 1–4 |
| Fase 2 — Ownership & Borrowing (Minggu 3–4) | 5–7 |
| Fase 3 — Struct, Pattern Matching & Error Handling (Minggu 5–6) | 8–12 |
| Fase 4 — Collections, Generics, Traits & Lifetimes (Minggu 7–9) | 13–17 |
| Fase 5 — Functional, Smart Pointers & Concurrency (Minggu 10–12) | 18–22 |
| Fase 6 — Tingkat Mahir & Ekosistem Produksi (Bulan ke-4 ke atas) | 23–25 |

---

## Rujukan

- [The Rust Programming Language ("The Book")](https://doc.rust-lang.org/book/)
- [Rust by Example](https://doc.rust-lang.org/rust-by-example/)
- [Rustlings](https://github.com/rust-lang/rustlings) — latihan interaktif
- [Comprehensive Rust (Google)](https://google.github.io/comprehensive-rust/)
- [Rust std documentation](https://doc.rust-lang.org/std/)
- [Tokio Tutorial](https://tokio.rs/tokio/tutorial)
- [serde](https://serde.rs/) · [clap](https://docs.rs/clap) · [Axum](https://docs.rs/axum) — crates yang dipakai di Fase 6

> **Tips sukses:** jangan bertarung melawan *borrow compiler* — anggap pesan error Rust sebagai pair programmer yang sangat teliti yang sedang mencegahmu menulis bug.

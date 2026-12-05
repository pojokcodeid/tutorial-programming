//! Build script contoh.
//!
//! Pada filesystem tertentu (exFAT, SMB) macOS membuat berkas metadata
//! `._*` di setiap folder. `sqlx::migrate!` membaca isi folder `migrations/`
//! saat kompilasi dan akan gagal bila menemukan berkas tersebut — jadi
//! kami bersihkan lebih dulu sebelum kompilasi dimulai.

fn main() {
    println!("cargo:rerun-if-changed=migrations");

    if let Ok(entries) = std::fs::read_dir("migrations") {
        for entry in entries.flatten() {
            let name = entry.file_name();
            if name.to_string_lossy().starts_with("._") {
                let _ = std::fs::remove_file(entry.path());
            }
        }
    }
}

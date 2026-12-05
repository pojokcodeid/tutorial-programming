// Memastikan cargo mengompilasi ulang bila isi folder migrations/ berubah.
fn main() {
    println!("cargo:rerun-if-changed=migrations");
}

//! Rate limiting sederhana untuk endpoint login.
//!
//! Disimpan di memori sehingga bekerja untuk satu proses. Untuk deployment
//! multi-instance, pindahkan hitungannya ke Redis supaya semua pod berbagi
//! jendela waktu yang sama.

use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{Duration, Instant};

#[derive(Debug)]
pub struct LoginLimiter {
    hits: Mutex<HashMap<String, Vec<Instant>>>,
}

impl LoginLimiter {
    pub fn new() -> Self {
        LoginLimiter {
            hits: Mutex::new(HashMap::new()),
        }
    }

    /// `true` bila percobaan ini masih diizinkan.
    ///
    /// `key` dibuat dari IP + email client. `retain` membuang catatan yang
    /// sudah lewat jendela waktu, sehingga hitungan terus menyusut sendiri
    /// tanpa perlu timer.
    pub fn allow(&self, key: &str, max: u32, window: Duration) -> bool {
        let mut map = self.hits.lock().unwrap();
        let now = Instant::now();
        let list = map.entry(key.to_string()).or_default();
        list.retain(|t| now.duration_since(*t) < window);

        if list.len() as u32 >= max {
            // Dicatat di sini (bukan di handler) agar semua pemanggil
            // mendapat log yang sama dengan target modul `limiter`.
            tracing::warn!(ip = %key, "rate limit tercapai");
            return false;
        }
        list.push(now);
        true
    }
}

impl Default for LoginLimiter {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const KEY: &str = "10.0.0.5|budi@example.com";

    #[test]
    fn limiter_menolak_pada_percobaan_ke_enam() {
        let limiter = LoginLimiter::new();
        // Percobaan 1..5 diperbolehkan, percobaan ke-6 ditolak — persis
        // seperti yang diuji pada lab Pelajaran 12.
        for attempt in 1..=5 {
            assert!(limiter.allow(KEY, 5, Duration::from_secs(60)), "percobaan {attempt}");
        }
        assert!(!limiter.allow(KEY, 5, Duration::from_secs(60)));
    }

    #[test]
    fn limiter_kunci_terpisah_antar_user() {
        let limiter = LoginLimiter::new();
        for _ in 0..5 {
            assert!(limiter.allow(KEY, 5, Duration::from_secs(60)));
        }
        // Email lain dari IP sama tetap diberi kuota sendiri.
        assert!(limiter.allow("10.0.0.5|lain@example.com", 5, Duration::from_secs(60)));
    }

    #[test]
    fn limiter_jendela_habis_mengatur_ulang_kuota() {
        let limiter = LoginLimiter::new();
        for _ in 0..5 {
            assert!(limiter.allow(KEY, 5, Duration::from_secs(60)));
        }
        assert!(!limiter.allow(KEY, 5, Duration::from_secs(60)));
        // Jendela 0 detik = seluruh catatan langsung kedaluwarsa.
        assert!(limiter.allow(KEY, 5, Duration::ZERO));
    }
}

//! Parameter pagination standar untuk semua endpoint daftar.
//!
//! `?page=2&per_page=50` — `per_page` dibatasi agar klien tidak bisa
//! meminta satu juta baris sekaligus.

use serde::{Deserialize, Deserializer};

#[derive(Debug, Default, utoipa::ToSchema)]
pub struct Pagination {
    pub page: Option<u64>,
    pub per_page: Option<u64>,
}

/// Query string selalu memberi string (`?page=1` → `"1"`), dan `#[serde(flatten)]`
/// memperburuknya dengan men-buffer nilai sebagai string. Karena itu `Pagination`
/// menerima string maupun angka, lalu mem-parse sendiri.
impl<'de> Deserialize<'de> for Pagination {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        #[derive(Deserialize)]
        struct Raw {
            page: Option<String>,
            per_page: Option<String>,
        }

        let raw = Raw::deserialize(deserializer)?;
        let page = parse_field::<D::Error>(raw.page, "page")?;
        let per_page = parse_field::<D::Error>(raw.per_page, "per_page")?;
        Ok(Pagination { page, per_page })
    }
}

/// Mengubah string query menjadi `u64`; pesan galat menyebut nama field-nya
/// supaya klien langsung tahu parameter mana yang salah.
fn parse_field<E>(raw: Option<String>, field: &str) -> Result<Option<u64>, E>
where
    E: serde::de::Error,
{
    match raw {
        None => Ok(None),
        Some(s) if s.trim().is_empty() => Ok(None),
        Some(s) => s.trim().parse::<u64>().map(Some).map_err(|_| {
            E::custom(format!(
                "parameter `{field}` harus berupa angka, diterima `{s}`"
            ))
        }),
    }
}

#[derive(Debug, Deserialize)]
pub struct ListQuery {
    #[serde(flatten)]
    pub pagination: Pagination,
    pub q: Option<String>,
    pub sort: Option<String>,
    pub order: Option<String>,
}

impl Pagination {
    pub fn page(&self) -> u64 {
        self.page.unwrap_or(1).max(1)
    }

    pub fn per_page(&self) -> u64 {
        self.per_page.unwrap_or(20).clamp(1, 100)
    }

    pub fn offset(&self) -> u64 {
        (self.page() - 1) * self.per_page()
    }
}

/// Whitelist kolom yang boleh diurutkan — mencegah SQL injection lewat
/// parameter `sort`.
pub fn sanitize_sort(raw: Option<&str>, allowed: &[&str], default: &str) -> String {
    let value = raw.unwrap_or(default);
    if allowed.contains(&value) {
        value.to_string()
    } else {
        default.to_string()
    }
}

/// Hanya menerima `asc` / `desc`.
pub fn sanitize_order(raw: Option<&str>) -> String {
    match raw.map(str::to_ascii_lowercase).as_deref() {
        Some("desc") => "DESC".into(),
        _ => "ASC".into(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pagination_batas_atas_per_page() {
        let p = Pagination {
            page: Some(3),
            per_page: Some(999),
        };
        assert_eq!(p.page(), 3);
        // per_page dibatasi 100 agar klien tidak meminta seluruh tabel.
        assert_eq!(p.per_page(), 100);
        assert_eq!(p.offset(), 200);
    }

    #[test]
    fn pagination_default_ketika_kosong() {
        let p = Pagination::default();
        assert_eq!(p.page(), 1);
        assert_eq!(p.per_page(), 20);
        assert_eq!(p.offset(), 0);
    }

    #[test]
    fn sort_hanya_dari_whitelist() {
        let allowed = ["id", "name", "price"];
        assert_eq!(sanitize_sort(Some("price"), &allowed, "id"), "price");
        // Kolom acak ditolak dan diganti default — mencegah injeksi SQL.
        assert_eq!(sanitize_sort(Some("1; DROP TABLE users"), &allowed, "id"), "id");
        assert_eq!(sanitize_sort(None, &allowed, "id"), "id");
    }

    #[test]
    fn order_hanya_asc_atau_desc() {
        assert_eq!(sanitize_order(Some("desc")), "DESC");
        assert_eq!(sanitize_order(Some("DESC")), "DESC");
        assert_eq!(sanitize_order(Some("asc")), "ASC");
        assert_eq!(sanitize_order(Some("bogus")), "ASC");
        assert_eq!(sanitize_order(None), "ASC");
    }
}

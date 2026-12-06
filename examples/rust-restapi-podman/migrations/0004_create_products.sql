-- ============================================================
-- 0004_create_products.sql
-- Harga memakai DECIMAL (bukan FLOAT) agar tidak ada galat pembulatan.
-- Stok ikut berkurang lewat tabel stock_movements (pelajaran 10).
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    category_id BIGINT UNSIGNED NOT NULL,
    name        VARCHAR(150)    NOT NULL,
    price       DECIMAL(14,2)   NOT NULL,
    -- signed supaya pemetaan ke `i64` di Rust mulus (lihat Pelajaran 6)
    stock       INT             NOT NULL DEFAULT 0,
    created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP
                            ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_products_category (category_id),
    KEY idx_products_name (name),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
        REFERENCES categories (id),
    CONSTRAINT chk_products_price CHECK (price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

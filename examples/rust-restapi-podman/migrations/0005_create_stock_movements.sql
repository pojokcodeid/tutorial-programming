-- ============================================================
-- 0005_create_stock_movements.sql
-- Setiap perubahan stok selalu meninggalkan jejak (audit trail).
-- ============================================================
CREATE TABLE IF NOT EXISTS stock_movements (
    id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id BIGINT UNSIGNED NOT NULL,
    delta      INT             NOT NULL,
    reason     VARCHAR(120)    NOT NULL,
    ref_type   VARCHAR(30)     NULL,
    ref_id     BIGINT UNSIGNED NULL,
    created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_movements_product (product_id),
    KEY idx_movements_created (created_at),
    CONSTRAINT fk_movements_product FOREIGN KEY (product_id)
        REFERENCES products (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

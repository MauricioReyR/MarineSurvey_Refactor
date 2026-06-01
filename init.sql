-- =============================================================================
-- MarineSurvey - Inicialización de Base de Datos
-- =============================================================================
-- Ejecutar: mysql -u maorey -p marinesurvey < init.sql
-- =============================================================================

-- ── Tabla: contacts ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) DEFAULT NULL,
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Tabla: feedback ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) DEFAULT NULL,
    email VARCHAR(255) DEFAULT NULL,
    service VARCHAR(100) DEFAULT NULL,
    rating TINYINT DEFAULT NULL COMMENT '1-5 stars',
    feedback TEXT NOT NULL,
    recommend TINYINT(1) DEFAULT 0 COMMENT '0=No, 1=Yes',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

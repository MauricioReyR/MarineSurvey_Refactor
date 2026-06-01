<?php
// ============================================
// Configuración de acceso a la base de datos y correo
// ============================================
// Las constantes se obtienen de variables de entorno (getenv).
// Si no están definidas, se usan los valores por defecto declarados aquí.
//
// Para producción, configura las variables de entorno via:
//   - Apache: SetEnv DB_HOST "localhost" en .htaccess o VirtualHost
//   - Hosting: Panel de administración → Variables de entorno
//   - CLI: export DB_HOST="localhost"
//
// También puedes copiar .env.example a .env y se cargará automáticamente.
// ============================================

// ──────────────────────────────────────────────
// Cargar archivo .env si existe (para desarrollo local)
// ──────────────────────────────────────────────
$envFile = __DIR__ . '/../.env';
if (file_exists($envFile)) {
    $env = parse_ini_file($envFile);
    if ($env) {
        foreach ($env as $key => $value) {
            putenv("$key=$value");
        }
    }
}

// ──────────────────────────────────────────────
// Base de Datos
// ──────────────────────────────────────────────
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_USER', getenv('DB_USER') ?: 'jsmarime_user');
define('DB_PASSWORD', getenv('DB_PASSWORD') ?: '^[KHKufpx[VR{o[S');
define('DB_NAME', getenv('DB_NAME') ?: 'jsmarime_db');

// ──────────────────────────────────────────────
// Correo SMTP (Gmail)
// ──────────────────────────────────────────────
define('EMAIL_HOST', getenv('EMAIL_HOST') ?: 'smtp.gmail.com');
define('EMAIL_USER', getenv('EMAIL_USER') ?: 'facturasmauriciorey1982@gmail.com');
define('EMAIL_PASS', getenv('EMAIL_PASS') ?: 'clwd ltqb usjk vgzb');
define('EMAIL_PORT', (int)(getenv('EMAIL_PORT') ?: 587));

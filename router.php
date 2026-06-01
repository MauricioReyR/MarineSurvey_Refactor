<?php
// router.php
// Router para el servidor PHP built-in (php -S localhost:8000 router.php)
// Replica las reglas de .htaccess para desarrollo local

$uri = $_SERVER['REQUEST_URI'];
$path = parse_url($uri, PHP_URL_PATH);

/**
 * Sirve un archivo estático con el Content-Type correcto.
 */
function serveStatic(string $filePath): bool
{
    if (!file_exists($filePath) || is_dir($filePath)) {
        return false;
    }

    $ext = pathinfo($filePath, PATHINFO_EXTENSION);
    $mimeTypes = [
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'gif' => 'image/gif',
        'ico' => 'image/x-icon',
        'svg' => 'image/svg+xml',
        'webp' => 'image/webp',
        'css' => 'text/css',
        'js'  => 'application/javascript',
        'json'=> 'application/json',
        'html'=> 'text/html',
        'txt' => 'text/plain',
        'woff'=> 'font/woff',
        'woff2'=> 'font/woff2',
        'pdf' => 'application/pdf',
    ];

    if (isset($mimeTypes[$ext])) {
        header('Content-Type: ' . $mimeTypes[$ext]);
    }

    readfile($filePath);
    return true;
}

// ── 1. API routes: /api/* -> backend/routes/api.php ──
if (str_starts_with($path, '/api/')) {
    require __DIR__ . '/backend/routes/api.php';
    return true;
}

// ── 1b. /api.php -> public/api.php -> backend/routes/api.php ──
if ($path === '/api.php') {
    require __DIR__ . '/public/api.php';
    return true;
}

// ── 2. Root path -> index.html ──
if ($path === '/' || $path === '') {
    serveStatic(__DIR__ . '/public/index.html');
    return true;
}

// ── 3. Assets: /assets/* -> /public/assets/* ──
if (str_starts_with($path, '/assets/')) {
    if (serveStatic(__DIR__ . '/public' . $path)) {
        return true;
    }
    http_response_code(404);
    echo json_encode(['error' => 'File not found']);
    return true;
}

// ── 4. Direct public/ paths ──
if (str_starts_with($path, '/public/')) {
    if (serveStatic(__DIR__ . $path)) {
        return true;
    }
    http_response_code(404);
    serveStatic(__DIR__ . '/public/404.html') || print('404 Not Found');
    return true;
}

// ── 5. Root-level files (favicon.ico, etc.) -> /public/ ──
if (serveStatic(__DIR__ . '/public' . $path)) {
    return true;
}

// ── 6. Try project root ──
if (serveStatic(__DIR__ . $path)) {
    return true;
}

// ── 7. Fallback: 404 page ──
http_response_code(404);
serveStatic(__DIR__ . '/public/404.html') || print('404 Not Found');
return true;

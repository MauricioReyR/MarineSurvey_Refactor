<?php
// ──────────────────────────────────────────────
// CORS - Orígenes permitidos
// ──────────────────────────────────────────────
$allowedOrigins = [
    'https://www.jsmarimesurvey.com',
    'https://jsmarimesurvey.com',
];

// Sobrescribir desde variable de entorno (orígenes separados por coma)
$envOrigins = getenv('CORS_ORIGINS');
if ($envOrigins) {
    $allowedOrigins = array_map('trim', explode(',', $envOrigins));
}

// Determinar el origen de la solicitud
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// En desarrollo (localhost o sin origin), permitir cualquier origen
$isLocalhost = empty($origin)
    || str_starts_with($origin, 'http://localhost')
    || str_starts_with($origin, 'http://127.0.0.1');

if ($isLocalhost) {
    header('Access-Control-Allow-Origin: *');
} elseif (in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
// Si el origen no está en la lista blanca, no se envía header CORS.
// El navegador bloqueará la solicitud automáticamente.

header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ──────────────────────────────────────────────
// Rate limiting simple por IP
// ──────────────────────────────────────────────
$rateLimitFile = sys_get_temp_dir() . '/ratelimit_' . md5($_SERVER['REMOTE_ADDR'] ?? 'unknown') . '.txt';
$rateLimitMax = 20;          // máx peticiones
$rateLimitWindow = 60;        // en ventana de 60 segundos

$rateData = ['count' => 0, 'reset' => time() + $rateLimitWindow];
if (file_exists($rateLimitFile)) {
    $saved = json_decode(file_get_contents($rateLimitFile), true);
    if ($saved && $saved['reset'] > time()) {
        $rateData = $saved;
    }
}

$rateData['count']++;
if ($rateData['count'] > $rateLimitMax) {
    http_response_code(429);
    header('Retry-After: ' . ($rateData['reset'] - time()));
    echo json_encode(['error' => 'Demasiadas solicitudes. Intenta más tarde.']);
    exit();
}

if ($rateData['count'] === 1) {
    $rateData['reset'] = time() + $rateLimitWindow;
}
file_put_contents($rateLimitFile, json_encode($rateData), LOCK_EX);

require_once __DIR__ . '/../controllers/ContactController.php';
require_once __DIR__ . '/../controllers/FeedbackController.php';

$contactController = new ContactController();
$feedbackController = new FeedbackController();

$method = $_SERVER['REQUEST_METHOD'];
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';

if ($method === 'POST') {
    if (stripos($contentType, 'application/json') !== false) {
        $request = json_decode(file_get_contents('php://input'), true) ?? [];
    } else {
        $request = $_POST;
    }
    $action = $request['action'] ?? '';
    
    // Validar CSRF en acciones que modifican datos
    if (in_array($action, ['contact', 'feedback'], true)) {
        $csrfToken = $request['csrf_token'] ?? '';
        if (!validateCsrfToken($csrfToken)) {
            http_response_code(403);
            echo json_encode(['error' => 'Token de seguridad inválido o expirado. Recarga la página e intenta nuevamente.']);
            exit();
        }
    }
    
    switch ($action) {
        case 'contact':
            $result = $contactController->handleContact($request);
            if (isset($result['status']) && $result['status'] !== 200) {
                http_response_code($result['status']);
                $response = ['error' => $result['error']];
                if (isset($result['type'])) {
                    $response['type'] = $result['type'];
                }
                echo json_encode($response);
            } else {
                echo json_encode(['success' => true, 'message' => $result['message'], 'id' => $result['id']]);
            }
            break;
        case 'feedback':
            $result = $feedbackController->handleFeedback($request);
            if (isset($result['status']) && $result['status'] !== 200) {
                http_response_code($result['status']);
                $response = ['error' => $result['error']];
                if (isset($result['type'])) {
                    $response['type'] = $result['type'];
                }
                echo json_encode($response);
            } else {
                echo json_encode(['success' => true, 'message' => $result['message'], 'id' => $result['id']]);
            }
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Acción no encontrada']);
            break;
    }
} elseif ($method === 'GET') {
    $action = $_GET['action'] ?? '';
    switch ($action) {
        case 'csrf-token':
            $token = bin2hex(random_bytes(32));
            $csrfFile = sys_get_temp_dir() . '/csrf_' . md5($_SERVER['REMOTE_ADDR'] ?? 'unknown') . '.txt';
            file_put_contents($csrfFile, json_encode([
                'token' => $token,
                'expires' => time() + 3600 // 1 hora
            ]), LOCK_EX);
            echo json_encode(['token' => $token]);
            break;
        case 'contacts':
            $result = $contactController->getContacts();
            echo json_encode($result);
            break;
        case 'feedbacks':
            $result = $feedbackController->getFeedbacks();
            echo json_encode($result);
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Acción no encontrada']);
            break;
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
}

// ──────────────────────────────────────────────
// Validación CSRF en acciones que modifican datos
// ──────────────────────────────────────────────
function validateCsrfToken(string $token): bool
{
    $csrfFile = sys_get_temp_dir() . '/csrf_' . md5($_SERVER['REMOTE_ADDR'] ?? 'unknown') . '.txt';
    if (!file_exists($csrfFile)) {
        return false;
    }
    $stored = json_decode(file_get_contents($csrfFile), true);
    if (!$stored || !isset($stored['token']) || !isset($stored['expires'])) {
        return false;
    }
    // Token expirado
    if ($stored['expires'] < time()) {
        unlink($csrfFile);
        return false;
    }
    // Comparación segura en tiempo constante
    if (!hash_equals($stored['token'], $token)) {
        return false;
    }
    // Token válido: eliminar archivo para que sea de un solo uso
    unlink($csrfFile);
    return true;
}

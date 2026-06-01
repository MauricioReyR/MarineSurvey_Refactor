# Backend de MarineSurvey

Backend PHP para el sitio web de JS Marine Survey. Gestiona la API REST, conexión a base de datos MySQL, envío de correos SMTP y sanitización de datos.

---

## Estructura

```
backend/
├── controllers/
│   ├── ContactController.php    # Lógica de contacto + email
│   └── FeedbackController.php   # Lógica de feedback + email
├── models/
│   ├── Database.php             # Singleton de conexión PDO a MySQL
│   ├── ContactModel.php         # CRUD tabla contacts
│   └── FeedbackModel.php        # CRUD tabla feedback
├── services/
│   └── MailerService.php        # Fábrica de PHPMailer configurado
├── routes/
│   └── api.php                  # Ruteo, CORS, CSRF, rate limiting
├── utils/
│   └── Sanitizer.php            # Sanitización de texto, email, teléfono
├── temp/                        # Archivos temporales (JSON exports)
├── configurations.php           # Constantes desde entorno o defaults
├── composer.json                # Dependencias (PHPMailer)
└── README.md                    # Este archivo
```

---

## Arquitectura

### Database (Singleton)

```php
$db = Database::getInstance();
```

Conexión PDO reutilizable en toda la aplicación. Configuración desde constantes definidas en `configurations.php`.

### MailerService (Factory)

```php
$mailer = MailerService::create();
```

Crea instancias de PHPMailer preconfiguradas con:
- SMTP Gmail (STARTTLS, puerto 587)
- Credenciales desde variables de entorno
- From: `EMAIL_USER` con nombre "JS Marine Survey"

### Controladores

Ambos controladores (`ContactController`, `FeedbackController`) usan:
- **Type hints** en todas las propiedades y métodos
- Validación + sanitización vía `Sanitizer`
- Mensajes de error bilingües (EN/ES) según el campo `language` del request
- PHPMailer para notificaciones por email con templates HTML

---

## API REST

### Autenticación

Todas las peticiones POST a `contact` o `feedback` requieren un token CSRF:

1. **Obtener token**: `GET /api.php?action=csrf-token` → `{"token":"abc123..."}`
2. **Enviar con token**: Incluir `csrf_token` en el body JSON de la petición POST
3. **Un solo uso**: El token se invalida después de usarlo

### Rate Limiting

- **20 peticiones por minuto** por IP
- Almacenado en archivos temporales (`sys_get_temp_dir()`)
- Respuesta HTTP 429 al exceder el límite

### Endpoints

| Método | Acción | URL | Body (JSON) |
|--------|--------|-----|-------------|
| GET | `csrf-token` | `/api.php?action=csrf-token` | — |
| POST | `contact` | `/api.php` | `{ action, csrf_token, language, name, email, phone?, subject, message }` |
| POST | `feedback` | `/api.php` | `{ action, csrf_token, language, name?, email?, service?, rating?, feedback, recommend? }` |
| GET | `contacts` | `/api.php?action=contacts` | — |
| GET | `feedbacks` | `/api.php?action=feedbacks` | — |

### Respuestas

**Éxito (200):**
```json
{ "success": true, "message": "Mensaje enviado exitosamente", "id": "1" }
```

**Error de validación (400):**
```json
{ "error": "El mensaje es requerido.", "type": "validation" }
```

**CSRF inválido (403):**
```json
{ "error": "Token de seguridad inválido o expirado." }
```

**Rate limit excedido (429):**
```json
{ "error": "Demasiadas solicitudes. Intenta más tarde." }
```

---

## CORS

Orígenes permitidos por defecto:
- `https://www.jsmarimesurvey.com`
- `https://jsmarimesurvey.com`
- `http://localhost:*` (desarrollo)

Configurable vía variable de entorno `CORS_ORIGINS` (orígenes separados por coma).

---

## Configuración

### Variables de Entorno

El archivo `configurations.php` carga automáticamente `.env` desde la raíz del proyecto si existe:

```ini
DB_HOST=localhost
DB_USER=usuario
DB_PASSWORD=contraseña
DB_NAME=marinesurvey

EMAIL_HOST=smtp.gmail.com
EMAIL_USER=correo@gmail.com
EMAIL_PASS=contraseña_de_aplicacion
EMAIL_PORT=587
```

Si no hay `.env`, usa los valores por defecto definidos en `configurations.php`.

### Producción

Configura las variables de entorno en tu hosting. Ejemplo para cPanel:
1. Ve a **Variables de entorno** en la sección de PHP
2. Agrega cada variable con su valor
3. O usa `SetEnv` en el VirtualHost de Apache

---

## Requisitos

- PHP 8.0 o superior
- Composer 2.x
- MySQL 8
- Extensiones PHP: `pdo`, `pdo_mysql`, `ctype`, `filter`, `hash`, `openssl`
- Apache con mod_rewrite (o PHP built-in + router.php para desarrollo)

---

## Desarrollo Local

```bash
# 1. Iniciar servidor con router
php -S localhost:8000 ../router.php

# 2. Inicializar BD
mysql -u usuario -p marinesurvey < ../init.sql

# 3. Probar API
curl -s 'http://localhost:8000/api.php?action=csrf-token'
```

---

## Dependencias (Composer)

- `phpmailer/phpmailer` — Envío de correos SMTP con templates HTML

---

© 2026 JS Marine Survey — MarineSurvey. Todos los derechos reservados.

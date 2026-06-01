# MarineSurvey — JS Marine Survey

Sitio web profesional para **JS Marine Survey**, empresa panameña especializada en servicios de inspección marítima (bunker survey, STS transfers, draft survey, hydrocarbon sampling, etc.). Incluye sistema de contacto, feedback de clientes y panel administrativo.

---

## Tabla de Contenidos

- [Características](#características)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Tecnologías](#tecnologías)
- [Requisitos Previos](#requisitos-previos)
- [Instalación y Configuración](#instalación-y-configuración)
  - [1. Clonar e instalar dependencias](#1-clonar-e-instalar-dependencias)
  - [2. Base de datos](#2-base-de-datos)
  - [3. Variables de entorno](#3-variables-de-entorno)
  - [4. Servidor de desarrollo](#4-servidor-de-desarrollo)
- [Seguridad](#seguridad)
- [API REST](#api-rest)
- [Ejemplos con curl](#ejemplos-con-curl)
- [Despliegue en Producción](#despliegue-en-producción)
- [Mantenimiento](#mantenimiento)
- [Autor](#autor)

---

## Características

- 🌐 Sitio web bilingüe (EN/ES) con traducciones externalizadas a JSON
- 📱 Diseño responsivo con menú hamburguesa y slider de imágenes
- 📬 Formulario de contacto con validación y envío de email vía SMTP (Gmail)
- ⭐ Formulario de feedback con calificación por estrellas
- 🔒 CSRF protection + rate limiting (20 req/min por IP)
- 🗄️ Base de datos MySQL con singleton pattern
- 📧 PHPMailer con templates HTML para notificaciones
- 🎨 Página 404 personalizada + meta tags OG para redes sociales
- 🖼️ Slider de imágenes optimizadas (lazy loading)
- 💬 Botón flotante de WhatsApp con tooltip interactivo

---

## Estructura del Proyecto

```
├── backend/
│   ├── controllers/       # ContactController, FeedbackController
│   ├── models/            # Database (singleton), ContactModel, FeedbackModel
│   ├── services/          # MailerService (PHPMailer centralizado)
│   ├── routes/            # api.php (ruteo, CORS, CSRF, rate limiting)
│   ├── utils/             # Sanitizer (sanitización de entrada)
│   ├── configurations.php # Constantes desde .env o defaults
│   ├── composer.json      # Dependencias PHP
│   └── README.md          # Documentación del backend
├── public/
│   ├── index.html         # Landing page principal
│   ├── 404.html           # Página de error personalizada
│   ├── api.php            # Entry point para la API
│   ├── assets/
│   │   ├── css/           # styles.css, responsive.css, animations.css
│   │   ├── js/            # main.js, forms.js, language.js
│   │   ├── images/        # Fotos del slider, logo, favicon
│   │   └── translations.json  # Traducciones EN/ES externalizadas
│   └── favicon.ico
├── .env.example           # Plantilla para variables de entorno
├── .htaccess              # Rewrite rules para Apache (producción)
├── router.php             # Router para PHP built-in server (desarrollo)
├── init.sql               # Script de inicialización de BD
└── README.md              # Este archivo
```

---

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| **Backend** | PHP 8.3+ |
| **Base de datos** | MySQL 8 (PDO) |
| **Frontend** | HTML5, CSS3, JavaScript vanilla |
| **Correo** | PHPMailer + Gmail SMTP (STARTTLS) |
| **Dependencias** | Composer (solo backend) |
| **Servidor (prod)** | Apache con mod_rewrite |
| **Servidor (dev)** | PHP built-in + router.php |

---

## Requisitos Previos

- PHP 8.0 o superior
- [Composer](https://getcomposer.org/)
- MySQL 8
- Apache con mod_rewrite (producción)
- Cuenta de Gmail con [contraseña de aplicación](https://myaccount.google.com/apppasswords)

---

## Instalación y Configuración

### 1. Clonar e instalar dependencias

```bash
git clone https://github.com/MauricioReyR/MarineSurvey.git
cd MarineSurvey
cd backend && composer install && cd ..
```

### 2. Base de datos

Crea la base de datos MySQL y ejecuta el script de inicialización:

```bash
mysql -u tu_usuario -p -e "CREATE DATABASE marinesurvey"
mysql -u tu_usuario -p marinesurvey < init.sql
```

Esto creará las tablas `contacts` y `feedback`.

### 3. Variables de entorno

Copia y edita el archivo de configuración:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales:

```ini
; --- Base de Datos MySQL ---
DB_HOST=localhost
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
DB_NAME=marinesurvey

; --- Correo SMTP (Gmail) ---
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASS=tu_contraseña_de_aplicacion  ; 16 caracteres, generada en Gmail
EMAIL_PORT=587
```

> ⚠️ El `.env` está en `.gitignore`. Nunca subas credenciales reales al repositorio.

### 4. Servidor de desarrollo

Para desarrollo local usa el router incluido:

```bash
php -S localhost:8000 router.php
```

Luego abre `http://localhost:8000/` en el navegador.

> El `router.php` replica las reglas de `.htaccess` de Apache, sirviendo assets desde `/public/` y ejecutando la API correctamente.

---

## Seguridad

El proyecto implementa las siguientes medidas de seguridad:

| Medida | Detalle |
|--------|---------|
| **CSRF tokens** | Token de un solo uso en cada formulario, validado en el servidor |
| **Rate limiting** | Máximo 20 peticiones por IP en ventana de 60 segundos |
| **CORS** | Solo orígenes permitidos (`jsmarimesurvey.com`, localhost) |
| **Sanitización** | `Sanitizer` limpia texto, email y teléfono antes de persistir |
| **Sin exposición de errores** | Los detalles de errores internos no se devuelven al cliente |
| **Contraseñas en entorno** | Las credenciales se leen de variables de entorno, nunca del código |

---

## API REST

### Endpoints

| Método | Acción | Descripción | Requiere CSRF |
|--------|--------|-------------|:---:|
| `GET` | `csrf-token` | Obtiene un token CSRF válido por 1 hora | ❌ |
| `POST` | `contact` | Guarda un mensaje de contacto y envía email | ✅ |
| `POST` | `feedback` | Guarda feedback y envía email de confirmación | ✅ |
| `GET` | `contacts` | Lista todos los contactos (admin) | ❌ |
| `GET` | `feedbacks` | Lista todos los feedbacks (admin) | ❌ |

### Flujo de envío de formularios

1. El frontend obtiene un token CSRF: `GET /api.php?action=csrf-token`
2. El usuario llena y envía el formulario
3. El frontend envía `POST /api.php` con `{ action, csrf_token, language, ...datos }`
4. El backend valida el token, sanitiza los datos, persiste en BD y envía email vía PHPMailer
5. Responde con `{ success, message, id }`

---

## Ejemplos con curl

### Obtener token CSRF

```bash
curl -s 'http://localhost:8000/api.php?action=csrf-token'
```

### Enviar formulario de contacto

```bash
TOKEN=$(curl -s 'http://localhost:8000/api.php?action=csrf-token' | \
  grep -o '"token":"[^"]*"' | cut -d'"' -f4)

curl -X POST 'http://localhost:8000/api.php' \
  -H 'Content-Type: application/json' \
  -d "{\"action\":\"contact\",\"csrf_token\":\"$TOKEN\",\"language\":\"es\",
    \"name\":\"Juan Pérez\",\"email\":\"juan@ejemplo.com\",
    \"phone\":\"+507 6301-9900\",\"subject\":\"Consulta\",
    \"message\":\"Hola, necesito información sobre sus servicios.\"}"
```

### Enviar feedback

```bash
TOKEN=$(curl -s 'http://localhost:8000/api.php?action=csrf-token' | \
  grep -o '"token":"[^"]*"' | cut -d'"' -f4)

curl -X POST 'http://localhost:8000/api.php' \
  -H 'Content-Type: application/json' \
  -d "{\"action\":\"feedback\",\"csrf_token\":\"$TOKEN\",\"language\":\"es\",
    \"name\":\"Ana Torres\",\"email\":\"ana@ejemplo.com\",
    \"service\":\"bunkering\",\"rating\":\"5\",
    \"feedback\":\"Excelente servicio.\",\"recommend\":true}"
```

---

## Despliegue en Producción

1. **Apache**: Asegúrate de que `mod_rewrite` esté habilitado y el `.htaccess` funcione
2. **PHP**: PHP 8+ con extensiones `pdo`, `mysqli`, `ctype`, `filter`, `hash`, `openssl`
3. **Base de datos**: Ejecuta `init.sql` en la BD de producción
4. **Variables de entorno**: Configura vía el panel de tu hosting:
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
   - `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_PORT`
5. **Composer**: Ejecuta `composer install --no-dev --optimize-autoloader` en el servidor
6. **CORS**: Verifica que los orígenes en `backend/routes/api.php` incluyan tu dominio

---

## Mantenimiento

### Actualizar traducciones

Edita `public/assets/translations.json`. Los cambios se reflejan automáticamente (cache busting vía `?v=timestamp`).

### Optimizar imágenes

Las imágenes del slider deben redimensionarse a un máximo de 1600px en su lado más largo y comprimirse con calidad 85% (JPEG) para mantener buen rendimiento.

---

## Autor

**Mauricio Rey R.** — facturasmauriciorey1982@gmail.com

---

© 2026 JS Marine Survey — MarineSurvey. Todos los derechos reservados.

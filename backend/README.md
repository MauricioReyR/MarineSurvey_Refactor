# Backend de MarineSurvey

Este directorio contiene el código fuente del backend para el proyecto MarineSurvey. Aquí se gestiona la lógica del servidor, las rutas de la API, la conexión a la base de datos y el procesamiento de datos.

## Estructura de Carpetas

- `controllers/` — Controladores que gestionan la lógica de negocio para las rutas de la API.
- `models/` — Definición de los modelos de datos utilizados por la aplicación.
- `routes/` — Definición de las rutas de la API.
- `temp/` — Carpeta temporal para archivos o datos transitorios.
- `configurations.php` — Configuración de base de datos y credenciales de correo.
- `composer.json` — Dependencias y configuración de Composer.

## Instalación

1. Navega a la carpeta `backend`:
	```bash
	cd backend
	```
2. Instala las dependencias con Composer:
	```bash
	composer install
	```

## Uso

El backend funciona como una API PHP enrutada mediante Apache con mod_rewrite.
El archivo `.htaccess` en la raíz del proyecto redirige las peticiones `/api/*` a `routes/api.php`.

## Endpoints Principales

Consulta el archivo `routes/api.php` para ver todas las rutas disponibles. Ejemplos:
- `POST /api.php` (action: `contact`) — Gestión de mensajes de contacto.
- `POST /api.php` (action: `feedback`) — Gestión de retroalimentación de usuarios.
- `GET /api.php` (action: `contacts`) — Obtiene todos los contactos.
- `GET /api.php` (action: `feedbacks`) — Obtiene todos los feedbacks.

## Requisitos
- PHP >= 8.0
- Composer >= 2.x
- Apache con mod_rewrite
- MySQL
- Extensiones PHP: PDO, mysqli, ctype, filter, hash, openssl

## Notas
- **Para desarrollo**: copia `.env.example` a `.env` en la raíz del proyecto y completa las credenciales.
- **Para producción**: configura las variables de entorno via Apache (`SetEnv` en `.htaccess` o VirtualHost) o el panel de administración de tu hosting.
- Como respaldo, puedes editar directamente `backend/configurations.php`, pero no subas credenciales reales al repositorio.
- Para más información sobre el proyecto completo, consulta el README principal en la raíz del repositorio.

---

© 2025 MarineSurvey. Todos los derechos reservados.

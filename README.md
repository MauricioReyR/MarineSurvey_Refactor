# MarineSurvey

MarineSurvey es una solución integral para la gestión de encuestas, contactos y feedback de clientes para JS Marine Survey. Permite almacenar información de clientes, gestionar retroalimentación y enviar datos por correo electrónico en formato JSON.

## Tabla de Contenidos
- [Características](#características)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Uso](#uso)
- [Endpoints Principales](#endpoints-principales)
- [Ejemplo de Uso con Postman](#ejemplo-de-uso-con-postman)
- [Autor](#autor)

## Características
- Gestión de contactos y feedback de clientes.
- Almacenamiento seguro de información.
- Envío de datos por correo electrónico en formato JSON.
- Interfaz web moderna y responsiva.

## Estructura del Proyecto

- `/backend/` — Lógica del servidor, API y procesamiento de datos (PHP).
- `/public/` — Archivos estáticos del frontend (HTML, CSS, JS, imágenes).
- `README.md` — Documentación principal del proyecto.

Consulta el archivo `backend/README.md` para detalles técnicos del backend.

## Tecnologías Utilizadas

- **Backend:** PHP
- **Base de datos:** MySQL
- **Frontend:** HTML, CSS, JavaScript
- **Correo:** PHPMailer (Gmail SMTP)
- **Dependencias:** Composer

## Requisitos Previos

1. [PHP](https://www.php.net/) (v8.0 o superior recomendado)
2. [Composer](https://getcomposer.org/)
3. Servidor web Apache con mod_rewrite habilitado
4. Acceso a una base de datos MySQL
5. Cuenta de Gmail con contraseña de aplicación generada

## Instalación

1. Clona el repositorio:
	 ```bash
	 git clone https://github.com/MauricioReyR/MarineSurvey.git
	 cd MarineSurvey
	 ```
2. Instala las dependencias del backend con Composer:
	 ```bash
	 cd backend
	 composer install
	 ```

## Configuración

### Opción 1 (recomendada) — Variables de entorno

Copia el archivo de ejemplo y completa los valores:
```bash
cp .env.example .env
# Edita .env con tus credenciales reales
```

### Opción 2 — Archivo de configuración PHP

Edita directamente `backend/configurations.php` con tus credenciales:
```php
const DB_HOST = 'localhost';
const DB_USER = 'tu_usuario';
const DB_PASSWORD = 'tu_contraseña';
const DB_NAME = 'tu_base_de_datos';

const EMAIL_HOST = 'smtp.gmail.com';
const EMAIL_USER = 'tu_correo@gmail.com';
const EMAIL_PASS = 'tu_contraseña_de_aplicación';
```

> ⚠️ **Importante**: En producción, usa siempre variables de entorno. Nunca subas credenciales reales al repositorio.

## Uso

1. Asegúrate de que Apache esté corriendo con mod_rewrite habilitado, apuntando al directorio raíz del proyecto.
2. Accede al sitio web desde tu navegador.

## Endpoints Principales

- `POST /api.php` (action: `contact`) — Guarda un contacto (JSON)
- `POST /api.php` (action: `feedback`) — Guarda feedback (JSON)
- `GET /api.php` (action: `contacts`) — Obtiene todos los contactos
- `GET /api.php` (action: `feedbacks`) — Obtiene todos los feedbacks

## Ejemplo de Uso con Postman

### Guardar contacto
Método: POST  
URL: `http://localhost/api.php`
Body (JSON):
```json
{
	"action": "contact",
	"name": "Juan Perez",
	"email": "juan@email.com",
	"phone": "123456789",
	"subject": "Consulta",
	"message": "Quiero información."
}
```

### Guardar feedback
Método: POST  
URL: `http://localhost/api.php`
Body (JSON):
```json
{
	"action": "feedback",
	"name": "Ana Torres",
	"email": "ana@email.com",
	"service": "Inspección",
	"rating": 5,
	"feedback": "Excelente servicio.",
	"recommend": true
}
```

## Autor

Mauricio Rey R.

---

© 2025 MarineSurvey. Todos los derechos reservados.

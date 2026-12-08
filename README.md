# IsaBellaSpa 💆‍♀️

Sistema web de reservas de citas para un spa. Permite a los clientes reservar servicios, y a la administradora y a los colaboradores gestionar las citas y consultar reportes de pagos.

## Tecnologías

- **Frontend:** HTML, CSS y JavaScript
- **Backend:** Node.js + Express
- **Base de datos:** MySQL

## Estructura del proyecto

```
IsaBellaSpa/
├── backend/      # Servidor Node.js (API)
├── database/     # Script SQL de la base de datos
└── frontend/     # Páginas web (el backend también las sirve)
```

## Requisitos

- [Node.js](https://nodejs.org) (versión 18 o superior)
- [MySQL](https://dev.mysql.com/downloads/) (o MariaDB)
- Git

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/f4rcy/IsaBellaSpa.git
cd IsaBellaSpa
```

### 2. Crear la base de datos

Importa el script en MySQL. Esto crea la base `spa_belleza`, las tablas y datos de prueba:

```bash
mysql -u TU_USUARIO -p < database/script_bd.sql
```

### 3. Configurar las variables de entorno

```bash
cd backend
cp .env.example .env
```

Abre el archivo `.env` y completa tus datos de MySQL:

```
DB_HOST=localhost
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
DB_NAME=spa_belleza
PORT=3000
```

### 4. Instalar dependencias y ejecutar

```bash
npm install
npm start
```

Si todo sale bien verás en la terminal: `✅ Conectado a MySQL correctamente`.

### 5. Abrir la aplicación

Entra en el navegador a: **http://localhost:3000**

## Usuarios de prueba

| Rol          | Usuario           | Contraseña |
|--------------|-------------------|------------|
| Administrador | `Valentina_Admin` | `1234`     |
| Colaborador  | `maria_g`         | `1234`     |
| Colaborador  | `laura_m`         | `1234`     |
| Colaborador  | `valentina_s`     | `1234`     |

El inicio de sesión está en `http://localhost:3000/login.html`.

## Funcionalidades

- Consulta de servicios y reserva de citas por parte de los clientes
- Panel de administración: ver citas, cambiar su estado y revisar resumen de pagos
- Panel de colaborador: ver sus propias citas y su resumen de pago
- Reportes en PDF de pagos

## Problemas frecuentes

- **`Error conectando a la base de datos`:** verifica que MySQL esté encendido y que los datos del `.env` sean correctos.
- **`Cannot find module`:** ejecuta `npm install` dentro de la carpeta `backend`.
- **El puerto 3000 está ocupado:** cambia `PORT` en el `.env`.

## Autora

Proyecto académico — IsaBellaSpa.

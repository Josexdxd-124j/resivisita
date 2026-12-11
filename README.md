# ResiVisita

Sistema web para un edificio de departamentos en alquiler: control de visitas y reservas de áreas comunes.

- **Frontend** (`proyectoweb`): React + Vite + Bootstrap + Axios
- **Backend** (`backend`): Node.js + Express + Sequelize + MySQL
- **Base de datos** (`database/database.sql`)

## Cómo ejecutarlo

1. Iniciar **MySQL** en XAMPP y ejecutar `database/database.sql` en phpMyAdmin (pestaña SQL).
2. Backend:
   ```
   cd backend
   npm install
   ```
   Copiar `.env.example` como `.env` y completar `CORREO_CLAVE` (contraseña de aplicación de Gmail, para enviar el código de recuperación).
   ```
   npm run dev
   ```
   Corre en http://localhost:3001
3. Frontend (otra terminal):
   ```
   cd proyectoweb
   npm install
   npm run dev
   ```

## Documentación de la API (Swagger)

Con el backend corriendo: http://localhost:3001/api-docs

## Usuarios de ejemplo

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@resivisita.com | Admin123! |
| Portero | portero@resivisita.com | Portero123! |
| Residente | residente@resivisita.com | Resid123! |

## Autor

José Carlos Casablanca Condori

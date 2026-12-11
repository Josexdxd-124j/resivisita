-- Base de datos de ResiVisita (MySQL / XAMPP)
-- Ejecutar completo en phpMyAdmin, pestaña SQL

CREATE DATABASE IF NOT EXISTS resivisita;
USE resivisita;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  rol VARCHAR(20) NOT NULL,
  departamento VARCHAR(10) NULL,
  cuentaCreada TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS residentes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  departamento VARCHAR(10) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(8) NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS visitas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  visitante VARCHAR(100) NOT NULL,
  documento VARCHAR(10) NOT NULL,
  departamento VARCHAR(10) NOT NULL,
  entrada DATETIME NOT NULL,
  salida DATETIME NULL
);

CREATE TABLE IF NOT EXISTS reservas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  area VARCHAR(50) NOT NULL,
  fecha DATE NOT NULL,
  residente VARCHAR(100) NOT NULL,
  correo VARCHAR(100) NULL,
  departamento VARCHAR(10) NULL,
  origen VARCHAR(20) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'activa'
);

CREATE TABLE IF NOT EXISTS bitacora (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(100) NOT NULL,
  ip VARCHAR(45) NOT NULL,
  evento VARCHAR(100) NOT NULL,
  navegador VARCHAR(100) NOT NULL,
  fecha DATETIME NOT NULL
);

-- Datos de ejemplo
-- Las contraseñas están encriptadas con bcrypt. Para ingresar usar:
--   admin@resivisita.com    / Admin123!
--   portero@resivisita.com  / Portero123!
--   residente@resivisita.com / Resid123!
INSERT INTO usuarios (nombre, correo, password, rol, departamento) VALUES
('Administrador', 'admin@resivisita.com', '$2b$10$7eL8njjpO4Uwou7z7Vyx1OValAi8x.ctsVsrLqdJF8Xj0FPTTzw36', 'administrador', NULL),
('Portero', 'portero@resivisita.com', '$2b$10$s/69zcW.0Y0Yqu4oynkiYObqj4.F.ZO8LjItPDIl692lXsKDZEPiq', 'portero', NULL),
('Residente', 'residente@resivisita.com', '$2b$10$0Hsw2CacXZWsetEaoso0AOkMLN5gJ1kdYOBQTD2tqiNNrVvtXqrTq', 'residente', '101');

INSERT INTO residentes (departamento, nombre, telefono, activo) VALUES
('101', 'María Fernández', '71234567', 1),
('102', 'Rodrigo Flores', '72345678', 1),
('201', 'Patricia Vargas', '73456789', 1),
('202', 'Eduardo Rojas', '74567890', 1),
('301', 'Sofía Torrez', '75678901', 0);

INSERT INTO visitas (visitante, documento, departamento, entrada, salida) VALUES
('Luis Mamani', '6543210', '101', '2026-10-24 19:30:00', '2026-10-24 21:10:00'),
('Ana Quispe', '7123456', '202', '2026-10-24 23:00:00', NULL);

INSERT INTO reservas (area, fecha, residente, correo, departamento, origen, estado) VALUES
('Salón de eventos', '2026-11-07', 'María Fernández', NULL, '101', 'cuenta-ejemplo', 'activa'),
('Terraza', '2026-11-14', 'Rodrigo Flores', NULL, '102', 'personal', 'activa'),
('Parrillero', '2026-11-01', 'Patricia Vargas', NULL, '201', 'personal', 'cancelada'),
('Salón de eventos', '2026-12-20', 'Eduardo Rojas', NULL, '202', 'personal', 'activa');

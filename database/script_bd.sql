-- ============================================
-- BASE DE DATOS: spa_belleza
-- SPA: IsaBellaSpa
-- ============================================

CREATE DATABASE IF NOT EXISTS spa_belleza;
USE spa_belleza;

-- ============================================
-- TABLA: administrador
-- ============================================
CREATE TABLE administrador (
    id_admin INT AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(100)
);

-- ============================================
-- TABLA: profesional (Colaboradores)
-- ============================================
CREATE TABLE profesional (
    id_prof INT PRIMARY KEY,
    nom_prof VARCHAR(100) NOT NULL,
    usuario VARCHAR(50) UNIQUE,
    password VARCHAR(255),
    email VARCHAR(100)
);

-- ============================================
-- TABLA: servicio
-- ============================================
CREATE TABLE servicio (
    id_servicio INT AUTO_INCREMENT PRIMARY KEY,
    categoria VARCHAR(50) NOT NULL,
    nombre_servicio VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    duracion_minutos INT NOT NULL
);

-- ============================================
-- TABLA: cliente
-- ============================================
CREATE TABLE cliente (
    id_cedula_clie VARCHAR(20) PRIMARY KEY,  -- ✅ CORREGIDO: Ahora es PRIMARY KEY
    nom_clie VARCHAR(100) NOT NULL,
    tel_clie VARCHAR(20) NOT NULL
);

-- ============================================
-- TABLA: cita (CON nom_clie agregado)
-- ============================================
CREATE TABLE cita (
    id_cita INT AUTO_INCREMENT PRIMARY KEY,
    num_cita INT NOT NULL UNIQUE,
    id_cedula_clie VARCHAR(20) NOT NULL,
    nom_clie VARCHAR(100) NOT NULL,           -- ✅ NUEVA COLUMNA: nombre del cliente
    id_prof INT NOT NULL,
    id_servicio INT,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    id_admin INT,
    estado VARCHAR(20) DEFAULT 'pendiente',
    FOREIGN KEY (id_cedula_clie) REFERENCES cliente(id_cedula_clie) ON DELETE CASCADE,
    FOREIGN KEY (id_prof) REFERENCES profesional(id_prof) ON DELETE CASCADE,
    FOREIGN KEY (id_servicio) REFERENCES servicio(id_servicio) ON DELETE SET NULL,
    FOREIGN KEY (id_admin) REFERENCES administrador(id_admin) ON DELETE SET NULL
);

-- ============================================
-- TRIGGER: Insertar nom_clie automáticamente
-- ============================================
DELIMITER //
CREATE TRIGGER before_insert_cita
BEFORE INSERT ON cita
FOR EACH ROW
BEGIN
    DECLARE cliente_nombre VARCHAR(100);
    
    SELECT nom_clie INTO cliente_nombre 
    FROM cliente 
    WHERE id_cedula_clie = NEW.id_cedula_clie;
    
    SET NEW.nom_clie = cliente_nombre;
END //
DELIMITER ;

-- ============================================
-- DATOS DE PRUEBA
-- ============================================

-- Administrador
INSERT INTO administrador (usuario, password, nombre) VALUES 
('Valentina_Admin', '1234', 'Admin Valentina');

-- Profesionales (Colaboradores)
INSERT INTO profesional (id_prof, nom_prof, usuario, password, email) VALUES
(001, 'María González', 'maria_g', '1234', 'maria@bellaspa.com'),
(002, 'Laura Martínez', 'laura_m', '1234', 'laura@bellaspa.com'),
(003, 'Valentina S', 'valentina_s', '1234', 'valentina@bellaspa.com');

-- Servicios (CORREGIDO: nombres duplicados)
INSERT INTO servicio (nombre_servicio, categoria, descripcion, precio, duracion_minutos) VALUES
('Manicure Tradicional', 'Manos', 'Limpieza y embellecimiento de uñas con esmalte tradicional', 15000, 45),
('Manicure Semipermanente', 'Manos', 'Esmaltado de larga duración con acabado perfecto', 30000, 60),
('Pedicure Tradicional', 'Pies', 'Limpieza y embellecimiento de uñas con esmalte tradicional', 15000, 75),
('Pedicure Semipermanente', 'Pies', 'Esmaltado de larga duración con acabado perfecto', 25000, 75),
('Limpieza Facial Sencilla', 'Faciales', 'Eliminación de impurezas y revitalización de la piel', 50000, 90),
('Limpieza Facial Premium', 'Faciales', 'Eliminación de impurezas y revitalización con extracción', 80000, 90),  -- ✅ CORREGIDO: nombre diferente
('Masaje Relajante', 'Masajes', 'Técnicas suaves para liberar estrés y tensión', 55000, 60),
('Masaje Descontracturante', 'Masajes', 'Alivio de contracturas musculares profundas', 85000, 75);

-- Clientes
INSERT INTO cliente (id_cedula_clie, nom_clie, tel_clie) VALUES
('12345678', 'Ana Pérez', '3001234567'),
('87654321', 'Luis Gómez', '3017654321'),
('111222333', 'Carmen Rosa', '3109876543'),
('444555666', 'Pedro López', '3204567890');

-- Citas de ejemplo (AHORA CON nom_clie incluido)
INSERT INTO cita (num_cita, id_cedula_clie, nom_clie, id_prof, id_servicio, fecha, hora, id_admin, estado) VALUES
(100001, '12345678', 'Ana Pérez', 001, 1, CURDATE(), '10:00:00', 1, 'completada'),
(100002, '87654321', 'Luis Gómez', 002, 5, CURDATE(), '14:30:00', 1, 'completada'),
(100003, '111222333', 'Carmen Rosa', 003, 4, CURDATE(), '11:00:00', 1, 'pendiente'),
(100004, '444555666', 'Pedro López', 003, 7, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '15:00:00', 1, 'pendiente');

-- ============================================
-- CONSULTAS DE VERIFICACIÓN
-- ============================================

-- Ver todas las citas con nombres
---SELECT id_cita, num_cita, id_cedula_clie, nom_clie, id_prof, fecha, hora, estado 
--- FROM cita;

-- Ver todas las tablas
--- SHOW TABLES;

-- Ver estructura de tabla cita
--- DESCRIBE cita;
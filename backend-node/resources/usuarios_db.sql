CREATE DATABASE IF NOT EXISTS db_usuarios_sistema;
USE db_usuarios_sistema;

CREATE TABLE usuarios (
    id CHAR(36) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    telefono VARCHAR(15),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_ultima_sesion TIMESTAMP NULL,
    activo BOOLEAN DEFAULT TRUE,
    codigo_recuperacion VARCHAR(6) NULL
);

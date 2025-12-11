CREATE TABLE mascotas (
    id CHAR(36) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raza VARCHAR(100),
    edad_anos INTEGER,
    peso_kg DECIMAL(5,2),
    color VARCHAR(50),
    propietario VARCHAR(150),
    telefono_contacto VARCHAR(15),
    usuario_registro CHAR(36),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
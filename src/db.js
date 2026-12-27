const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const archivo = path.join(__dirname, '..', 'datos.db');
const db = new sqlite3.Database(archivo);

db.serialize(() => {

    // Habilitar las claves foráneas
    db.run('PRAGMA foreign_keys = ON');

    // Creación de la tabla usuarios
    db.run(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            correo TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            rol TEXT NOT NULL DEFAULT 'usuario'
                CHECK (rol IN ('usuario', 'admin'))
        )
    `, (error) => {
        if (error) {
            console.error('Error al crear la tabla usuarios:', error.message);
        } else {
            console.log('Tabla usuarios disponible correctamente');
        }
    });

    // Creación de la tabla actividades
    db.run(`
        CREATE TABLE IF NOT EXISTS actividades (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario_id INTEGER NOT NULL,
            titulo TEXT NOT NULL CHECK (length(trim(titulo)) BETWEEN 3 AND 100),
            asignatura TEXT NOT NULL CHECK (length(trim(asignatura)) BETWEEN 2 AND 70),
            fecha_entrega TEXT NOT NULL,
            prioridad TEXT NOT NULL CHECK (prioridad IN ('Alta', 'Media', 'Baja')),
            descripcion TEXT DEFAULT '',
            completada INTEGER NOT NULL DEFAULT 0 CHECK (completada IN (0, 1)),
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        )
    `, (error) => {
        if (error) {
            console.error('Error al crear la tabla actividades:', error.message);
        } else {
            console.log('Tabla actividades disponible correctamente');
        }
    });

});

module.exports = db;
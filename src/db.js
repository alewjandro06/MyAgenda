const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Seleccionar la base de datos según el entorno
const archivo = process.env.NODE_ENV === 'test'
    ? ':memory:'
    : process.env.DB_RUTA || path.join(__dirname, '..', 'datos.db');

const db = new sqlite3.Database(archivo);

// Esperar a que la base de datos esté preparada
db.listo = new Promise((resolve, reject) => {

    db.serialize(() => {

        // Habilitar claves foráneas
        db.run('PRAGMA foreign_keys = ON', (error) => {
            if (error) reject(error);
        });

        // Crear tabla usuarios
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
            if (error) reject(error);
        });

        // Crear tabla actividades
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
            if (error) reject(error);
        });

        // Confirmar que terminó la inicialización
        db.run('SELECT 1', (error) => {
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        });

    });

});

module.exports = db;
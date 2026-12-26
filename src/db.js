const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const archivo = path.join(__dirname, '..', 'datos.db');
const db = new sqlite3.Database(archivo);

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS actividades (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL CHECK (length(trim(titulo)) BETWEEN 3 AND 100),
            asignatura TEXT NOT NULL CHECK (length(trim(asignatura)) BETWEEN 2 AND 70),
            fecha_entrega TEXT NOT NULL,
            prioridad TEXT NOT NULL CHECK (prioridad IN ('Alta', 'Media', 'Baja')),
            descripcion TEXT DEFAULT '',
            completada INTEGER NOT NULL DEFAULT 0 CHECK (completada IN (0, 1)),
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (error) => {
        if (error) {
            console.error('Error al crear la tabla:', error.message);
        } else {
            console.log('Tabla actividades disponible correctamente');
        }
    });
});

module.exports = db;
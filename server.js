const app = require('./app');
const db = require('./src/db');
const bcrypt = require('bcryptjs');

const PORT = process.env.PORT || 3000;

// Crear administrador inicial
async function crearAdminInicial() {

    const { ADMIN_CORREO, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_CORREO && !ADMIN_PASSWORD) return;

    if (!ADMIN_CORREO || !ADMIN_PASSWORD) {
        throw new Error('Configuración del administrador incompleta');
    }

    if (
        ADMIN_PASSWORD.length < 8 ||
        Buffer.byteLength(ADMIN_PASSWORD, 'utf8') > 72
    ) {
        throw new Error('Contraseña del administrador no válida');
    }

    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);

    const sql = `
        INSERT OR IGNORE INTO usuarios
        (nombre, correo, password, rol)
        VALUES ('Administrador', ?, ?, 'admin')
    `;

    await new Promise((resolve, reject) => {

        db.run(sql, [
            ADMIN_CORREO.trim().toLowerCase(),
            hash
        ], (error) => {
            if (error) reject(error);
            else resolve();
        });

    });
}

// Inicializar la aplicación
async function iniciarServidor() {

    await db.listo;
    await crearAdminInicial();

    app.listen(PORT, () => {
        console.log('Base de datos preparada correctamente');
        console.log(`Servidor en http://localhost:${PORT}`);
    });
}

iniciarServidor().catch((error) => {
    console.error('Error al iniciar MyAgenda:', error);
    process.exit(1);
});
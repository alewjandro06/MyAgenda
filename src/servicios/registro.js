const bcrypt = require('bcryptjs');
const db = require('../db');

// Generar una función de registro según el rol
function registrarUsuario(rol) {

    return async (req, res) => {

        const { nombre, correo, password } = req.body ?? {};

        // Validar los datos
        if (
            typeof nombre !== 'string' ||
            nombre.trim().length < 2 ||
            typeof correo !== 'string' ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()) ||
            typeof password !== 'string' ||
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                mensaje: 'Los datos del usuario no son válidos'
            });
        }

        const nombreUsuario = nombre.trim();
        const correoUsuario = correo.trim().toLowerCase();

        let hash;

        try {
            hash = await bcrypt.hash(password, 10);
        } catch (error) {
            return res.status(500).json({
                mensaje: 'Error al procesar la contraseña'
            });
        }

        const sql = `
            INSERT INTO usuarios (nombre, correo, password, rol)
            VALUES (?, ?, ?, ?)
        `;

        db.run(sql, [
            nombreUsuario,
            correoUsuario,
            hash,
            rol
        ], function (error) {

            if (error && error.message.includes('UNIQUE')) {
                return res.status(409).json({
                    mensaje: 'El correo ya está registrado'
                });
            }

            if (error) {
                return res.status(500).json({
                    mensaje: 'Error al registrar el usuario'
                });
            }

            res.status(201).json({
                id: this.lastID,
                nombre: nombreUsuario,
                correo: correoUsuario,
                rol
            });
        });
    };
}

module.exports = { registrarUsuario };
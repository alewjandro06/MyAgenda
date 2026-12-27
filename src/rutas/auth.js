const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const jwt = require('jsonwebtoken');
const { SECRETO } = require('../config');
const { verificarToken } = require('../middleware/auth');

const router = express.Router();

// Registrar un nuevo usuario
router.post('/registro', async (req, res) => {

    const { nombre, correo, password } = req.body ?? {};

    // Validación de los datos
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

    // Normalizar los datos
    const nombreUsuario = nombre.trim();
    const correoUsuario = correo.trim().toLowerCase();

    // Generar el hash de la contraseña
    let hash;

    try {
        hash = await bcrypt.hash(password, 10);
    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al procesar la contraseña'
        });
    }

    // Consulta SQL
    const sql = `
        INSERT INTO usuarios (nombre, correo, password)
        VALUES (?, ?, ?)
    `;

    // Registrar el usuario en SQLite
    db.run(sql, [nombreUsuario, correoUsuario, hash], function (error) {

        // Verificar si el correo ya existe
        if (error && error.message.includes('UNIQUE')) {
            return res.status(409).json({
                mensaje: 'El correo ya está registrado'
            });
        }

        // Verificar otros errores
        if (error) {
            return res.status(500).json({
                mensaje: 'Error al registrar el usuario'
            });
        }

        // Respuesta exitosa
        res.status(201).json({
            id: this.lastID,
            nombre: nombreUsuario,
            correo: correoUsuario,
            rol: 'usuario'
        });
    });
});
// Inicio de sesión
router.post('/login', (req, res) => {

    const { correo, password } = req.body ?? {};

    // Validación de las credenciales
    if (
        typeof correo !== 'string' ||
        !correo.trim() ||
        typeof password !== 'string' ||
        !password ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            mensaje: 'Correo y contraseña obligatorios o inválidos'
        });
    }

    // Normalizar el correo
    const correoUsuario = correo.trim().toLowerCase();

    // Buscar al usuario en la base de datos
    const sql = `
        SELECT id, nombre, correo, password, rol
        FROM usuarios
        WHERE correo = ?
    `;

    db.get(sql, [correoUsuario], async (error, usuario) => {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al consultar el usuario'
            });
        }

        try {

            // Comprobar la contraseña
            const valido = usuario &&
                await bcrypt.compare(password, usuario.password);

            if (!valido) {
                return res.status(401).json({
                    mensaje: 'Credenciales incorrectas'
                });
            }

            // Datos públicos del usuario
            const datos = {
                id: usuario.id,
                nombre: usuario.nombre,
                rol: usuario.rol
            };

            // Generar el token JWT
            const token = jwt.sign(datos, SECRETO, {
                expiresIn: '2h',
                algorithm: 'HS256'
            });

            // Respuesta exitosa
            res.status(200).json({
                token,
                usuario: datos
            });

        } catch (error) {
            return res.status(500).json({
                mensaje: 'Error al iniciar sesión'
            });
        }
    });
});
router.get('/perfil', verificarToken, (req, res) => {

    res.status(200).json({
        id: req.usuario.id,
        nombre: req.usuario.nombre,
        rol: req.usuario.rol
    });

});

module.exports = router;
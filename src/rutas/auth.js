const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const jwt = require('jsonwebtoken');
const { SECRETO } = require('../config');
const { verificarToken } = require('../middleware/auth');
const { registrarUsuario } = require('../servicios/registro');

const router = express.Router();

// Registrar un nuevo usuario
router.post('/registro', registrarUsuario('usuario'));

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

// Consultar el perfil del usuario autenticado
router.get('/perfil', verificarToken, (req, res) => {

    res.status(200).json({
        id: req.usuario.id,
        nombre: req.usuario.nombre,
        rol: req.usuario.rol
    });

});

module.exports = router;
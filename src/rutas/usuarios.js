const express = require('express');
const db = require('../db');
const { registrarUsuario } = require('../servicios/registro');

const {
    verificarToken,
    permitirRoles
} = require('../middleware/auth');

const router = express.Router();

// Permitir acceso únicamente al administrador
router.use(verificarToken, permitirRoles('admin'));

// Consultar todos los usuarios registrados
router.get('/', (req, res) => {

    const sql = `
        SELECT id, nombre, correo, rol
        FROM usuarios
        ORDER BY id ASC
    `;

    db.all(sql, [], (error, filas) => {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al consultar los usuarios'
            });
        }

        res.status(200).json(filas);

    });
});
router.post('/administradores', registrarUsuario('admin'));

module.exports = router;
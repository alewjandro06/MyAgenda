const express = require('express');
const db = require('../db');

// Importar los middlewares de seguridad
const {
    verificarToken,
    permitirRoles
} = require('../middleware/auth');

const router = express.Router();

// Proteger todas las rutas de actividades
router.use(verificarToken, permitirRoles('usuario', 'admin'));


// READ - Listar las actividades del usuario autenticado
router.get('/', (req, res) => {

    const sql = `
        SELECT * FROM actividades
        WHERE usuario_id = ?
        ORDER BY fecha_entrega ASC
    `;

    db.all(sql, [req.usuario.id], (error, filas) => {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al consultar las actividades'
            });
        }

        res.json(filas);
    });
});


// READ - Consultar una actividad propia por ID
router.get('/:id', (req, res) => {

    const id = Number(req.params.id);

    // Validar el ID
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de actividad no válido'
        });
    }

    const sql = `
        SELECT * FROM actividades
        WHERE id = ? AND usuario_id = ?
    `;

    db.get(sql, [id, req.usuario.id], (error, fila) => {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al consultar la actividad'
            });
        }

        if (!fila) {
            return res.status(404).json({
                mensaje: 'Actividad no encontrada'
            });
        }

        res.json(fila);
    });
});


// CREATE - Registrar una actividad
router.post('/', (req, res) => {

    const {
        titulo,
        asignatura,
        fecha_entrega,
        prioridad,
        descripcion = ''
    } = req.body ?? {};

    // Validación de los datos
    if (
        typeof titulo !== 'string' ||
        titulo.trim().length < 3 ||
        titulo.trim().length > 100 ||
        typeof asignatura !== 'string' ||
        asignatura.trim().length < 2 ||
        asignatura.trim().length > 70 ||
        typeof fecha_entrega !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha_entrega) ||
        !['Alta', 'Media', 'Baja'].includes(prioridad) ||
        typeof descripcion !== 'string' ||
        descripcion.length > 500
    ) {
        return res.status(400).json({
            mensaje: 'Los datos de la actividad no son válidos'
        });
    }

    // Validar la fecha
    const fecha = new Date(`${fecha_entrega}T00:00:00Z`);

    if (
        Number.isNaN(fecha.getTime()) ||
        fecha.toISOString().slice(0, 10) !== fecha_entrega
    ) {
        return res.status(400).json({
            mensaje: 'La fecha de entrega no es válida'
        });
    }

    // Registrar la actividad junto a su propietario
    const sql = `
        INSERT INTO actividades
        (usuario_id, titulo, asignatura, fecha_entrega, prioridad, descripcion)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const datos = [
        req.usuario.id,
        titulo.trim(),
        asignatura.trim(),
        fecha_entrega,
        prioridad,
        descripcion.trim()
    ];

    db.run(sql, datos, function (error) {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al registrar la actividad'
            });
        }

        res.status(201).json({
            id: this.lastID,
            mensaje: 'Actividad registrada correctamente'
        });
    });
});


// UPDATE - Actualizar una actividad propia
router.put('/:id', (req, res) => {

    const id = Number(req.params.id);

    // Validación del ID
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de actividad no válido'
        });
    }

    const {
        titulo,
        asignatura,
        fecha_entrega,
        prioridad,
        descripcion = ''
    } = req.body ?? {};

    // Validación de los datos
    if (
        typeof titulo !== 'string' ||
        titulo.trim().length < 3 ||
        titulo.trim().length > 100 ||
        typeof asignatura !== 'string' ||
        asignatura.trim().length < 2 ||
        asignatura.trim().length > 70 ||
        typeof fecha_entrega !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha_entrega) ||
        !['Alta', 'Media', 'Baja'].includes(prioridad) ||
        typeof descripcion !== 'string' ||
        descripcion.length > 500
    ) {
        return res.status(400).json({
            mensaje: 'Los datos de la actividad no son válidos'
        });
    }

    // Validar la fecha
    const fecha = new Date(`${fecha_entrega}T00:00:00Z`);

    if (
        Number.isNaN(fecha.getTime()) ||
        fecha.toISOString().slice(0, 10) !== fecha_entrega
    ) {
        return res.status(400).json({
            mensaje: 'La fecha de entrega no es válida'
        });
    }

    // Actualizar únicamente actividades propias
    const sql = `
        UPDATE actividades
        SET titulo = ?,
            asignatura = ?,
            fecha_entrega = ?,
            prioridad = ?,
            descripcion = ?
        WHERE id = ? AND usuario_id = ?
    `;

    const datos = [
        titulo.trim(),
        asignatura.trim(),
        fecha_entrega,
        prioridad,
        descripcion.trim(),
        id,
        req.usuario.id
    ];

    db.run(sql, datos, function (error) {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al actualizar la actividad'
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                mensaje: 'Actividad no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Actividad actualizada correctamente'
        });
    });
});


// DELETE - Eliminar una actividad propia
router.delete('/:id', (req, res) => {

    const id = Number(req.params.id);

    // Validación del ID
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de actividad no válido'
        });
    }

    // Eliminar únicamente actividades propias
    const sql = `
        DELETE FROM actividades
        WHERE id = ? AND usuario_id = ?
    `;

    db.run(sql, [id, req.usuario.id], function (error) {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al eliminar la actividad'
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                mensaje: 'Actividad no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Actividad eliminada correctamente'
        });
    });
});


// PATCH - Completar o reabrir una actividad propia
router.patch('/:id/estado', (req, res) => {

    const id = Number(req.params.id);
    const { completada } = req.body ?? {};

    // Validar el ID
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de actividad no válido'
        });
    }

    // Validar el nuevo estado
    if (completada !== 0 && completada !== 1) {
        return res.status(400).json({
            mensaje: 'El estado debe ser 0 o 1'
        });
    }

    // Actualizar el estado únicamente de actividades propias
    const sql = `
        UPDATE actividades
        SET completada = ?
        WHERE id = ? AND usuario_id = ?
    `;

    db.run(sql, [completada, id, req.usuario.id], function (error) {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al actualizar el estado'
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                mensaje: 'Actividad no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Estado actualizado correctamente',
            completada: completada
        });
    });
});


// Exportar las rutas
module.exports = router;
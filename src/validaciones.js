// Validar los datos de una actividad
function validarActividad(datos) {

    const {
        titulo,
        asignatura,
        fecha_entrega,
        prioridad,
        descripcion = ''
    } = datos ?? {};

    const errores = [];

    // Validar título
    if (
        typeof titulo !== 'string' ||
        titulo.trim().length < 3 ||
        titulo.trim().length > 100
    ) {
        errores.push('El título debe tener entre 3 y 100 caracteres');
    }

    // Validar asignatura
    if (
        typeof asignatura !== 'string' ||
        asignatura.trim().length < 2 ||
        asignatura.trim().length > 70
    ) {
        errores.push('La asignatura debe tener entre 2 y 70 caracteres');
    }

    // Validar fecha de entrega
    if (
        typeof fecha_entrega !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha_entrega)
    ) {
        errores.push('El formato de la fecha no es válido');
    } else {
        const fecha = new Date(`${fecha_entrega}T00:00:00Z`);

        if (
            Number.isNaN(fecha.getTime()) ||
            fecha.toISOString().slice(0, 10) !== fecha_entrega
        ) {
            errores.push('La fecha de entrega no es válida');
        }
    }

    // Validar prioridad
    if (!['Alta', 'Media', 'Baja'].includes(prioridad)) {
        errores.push('La prioridad no es válida');
    }

    // Validar descripción
    if (
        typeof descripcion !== 'string' ||
        descripcion.length > 500
    ) {
        errores.push('La descripción no es válida');
    }

    return errores;
}

module.exports = { validarActividad };
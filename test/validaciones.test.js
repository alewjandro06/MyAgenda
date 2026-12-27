const { validarActividad } = require('../src/validaciones');

// Actividad válida de referencia
const actividadValida = {
    titulo: 'Proyecto final',
    asignatura: 'Desarrollo Basado en Plataformas',
    fecha_entrega: '2026-12-30',
    prioridad: 'Alta',
    descripcion: 'Finalizar MyAgenda 4.0'
};

describe('validarActividad', () => {

    test('Acepta una actividad válida', () => {
        const errores = validarActividad(actividadValida);

        expect(errores).toEqual([]);
    });

    test('Rechaza un título demasiado corto', () => {
        const actividad = {
            ...actividadValida,
            titulo: 'Hi'
        };

        const errores = validarActividad(actividad);

        expect(errores).toHaveLength(1);
    });

    test('Rechaza una asignatura vacía', () => {
        const actividad = {
            ...actividadValida,
            asignatura: ''
        };

        const errores = validarActividad(actividad);

        expect(errores).toHaveLength(1);
    });

    test('Rechaza una fecha inexistente', () => {
        const actividad = {
            ...actividadValida,
            fecha_entrega: '2026-02-30'
        };

        const errores = validarActividad(actividad);

        expect(errores).toHaveLength(1);
    });

    test('Rechaza una prioridad incorrecta', () => {
        const actividad = {
            ...actividadValida,
            prioridad: 'Urgente'
        };

        const errores = validarActividad(actividad);

        expect(errores).toHaveLength(1);
    });

    test('Rechaza una descripción demasiado extensa', () => {
        const actividad = {
            ...actividadValida,
            descripcion: 'A'.repeat(501)
        };

        const errores = validarActividad(actividad);

        expect(errores).toHaveLength(1);
    });

});
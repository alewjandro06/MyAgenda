// Configurar el entorno de pruebas
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'secreto-exclusivo-para-pruebas-myagenda';

const request = require('supertest');
const app = require('../app');
const db = require('../src/db');

let tokenUsuario;
let tokenAdmin;

// Actividad de prueba
const actividadValida = {
    titulo: 'Proyecto final',
    asignatura: 'Desarrollo Basado en Plataformas',
    fecha_entrega: '2026-12-30',
    prioridad: 'Alta',
    descripcion: 'Finalizar MyAgenda 4.0'
};
beforeAll(async () => {

    // Esperar a que SQLite esté preparado
    await db.listo;

    // Registrar usuario normal
    const usuario = await request(app)
        .post('/api/auth/registro')
        .send({
            nombre: 'Estudiante',
            correo: 'usuario@test.com',
            password: 'Prueba12345'
        });

    expect(usuario.status).toBe(201);

    // Registrar administrador
    const admin = await request(app)
        .post('/api/auth/registro')
        .send({
            nombre: 'Administrador',
            correo: 'admin@test.com',
            password: 'Prueba12345'
        });

    expect(admin.status).toBe(201);

    // Asignar el rol administrador
    await new Promise((resolve, reject) => {
        db.run(
            'UPDATE usuarios SET rol = ? WHERE correo = ?',
            ['admin', 'admin@test.com'],
            (error) => {
                if (error) reject(error);
                else resolve();
            }
        );
    });

    // Iniciar sesión como usuario
    const loginUsuario = await request(app)
        .post('/api/auth/login')
        .send({
            correo: 'usuario@test.com',
            password: 'Prueba12345'
        });

    expect(loginUsuario.status).toBe(200);
    tokenUsuario = loginUsuario.body.token;

    // Iniciar sesión como administrador
    const loginAdmin = await request(app)
        .post('/api/auth/login')
        .send({
            correo: 'admin@test.com',
            password: 'Prueba12345'
        });

    expect(loginAdmin.status).toBe(200);
    tokenAdmin = loginAdmin.body.token;

}, 20000);

// Cerrar la base de datos al finalizar
afterAll((done) => {
    db.close(done);
});
describe('API REST de actividades', () => {

    test('Registra una actividad válida (201)', async () => {

        const res = await request(app)
            .post('/api/actividades')
            .set('Authorization', `Bearer ${tokenUsuario}`)
            .send(actividadValida);

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
    });

    test('Rechaza datos inválidos (400)', async () => {

        const res = await request(app)
            .post('/api/actividades')
            .set('Authorization', `Bearer ${tokenUsuario}`)
            .send({
                ...actividadValida,
                titulo: ''
            });

        expect(res.status).toBe(400);
    });

    test('Rechaza una petición sin token (401)', async () => {

        const res = await request(app)
            .post('/api/actividades')
            .send(actividadValida);

        expect(res.status).toBe(401);
    });

    test('Lista las actividades del usuario (200)', async () => {

        const res = await request(app)
            .get('/api/actividades')
            .set('Authorization', `Bearer ${tokenUsuario}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    test('Consulta una actividad inexistente (404)', async () => {

        const res = await request(app)
            .get('/api/actividades/999999')
            .set('Authorization', `Bearer ${tokenUsuario}`);

        expect(res.status).toBe(404);
    });

    test('Actualiza una actividad propia (200)', async () => {

        const creada = await request(app)
            .post('/api/actividades')
            .set('Authorization', `Bearer ${tokenUsuario}`)
            .send(actividadValida);

        expect(creada.status).toBe(201);

        const res = await request(app)
            .put(`/api/actividades/${creada.body.id}`)
            .set('Authorization', `Bearer ${tokenUsuario}`)
            .send({
                ...actividadValida,
                titulo: 'Proyecto actualizado'
            });

        expect(res.status).toBe(200);
    });

    test('Elimina una actividad propia (200)', async () => {

        const creada = await request(app)
            .post('/api/actividades')
            .set('Authorization', `Bearer ${tokenUsuario}`)
            .send(actividadValida);

        expect(creada.status).toBe(201);

        const res = await request(app)
            .delete(`/api/actividades/${creada.body.id}`)
            .set('Authorization', `Bearer ${tokenUsuario}`);

        expect(res.status).toBe(200);
    });

    test('Protege las actividades de otros usuarios (404)', async () => {

        const creada = await request(app)
            .post('/api/actividades')
            .set('Authorization', `Bearer ${tokenUsuario}`)
            .send(actividadValida);

        expect(creada.status).toBe(201);

        const res = await request(app)
            .get(`/api/actividades/${creada.body.id}`)
            .set('Authorization', `Bearer ${tokenAdmin}`);

        expect(res.status).toBe(404);
    });

});
describe('Autorización por roles', () => {

    test('Usuario sin permisos administrativos (403)', async () => {

        const res = await request(app)
            .get('/api/usuarios')
            .set('Authorization', `Bearer ${tokenUsuario}`);

        expect(res.status).toBe(403);
    });

    test('Administrador consulta los usuarios (200)', async () => {

        const res = await request(app)
            .get('/api/usuarios')
            .set('Authorization', `Bearer ${tokenAdmin}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

});
describe('Registro administrativo', () => {

    const adminNuevo = {
        nombre: 'Nuevo administrador',
        correo: 'nuevo@test.com',
        password: 'Prueba12345'
    };

    test('Rechaza la creación sin token (401)', async () => {
        const res = await request(app)
            .post('/api/usuarios/administradores')
            .send(adminNuevo);

        expect(res.status).toBe(401);
    });

    test('Rechaza la creación por un usuario normal (403)', async () => {
        const res = await request(app)
            .post('/api/usuarios/administradores')
            .set('Authorization', `Bearer ${tokenUsuario}`)
            .send(adminNuevo);

        expect(res.status).toBe(403);
    });

    test('Permite crear un administrador (201)', async () => {
        const res = await request(app)
            .post('/api/usuarios/administradores')
            .set('Authorization', `Bearer ${tokenAdmin}`)
            .send(adminNuevo);

        expect(res.status).toBe(201);
        expect(res.body.rol).toBe('admin');
        expect(res.body).not.toHaveProperty('password');
    });

    test('Impide asignar rol admin desde el registro público', async () => {
        const res = await request(app)
            .post('/api/auth/registro')
            .send({
                nombre: 'Estudiante',
                correo: 'estudiante@test.com',
                password: 'Prueba12345',
                rol: 'admin'
            });

        expect(res.status).toBe(201);
        expect(res.body.rol).toBe('usuario');
    });

});
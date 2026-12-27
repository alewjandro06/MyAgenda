// Obtener el correo desde la terminal
const correo = process.argv[2]?.trim().toLowerCase();

// Validar que se haya ingresado un correo
if (!correo) {
    console.error('Debe ingresar un correo electrónico');
    process.exit(1);
}

// Importar la conexión a SQLite
const db = require('./src/db');

// Actualizar el rol del usuario
const sql = "UPDATE usuarios SET rol = 'admin' WHERE correo = ?";

db.run(sql, [correo], function (error) {

    if (error) {
        console.error('Error al actualizar el rol:', error.message);
    } else if (this.changes === 0) {
        console.log('Correo no encontrado');
    } else {
        console.log(`Ahora ${correo} es administrador`);
    }

    db.close();

});
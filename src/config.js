// Obtener el secreto JWT desde las variables de entorno
const SECRETO = process.env.JWT_SECRET;

// Verificar que el secreto esté configurado
if (!SECRETO) {
    throw new Error('JWT_SECRET no está configurado');
}

// Exportar la configuración
module.exports = {
    SECRETO
};
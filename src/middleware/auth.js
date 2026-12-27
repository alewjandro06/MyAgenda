const jwt = require('jsonwebtoken');
const { SECRETO } = require('../config');

// Middleware de autenticación
function verificarToken(req, res, next) {

    const encabezado = req.headers.authorization || '';
    const [tipo, token, ...extras] = encabezado.trim().split(/\s+/);

    // Comprobar que exista un token
    if (
        tipo.toLowerCase() !== 'bearer' ||
        !token ||
        extras.length > 0
    ) {
        return res.status(401).json({
            mensaje: 'Debe iniciar sesión'
        });
    }

    try {

        // Verificar el token JWT
        req.usuario = jwt.verify(token, SECRETO, {
            algorithms: ['HS256']
        });

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o expirado'
        });
    }

    // Continuar con la siguiente función
    next();
}

// Middleware de autorización
function permitirRoles(...roles) {

    return (req, res, next) => {

        // Comprobar que exista un usuario autenticado
        if (!req.usuario) {
            return res.status(401).json({
                mensaje: 'Debe iniciar sesión'
            });
        }

        // Comprobar los permisos del usuario
        if (!roles.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tiene permisos'
            });
        }

        next();
    };
}

module.exports = {
    verificarToken,
    permitirRoles
};
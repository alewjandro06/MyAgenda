const express = require('express');
const path = require('path');

const rutasActividades = require('./src/rutas/actividades');
const rutasAuth = require('./src/rutas/auth');
const rutasUsuarios = require('./src/rutas/usuarios');

// Inicialización de Express
const app = express();

// Middleware para recibir datos JSON
app.use(express.json());

// Servir los archivos del frontend
app.use(express.static(path.join(__dirname, 'public')));

// Montar las rutas de la API REST
app.use('/api/actividades', rutasActividades);
app.use('/api/auth', rutasAuth);
app.use('/api/usuarios', rutasUsuarios);

// Responder en JSON a rutas de API no encontradas
app.use('/api', (req, res) => {
    res.status(404).json({
        mensaje: 'Recurso no encontrado'
    });
});

// Exportar la aplicación
module.exports = app;
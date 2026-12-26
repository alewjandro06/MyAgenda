const express = require('express');
const path = require('path');
const rutasActividades = require('./src/rutas/actividades');

// Inicialización de Express
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para recibir datos JSON
app.use(express.json());

// Servir los archivos del frontend
app.use(express.static(path.join(__dirname, 'public')));

// Montar las rutas de la API REST
app.use('/api/actividades', rutasActividades);

// Levantar el servidor
app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
});
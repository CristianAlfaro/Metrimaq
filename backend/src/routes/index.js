// src/routes/index.js
const express = require('express');
const router = express.Router();

const productosRoutes = require('./productos.routes');
const clientesRoutes = require('./clientes.routes');
const ventasRoutes = require('./ventas.routes');
const cotizacionesRoutes = require('./cotizaciones.routes');
const gastosRoutes = require('./gastos.routes');
const ordenesRoutes = require('./ordenes.routes');
const dteRoutes = require('./dte.routes');
const estadisticasRoutes = require('./estadisticas.routes');
const categoriasRoutes = require('./categorias.routes');
const auditoriaRoutes = require('./auditoria.routes');

// Rutas
router.use('/categorias', categoriasRoutes);
router.use('/auditoria', auditoriaRoutes);
router.use('/productos', productosRoutes);
router.use('/clientes', clientesRoutes);
router.use('/ventas', ventasRoutes);
router.use('/cotizaciones', cotizacionesRoutes);
router.use('/gastos', gastosRoutes);
router.use('/ordenes', ordenesRoutes);
router.use('/dte', dteRoutes);
router.use('/estadisticas', estadisticasRoutes);

module.exports = router;

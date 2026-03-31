const express = require('express');
const router = express.Router();
const cotizacionesController = require('../controllers/cotizaciones.controller');

router.get('/', cotizacionesController.obtenerCotizaciones);
router.get('/:id', cotizacionesController.obtenerCotizacion);
router.post('/', cotizacionesController.crearCotizacion);
router.put('/:id', cotizacionesController.actualizarCotizacion);
router.post('/:id/convertir', cotizacionesController.convertirAVenta);

module.exports = router;

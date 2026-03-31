const express = require('express');
const router = express.Router();
const gastosController = require('../controllers/gastos.controller');

router.get('/', gastosController.obtenerGastos);
router.post('/', gastosController.crearGasto);

router.get('/recurrentes', gastosController.obtenerGastosRecurrentes);
router.post('/recurrentes', gastosController.crearGastoRecurrente);
router.put('/recurrentes/:id', gastosController.actualizarGastoRecurrente);
router.post('/recurrentes/ejecutar', gastosController.ejecutarGastosRecurrentes);

module.exports = router;

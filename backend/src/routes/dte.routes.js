const express = require('express');
const router = express.Router();
const dteController = require('../controllers/dte.controller');

router.get('/', dteController.obtenerDTEs);
router.get('/:id', dteController.obtenerDTE);
router.post('/generar', dteController.generarDTE);
router.post('/firmar/:id', dteController.firmarDTEController);
router.post('/transmitir/:id', dteController.transmitirDTEController);

module.exports = router;

// src/routes/auditoria.routes.js
const express = require('express');
const router = express.Router();
const { obtenerAuditoria } = require('../controllers/auditoria.controller');

router.get('/', obtenerAuditoria);

module.exports = router;

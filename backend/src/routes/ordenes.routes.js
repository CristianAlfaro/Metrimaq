const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  res.json({ success: true, data: [], message: 'Órdenes - Pendiente implementación' });
});

module.exports = router;

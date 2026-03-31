// src/routes/productos.routes.js
const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productos.controller');

// GET /api/productos - Obtener todos los productos
router.get('/', productosController.obtenerProductos);

// GET /api/productos/:id - Obtener un producto por ID
router.get('/:id', productosController.obtenerProducto);

// POST /api/productos - Crear nuevo producto
router.post('/', productosController.crearProducto);

// PUT /api/productos/:id - Actualizar producto
router.put('/:id', productosController.actualizarProducto);

// DELETE /api/productos/:id - Eliminar producto
router.delete('/:id', productosController.eliminarProducto);

// GET /api/productos/bajo-stock - Productos con bajo stock
router.get('/filtros/bajo-stock', productosController.productosBajoStock);

module.exports = router;

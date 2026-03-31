// src/controllers/categorias.controller.js
const prisma = require('../config/database');

const obtenerCategorias = async (req, res, next) => {
  try {
    const categorias = await prisma.categoria.findMany({
      orderBy: { nombre: 'asc' }
    });
    res.json({ success: true, data: categorias });
  } catch (error) {
    next(error);
  }
};

const crearCategoria = async (req, res, next) => {
  try {
    const { nombre } = req.body;
    if (!nombre) {
      return res.status(400).json({ success: false, error: 'El nombre es requerido' });
    }
    const categoria = await prisma.categoria.create({ data: { nombre: nombre.trim() } });
    res.status(201).json({ success: true, data: categoria });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, error: 'Ya existe una categoría con ese nombre' });
    }
    next(error);
  }
};

module.exports = { obtenerCategorias, crearCategoria };

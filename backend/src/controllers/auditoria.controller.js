// src/controllers/auditoria.controller.js
const prisma = require('../config/database');

const obtenerAuditoria = async (req, res, next) => {
  try {
    const { tipo, accion, fechaInicio, fechaFin, entidad } = req.query;

    const where = {};
    if (tipo) where.tipo = tipo;
    if (accion) where.accion = accion;
    if (entidad) where.entidad = entidad;
    if (fechaInicio && fechaFin) {
      where.fecha = {
        gte: new Date(fechaInicio),
        lte: new Date(fechaFin)
      };
    }

    const registros = await prisma.auditoria.findMany({
      where,
      orderBy: { fecha: 'desc' },
      take: 500
    });

    res.json({
      success: true,
      data: registros,
      total: registros.length
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { obtenerAuditoria };

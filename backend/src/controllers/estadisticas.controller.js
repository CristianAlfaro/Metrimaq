// src/controllers/estadisticas.controller.js
const prisma = require('../config/database');

const getDashboard = async (req, res, next) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const mañana = new Date(hoy);
    mañana.setDate(mañana.getDate() + 1);

    // Contar productos activos
    const totalProductos = await prisma.producto.count({
      where: { activo: true }
    });

    // Contar clientes activos
    const totalClientes = await prisma.cliente.count({
      where: { activo: true }
    });

    // Ventas de hoy
    const ventasHoy = await prisma.venta.count({
      where: {
        fecha: {
          gte: hoy,
          lt: mañana
        }
      }
    });

    // Ingresos totales de hoy
    const ventasHoyData = await prisma.venta.findMany({
      where: {
        fecha: {
          gte: hoy,
          lt: mañana
        }
      },
      select: {
        total: true
      }
    });

    const ingresosHoy = ventasHoyData.reduce((sum, v) => sum + parseFloat(v.total), 0);

    // Productos con bajo stock
    const productosBajoStock = await prisma.producto.count({
      where: {
        activo: true,
        stock: {
          lte: prisma.producto.fields.stockMinimo
        }
      }
    });

    // Últimas 5 ventas
    const ultimasVentas = await prisma.venta.findMany({
      take: 5,
      orderBy: { fecha: 'desc' },
      include: {
        cliente: {
          select: {
            nombre: true
          }
        }
      }
    });

    // Productos más vendidos (últimos 30 días)
    const hace30Dias = new Date();
    hace30Dias.setDate(hace30Dias.getDate() - 30);

    const ventasDetalles = await prisma.ventaDetalle.findMany({
      where: {
        venta: {
          fecha: {
            gte: hace30Dias
          }
        }
      },
      include: {
        producto: {
          select: {
            nombre: true
          }
        }
      }
    });

    const productosMasVendidos = {};
    ventasDetalles.forEach(detalle => {
      const nombre = detalle.producto.nombre;
      if (!productosMasVendidos[nombre]) {
        productosMasVendidos[nombre] = 0;
      }
      productosMasVendidos[nombre] += detalle.cantidad;
    });

    const topProductos = Object.entries(productosMasVendidos)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([nombre, cantidad]) => ({ nombre, cantidad }));

    res.json({
      success: true,
      data: {
        productos: totalProductos,
        clientes: totalClientes,
        ventasHoy,
        ingresos: ingresosHoy,
        productosBajoStock,
        ultimasVentas,
        topProductos
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard
};

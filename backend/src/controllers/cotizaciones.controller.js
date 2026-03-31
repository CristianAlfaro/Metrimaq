// src/controllers/cotizaciones.controller.js
const prisma = require('../config/database');
const { registrar } = require('../utils/auditoria');

const obtenerCotizaciones = async (req, res, next) => {
  try {
    const cotizaciones = await prisma.cotizacion.findMany({
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true
          }
        }
      },
      orderBy: { fecha: 'desc' }
    });

    res.json({
      success: true,
      data: cotizaciones,
      total: cotizaciones.length
    });
  } catch (error) {
    next(error);
  }
};

const obtenerCotizacion = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cotizacion = await prisma.cotizacion.findUnique({
      where: { id },
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true
          }
        },
        venta: true
      }
    });

    if (!cotizacion) {
      return res.status(404).json({
        success: false,
        error: 'Cotización no encontrada'
      });
    }

    res.json({
      success: true,
      data: cotizacion
    });
  } catch (error) {
    next(error);
  }
};

const crearCotizacion = async (req, res, next) => {
  try {
    const { clienteId, items, validezDias, notas } = req.body;

    if (!clienteId || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Cliente y productos son requeridos'
      });
    }

    // Generar ID
    const ultimaCotizacion = await prisma.cotizacion.findFirst({
      orderBy: { id: 'desc' }
    });

    let nuevoNumero = 1;
    if (ultimaCotizacion) {
      const numeroActual = parseInt(ultimaCotizacion.id.replace('COT', ''));
      nuevoNumero = numeroActual + 1;
    }
    const nuevoId = 'COT' + nuevoNumero.toString().padStart(4, '0');

    // Calcular totales
    let subtotal = 0;
    const detallesCotizacion = [];

    for (const item of items) {
      const cantidad = parseInt(item.cantidad);
      const precioUnitario = parseFloat(item.precioUnitario);

      const producto = await prisma.producto.findUnique({
        where: { id: item.productoId }
      });

      if (!producto) {
        return res.status(404).json({
          success: false,
          error: `Producto ${item.productoId} no encontrado`
        });
      }

      const subtotalItem = cantidad * precioUnitario;
      subtotal += subtotalItem;

      detallesCotizacion.push({
        productoId: item.productoId,
        cantidad,
        precioUnitario,
        subtotal: subtotalItem,
        descripcion: item.descripcion || null
      });
    }

    const iva = subtotal * 0.13;
    const total = subtotal + iva;

    const cotizacion = await prisma.cotizacion.create({
      data: {
        id: nuevoId,
        clienteId,
        subtotal,
        iva,
        total,
        validezDias: validezDias || 30,
        notas,
        detalles: {
          create: detallesCotizacion
        }
      },
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true
          }
        }
      }
    });

    await registrar({
      tipo: 'COTIZACION',
      accion: 'CREACION',
      entidad: 'Cotizacion',
      entidadId: nuevoId,
      descripcion: `Cotización creada para cliente ${clienteId}`,
      referencia: nuevoId,
      monto: total
    });

    res.status(201).json({
      success: true,
      data: cotizacion,
      message: 'Cotización creada exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

const actualizarCotizacion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado, notas } = req.body;

    const cotizacion = await prisma.cotizacion.update({
      where: { id },
      data: { estado, notas },
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: cotizacion,
      message: 'Cotización actualizada exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

const convertirAVenta = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cotizacion = await prisma.cotizacion.findUnique({
      where: { id },
      include: { detalles: true }
    });

    if (!cotizacion) {
      return res.status(404).json({
        success: false,
        error: 'Cotización no encontrada'
      });
    }

    if (cotizacion.estado === 'Convertida') {
      return res.status(400).json({
        success: false,
        error: 'Esta cotización ya fue convertida a venta'
      });
    }

    // Generar ID de venta
    const ultimaVenta = await prisma.venta.findFirst({
      orderBy: { id: 'desc' }
    });

    let nuevoNumero = 1;
    if (ultimaVenta) {
      const numeroActual = parseInt(ultimaVenta.id.replace('VEN', ''));
      nuevoNumero = numeroActual + 1;
    }
    const nuevoIdVenta = 'VEN' + nuevoNumero.toString().padStart(4, '0');

    const detallesVenta = cotizacion.detalles.map(d => ({
      productoId: d.productoId,
      cantidad: d.cantidad,
      precioUnitario: d.precioUnitario,
      subtotal: d.subtotal
    }));

    const venta = await prisma.venta.create({
      data: {
        id: nuevoIdVenta,
        clienteId: cotizacion.clienteId,
        subtotal: cotizacion.subtotal,
        iva: cotizacion.iva,
        total: cotizacion.total,
        origen: 'COTIZACION',
        cotizacionId: id,
        detalles: { create: detallesVenta }
      },
      include: {
        cliente: true,
        detalles: { include: { producto: true } }
      }
    });

    // Actualizar stock
    for (const detalle of cotizacion.detalles) {
      await prisma.producto.update({
        where: { id: detalle.productoId },
        data: { stock: { decrement: detalle.cantidad } }
      });

      await prisma.movimientoInventario.create({
        data: {
          productoId: detalle.productoId,
          tipo: 'SALIDA',
          cantidad: detalle.cantidad,
          motivo: 'VENTA_DESDE_COTIZACION',
          referencia: nuevoIdVenta
        }
      });
    }

    await prisma.cotizacion.update({
      where: { id },
      data: { estado: 'Convertida' }
    });

    for (const detalle of cotizacion.detalles) {
      await registrar({
        tipo: 'INVENTARIO',
        accion: 'SALIDA',
        entidad: 'Producto',
        entidadId: detalle.productoId,
        descripcion: `Salida de inventario por venta desde cotización`,
        referencia: nuevoIdVenta,
        cantidad: detalle.cantidad,
        monto: parseFloat(detalle.subtotal)
      });
    }

    await registrar({
      tipo: 'VENTA',
      accion: 'CREACION',
      entidad: 'Venta',
      entidadId: nuevoIdVenta,
      descripcion: `Venta creada desde cotización ${id}`,
      referencia: id,
      monto: parseFloat(cotizacion.total)
    });

    res.status(201).json({
      success: true,
      data: venta,
      message: 'Cotización convertida a venta exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerCotizaciones,
  obtenerCotizacion,
  crearCotizacion,
  actualizarCotizacion,
  convertirAVenta
};

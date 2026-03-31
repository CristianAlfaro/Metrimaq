// src/controllers/ventas.controller.js
const prisma = require('../config/database');
const { registrar } = require('../utils/auditoria');

const obtenerVentas = async (req, res, next) => {
  try {
    const ventas = await prisma.venta.findMany({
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
      data: ventas,
      total: ventas.length
    });
  } catch (error) {
    next(error);
  }
};

const obtenerVenta = async (req, res, next) => {
  try {
    const { id } = req.params;

    const venta = await prisma.venta.findUnique({
      where: { id },
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true
          }
        },
        cotizacion: true,
        dtes: true
      }
    });

    if (!venta) {
      return res.status(404).json({
        success: false,
        error: 'Venta no encontrada'
      });
    }

    res.json({
      success: true,
      data: venta
    });
  } catch (error) {
    next(error);
  }
};

const crearVenta = async (req, res, next) => {
  try {
    const { clienteId, items, origen, cotizacionId } = req.body;

    if (!clienteId || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Cliente y productos son requeridos'
      });
    }

    // Generar ID
    const ultimaVenta = await prisma.venta.findFirst({
      orderBy: { id: 'desc' }
    });

    let nuevoNumero = 1;
    if (ultimaVenta) {
      const numeroActual = parseInt(ultimaVenta.id.replace('VEN', ''));
      nuevoNumero = numeroActual + 1;
    }
    const nuevoId = 'VEN' + nuevoNumero.toString().padStart(4, '0');

    // Calcular totales
    let subtotal = 0;
    const detallesVenta = [];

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

      if (producto.stock < cantidad) {
        return res.status(400).json({
          success: false,
          error: `Stock insuficiente para ${producto.nombre}`
        });
      }

      const subtotalItem = cantidad * precioUnitario;
      subtotal += subtotalItem;

      detallesVenta.push({
        productoId: item.productoId,
        cantidad,
        precioUnitario,
        subtotal: subtotalItem
      });
    }

    const iva = subtotal * 0.13;
    const total = subtotal + iva;

    // Crear venta y detalles
    const venta = await prisma.venta.create({
      data: {
        id: nuevoId,
        clienteId,
        subtotal,
        iva,
        total,
        origen: origen || 'DIRECTA',
        cotizacionId,
        detalles: {
          create: detallesVenta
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

    // Actualizar stock y crear movimientos
    for (const item of items) {
      await prisma.producto.update({
        where: { id: item.productoId },
        data: {
          stock: {
            decrement: item.cantidad
          }
        }
      });

      await prisma.movimientoInventario.create({
        data: {
          productoId: item.productoId,
          tipo: 'SALIDA',
          cantidad: item.cantidad,
          motivo: 'VENTA',
          referencia: nuevoId
        }
      });

      const prod = detallesVenta.find(d => d.productoId === item.productoId);
      await registrar({
        tipo: 'INVENTARIO',
        accion: 'SALIDA',
        entidad: 'Producto',
        entidadId: item.productoId,
        descripcion: `Salida de inventario por venta`,
        referencia: nuevoId,
        cantidad: parseInt(item.cantidad),
        monto: prod ? prod.subtotal : null
      });
    }

    await registrar({
      tipo: 'VENTA',
      accion: 'CREACION',
      entidad: 'Venta',
      entidadId: nuevoId,
      descripcion: `Venta creada — ${detallesVenta.length} producto(s)`,
      referencia: nuevoId,
      monto: total
    });

    // Si viene de cotización, actualizar estado
    if (cotizacionId) {
      await prisma.cotizacion.update({
        where: { id: cotizacionId },
        data: { estado: 'Convertida' }
      });
    }

    res.status(201).json({
      success: true,
      data: venta,
      message: 'Venta creada exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerVentas,
  obtenerVenta,
  crearVenta
};

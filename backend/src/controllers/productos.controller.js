// src/controllers/productos.controller.js
const prisma = require('../config/database');
const { registrar } = require('../utils/auditoria');

/**
 * Obtener todos los productos
 */
const obtenerProductos = async (req, res, next) => {
  try {
    const productos = await prisma.producto.findMany({
      include: {
        categoria: true,
        proveedor: true
      },
      orderBy: {
        nombre: 'asc'
      }
    });

    res.json({
      success: true,
      data: productos,
      total: productos.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener un producto por ID
 */
const obtenerProducto = async (req, res, next) => {
  try {
    const { id } = req.params;

    const producto = await prisma.producto.findUnique({
      where: { id },
      include: {
        categoria: true,
        proveedor: true,
        movimientos: {
          orderBy: { fecha: 'desc' },
          take: 10
        }
      }
    });

    if (!producto) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado'
      });
    }

    res.json({
      success: true,
      data: producto
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Crear nuevo producto
 */
const crearProducto = async (req, res, next) => {
  try {
    const {
      nombre,
      descripcion,
      categoriaId,
      proveedorId,
      stock,
      stockMinimo,
      precioCompra,
      precioVenta,
      margen
    } = req.body;

    // Validaciones
    if (!nombre || !categoriaId || !precioCompra || !precioVenta) {
      return res.status(400).json({
        success: false,
        error: 'Faltan campos requeridos: nombre, categoría, precio de compra, precio de venta'
      });
    }

    // Generar ID
    const ultimoProducto = await prisma.producto.findFirst({
      orderBy: { id: 'desc' }
    });

    let nuevoNumero = 1;
    if (ultimoProducto) {
      const numeroActual = parseInt(ultimoProducto.id.replace('PROD', ''));
      nuevoNumero = numeroActual + 1;
    }
    const nuevoId = 'PROD' + nuevoNumero.toString().padStart(4, '0');

    // Crear producto
    const producto = await prisma.producto.create({
      data: {
        id: nuevoId,
        nombre,
        descripcion,
        categoriaId,
        proveedorId,
        stock: parseInt(stock) || 0,
        stockMinimo: parseInt(stockMinimo) || 0,
        precioCompra: parseFloat(precioCompra),
        precioVenta: parseFloat(precioVenta),
        margen: parseFloat(margen) || 0
      },
      include: {
        categoria: true,
        proveedor: true
      }
    });

    await registrar({
      tipo: 'INVENTARIO',
      accion: 'CREACION',
      entidad: 'Producto',
      entidadId: nuevoId,
      descripcion: `Producto creado: ${nombre}`,
      cantidad: parseInt(stock) || 0,
      monto: parseFloat(precioVenta)
    });

    res.status(201).json({
      success: true,
      data: producto,
      message: 'Producto creado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Actualizar producto
 */
const actualizarProducto = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    // Verificar que existe
    const productoExiste = await prisma.producto.findUnique({
      where: { id }
    });

    if (!productoExiste) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado'
      });
    }

    // Actualizar
    const producto = await prisma.producto.update({
      where: { id },
      data: {
        ...datos,
        stock:        datos.stock        != null ? parseInt(datos.stock)           : undefined,
        stockMinimo:  datos.stockMinimo  != null ? parseInt(datos.stockMinimo)     : undefined,
        precioCompra: datos.precioCompra != null ? parseFloat(datos.precioCompra)  : undefined,
        precioVenta:  datos.precioVenta  != null ? parseFloat(datos.precioVenta)   : undefined,
        margen:       datos.margen       != null ? parseFloat(datos.margen)        : undefined
      },
      include: {
        categoria: true,
        proveedor: true
      }
    });

    await registrar({
      tipo: 'INVENTARIO',
      accion: 'ACTUALIZACION',
      entidad: 'Producto',
      entidadId: id,
      descripcion: `Producto actualizado: ${productoExiste.nombre}`
    });

    res.json({
      success: true,
      data: producto,
      message: 'Producto actualizado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Eliminar producto
 */
const eliminarProducto = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verificar que existe
    const producto = await prisma.producto.findUnique({
      where: { id }
    });

    if (!producto) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado'
      });
    }

    // Marcar como inactivo en lugar de eliminar
    await prisma.producto.update({
      where: { id },
      data: { activo: false }
    });

    await registrar({
      tipo: 'INVENTARIO',
      accion: 'ELIMINACION',
      entidad: 'Producto',
      entidadId: id,
      descripcion: `Producto desactivado: ${producto.nombre}`
    });

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener productos con bajo stock
 */
const productosBajoStock = async (req, res, next) => {
  try {
    const productos = await prisma.producto.findMany({
      where: {
        stock: {
          lte: prisma.producto.fields.stockMinimo
        },
        activo: true
      },
      include: {
        categoria: true,
        proveedor: true
      },
      orderBy: {
        stock: 'asc'
      }
    });

    res.json({
      success: true,
      data: productos,
      total: productos.length
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  productosBajoStock
};

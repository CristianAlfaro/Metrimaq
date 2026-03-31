// src/controllers/clientes.controller.js
const prisma = require('../config/database');
const { registrar } = require('../utils/auditoria');

const obtenerClientes = async (req, res, next) => {
  try {
    const clientes = await prisma.cliente.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' }
    });

    res.json({
      success: true,
      data: clientes,
      total: clientes.length
    });
  } catch (error) {
    next(error);
  }
};

const obtenerCliente = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cliente = await prisma.cliente.findUnique({
      where: { id },
      include: {
        ventas: {
          orderBy: { fecha: 'desc' },
          take: 10
        },
        cotizaciones: {
          orderBy: { fecha: 'desc' },
          take: 10
        }
      }
    });

    if (!cliente) {
      return res.status(404).json({
        success: false,
        error: 'Cliente no encontrado'
      });
    }

    res.json({
      success: true,
      data: cliente
    });
  } catch (error) {
    next(error);
  }
};

const crearCliente = async (req, res, next) => {
  try {
    const { nombre, tipoDoc, numDoc, nrc, email, telefono, direccion, departamento, municipio } = req.body;

    if (!nombre) {
      return res.status(400).json({
        success: false,
        error: 'El nombre es requerido'
      });
    }

    // Generar ID
    const ultimoCliente = await prisma.cliente.findFirst({
      orderBy: { id: 'desc' }
    });

    let nuevoNumero = 1;
    if (ultimoCliente) {
      const numeroActual = parseInt(ultimoCliente.id.replace('CLI', ''));
      nuevoNumero = numeroActual + 1;
    }
    const nuevoId = 'CLI' + nuevoNumero.toString().padStart(4, '0');

    const cliente = await prisma.cliente.create({
      data: {
        id: nuevoId,
        nombre,
        tipoDoc,
        numDoc,
        nrc,
        email,
        telefono,
        direccion,
        departamento,
        municipio
      }
    });

    await registrar({
      tipo: 'CLIENTE',
      accion: 'CREACION',
      entidad: 'Cliente',
      entidadId: nuevoId,
      descripcion: `Cliente creado: ${nombre}`
    });

    res.status(201).json({
      success: true,
      data: cliente,
      message: 'Cliente creado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

const actualizarCliente = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const clienteExiste = await prisma.cliente.findUnique({
      where: { id }
    });

    if (!clienteExiste) {
      return res.status(404).json({
        success: false,
        error: 'Cliente no encontrado'
      });
    }

    const cliente = await prisma.cliente.update({
      where: { id },
      data: datos
    });

    await registrar({
      tipo: 'CLIENTE',
      accion: 'ACTUALIZACION',
      entidad: 'Cliente',
      entidadId: id,
      descripcion: `Cliente actualizado: ${clienteExiste.nombre}`
    });

    res.json({
      success: true,
      data: cliente,
      message: 'Cliente actualizado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

const eliminarCliente = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.cliente.update({
      where: { id },
      data: { activo: false }
    });

    await registrar({
      tipo: 'CLIENTE',
      accion: 'ELIMINACION',
      entidad: 'Cliente',
      entidadId: id,
      descripcion: `Cliente desactivado`
    });

    res.json({
      success: true,
      message: 'Cliente eliminado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerClientes,
  obtenerCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente
};

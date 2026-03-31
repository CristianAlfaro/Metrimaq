// src/controllers/dte.controller.js
const prisma = require('../config/database');
const { generarJSONDTE, firmarDTE, transmitirDTE } = require('../services/dte.service');

/**
 * Obtener configuración DTE desde BD
 */
async function obtenerConfiguracionDTE() {
  const configs = await prisma.configuracion.findMany({
    where: {
      clave: {
        in: [
          'DTE_NIT', 'DTE_NRC', 'DTE_NOMBRE_EMPRESA', 'DTE_NOMBRE_COMERCIAL',
          'DTE_ACTIVIDAD_CODIGO', 'DTE_ACTIVIDAD_DESC', 'DTE_TIPO_ESTABLECIMIENTO',
          'DTE_DEPARTAMENTO', 'DTE_MUNICIPIO', 'DTE_DIRECCION',
          'DTE_TELEFONO', 'DTE_EMAIL', 'DTE_CODIGO_ESTABLECIMIENTO',
          'DTE_AMBIENTE', 'DTE_URL_FIRMADOR', 'DTE_URL_MH', 'DTE_TOKEN_MH'
        ]
      }
    }
  });

  const config = {};
  configs.forEach(c => {
    const key = c.clave.replace('DTE_', '').toLowerCase();
    config[key] = c.valor;
  });

  return config;
}

const obtenerDTEs = async (req, res, next) => {
  try {
    const dtes = await prisma.dTE.findMany({
      include: {
        cliente: {
          select: {
            nombre: true
          }
        },
        venta: {
          select: {
            id: true,
            total: true
          }
        }
      },
      orderBy: { fechaEmision: 'desc' }
    });

    res.json({
      success: true,
      data: dtes,
      total: dtes.length
    });
  } catch (error) {
    next(error);
  }
};

const obtenerDTE = async (req, res, next) => {
  try {
    const { id } = req.params;

    const dte = await prisma.dTE.findUnique({
      where: { id },
      include: {
        cliente: true,
        venta: {
          include: {
            detalles: {
              include: {
                producto: true
              }
            }
          }
        }
      }
    });

    if (!dte) {
      return res.status(404).json({
        success: false,
        error: 'DTE no encontrado'
      });
    }

    res.json({
      success: true,
      data: dte
    });
  } catch (error) {
    next(error);
  }
};

const generarDTE = async (req, res, next) => {
  try {
    const { ventaId } = req.body;

    if (!ventaId) {
      return res.status(400).json({
        success: false,
        error: 'ID de venta es requerido'
      });
    }

    // Obtener venta con detalles
    const venta = await prisma.venta.findUnique({
      where: { id: ventaId },
      include: {
        cliente: true,
        detalles: {
          include: {
            producto: true
          }
        }
      }
    });

    if (!venta) {
      return res.status(404).json({
        success: false,
        error: 'Venta no encontrada'
      });
    }

    // Verificar si ya tiene DTE
    const dteExistente = await prisma.dTE.findFirst({
      where: { ventaId }
    });

    if (dteExistente) {
      return res.status(400).json({
        success: false,
        error: 'Esta venta ya tiene un DTE generado'
      });
    }

    // Obtener configuración
    const config = await obtenerConfiguracionDTE();

    // Generar JSON del DTE
    const { dte, numeroControl, codigoGeneracion } = generarJSONDTE(
      venta,
      venta.cliente,
      config
    );

    const fecha = new Date();

    // Guardar DTE en BD
    const nuevoDTE = await prisma.dTE.create({
      data: {
        tipoDocumento: "01",
        numeroControl,
        codigoGeneracion,
        fechaEmision: fecha,
        horaEmision: fecha.toTimeString().split(' ')[0],
        ventaId,
        clienteId: venta.clienteId,
        total: venta.total,
        jsonOriginal: JSON.stringify(dte),
        estado: 'Borrador'
      },
      include: {
        cliente: true,
        venta: true
      }
    });

    res.status(201).json({
      success: true,
      data: nuevoDTE,
      message: 'DTE generado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

const firmarDTEController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const dte = await prisma.dTE.findUnique({
      where: { id }
    });

    if (!dte) {
      return res.status(404).json({
        success: false,
        error: 'DTE no encontrado'
      });
    }

    if (dte.estado !== 'Borrador') {
      return res.status(400).json({
        success: false,
        error: 'Solo se pueden firmar DTEs en estado Borrador'
      });
    }

    // Obtener configuración
    const config = await obtenerConfiguracionDTE();

    // Firmar DTE
    const resultado = await firmarDTE(JSON.parse(dte.jsonOriginal), config);

    // Actualizar DTE
    const dteActualizado = await prisma.dTE.update({
      where: { id },
      data: {
        jsonFirmado: JSON.stringify(resultado.body),
        estado: 'Firmado'
      }
    });

    res.json({
      success: true,
      data: dteActualizado,
      message: 'DTE firmado exitosamente'
    });
  } catch (error) {
    // Actualizar con error
    await prisma.dTE.update({
      where: { id: req.params.id },
      data: {
        estado: 'Error',
        mensajeError: error.message
      }
    });

    next(error);
  }
};

const transmitirDTEController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const dte = await prisma.dTE.findUnique({
      where: { id }
    });

    if (!dte) {
      return res.status(404).json({
        success: false,
        error: 'DTE no encontrado'
      });
    }

    if (dte.estado !== 'Firmado') {
      return res.status(400).json({
        success: false,
        error: 'Solo se pueden transmitir DTEs firmados'
      });
    }

    // Obtener configuración
    const config = await obtenerConfiguracionDTE();

    // Transmitir al MH
    const resultado = await transmitirDTE(JSON.parse(dte.jsonFirmado), config);

    // Actualizar DTE
    const dteActualizado = await prisma.dTE.update({
      where: { id },
      data: {
        selloRecepcion: resultado.selloRecibido || null,
        estado: resultado.estado === 'PROCESADO' ? 'Sellado' : 'Error',
        fechaTransmision: new Date(),
        urlConsulta: resultado.observaciones ? resultado.observaciones[0] : null,
        mensajeError: resultado.descripcionMsg || null
      }
    });

    res.json({
      success: true,
      data: dteActualizado,
      message: 'DTE transmitido exitosamente'
    });
  } catch (error) {
    // Actualizar con error
    await prisma.dTE.update({
      where: { id: req.params.id },
      data: {
        estado: 'Error',
        mensajeError: error.message
      }
    });

    next(error);
  }
};

module.exports = {
  obtenerDTEs,
  obtenerDTE,
  generarDTE,
  firmarDTEController,
  transmitirDTEController
};

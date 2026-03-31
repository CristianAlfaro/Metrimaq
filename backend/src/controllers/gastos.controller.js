// src/controllers/gastos.controller.js
const prisma = require('../config/database');
const { registrar } = require('../utils/auditoria');

const obtenerGastos = async (req, res, next) => {
  try {
    const { tipo, fechaInicio, fechaFin } = req.query;
    
    const where = {};
    if (tipo) where.tipo = tipo;
    if (fechaInicio && fechaFin) {
      where.fecha = {
        gte: new Date(fechaInicio),
        lte: new Date(fechaFin)
      };
    }

    const gastos = await prisma.gasto.findMany({
      where,
      orderBy: { fecha: 'desc' }
    });

    const total = gastos.reduce((sum, g) => sum + parseFloat(g.total), 0);

    res.json({
      success: true,
      data: gastos,
      total: gastos.length,
      totalMonto: total
    });
  } catch (error) {
    next(error);
  }
};

const crearGasto = async (req, res, next) => {
  try {
    const { tipo, descripcion, productoId, cantidad, precioUnitario, total, referencia } = req.body;

    if (!tipo || !descripcion || !total) {
      return res.status(400).json({
        success: false,
        error: 'Tipo, descripción y total son requeridos'
      });
    }

    // Generar ID
    const ultimoGasto = await prisma.gasto.findFirst({
      orderBy: { id: 'desc' }
    });

    let nuevoNumero = 1;
    if (ultimoGasto) {
      const numeroActual = parseInt(ultimoGasto.id.replace('GAS', ''));
      nuevoNumero = numeroActual + 1;
    }
    const nuevoId = 'GAS' + nuevoNumero.toString().padStart(4, '0');

    const gasto = await prisma.gasto.create({
      data: {
        id: nuevoId,
        tipo,
        descripcion,
        productoId: productoId || null,
        cantidad: cantidad != null && cantidad !== '' ? parseInt(cantidad) : null,
        precioUnitario: precioUnitario != null && precioUnitario !== '' ? parseFloat(precioUnitario) : null,
        total: parseFloat(total),
        referencia: referencia || null
      }
    });

    await registrar({
      tipo: 'GASTO',
      accion: 'CREACION',
      entidad: 'Gasto',
      entidadId: nuevoId,
      descripcion: `${tipo}: ${descripcion}`,
      referencia: referencia || null,
      monto: parseFloat(total)
    });

    res.status(201).json({
      success: true,
      data: gasto,
      message: 'Gasto creado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

// Gastos Recurrentes
const obtenerGastosRecurrentes = async (req, res, next) => {
  try {
    const gastosRecurrentes = await prisma.gastoRecurrente.findMany({
      orderBy: { diaDelMes: 'asc' }
    });

    res.json({
      success: true,
      data: gastosRecurrentes,
      total: gastosRecurrentes.length
    });
  } catch (error) {
    next(error);
  }
};

const crearGastoRecurrente = async (req, res, next) => {
  try {
    const { tipo, descripcion, monto, diaDelMes } = req.body;

    if (!tipo || !descripcion || !monto || !diaDelMes) {
      return res.status(400).json({
        success: false,
        error: 'Todos los campos son requeridos'
      });
    }

    if (diaDelMes < 1 || diaDelMes > 31) {
      return res.status(400).json({
        success: false,
        error: 'El día del mes debe estar entre 1 y 31'
      });
    }

    // Generar ID
    const ultimoGR = await prisma.gastoRecurrente.findFirst({
      orderBy: { id: 'desc' }
    });

    let nuevoNumero = 1;
    if (ultimoGR) {
      const numeroActual = parseInt(ultimoGR.id.replace('GR', ''));
      nuevoNumero = numeroActual + 1;
    }
    const nuevoId = 'GR' + nuevoNumero.toString().padStart(4, '0');

    const gastoRecurrente = await prisma.gastoRecurrente.create({
      data: {
        id: nuevoId,
        tipo,
        descripcion,
        monto: parseFloat(monto),
        diaDelMes: parseInt(diaDelMes)
      }
    });

    res.status(201).json({
      success: true,
      data: gastoRecurrente,
      message: 'Gasto recurrente creado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

const actualizarGastoRecurrente = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    if (datos.monto) datos.monto = parseFloat(datos.monto);
    if (datos.diaDelMes) datos.diaDelMes = parseInt(datos.diaDelMes);

    const gastoRecurrente = await prisma.gastoRecurrente.update({
      where: { id },
      data: datos
    });

    res.json({
      success: true,
      data: gastoRecurrente,
      message: 'Gasto recurrente actualizado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

const ejecutarGastosRecurrentes = async (req, res, next) => {
  try {
    const hoy = new Date();
    const diaActual = hoy.getDate();

    const gastosRecurrentes = await prisma.gastoRecurrente.findMany({
      where: {
        activo: true,
        diaDelMes: diaActual
      }
    });

    const gastosCreados = [];

    for (const gr of gastosRecurrentes) {
      // Verificar si ya se ejecutó hoy
      const yaEjecutado = gr.ultimaEjecucion && 
        new Date(gr.ultimaEjecucion).toDateString() === hoy.toDateString();

      if (!yaEjecutado) {
        // Generar ID
        const ultimoGasto = await prisma.gasto.findFirst({
          orderBy: { id: 'desc' }
        });

        let nuevoNumero = 1;
        if (ultimoGasto) {
          const numeroActual = parseInt(ultimoGasto.id.replace('GAS', ''));
          nuevoNumero = numeroActual + 1;
        }
        const nuevoId = 'GAS' + nuevoNumero.toString().padStart(4, '0');

        const gasto = await prisma.gasto.create({
          data: {
            id: nuevoId,
            tipo: gr.tipo,
            descripcion: `${gr.descripcion} (Automático)`,
            total: gr.monto,
            referencia: gr.id
          }
        });

        await prisma.gastoRecurrente.update({
          where: { id: gr.id },
          data: { ultimaEjecucion: hoy }
        });

        await registrar({
          tipo: 'GASTO',
          accion: 'CREACION',
          entidad: 'Gasto',
          entidadId: nuevoId,
          descripcion: `(Automático) ${gr.tipo}: ${gr.descripcion}`,
          referencia: gr.id,
          monto: parseFloat(gr.monto)
        });

        gastosCreados.push(gasto);
      }
    }

    res.json({
      success: true,
      data: gastosCreados,
      message: `${gastosCreados.length} gastos recurrentes ejecutados`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerGastos,
  crearGasto,
  obtenerGastosRecurrentes,
  crearGastoRecurrente,
  actualizarGastoRecurrente,
  ejecutarGastosRecurrentes
};

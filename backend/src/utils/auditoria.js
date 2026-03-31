// src/utils/auditoria.js
const prisma = require('../config/database');

/**
 * Registra una entrada en la auditoría.
 * Envuelto en try/catch para que un fallo de auditoría nunca interrumpa la operación principal.
 */
const registrar = async ({ tipo, accion, entidad, entidadId, descripcion, referencia, cantidad, monto }) => {
  try {
    await prisma.auditoria.create({
      data: {
        tipo,
        accion,
        entidad,
        entidadId: entidadId || null,
        descripcion,
        referencia: referencia || null,
        cantidad: cantidad != null ? parseInt(cantidad) : null,
        monto: monto != null ? parseFloat(monto) : null
      }
    });
  } catch (err) {
    console.error('[Auditoría] Error al registrar:', err.message);
  }
};

module.exports = { registrar };

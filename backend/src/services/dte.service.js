// src/services/dte.service.js
const { generarUUID, formatearFecha, formatearHora } = require('../utils/helpers');

/**
 * Genera JSON de DTE según especificaciones del MH
 */
function generarJSONDTE(venta, cliente, config) {
  const fecha = new Date();
  const codigoGeneracion = generarUUID();
  const numeroControl = generarNumeroControl(config.ambiente);

  const dte = {
    identificacion: {
      version: 1,
      ambiente: config.ambiente,
      tipoDte: "01", // Factura
      numeroControl,
      codigoGeneracion,
      tipoModelo: 1,
      tipoOperacion: 1,
      fecEmi: formatearFecha(fecha),
      horEmi: formatearHora(fecha),
      tipoMoneda: "USD",
      tipoContingencia: null
    },
    emisor: {
      nit: config.nit.replace(/-/g, ''),
      nrc: config.nrc.replace(/-/g, ''),
      nombre: config.nombreEmpresa,
      codActividad: config.codigoActividad,
      descActividad: config.descripcionActividad,
      nombreComercial: config.nombreComercial || config.nombreEmpresa,
      tipoEstablecimiento: config.tipoEstablecimiento,
      direccion: {
        departamento: config.departamento,
        municipio: config.municipio,
        complemento: config.direccionComplemento
      },
      telefono: config.telefono,
      correo: config.correo,
      codEstableMH: null,
      codEstable: config.codigoEstablecimiento,
      codPuntoVentaMH: null,
      codPuntoVenta: null
    },
    receptor: {
      tipoDocumento: cliente.tipoDoc || "36",
      numDocumento: cliente.numDoc || "0",
      nrc: cliente.nrc || null,
      nombre: cliente.nombre,
      codActividad: null,
      descActividad: null,
      nombreComercial: null,
      direccion: {
        departamento: cliente.departamento || config.departamento,
        municipio: cliente.municipio || config.municipio,
        complemento: cliente.direccion || "San Salvador"
      },
      telefono: cliente.telefono || "0000-0000",
      correo: cliente.email || config.correo
    },
    cuerpoDocumento: venta.detalles.map((detalle, index) => ({
      numItem: index + 1,
      tipoItem: 1,
      numeroDocumento: null,
      cantidad: detalle.cantidad,
      codigo: detalle.producto.id,
      codTributo: null,
      uniMedida: 99,
      descripcion: detalle.producto.nombre,
      precioUni: parseFloat(detalle.precioUnitario),
      montoDescu: 0,
      ventaNoSuj: 0,
      ventaExenta: 0,
      ventaGravada: parseFloat(detalle.subtotal),
      tributos: null,
      psv: 0,
      noGravado: 0
    })),
    resumen: {
      totalNoSuj: 0,
      totalExenta: 0,
      totalGravada: parseFloat(venta.subtotal),
      subTotalVentas: parseFloat(venta.subtotal),
      descuNoSuj: 0,
      descuExenta: 0,
      descuGravada: 0,
      porcentajeDescuento: 0,
      totalDescu: 0,
      tributos: [{
        codigo: "20",
        descripcion: "Impuesto al Valor Agregado 13%",
        valor: parseFloat(venta.iva)
      }],
      subTotal: parseFloat(venta.subtotal),
      ivaRete1: 0,
      reteRenta: 0,
      montoTotalOperacion: parseFloat(venta.total),
      totalNoGravado: 0,
      totalPagar: parseFloat(venta.total),
      totalLetras: numeroALetras(parseFloat(venta.total)),
      totalIva: parseFloat(venta.iva),
      saldoFavor: 0,
      condicionOperacion: 1,
      pagos: [{
        codigo: "01",
        montoPago: parseFloat(venta.total),
        referencia: null,
        plazo: null,
        periodo: null
      }],
      numPagoElectronico: null
    },
    extension: null,
    apendice: null
  };

  return {
    dte,
    numeroControl,
    codigoGeneracion
  };
}

/**
 * Genera número de control según formato MH
 */
function generarNumeroControl(ambiente) {
  const tipoDTE = "01"; // Factura
  const fecha = new Date();
  const year = fecha.getFullYear().toString().slice(-4);
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  
  // Generar número secuencial (en producción debe venir de BD)
  const secuencial = Math.floor(Math.random() * 99999999).toString().padStart(8, '0');
  
  return `DTE-${tipoDTE}-${ambiente}${year}${mes}${dia}-${secuencial}`;
}

/**
 * Convierte número a letras
 */
function numeroALetras(numero) {
  const entero = Math.floor(numero);
  const decimal = Math.round((numero - entero) * 100);
  return `${entero} DÓLARES CON ${decimal}/100 CENTAVOS`;
}

/**
 * Firma DTE usando el servicio firmador
 */
async function firmarDTE(jsonDTE, config) {
  try {
    const response = await fetch(config.urlFirmador, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nit: config.nit.replace(/-/g, ''),
        activo: true,
        passwordPri: process.env.DTE_CERT_PASSWORD || '',
        dteJson: jsonDTE
      })
    });

    if (!response.ok) {
      throw new Error(`Error del firmador: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(`Error al firmar DTE: ${error.message}`);
  }
}

/**
 * Transmite DTE al Ministerio de Hacienda
 */
async function transmitirDTE(jsonFirmado, config) {
  try {
    const response = await fetch(config.urlMH, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': config.tokenMH || ''
      },
      body: JSON.stringify({
        ambiente: config.ambiente,
        idEnvio: 1,
        version: 1,
        tipoDte: "01",
        documento: jsonFirmado
      })
    });

    if (!response.ok) {
      throw new Error(`Error del MH: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(`Error al transmitir DTE: ${error.message}`);
  }
}

module.exports = {
  generarJSONDTE,
  firmarDTE,
  transmitirDTE
};

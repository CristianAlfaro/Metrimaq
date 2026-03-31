// src/utils/helpers.js

/**
 * Genera un UUID v4
 */
function generarUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16).toUpperCase();
  });
}

/**
 * Convierte número a letras (simplificado)
 */
function numeroALetras(numero) {
  const entero = Math.floor(numero);
  const decimal = Math.round((numero - entero) * 100);
  
  return `${entero} CON ${decimal}/100`;
}

/**
 * Formatea fecha a YYYY-MM-DD
 */
function formatearFecha(fecha) {
  const d = new Date(fecha);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formatea hora a HH:MM:SS
 */
function formatearHora(fecha) {
  const d = new Date(fecha);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

module.exports = {
  generarUUID,
  numeroALetras,
  formatearFecha,
  formatearHora
};

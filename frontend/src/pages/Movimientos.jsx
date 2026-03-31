// src/pages/Movimientos.jsx
import { useState, useEffect } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { auditoriaAPI } from '../services/api';

const TIPO_LABELS = {
  VENTA: 'Venta',
  CLIENTE: 'Cliente',
  INVENTARIO: 'Inventario',
  COTIZACION: 'Cotización',
  GASTO: 'Gasto',
  PROVEEDOR: 'Proveedor',
  ORDEN_COMPRA: 'Orden de Compra'
};

const ACCION_BADGE = {
  CREACION:      'badge-success',
  ENTRADA:       'badge-success',
  ACTUALIZACION: 'badge-warning',
  SALIDA:        'badge-danger',
  ELIMINACION:   'badge-danger'
};

const ACCION_LABELS = {
  CREACION:      'Creación',
  ENTRADA:       'Entrada',
  ACTUALIZACION: 'Actualización',
  SALIDA:        'Salida',
  ELIMINACION:   'Eliminación'
};

function Movimientos() {
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroAccion, setFiltroAccion] = useState('');

  useEffect(() => { cargarAuditoria(); }, []);

  const cargarAuditoria = async () => {
    try {
      setLoading(true);
      const response = await auditoriaAPI.getAll();
      if (response.success) setRegistros(response.data);
    } catch (error) {
      console.error('Error al cargar auditoría:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-SV', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const formatearMonto = (monto) => {
    if (monto == null) return '-';
    return `$${parseFloat(monto).toFixed(2)}`;
  };

  const filtrados = registros.filter(r => {
    const matchSearch = !searchTerm ||
      r.descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.entidadId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.referencia?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchTipo = !filtroTipo || r.tipo === filtroTipo;
    const matchAccion = !filtroAccion || r.accion === filtroAccion;
    return matchSearch && matchTipo && matchAccion;
  });

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Auditoría del Sistema</h2>
          <p>Registro completo de todas las operaciones</p>
        </div>
        <button className="btn btn-secondary" onClick={cargarAuditoria}>
          <RefreshCw size={16} /> Actualizar
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: '0.75rem', flex: 1, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '200px', maxWidth: '350px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
              <input
                type="text"
                placeholder="Buscar en descripción, ID, referencia..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
            <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} className="form-select" style={{ width: 'auto' }}>
              <option value="">Todos los módulos</option>
              {Object.entries(TIPO_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
            <select value={filtroAccion} onChange={(e) => setFiltroAccion(e.target.value)} className="form-select" style={{ width: 'auto' }}>
              <option value="">Todas las acciones</option>
              {Object.entries(ACCION_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Módulo</th>
                <th>Acción</th>
                <th>Descripción</th>
                <th>ID / Entidad</th>
                <th>Referencia</th>
                <th>Cantidad</th>
                <th>Monto</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No hay registros de auditoría
                  </td>
                </tr>
              ) : (
                filtrados.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>{formatearFecha(r.fecha)}</td>
                    <td>
                      <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>
                        {TIPO_LABELS[r.tipo] || r.tipo}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${ACCION_BADGE[r.accion] || 'badge-warning'}`} style={{ fontSize: '0.75rem' }}>
                        {ACCION_LABELS[r.accion] || r.accion}
                      </span>
                    </td>
                    <td style={{ maxWidth: '280px', fontSize: '0.875rem' }}>{r.descripcion}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {r.entidadId || '-'}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {r.referencia || '-'}
                    </td>
                    <td style={{ fontWeight: '600', textAlign: 'right' }}>
                      {r.cantidad != null ? (
                        <span style={{ color: r.accion === 'SALIDA' ? 'var(--danger)' : 'var(--success)' }}>
                          {r.accion === 'SALIDA' ? '-' : '+'}{r.cantidad}
                        </span>
                      ) : '-'}
                    </td>
                    <td style={{ fontWeight: '600', textAlign: 'right' }}>
                      {r.monto != null ? (
                        <span style={{ color: r.accion === 'SALIDA' || r.tipo === 'GASTO' ? 'var(--danger)' : 'var(--success)' }}>
                          {formatearMonto(r.monto)}
                        </span>
                      ) : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Mostrando {filtrados.length} de {registros.length} registros
        </div>
      </div>
    </div>
  );
}

export default Movimientos;

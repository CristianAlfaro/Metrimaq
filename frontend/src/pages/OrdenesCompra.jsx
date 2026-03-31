// src/pages/OrdenesCompra.jsx
import { useState, useEffect } from 'react';
import { Plus, Eye } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';

function OrdenesCompra() {
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetalle, setShowDetalle] = useState(false);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);

  useEffect(() => { cargarOrdenes(); }, []);

  const cargarOrdenes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/ordenes');
      if (response.success) setOrdenes(response.data);
    } catch (error) {
      console.error('Error al cargar órdenes:', error);
    } finally {
      setLoading(false);
    }
  };

  const verDetalle = (orden) => {
    setOrdenSeleccionada(orden);
    setShowDetalle(true);
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-SV', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  const getBadgeClass = (estado) => {
    const classes = { 'Pendiente': 'badge-warning', 'Recibida': 'badge-success', 'Cancelada': 'badge-danger', 'Parcial': 'badge-info' };
    return classes[estado] || 'badge-info';
  };

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Órdenes de Compra</h2>
        <p>Gestión de órdenes de compra a proveedores</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Listado de Órdenes</div>
          <button className="btn btn-primary">
            <Plus size={18} />
            Nueva Orden
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Proveedor</th>
                <th>Entrega Esperada</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ordenes.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No hay órdenes de compra registradas
                  </td>
                </tr>
              ) : (
                ordenes.map((orden) => (
                  <tr key={orden.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{orden.id}</td>
                    <td>{formatearFecha(orden.fecha)}</td>
                    <td style={{ fontWeight: '600' }}>{orden.proveedor?.nombre || '-'}</td>
                    <td>{orden.fechaEntregaEsperada ? formatearFecha(orden.fechaEntregaEsperada) : '-'}</td>
                    <td style={{ fontWeight: '700' }}>${parseFloat(orden.total).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${getBadgeClass(orden.estado)}`}>{orden.estado}</span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => verDetalle(orden)} title="Ver detalle">
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Total de órdenes: {ordenes.length}
        </div>
      </div>

      <Modal
        isOpen={showDetalle}
        onClose={() => setShowDetalle(false)}
        title={`Detalle — ${ordenSeleccionada?.id}`}
        footer={<button className="btn btn-outline" onClick={() => setShowDetalle(false)}>Cerrar</button>}
      >
        {ordenSeleccionada && (
          <div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Proveedor:</strong> {ordenSeleccionada.proveedor?.nombre}</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Fecha:</strong> {formatearFecha(ordenSeleccionada.fecha)}</div>
            <div style={{ marginBottom: '1rem' }}><strong>Estado:</strong> {ordenSeleccionada.estado}</div>
            <h4 style={{ marginBottom: '0.75rem' }}>Productos</h4>
            <table style={{ width: '100%' }}>
              <thead>
                <tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {ordenSeleccionada.detalles?.map((det, i) => (
                  <tr key={i}>
                    <td>{det.producto?.nombre}</td>
                    <td>{det.cantidad}</td>
                    <td>${parseFloat(det.precioUnitario).toFixed(2)}</td>
                    <td>${parseFloat(det.subtotal).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ textAlign: 'right', marginTop: '1rem' }}>
              <div>Subtotal: <strong>${parseFloat(ordenSeleccionada.subtotal).toFixed(2)}</strong></div>
              <div>IVA (13%): <strong>${parseFloat(ordenSeleccionada.iva).toFixed(2)}</strong></div>
              <div style={{ fontSize: '1.1rem' }}>Total: <strong>${parseFloat(ordenSeleccionada.total).toFixed(2)}</strong></div>
            </div>
            {ordenSeleccionada.notas && (
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--border-radius)' }}>
                <strong>Notas:</strong><br />{ordenSeleccionada.notas}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default OrdenesCompra;

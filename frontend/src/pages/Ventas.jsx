// src/pages/Ventas.jsx
import { useState, useEffect } from 'react';
import { Plus, Eye, Trash2 } from 'lucide-react';
import { ventasAPI, clientesAPI, productosAPI } from '../services/api';
import Modal from '../components/common/Modal';

const ITEM_INICIAL = { productoId: '', cantidad: 1, precioUnitario: 0 };

function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetalle, setShowDetalle] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
  const [clienteId, setClienteId] = useState('');
  const [items, setItems] = useState([{ ...ITEM_INICIAL }]);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargarDatos(); }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [ventasRes, clientesRes, productosRes] = await Promise.all([
        ventasAPI.getAll(),
        clientesAPI.getAll(),
        productosAPI.getAll()
      ]);
      if (ventasRes.success) setVentas(ventasRes.data);
      if (clientesRes.success) setClientes(clientesRes.data);
      if (productosRes.success) setProductos(productosRes.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setClienteId('');
    setItems([{ ...ITEM_INICIAL }]);
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setClienteId('');
    setItems([{ ...ITEM_INICIAL }]);
  };

  const verDetalle = (venta) => {
    setVentaSeleccionada(venta);
    setShowDetalle(true);
  };

  const agregarItem = () => {
    setItems(prev => [...prev, { ...ITEM_INICIAL }]);
  };

  const actualizarItem = (index, campo, valor) => {
    setItems(prev => {
      const nuevos = [...prev];
      nuevos[index] = { ...nuevos[index], [campo]: valor };
      if (campo === 'productoId') {
        const producto = productos.find(p => p.id === valor);
        if (producto) nuevos[index].precioUnitario = parseFloat(producto.precioVenta);
      }
      return nuevos;
    });
  };

  const eliminarItem = (index) => {
    if (items.length === 1) return;
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const calcularTotales = () => {
    const subtotal = items.reduce((sum, item) => sum + (Number(item.cantidad) * Number(item.precioUnitario)), 0);
    const iva = subtotal * 0.13;
    return { subtotal, iva, total: subtotal + iva };
  };

  const handleSubmit = async () => {
    if (!clienteId) return alert('Selecciona un cliente');
    const itemsValidos = items.filter(i => i.productoId && i.cantidad > 0 && i.precioUnitario > 0);
    if (itemsValidos.length === 0) return alert('Agrega al menos un producto válido');
    setGuardando(true);
    try {
      await ventasAPI.create({ clienteId, items: itemsValidos, origen: 'DIRECTA' });
      await cargarDatos();
      cerrarModal();
    } catch (error) {
      alert(error.error || 'Error al registrar venta');
    } finally {
      setGuardando(false);
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-SV', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  const { subtotal, iva, total } = calcularTotales();

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Ventas</h2>
        <p>Gestión de ventas</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Listado de Ventas</div>
          <button className="btn btn-primary" onClick={abrirModalNuevo}>
            <Plus size={18} />
            Nueva Venta
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Origen</th>
                <th>Subtotal</th>
                <th>IVA</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ventas.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No hay ventas registradas
                  </td>
                </tr>
              ) : (
                ventas.map((venta) => (
                  <tr key={venta.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{venta.id}</td>
                    <td>{formatearFecha(venta.fecha)}</td>
                    <td style={{ fontWeight: '600' }}>{venta.cliente?.nombre || '-'}</td>
                    <td>
                      <span className={`badge ${venta.origen === 'DIRECTA' ? 'badge-info' : 'badge-warning'}`}>
                        {venta.origen}
                      </span>
                    </td>
                    <td>${parseFloat(venta.subtotal).toFixed(2)}</td>
                    <td>${parseFloat(venta.iva).toFixed(2)}</td>
                    <td style={{ fontWeight: '700' }}>${parseFloat(venta.total).toFixed(2)}</td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => verDetalle(venta)} title="Ver detalle">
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
          Total de ventas: {ventas.length}
        </div>
      </div>

      {/* Modal Nueva Venta */}
      <Modal
        isOpen={showModal}
        onClose={cerrarModal}
        title="Nueva Venta"
        footer={
          <>
            <button className="btn btn-outline" onClick={cerrarModal} disabled={guardando}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Registrar Venta'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Cliente *</label>
          <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="form-select">
            <option value="">Seleccionar cliente</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label className="form-label" style={{ margin: 0 }}>Productos *</label>
            <button type="button" className="btn btn-sm btn-outline" onClick={agregarItem}>
              <Plus size={14} /> Agregar
            </button>
          </div>
          {items.map((item, index) => (
            <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 100px 32px', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
              <select
                value={item.productoId}
                onChange={(e) => actualizarItem(index, 'productoId', e.target.value)}
                className="form-select"
              >
                <option value="">Producto</option>
                {productos.filter(p => p.activo).map(p => (
                  <option key={p.id} value={p.id}>{p.nombre} (stock: {p.stock})</option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={item.cantidad}
                onChange={(e) => actualizarItem(index, 'cantidad', parseInt(e.target.value) || 1)}
                className="form-input"
                placeholder="Cant."
              />
              <input
                type="number"
                step="0.01"
                min="0"
                value={item.precioUnitario}
                onChange={(e) => actualizarItem(index, 'precioUnitario', parseFloat(e.target.value) || 0)}
                className="form-input"
                placeholder="Precio"
              />
              <button type="button" className="btn btn-sm btn-danger" onClick={() => eliminarItem(index)} disabled={items.length === 1}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: 'var(--border-radius)', textAlign: 'right' }}>
          <div>Subtotal: <strong>${subtotal.toFixed(2)}</strong></div>
          <div>IVA (13%): <strong>${iva.toFixed(2)}</strong></div>
          <div style={{ fontSize: '1.1rem', marginTop: '0.25rem' }}>Total: <strong>${total.toFixed(2)}</strong></div>
        </div>
      </Modal>

      {/* Modal Detalle Venta */}
      <Modal
        isOpen={showDetalle}
        onClose={() => setShowDetalle(false)}
        title={`Detalle — ${ventaSeleccionada?.id}`}
        footer={
          <button className="btn btn-outline" onClick={() => setShowDetalle(false)}>Cerrar</button>
        }
      >
        {ventaSeleccionada && (
          <div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Cliente:</strong> {ventaSeleccionada.cliente?.nombre}</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Fecha:</strong> {formatearFecha(ventaSeleccionada.fecha)}</div>
            <div style={{ marginBottom: '1rem' }}><strong>Origen:</strong> {ventaSeleccionada.origen}</div>
            <h4 style={{ marginBottom: '0.75rem' }}>Productos</h4>
            <table style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cant.</th>
                  <th>Precio</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {ventaSeleccionada.detalles?.map((det, i) => (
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
              <div>Subtotal: <strong>${parseFloat(ventaSeleccionada.subtotal).toFixed(2)}</strong></div>
              <div>IVA (13%): <strong>${parseFloat(ventaSeleccionada.iva).toFixed(2)}</strong></div>
              <div style={{ fontSize: '1.1rem' }}>Total: <strong>${parseFloat(ventaSeleccionada.total).toFixed(2)}</strong></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Ventas;

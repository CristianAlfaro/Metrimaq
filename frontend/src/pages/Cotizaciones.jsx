// src/pages/Cotizaciones.jsx
import { useState, useEffect } from 'react';
import { Plus, Eye, CheckCircle, Trash2 } from 'lucide-react';
import { cotizacionesAPI, clientesAPI, productosAPI } from '../services/api';
import Modal from '../components/common/Modal';

const ITEM_INICIAL = { productoId: '', cantidad: 1, precioUnitario: 0, descripcion: '' };

function Cotizaciones() {
  const [cotizaciones, setCotizaciones] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalDetalle, setModalDetalle] = useState(false);
  const [showModalNuevo, setShowModalNuevo] = useState(false);
  const [cotizacionSeleccionada, setCotizacionSeleccionada] = useState(null);
  const [clienteId, setClienteId] = useState('');
  const [items, setItems] = useState([{ ...ITEM_INICIAL }]);
  const [validezDias, setValidezDias] = useState(30);
  const [notas, setNotas] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargarDatos(); }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [cotRes, cliRes, prodRes] = await Promise.all([
        cotizacionesAPI.getAll(),
        clientesAPI.getAll(),
        productosAPI.getAll()
      ]);
      if (cotRes.success) setCotizaciones(cotRes.data);
      if (cliRes.success) setClientes(cliRes.data);
      if (prodRes.success) setProductos(prodRes.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setClienteId('');
    setItems([{ ...ITEM_INICIAL }]);
    setValidezDias(30);
    setNotas('');
    setShowModalNuevo(true);
  };

  const cerrarModalNuevo = () => {
    setShowModalNuevo(false);
  };

  const verDetalle = async (id) => {
    try {
      const response = await cotizacionesAPI.getById(id);
      if (response.success) {
        setCotizacionSeleccionada(response.data);
        setModalDetalle(true);
      }
    } catch (error) {
      console.error('Error al cargar detalle:', error);
    }
  };

  const convertirAVenta = async (id) => {
    if (!confirm('¿Convertir esta cotización a venta?')) return;
    try {
      const response = await cotizacionesAPI.convertir(id);
      if (response.success) {
        alert('Cotización convertida a venta exitosamente');
        await cargarDatos();
        setModalDetalle(false);
      }
    } catch (error) {
      alert(error.error || 'Error al convertir cotización');
    }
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
      await cotizacionesAPI.create({ clienteId, items: itemsValidos, validezDias: Number(validezDias), notas });
      await cargarDatos();
      cerrarModalNuevo();
    } catch (error) {
      alert(error.error || 'Error al crear cotización');
    } finally {
      setGuardando(false);
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-SV', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  const getBadgeClass = (estado) => {
    const classes = { 'Pendiente': 'badge-warning', 'Aprobada': 'badge-success', 'Rechazada': 'badge-danger', 'Convertida': 'badge-info' };
    return classes[estado] || 'badge-info';
  };

  const { subtotal, iva, total } = calcularTotales();

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Cotizaciones</h2>
        <p>Gestión de cotizaciones</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Listado de Cotizaciones</div>
          <button className="btn btn-primary" onClick={abrirModalNuevo}>
            <Plus size={18} />
            Nueva Cotización
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Validez</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cotizaciones.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No hay cotizaciones registradas
                  </td>
                </tr>
              ) : (
                cotizaciones.map((cot) => (
                  <tr key={cot.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{cot.id}</td>
                    <td>{formatearFecha(cot.fecha)}</td>
                    <td style={{ fontWeight: '600' }}>{cot.cliente?.nombre || '-'}</td>
                    <td>{cot.validezDias} días</td>
                    <td style={{ fontWeight: '700' }}>${parseFloat(cot.total).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${getBadgeClass(cot.estado)}`}>{cot.estado}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-sm btn-outline" onClick={() => verDetalle(cot.id)} title="Ver detalle">
                          <Eye size={16} />
                        </button>
                        {cot.estado === 'Pendiente' && (
                          <button className="btn btn-sm btn-success" onClick={() => convertirAVenta(cot.id)} title="Convertir a venta">
                            <CheckCircle size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Total de cotizaciones: {cotizaciones.length}
        </div>
      </div>

      {/* Modal Nueva Cotización */}
      <Modal
        isOpen={showModalNuevo}
        onClose={cerrarModalNuevo}
        title="Nueva Cotización"
        footer={
          <>
            <button className="btn btn-outline" onClick={cerrarModalNuevo} disabled={guardando}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Crear Cotización'}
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

        <div className="form-group">
          <label className="form-label">Validez (días)</label>
          <input type="number" min="1" value={validezDias} onChange={(e) => setValidezDias(e.target.value)} className="form-input" style={{ width: '120px' }} />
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
                  <option key={p.id} value={p.id}>{p.nombre}</option>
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

        <div style={{ background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: 'var(--border-radius)', textAlign: 'right', marginBottom: '1rem' }}>
          <div>Subtotal: <strong>${subtotal.toFixed(2)}</strong></div>
          <div>IVA (13%): <strong>${iva.toFixed(2)}</strong></div>
          <div style={{ fontSize: '1.1rem', marginTop: '0.25rem' }}>Total: <strong>${total.toFixed(2)}</strong></div>
        </div>

        <div className="form-group">
          <label className="form-label">Notas</label>
          <textarea value={notas} onChange={(e) => setNotas(e.target.value)} className="form-textarea" placeholder="Observaciones o condiciones..." rows={2} />
        </div>
      </Modal>

      {/* Modal Detalle Cotización */}
      <Modal
        isOpen={modalDetalle}
        onClose={() => setModalDetalle(false)}
        title={`Cotización — ${cotizacionSeleccionada?.id}`}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalDetalle(false)}>Cerrar</button>
            {cotizacionSeleccionada?.estado === 'Pendiente' && (
              <button className="btn btn-success" onClick={() => convertirAVenta(cotizacionSeleccionada.id)}>
                Convertir a Venta
              </button>
            )}
          </>
        }
      >
        {cotizacionSeleccionada && (
          <div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Cliente:</strong> {cotizacionSeleccionada.cliente?.nombre}</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Fecha:</strong> {formatearFecha(cotizacionSeleccionada.fecha)}</div>
            <div style={{ marginBottom: '1rem' }}><strong>Validez:</strong> {cotizacionSeleccionada.validezDias} días</div>
            <h4 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Productos</h4>
            <table style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {cotizacionSeleccionada.detalles?.map((det, index) => (
                  <tr key={index}>
                    <td>{det.producto?.nombre}</td>
                    <td>{det.cantidad}</td>
                    <td>${parseFloat(det.precioUnitario).toFixed(2)}</td>
                    <td>${parseFloat(det.subtotal).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
              <div><strong>Subtotal:</strong> ${parseFloat(cotizacionSeleccionada.subtotal).toFixed(2)}</div>
              <div><strong>IVA (13%):</strong> ${parseFloat(cotizacionSeleccionada.iva).toFixed(2)}</div>
              <div style={{ fontSize: '1.2rem', marginTop: '0.5rem' }}>
                <strong>Total:</strong> ${parseFloat(cotizacionSeleccionada.total).toFixed(2)}
              </div>
            </div>
            {cotizacionSeleccionada.notas && (
              <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--border-radius)' }}>
                <strong>Notas:</strong><br />
                {cotizacionSeleccionada.notas}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Cotizaciones;

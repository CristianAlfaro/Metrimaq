// src/pages/PuntosVenta.jsx
import { useState, useEffect } from 'react';
import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import { clientesAPI, productosAPI, ventasAPI } from '../services/api';

function PuntosVenta() {
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clienteId, setClienteId] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [procesando, setProcesando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [ventaExitosa, setVentaExitosa] = useState(null);

  useEffect(() => { cargarDatos(); }, []);

  const cargarDatos = async () => {
    try {
      const [cliRes, prodRes] = await Promise.all([
        clientesAPI.getAll(),
        productosAPI.getAll()
      ]);
      if (cliRes.success) setClientes(cliRes.data);
      if (prodRes.success) setProductos(prodRes.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const productosFiltrados = productos.filter(p =>
    p.activo && p.stock > 0 &&
    (p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.id.toLowerCase().includes(busqueda.toLowerCase()))
  );

  const agregarAlCarrito = (producto) => {
    setCarrito(prev => {
      const existente = prev.find(i => i.productoId === producto.id);
      if (existente) {
        if (existente.cantidad >= producto.stock) return prev;
        return prev.map(i => i.productoId === producto.id
          ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precioUnitario }
          : i
        );
      }
      return [...prev, {
        productoId: producto.id,
        nombre: producto.nombre,
        cantidad: 1,
        precioUnitario: parseFloat(producto.precioVenta),
        subtotal: parseFloat(producto.precioVenta),
        stockDisponible: producto.stock
      }];
    });
  };

  const cambiarCantidad = (productoId, delta) => {
    setCarrito(prev => prev
      .map(i => {
        if (i.productoId !== productoId) return i;
        const nuevaCant = i.cantidad + delta;
        if (nuevaCant <= 0) return null;
        if (nuevaCant > i.stockDisponible) return i;
        return { ...i, cantidad: nuevaCant, subtotal: nuevaCant * i.precioUnitario };
      })
      .filter(Boolean)
    );
  };

  const quitarDelCarrito = (productoId) => {
    setCarrito(prev => prev.filter(i => i.productoId !== productoId));
  };

  const limpiarCarrito = () => {
    setCarrito([]);
    setClienteId('');
    setVentaExitosa(null);
  };

  const subtotal = carrito.reduce((sum, i) => sum + i.subtotal, 0);
  const iva = subtotal * 0.13;
  const total = subtotal + iva;

  const procesarVenta = async () => {
    if (!clienteId) return alert('Selecciona un cliente');
    if (carrito.length === 0) return alert('El carrito está vacío');
    setProcesando(true);
    try {
      const response = await ventasAPI.create({
        clienteId,
        items: carrito.map(i => ({ productoId: i.productoId, cantidad: i.cantidad, precioUnitario: i.precioUnitario })),
        origen: 'DIRECTA'
      });
      if (response.success) {
        setVentaExitosa(response.data);
        setCarrito([]);
        setClienteId('');
        await cargarDatos();
      }
    } catch (error) {
      alert(error.error || 'Error al procesar la venta');
    } finally {
      setProcesando(false);
    }
  };

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Punto de Venta</h2>
        <p>Venta directa al mostrador</p>
      </div>

      {ventaExitosa && (
        <div style={{ background: '#d1fae5', border: '1px solid #6ee7b7', borderRadius: 'var(--border-radius)', padding: '1rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong style={{ color: '#065f46' }}>Venta registrada exitosamente — {ventaExitosa.id}</strong>
            <span style={{ color: '#065f46', marginLeft: '1rem' }}>Total: ${parseFloat(ventaExitosa.total).toFixed(2)}</span>
          </div>
          <button className="btn btn-sm btn-outline" onClick={() => setVentaExitosa(null)}>Cerrar</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem', alignItems: 'start' }}>

        {/* Panel productos */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Productos</div>
            <input
              type="text"
              placeholder="Buscar producto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="form-input"
              style={{ width: '220px' }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem' }}>
            {productosFiltrados.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', gridColumn: '1/-1', padding: '2rem', textAlign: 'center' }}>
                {busqueda ? 'No se encontraron productos' : 'No hay productos disponibles'}
              </p>
            ) : (
              productosFiltrados.map(producto => (
                <button
                  key={producto.id}
                  onClick={() => agregarAlCarrito(producto)}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)', padding: '0.75rem', cursor: 'pointer', textAlign: 'left', transition: 'var(--transition-fast)' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#dbeafe'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                >
                  <div style={{ fontWeight: '600', fontSize: '0.875rem', marginBottom: '0.25rem' }}>{producto.nombre}</div>
                  <div style={{ color: 'var(--primary)', fontWeight: '700' }}>${parseFloat(producto.precioVenta).toFixed(2)}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.25rem' }}>Stock: {producto.stock}</div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Panel carrito */}
        <div className="card" style={{ position: 'sticky', top: '1rem' }}>
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingCart size={20} />
              Carrito ({carrito.length})
            </div>
            {carrito.length > 0 && (
              <button className="btn btn-sm btn-outline" onClick={limpiarCarrito}>Limpiar</button>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Cliente *</label>
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="form-select">
              <option value="">Seleccionar cliente</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>

          {carrito.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              El carrito está vacío
            </div>
          ) : (
            <div style={{ marginBottom: '1rem' }}>
              {carrito.map(item => (
                <div key={item.productoId} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', fontSize: '0.875rem' }}>{item.nombre}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>${item.precioUnitario.toFixed(2)} c/u</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <button className="btn btn-sm btn-outline" onClick={() => cambiarCantidad(item.productoId, -1)} style={{ padding: '0.2rem 0.5rem' }}>
                      <Minus size={12} />
                    </button>
                    <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: '600' }}>{item.cantidad}</span>
                    <button className="btn btn-sm btn-outline" onClick={() => cambiarCantidad(item.productoId, 1)} style={{ padding: '0.2rem 0.5rem' }}>
                      <Plus size={12} />
                    </button>
                  </div>
                  <div style={{ minWidth: '64px', textAlign: 'right', fontWeight: '700' }}>${item.subtotal.toFixed(2)}</div>
                  <button className="btn btn-sm btn-danger" onClick={() => quitarDelCarrito(item.productoId)} style={{ padding: '0.2rem 0.5rem' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div style={{ background: 'var(--bg-tertiary)', padding: '0.75rem', borderRadius: 'var(--border-radius)', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span>Subtotal:</span><strong>${subtotal.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span>IVA (13%):</span><strong>${iva.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', marginTop: '0.5rem' }}>
              <span><strong>Total:</strong></span><strong style={{ color: 'var(--primary)' }}>${total.toFixed(2)}</strong>
            </div>
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.875rem' }}
            onClick={procesarVenta}
            disabled={procesando || carrito.length === 0 || !clienteId}
          >
            {procesando ? 'Procesando...' : 'Cobrar Venta'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PuntosVenta;

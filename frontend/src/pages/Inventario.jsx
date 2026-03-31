// src/pages/Inventario.jsx
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { productosAPI, categoriasAPI } from '../services/api';
import Modal from '../components/common/Modal';

const FORM_INICIAL = {
  nombre: '', descripcion: '', categoriaId: '',
  stock: 0, stockMinimo: 0,
  precioCompra: '', precioVenta: '', margen: 0
};

function Inventario() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [showNuevaCategoria, setShowNuevaCategoria] = useState(false);

  useEffect(() => { cargarDatos(); }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        productosAPI.getAll(),
        categoriasAPI.getAll()
      ]);
      if (prodRes.success) setProductos(prodRes.data);
      if (catRes.success) setCategorias(catRes.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setEditando(null);
    setForm(FORM_INICIAL);
    setShowNuevaCategoria(false);
    setNuevaCategoria('');
    setShowModal(true);
  };

  const abrirModalEditar = (producto) => {
    setEditando(producto);
    setForm({
      nombre: producto.nombre || '',
      descripcion: producto.descripcion || '',
      categoriaId: producto.categoriaId || '',
      stock: producto.stock || 0,
      stockMinimo: producto.stockMinimo || 0,
      precioCompra: producto.precioCompra || '',
      precioVenta: producto.precioVenta || '',
      margen: producto.margen || 0
    });
    setShowNuevaCategoria(false);
    setNuevaCategoria('');
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setEditando(null);
    setForm(FORM_INICIAL);
    setShowNuevaCategoria(false);
    setNuevaCategoria('');
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const crearCategoria = async () => {
    if (!nuevaCategoria.trim()) return;
    try {
      const res = await categoriasAPI.create({ nombre: nuevaCategoria.trim() });
      if (res.success) {
        setCategorias(prev => [...prev, res.data].sort((a, b) => a.nombre.localeCompare(b.nombre)));
        setForm(prev => ({ ...prev, categoriaId: res.data.id }));
        setNuevaCategoria('');
        setShowNuevaCategoria(false);
      }
    } catch (error) {
      alert(error.error || 'Error al crear categoría');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.categoriaId || !form.precioCompra || !form.precioVenta) {
      return alert('Nombre, categoría, precio de compra y precio de venta son requeridos');
    }
    setGuardando(true);
    try {
      if (editando) {
        await productosAPI.update(editando.id, form);
      } else {
        await productosAPI.create(form);
      }
      await cargarDatos();
      cerrarModal();
    } catch (error) {
      alert(error.error || 'Error al guardar producto');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (producto) => {
    if (!confirm(`¿Eliminar el producto "${producto.nombre}"?`)) return;
    try {
      await productosAPI.delete(producto.id);
      await cargarDatos();
    } catch (error) {
      alert(error.error || 'Error al eliminar producto');
    }
  };

  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Inventario</h2>
        <p>Gestión de productos</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
          <button className="btn btn-primary" onClick={abrirModalNuevo}>
            <Plus size={18} />
            Nuevo Producto
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Stock</th>
                <th>Precio Compra</th>
                <th>Precio Venta</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    {searchTerm ? 'No se encontraron productos' : 'No hay productos registrados'}
                  </td>
                </tr>
              ) : (
                productosFiltrados.map((producto) => (
                  <tr key={producto.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{producto.id}</td>
                    <td>
                      <div style={{ fontWeight: '600' }}>{producto.nombre}</div>
                      {producto.descripcion && (
                        <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{producto.descripcion}</div>
                      )}
                    </td>
                    <td>{producto.categoria?.nombre || '-'}</td>
                    <td>
                      <span className={`badge ${producto.stock <= producto.stockMinimo ? 'badge-danger' : 'badge-success'}`}>
                        {producto.stock} uds
                      </span>
                    </td>
                    <td>${parseFloat(producto.precioCompra).toFixed(2)}</td>
                    <td>${parseFloat(producto.precioVenta).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${producto.activo ? 'badge-success' : 'badge-danger'}`}>
                        {producto.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-sm btn-outline" onClick={() => abrirModalEditar(producto)} title="Editar">
                          <Edit size={16} />
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleEliminar(producto)} title="Eliminar">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Mostrando {productosFiltrados.length} de {productos.length} productos
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={cerrarModal}
        title={editando ? `Editar Producto — ${editando.id}` : 'Nuevo Producto'}
        footer={
          <>
            <button className="btn btn-outline" onClick={cerrarModal} disabled={guardando}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={guardando}>
              {guardando ? 'Guardando...' : editando ? 'Guardar Cambios' : 'Crear Producto'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nombre *</label>
            <input name="nombre" value={form.nombre} onChange={handleChange} className="form-input" placeholder="Nombre del producto" required />
          </div>
          <div className="form-group">
            <label className="form-label">Descripción</label>
            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} className="form-textarea" placeholder="Descripción del producto" rows={2} />
          </div>
          <div className="form-group">
            <label className="form-label">Categoría *</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <select name="categoriaId" value={form.categoriaId} onChange={handleChange} className="form-select" style={{ flex: 1 }}>
                <option value="">Seleccionar categoría</option>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
              <button type="button" className="btn btn-outline" onClick={() => setShowNuevaCategoria(!showNuevaCategoria)} title="Nueva categoría">
                <Plus size={16} />
              </button>
            </div>
            {showNuevaCategoria && (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input
                  value={nuevaCategoria}
                  onChange={(e) => setNuevaCategoria(e.target.value)}
                  className="form-input"
                  placeholder="Nombre de nueva categoría"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); crearCategoria(); } }}
                />
                <button type="button" className="btn btn-primary" onClick={crearCategoria}>Agregar</button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Stock Inicial</label>
              <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Stock Mínimo</label>
              <input name="stockMinimo" type="number" min="0" value={form.stockMinimo} onChange={handleChange} className="form-input" />
            </div>
          </div>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Precio Compra *</label>
              <input name="precioCompra" type="number" step="0.01" min="0" value={form.precioCompra} onChange={handleChange} className="form-input" placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label className="form-label">Precio Venta *</label>
              <input name="precioVenta" type="number" step="0.01" min="0" value={form.precioVenta} onChange={handleChange} className="form-input" placeholder="0.00" required />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Inventario;

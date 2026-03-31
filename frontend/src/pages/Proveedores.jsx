// src/pages/Proveedores.jsx
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';

const FORM_INICIAL = {
  nombre: '', contacto: '', telefono: '', email: '', direccion: ''
};

function Proveedores() {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargarProveedores(); }, []);

  const cargarProveedores = async () => {
    try {
      setLoading(true);
      const response = await api.get('/proveedores');
      if (response.success) setProveedores(response.data);
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setEditando(null);
    setForm(FORM_INICIAL);
    setShowModal(true);
  };

  const abrirModalEditar = (proveedor) => {
    setEditando(proveedor);
    setForm({
      nombre: proveedor.nombre || '',
      contacto: proveedor.contacto || '',
      telefono: proveedor.telefono || '',
      email: proveedor.email || '',
      direccion: proveedor.direccion || ''
    });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setEditando(null);
    setForm(FORM_INICIAL);
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return alert('El nombre es requerido');
    setGuardando(true);
    try {
      if (editando) {
        await api.put(`/proveedores/${editando.id}`, form);
      } else {
        await api.post('/proveedores', form);
      }
      await cargarProveedores();
      cerrarModal();
    } catch (error) {
      alert(error.error || 'Error al guardar proveedor');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (proveedor) => {
    if (!confirm(`¿Eliminar al proveedor "${proveedor.nombre}"?`)) return;
    try {
      await api.delete(`/proveedores/${proveedor.id}`);
      await cargarProveedores();
    } catch (error) {
      alert(error.error || 'Error al eliminar proveedor');
    }
  };

  const filtrados = proveedores.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Proveedores</h2>
        <p>Gestión de proveedores</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input
              type="text"
              placeholder="Buscar proveedores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
          <button className="btn btn-primary" onClick={abrirModalNuevo}>
            <Plus size={18} />
            Nuevo Proveedor
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Contacto</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    {searchTerm ? 'No se encontraron proveedores' : 'No hay proveedores registrados'}
                  </td>
                </tr>
              ) : (
                filtrados.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{p.id}</td>
                    <td style={{ fontWeight: '600' }}>{p.nombre}</td>
                    <td>{p.contacto || '-'}</td>
                    <td>{p.telefono || '-'}</td>
                    <td>{p.email || '-'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-sm btn-outline" onClick={() => abrirModalEditar(p)} title="Editar">
                          <Edit size={16} />
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleEliminar(p)} title="Eliminar">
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
          Total: {filtrados.length} de {proveedores.length} proveedores
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={cerrarModal}
        title={editando ? `Editar Proveedor — ${editando.id}` : 'Nuevo Proveedor'}
        footer={
          <>
            <button className="btn btn-outline" onClick={cerrarModal} disabled={guardando}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={guardando}>
              {guardando ? 'Guardando...' : editando ? 'Guardar Cambios' : 'Crear Proveedor'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nombre *</label>
            <input name="nombre" value={form.nombre} onChange={handleChange} className="form-input" placeholder="Nombre de la empresa" required />
          </div>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Contacto</label>
              <input name="contacto" value={form.contacto} onChange={handleChange} className="form-input" placeholder="Nombre del contacto" />
            </div>
            <div className="form-group">
              <label className="form-label">Teléfono</label>
              <input name="telefono" value={form.telefono} onChange={handleChange} className="form-input" placeholder="0000-0000" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className="form-input" placeholder="correo@proveedor.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Dirección</label>
            <textarea name="direccion" value={form.direccion} onChange={handleChange} className="form-textarea" placeholder="Dirección completa" rows={2} />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Proveedores;

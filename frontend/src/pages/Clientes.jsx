// src/pages/Clientes.jsx
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { clientesAPI } from '../services/api';
import Modal from '../components/common/Modal';

const FORM_INICIAL = {
  nombre: '', tipoDoc: '', numDoc: '', nrc: '',
  email: '', telefono: '', direccion: '', departamento: '', municipio: ''
};

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargarClientes(); }, []);

  const cargarClientes = async () => {
    try {
      setLoading(true);
      const response = await clientesAPI.getAll();
      if (response.success) setClientes(response.data);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setEditando(null);
    setForm(FORM_INICIAL);
    setShowModal(true);
  };

  const abrirModalEditar = (cliente) => {
    setEditando(cliente);
    setForm({
      nombre: cliente.nombre || '',
      tipoDoc: cliente.tipoDoc || '',
      numDoc: cliente.numDoc || '',
      nrc: cliente.nrc || '',
      email: cliente.email || '',
      telefono: cliente.telefono || '',
      direccion: cliente.direccion || '',
      departamento: cliente.departamento || '',
      municipio: cliente.municipio || ''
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
        await clientesAPI.update(editando.id, form);
      } else {
        await clientesAPI.create(form);
      }
      await cargarClientes();
      cerrarModal();
    } catch (error) {
      alert(error.error || 'Error al guardar cliente');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (cliente) => {
    if (!confirm(`¿Eliminar al cliente "${cliente.nombre}"?`)) return;
    try {
      await clientesAPI.delete(cliente.id);
      await cargarClientes();
    } catch (error) {
      alert(error.error || 'Error al eliminar cliente');
    }
  };

  const clientesFiltrados = clientes.filter(c =>
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Clientes</h2>
        <p>Gestión de clientes</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input
              type="text"
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
          <button className="btn btn-primary" onClick={abrirModalNuevo}>
            <Plus size={18} />
            Nuevo Cliente
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Documento</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientesFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    {searchTerm ? 'No se encontraron clientes' : 'No hay clientes registrados'}
                  </td>
                </tr>
              ) : (
                clientesFiltrados.map((cliente) => (
                  <tr key={cliente.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{cliente.id}</td>
                    <td style={{ fontWeight: '600' }}>{cliente.nombre}</td>
                    <td>
                      {cliente.tipoDoc && cliente.numDoc
                        ? <span>{cliente.tipoDoc}: {cliente.numDoc}</span>
                        : <span style={{ color: 'var(--text-tertiary)' }}>-</span>}
                    </td>
                    <td>{cliente.telefono || '-'}</td>
                    <td>{cliente.email || '-'}</td>
                    <td>
                      <span className={`badge ${cliente.activo ? 'badge-success' : 'badge-danger'}`}>
                        {cliente.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-sm btn-outline" onClick={() => abrirModalEditar(cliente)} title="Editar">
                          <Edit size={16} />
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleEliminar(cliente)} title="Eliminar">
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
          Mostrando {clientesFiltrados.length} de {clientes.length} clientes
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={cerrarModal}
        title={editando ? `Editar Cliente — ${editando.id}` : 'Nuevo Cliente'}
        footer={
          <>
            <button className="btn btn-outline" onClick={cerrarModal} disabled={guardando}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={guardando}>
              {guardando ? 'Guardando...' : editando ? 'Guardar Cambios' : 'Crear Cliente'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nombre *</label>
            <input name="nombre" value={form.nombre} onChange={handleChange} className="form-input" placeholder="Nombre completo" required />
          </div>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Tipo Documento</label>
              <select name="tipoDoc" value={form.tipoDoc} onChange={handleChange} className="form-select">
                <option value="">Seleccionar</option>
                <option value="DUI">DUI</option>
                <option value="NIT">NIT</option>
                <option value="PASAPORTE">Pasaporte</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Número Documento</label>
              <input name="numDoc" value={form.numDoc} onChange={handleChange} className="form-input" placeholder="00000000-0" />
            </div>
          </div>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">NRC</label>
              <input name="nrc" value={form.nrc} onChange={handleChange} className="form-input" placeholder="NRC" />
            </div>
            <div className="form-group">
              <label className="form-label">Teléfono</label>
              <input name="telefono" value={form.telefono} onChange={handleChange} className="form-input" placeholder="0000-0000" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className="form-input" placeholder="correo@ejemplo.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Dirección</label>
            <textarea name="direccion" value={form.direccion} onChange={handleChange} className="form-textarea" placeholder="Dirección completa" rows={2} />
          </div>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Departamento</label>
              <input name="departamento" value={form.departamento} onChange={handleChange} className="form-input" placeholder="Departamento" />
            </div>
            <div className="form-group">
              <label className="form-label">Municipio</label>
              <input name="municipio" value={form.municipio} onChange={handleChange} className="form-input" placeholder="Municipio" />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Clientes;

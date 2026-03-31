// src/pages/Gastos.jsx
import { useState, useEffect } from 'react';
import { Plus, DollarSign, Calendar } from 'lucide-react';
import { gastosAPI } from '../services/api';
import Modal from '../components/common/Modal';

const FORM_GASTO = { tipo: '', descripcion: '', cantidad: '', precioUnitario: '', total: '', referencia: '' };
const FORM_RECURRENTE = { tipo: '', descripcion: '', monto: '', diaDelMes: '' };

const TIPOS_GASTO = ['COMPRA', 'SERVICIO', 'NOMINA', 'ARRIENDO', 'UTILITIES', 'MARKETING', 'MANTENIMIENTO', 'OTRO'];

function Gastos() {
  const [gastos, setGastos] = useState([]);
  const [gastosRecurrentes, setGastosRecurrentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vista, setVista] = useState('gastos');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [showModalGasto, setShowModalGasto] = useState(false);
  const [showModalRecurrente, setShowModalRecurrente] = useState(false);
  const [formGasto, setFormGasto] = useState(FORM_GASTO);
  const [formRecurrente, setFormRecurrente] = useState(FORM_RECURRENTE);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (vista === 'gastos') {
      cargarGastos();
    } else {
      cargarGastosRecurrentes();
    }
  }, [vista]);

  const cargarGastos = async () => {
    try {
      setLoading(true);
      const response = await gastosAPI.getAll();
      if (response.success) setGastos(response.data);
    } catch (error) {
      console.error('Error al cargar gastos:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarGastosRecurrentes = async () => {
    try {
      setLoading(true);
      const response = await gastosAPI.getRecurrentes();
      if (response.success) setGastosRecurrentes(response.data);
    } catch (error) {
      console.error('Error al cargar gastos recurrentes:', error);
    } finally {
      setLoading(false);
    }
  };

  const ejecutarGastosRecurrentes = async () => {
    if (!confirm('¿Ejecutar gastos recurrentes del día de hoy?')) return;
    try {
      const response = await gastosAPI.ejecutarRecurrentes();
      if (response.success) {
        alert(response.message);
        cargarGastos();
      }
    } catch (error) {
      alert(error.error || 'Error al ejecutar gastos recurrentes');
    }
  };

  const handleChangeGasto = (e) => {
    const { name, value } = e.target;
    setFormGasto(prev => {
      const nuevo = { ...prev, [name]: value };
      // Auto-calcular total si hay cantidad y precio
      if ((name === 'cantidad' || name === 'precioUnitario') && nuevo.cantidad && nuevo.precioUnitario) {
        nuevo.total = (parseFloat(nuevo.cantidad) * parseFloat(nuevo.precioUnitario)).toFixed(2);
      }
      return nuevo;
    });
  };

  const handleSubmitGasto = async (e) => {
    e.preventDefault();
    if (!formGasto.tipo || !formGasto.descripcion || !formGasto.total) {
      return alert('Tipo, descripción y total son requeridos');
    }
    setGuardando(true);
    try {
      await gastosAPI.create(formGasto);
      await cargarGastos();
      setShowModalGasto(false);
      setFormGasto(FORM_GASTO);
    } catch (error) {
      alert(error.error || 'Error al crear gasto');
    } finally {
      setGuardando(false);
    }
  };

  const handleSubmitRecurrente = async (e) => {
    e.preventDefault();
    if (!formRecurrente.tipo || !formRecurrente.descripcion || !formRecurrente.monto || !formRecurrente.diaDelMes) {
      return alert('Todos los campos son requeridos');
    }
    setGuardando(true);
    try {
      await gastosAPI.createRecurrente(formRecurrente);
      await cargarGastosRecurrentes();
      setShowModalRecurrente(false);
      setFormRecurrente(FORM_RECURRENTE);
    } catch (error) {
      alert(error.error || 'Error al crear gasto recurrente');
    } finally {
      setGuardando(false);
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-SV', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  const gastosFiltrados = filtroTipo ? gastos.filter(g => g.tipo === filtroTipo) : gastos;
  const totalGastos = gastosFiltrados.reduce((sum, g) => sum + parseFloat(g.total), 0);
  const tiposGasto = [...new Set(gastos.map(g => g.tipo))];

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Gastos</h2>
        <p>Gestión de gastos y gastos recurrentes</p>
      </div>

      {/* Tabs */}
      <div className="card" style={{ marginBottom: '1rem', padding: '0' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setVista('gastos')}
            style={{ flex: 1, padding: '1rem', border: 'none', background: vista === 'gastos' ? 'white' : 'var(--bg-tertiary)', borderBottom: vista === 'gastos' ? '2px solid var(--primary)' : 'none', cursor: 'pointer', fontWeight: vista === 'gastos' ? '600' : '400', color: vista === 'gastos' ? 'var(--primary)' : 'var(--text-secondary)' }}
          >
            <DollarSign size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Gastos
          </button>
          <button
            onClick={() => setVista('recurrentes')}
            style={{ flex: 1, padding: '1rem', border: 'none', background: vista === 'recurrentes' ? 'white' : 'var(--bg-tertiary)', borderBottom: vista === 'recurrentes' ? '2px solid var(--primary)' : 'none', cursor: 'pointer', fontWeight: vista === 'recurrentes' ? '600' : '400', color: vista === 'recurrentes' ? 'var(--primary)' : 'var(--text-secondary)' }}
          >
            <Calendar size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Gastos Recurrentes
          </button>
        </div>
      </div>

      {vista === 'gastos' ? (
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} className="form-select" style={{ width: 'auto' }}>
                <option value="">Todos los tipos</option>
                {tiposGasto.map(tipo => (
                  <option key={tipo} value={tipo}>{tipo}</option>
                ))}
              </select>
              <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>
                Total: ${totalGastos.toFixed(2)}
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => setShowModalGasto(true)}>
              <Plus size={18} />
              Nuevo Gasto
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th>Cantidad</th>
                  <th>Precio Unit.</th>
                  <th>Total</th>
                  <th>Referencia</th>
                </tr>
              </thead>
              <tbody>
                {gastosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                      No hay gastos registrados
                    </td>
                  </tr>
                ) : (
                  gastosFiltrados.map((gasto) => (
                    <tr key={gasto.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{gasto.id}</td>
                      <td>{formatearFecha(gasto.fecha)}</td>
                      <td><span className="badge badge-info">{gasto.tipo}</span></td>
                      <td>{gasto.descripcion}</td>
                      <td>{gasto.cantidad || '-'}</td>
                      <td>{gasto.precioUnitario ? `$${parseFloat(gasto.precioUnitario).toFixed(2)}` : '-'}</td>
                      <td style={{ fontWeight: '700' }}>${parseFloat(gasto.total).toFixed(2)}</td>
                      <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{gasto.referencia || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Gastos Recurrentes Configurados</div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-success" onClick={ejecutarGastosRecurrentes}>
                Ejecutar Hoy
              </button>
              <button className="btn btn-primary" onClick={() => setShowModalRecurrente(true)}>
                <Plus size={18} />
                Nuevo Recurrente
              </button>
            </div>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th>Monto</th>
                  <th>Día del Mes</th>
                  <th>Última Ejecución</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {gastosRecurrentes.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                      No hay gastos recurrentes configurados
                    </td>
                  </tr>
                ) : (
                  gastosRecurrentes.map((gr) => (
                    <tr key={gr.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{gr.id}</td>
                      <td><span className="badge badge-warning">{gr.tipo}</span></td>
                      <td>{gr.descripcion}</td>
                      <td style={{ fontWeight: '700' }}>${parseFloat(gr.monto).toFixed(2)}</td>
                      <td style={{ textAlign: 'center' }}>{gr.diaDelMes}</td>
                      <td>{gr.ultimaEjecucion ? formatearFecha(gr.ultimaEjecucion) : 'Nunca'}</td>
                      <td>
                        <span className={`badge ${gr.activo ? 'badge-success' : 'badge-danger'}`}>
                          {gr.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Nuevo Gasto */}
      <Modal
        isOpen={showModalGasto}
        onClose={() => { setShowModalGasto(false); setFormGasto(FORM_GASTO); }}
        title="Nuevo Gasto"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => { setShowModalGasto(false); setFormGasto(FORM_GASTO); }} disabled={guardando}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmitGasto} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Registrar Gasto'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmitGasto}>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Tipo *</label>
              <select name="tipo" value={formGasto.tipo} onChange={handleChangeGasto} className="form-select">
                <option value="">Seleccionar</option>
                {TIPOS_GASTO.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Referencia</label>
              <input name="referencia" value={formGasto.referencia} onChange={handleChangeGasto} className="form-input" placeholder="N° factura, etc." />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Descripción *</label>
            <input name="descripcion" value={formGasto.descripcion} onChange={handleChangeGasto} className="form-input" placeholder="Descripción del gasto" required />
          </div>
          <div className="grid grid-cols-3" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Cantidad</label>
              <input name="cantidad" type="number" min="0" step="1" value={formGasto.cantidad} onChange={handleChangeGasto} className="form-input" placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Precio Unitario</label>
              <input name="precioUnitario" type="number" step="0.01" min="0" value={formGasto.precioUnitario} onChange={handleChangeGasto} className="form-input" placeholder="0.00" />
            </div>
            <div className="form-group">
              <label className="form-label">Total *</label>
              <input name="total" type="number" step="0.01" min="0" value={formGasto.total} onChange={handleChangeGasto} className="form-input" placeholder="0.00" required />
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal Nuevo Gasto Recurrente */}
      <Modal
        isOpen={showModalRecurrente}
        onClose={() => { setShowModalRecurrente(false); setFormRecurrente(FORM_RECURRENTE); }}
        title="Nuevo Gasto Recurrente"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => { setShowModalRecurrente(false); setFormRecurrente(FORM_RECURRENTE); }} disabled={guardando}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmitRecurrente} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Crear Recurrente'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmitRecurrente}>
          <div className="form-group">
            <label className="form-label">Tipo *</label>
            <select name="tipo" value={formRecurrente.tipo} onChange={(e) => setFormRecurrente(p => ({ ...p, tipo: e.target.value }))} className="form-select">
              <option value="">Seleccionar</option>
              {TIPOS_GASTO.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Descripción *</label>
            <input name="descripcion" value={formRecurrente.descripcion} onChange={(e) => setFormRecurrente(p => ({ ...p, descripcion: e.target.value }))} className="form-input" placeholder="Ej: Pago de renta" required />
          </div>
          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Monto *</label>
              <input type="number" step="0.01" min="0" value={formRecurrente.monto} onChange={(e) => setFormRecurrente(p => ({ ...p, monto: e.target.value }))} className="form-input" placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label className="form-label">Día del Mes *</label>
              <input type="number" min="1" max="31" value={formRecurrente.diaDelMes} onChange={(e) => setFormRecurrente(p => ({ ...p, diaDelMes: e.target.value }))} className="form-input" placeholder="1-31" required />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Gastos;

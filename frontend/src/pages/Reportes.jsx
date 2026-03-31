// src/pages/Reportes.jsx
import { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, TrendingDown, DollarSign, Package, Users, ShoppingCart } from 'lucide-react';
import { estadisticasAPI } from '../services/api';

function Reportes() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [periodoVentas, setPeriodoVentas] = useState('mes');

  useEffect(() => { cargarEstadisticas(); }, []);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      const response = await estadisticasAPI.getDashboard();
      if (response.success) setStats(response.data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>Reportes</h2>
        <p>Resumen estadístico del negocio</p>
      </div>

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Productos</p>
              <p style={{ fontSize: '2rem', fontWeight: '700' }}>{stats?.productos ?? 0}</p>
            </div>
            <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Package size={28} style={{ color: '#2563eb' }} />
            </div>
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Clientes</p>
              <p style={{ fontSize: '2rem', fontWeight: '700' }}>{stats?.clientes ?? 0}</p>
            </div>
            <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={28} style={{ color: '#10b981' }} />
            </div>
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Ventas Hoy</p>
              <p style={{ fontSize: '2rem', fontWeight: '700' }}>{stats?.ventasHoy ?? 0}</p>
            </div>
            <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingCart size={28} style={{ color: '#f59e0b' }} />
            </div>
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Ingresos</p>
              <p style={{ fontSize: '2rem', fontWeight: '700' }}>${(stats?.ingresos ?? 0).toFixed(2)}</p>
            </div>
            <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={28} style={{ color: '#ef4444' }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2">
        {/* Ventas por período */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} style={{ color: 'var(--success)' }} />
              Ventas
            </div>
            <select value={periodoVentas} onChange={(e) => setPeriodoVentas(e.target.value)} className="form-select" style={{ width: 'auto' }}>
              <option value="hoy">Hoy</option>
              <option value="semana">Esta semana</option>
              <option value="mes">Este mes</option>
              <option value="año">Este año</option>
            </select>
          </div>
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
            <BarChart2 size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p>Gráfico de ventas próximamente</p>
          </div>
        </div>

        {/* Gastos */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingDown size={20} style={{ color: 'var(--danger)' }} />
              Gastos del Mes
            </div>
          </div>
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
            <BarChart2 size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p>Gráfico de gastos próximamente</p>
          </div>
        </div>

        {/* Productos más vendidos */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Productos más vendidos</div>
          </div>
          {stats?.productosMasVendidos?.length > 0 ? (
            <table style={{ width: '100%' }}>
              <thead>
                <tr><th>Producto</th><th>Unidades</th><th>Total</th></tr>
              </thead>
              <tbody>
                {stats.productosMasVendidos.map((p, i) => (
                  <tr key={i}>
                    <td>{p.nombre}</td>
                    <td>{p.cantidad}</td>
                    <td>${p.total?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              Sin datos disponibles
            </div>
          )}
        </div>

        {/* Clientes top */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Mejores clientes</div>
          </div>
          {stats?.clientesTop?.length > 0 ? (
            <table style={{ width: '100%' }}>
              <thead>
                <tr><th>Cliente</th><th>Compras</th><th>Total</th></tr>
              </thead>
              <tbody>
                {stats.clientesTop.map((c, i) => (
                  <tr key={i}>
                    <td>{c.nombre}</td>
                    <td>{c.compras}</td>
                    <td>${c.total?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              Sin datos disponibles
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reportes;

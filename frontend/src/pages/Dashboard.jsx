// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { Package, Users, ShoppingCart, DollarSign } from 'lucide-react';
import { estadisticasAPI } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState({
    productos: 0,
    clientes: 0,
    ventasHoy: 0,
    ingresos: 0
  });

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      const response = await estadisticasAPI.getDashboard();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const cards = [
    {
      title: 'Productos',
      value: stats.productos || 0,
      icon: Package,
      color: '#3b82f6',
      bg: '#dbeafe'
    },
    {
      title: 'Clientes',
      value: stats.clientes || 0,
      icon: Users,
      color: '#10b981',
      bg: '#d1fae5'
    },
    {
      title: 'Ventas Hoy',
      value: stats.ventasHoy || 0,
      icon: ShoppingCart,
      color: '#f59e0b',
      bg: '#fef3c7'
    },
    {
      title: 'Ingresos',
      value: `$${(stats.ingresos || 0).toFixed(2)}`,
      icon: DollarSign,
      color: '#ef4444',
      bg: '#fee2e2'
    }
  ];

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Resumen general del sistema</p>
      </div>

      <div className="grid grid-cols-4">
        {cards.map((card, index) => (
          <div key={index} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  {card.title}
                </p>
                <p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {card.value}
                </p>
              </div>
              <div 
                style={{ 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '12px', 
                  background: card.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <card.icon size={30} style={{ color: card.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Bienvenido a METRIMAQ</h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          Sistema de gestión de inventario, ventas y facturación electrónica.
        </p>
        <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>
          Selecciona una opción del menú para comenzar.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;

// src/components/layout/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard, Package, Users, ShoppingCart, FileText,
  DollarSign, Receipt, Truck, ClipboardList, Monitor,
  ArrowLeftRight, BarChart2, Settings, Sun, Moon, Laptop
} from 'lucide-react';

const navGroups = [
  {
    label: 'General',
    items: [
      { path: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/reportes',    icon: BarChart2,        label: 'Reportes' }
    ]
  },
  {
    label: 'Ventas',
    items: [
      { path: '/punto-venta',  icon: Monitor,       label: 'Punto de Venta' },
      { path: '/ventas',       icon: ShoppingCart,  label: 'Registro de Ventas' },
      { path: '/cotizaciones', icon: FileText,       label: 'Cotizaciones' },
      { path: '/clientes',     icon: Users,          label: 'Clientes' }
    ]
  },
  {
    label: 'Inventario',
    items: [
      { path: '/inventario',    icon: Package,       label: 'Inventario' },
      { path: '/movimientos',   icon: ArrowLeftRight, label: 'Movimientos' },
      { path: '/proveedores',   icon: Truck,          label: 'Proveedores' },
      { path: '/ordenes-compra',icon: ClipboardList,  label: 'Órdenes de Compra' }
    ]
  },
  {
    label: 'Finanzas',
    items: [
      { path: '/gastos',      icon: DollarSign, label: 'Gastos' },
      { path: '/facturacion', icon: Receipt,    label: 'Facturación DTE' }
    ]
  },
  {
    label: 'Sistema',
    items: [
      { path: '/configuracion', icon: Settings, label: 'Configuración' }
    ]
  }
];

const THEME_ICONS = { light: Sun, dark: Moon, auto: Laptop };
const THEME_LABELS = { light: 'Claro', dark: 'Oscuro', auto: 'Auto' };
const THEME_CYCLE = { light: 'dark', dark: 'auto', auto: 'light' };

function Sidebar() {
  const { theme, setTheme, siteName, siteLogo } = useTheme();
  const ThemeIcon = THEME_ICONS[theme] ?? Sun;
  const initials = siteName ? siteName.slice(0, 2).toUpperCase() : 'MT';

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        {siteLogo
          ? <img src={siteLogo} alt="logo" className="sidebar-logo" />
          : <div className="sidebar-logo-placeholder">{initials}</div>
        }
        <div className="sidebar-header-text">
          <h1>{siteName || 'METRIMAQ'}</h1>
          <p>Sistema de Gestión</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="nav-group-label">{group.label}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <item.icon />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer — theme toggle */}
      <div className="sidebar-footer">
        <span style={{ fontSize: '0.7rem', color: 'var(--sidebar-label)' }}>
          © 2024 METRIMAQ
        </span>
        <button
          className="theme-toggle-btn"
          onClick={() => setTheme(THEME_CYCLE[theme])}
          title={`Modo: ${THEME_LABELS[theme]} — clic para cambiar`}
        >
          <ThemeIcon size={13} />
          {THEME_LABELS[theme]}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

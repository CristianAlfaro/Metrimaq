// src/pages/Configuracion.jsx
import { useState, useRef } from 'react';
import { Save, Building, FileText, Mail, Palette, Upload, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

// ── Campo debe estar FUERA del componente principal ──
function Campo({ clave, label, placeholder, tipo = 'text', value, onChange }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        type={tipo}
        value={value || ''}
        onChange={(e) => onChange(clave, e.target.value)}
        className="form-input"
        placeholder={placeholder}
      />
    </div>
  );
}

const SECCIONES = [
  { id: 'apariencia', label: 'Apariencia',        icon: Palette  },
  { id: 'empresa',    label: 'Empresa',            icon: Building },
  { id: 'dte',        label: 'Facturación DTE',    icon: FileText },
  { id: 'email',      label: 'Email',              icon: Mail     }
];

const THEME_OPTIONS = [
  { value: 'auto',  label: 'Automático (sistema)', desc: 'Sigue la configuración de tu sistema operativo' },
  { value: 'light', label: 'Modo Claro',            desc: 'Siempre usar tema claro' },
  { value: 'dark',  label: 'Modo Oscuro',           desc: 'Siempre usar tema oscuro' }
];

const getCfg = (key, fallback = '') => localStorage.getItem(`cfg_${key}`) || fallback;

function Configuracion() {
  const { theme, setTheme, siteName, setSiteName, siteLogo, setSiteLogo } = useTheme();

  const [seccion, setSeccion] = useState('apariencia');
  const [nombreSitio, setNombreSitio] = useState(siteName);
  const [guardando, setGuardando] = useState(false);
  const logoInputRef = useRef(null);

  const [empresa, setEmpresa] = useState({
    empresa_nombre:       getCfg('empresa_nombre'),
    empresa_nit:          getCfg('empresa_nit'),
    empresa_nrc:          getCfg('empresa_nrc'),
    empresa_telefono:     getCfg('empresa_telefono'),
    empresa_email:        getCfg('empresa_email'),
    empresa_direccion:    getCfg('empresa_direccion'),
    empresa_departamento: getCfg('empresa_departamento'),
    empresa_municipio:    getCfg('empresa_municipio'),
  });

  const [dte, setDte] = useState({
    dte_ambiente:          getCfg('dte_ambiente', '01'),
    dte_actividad_codigo:  getCfg('dte_actividad_codigo'),
    dte_actividad_desc:    getCfg('dte_actividad_desc'),
    dte_url_firmador:      getCfg('dte_url_firmador'),
    dte_url_mh:            getCfg('dte_url_mh'),
  });

  const [email, setEmail] = useState({
    email_host: getCfg('email_host', 'smtp.gmail.com'),
    email_port: getCfg('email_port', '587'),
    email_user: getCfg('email_user'),
    email_pass: getCfg('email_pass'),
  });

  // ── Handlers ──
  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 512 * 1024) { alert('El logo debe pesar menos de 512 KB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setSiteLogo(ev.target.result);
    reader.readAsDataURL(file);
  };

  const setField = (setter) => (clave, valor) => setter(prev => ({ ...prev, [clave]: valor }));

  const guardar = (data) => {
    setGuardando(true);
    Object.entries(data).forEach(([k, v]) => localStorage.setItem(`cfg_${k}`, v));
    setTimeout(() => { setGuardando(false); alert('Guardado correctamente'); }, 250);
  };

  const guardarApariencia = () => {
    setSiteName(nombreSitio.trim() || 'METRIMAQ');
    alert('Apariencia guardada correctamente');
  };

  return (
    <div>
      <div className="page-header">
        <h2>Configuración</h2>
        <p>Ajustes del sistema y la apariencia</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '210px 1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Menú lateral */}
        <div className="card" style={{ padding: '0.5rem' }}>
          {SECCIONES.map(s => (
            <button
              key={s.id}
              onClick={() => setSeccion(s.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                width: '100%', padding: '0.65rem 0.85rem', border: 'none',
                borderRadius: 'var(--border-radius-sm)', cursor: 'pointer',
                background: seccion === s.id ? 'var(--primary-faded)' : 'transparent',
                color: seccion === s.id ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: seccion === s.id ? '600' : '400',
                textAlign: 'left', marginBottom: '0.2rem', fontSize: '0.875rem',
                transition: 'var(--transition-fast)'
              }}
            >
              <s.icon size={16} />
              {s.label}
            </button>
          ))}
        </div>

        {/* Panel de contenido */}
        <div className="card">

          {/* ── Apariencia ── */}
          {seccion === 'apariencia' && (
            <>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem', fontWeight: '600' }}>Apariencia del Sistema</h3>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ marginBottom: '0.75rem' }}>Tema de color</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {THEME_OPTIONS.map(opt => (
                    <label
                      key={opt.value}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.75rem',
                        padding: '0.85rem 1rem',
                        border: `2px solid ${theme === opt.value ? 'var(--primary)' : 'var(--border-color)'}`,
                        borderRadius: 'var(--border-radius-sm)', cursor: 'pointer',
                        background: theme === opt.value ? 'var(--primary-faded)' : 'var(--bg-secondary)',
                        transition: 'var(--transition-fast)'
                      }}
                    >
                      <input
                        type="radio"
                        name="theme"
                        value={opt.value}
                        checked={theme === opt.value}
                        onChange={() => setTheme(opt.value)}
                        style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                      />
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.875rem', color: 'var(--text-primary)' }}>{opt.label}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: '1px' }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ padding: '1rem', borderRadius: 'var(--border-radius-sm)', background: 'var(--bg-tertiary)', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '0.6rem' }}>Vista previa</p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="badge badge-success">Activo</span>
                  <span className="badge badge-warning">Pendiente</span>
                  <span className="badge badge-danger">Inactivo</span>
                  <span className="badge badge-info">Info</span>
                  <button className="btn btn-primary btn-sm">Primario</button>
                  <button className="btn btn-outline btn-sm">Secundario</button>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Nombre del sitio</label>
                <input
                  type="text"
                  value={nombreSitio}
                  onChange={(e) => setNombreSitio(e.target.value)}
                  className="form-input"
                  placeholder="METRIMAQ"
                  maxLength={30}
                />
                <p style={{ fontSize: '0.73rem', color: 'var(--text-tertiary)', marginTop: '0.3rem' }}>
                  Se muestra en la barra lateral
                </p>
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Logo del sitio</label>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  {siteLogo ? (
                    <div style={{ position: 'relative', display: 'inline-flex' }}>
                      <img src={siteLogo} alt="Logo" style={{ width: '64px', height: '64px', borderRadius: '10px', objectFit: 'cover', border: '2px solid var(--border-color)' }} />
                      <button
                        onClick={() => setSiteLogo(null)}
                        style={{ position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', borderRadius: '50%', background: 'var(--danger)', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ) : (
                    <div style={{ width: '64px', height: '64px', borderRadius: '10px', border: '2px dashed var(--border-color)', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
                      <Upload size={22} />
                    </div>
                  )}
                  <div>
                    <button className="btn btn-outline btn-sm" onClick={() => logoInputRef.current?.click()} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Upload size={14} />
                      {siteLogo ? 'Cambiar logo' : 'Subir logo'}
                    </button>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', marginTop: '0.4rem' }}>PNG, JPG o SVG · Máx. 512 KB</p>
                  </div>
                </div>
                <input ref={logoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} />
              </div>

              <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <button className="btn btn-primary" onClick={guardarApariencia} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Save size={16} /> Guardar Apariencia
                </button>
              </div>
            </>
          )}

          {/* ── Empresa ── */}
          {seccion === 'empresa' && (
            <>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem', fontWeight: '600' }}>Datos de la Empresa</h3>
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <Campo clave="empresa_nombre"       label="Nombre"       placeholder="METRIMAQ"          value={empresa.empresa_nombre}       onChange={setField(setEmpresa)} />
                <Campo clave="empresa_nit"          label="NIT"          placeholder="0000-000000-000-0"  value={empresa.empresa_nit}          onChange={setField(setEmpresa)} />
                <Campo clave="empresa_nrc"          label="NRC"          placeholder="000000-0"           value={empresa.empresa_nrc}          onChange={setField(setEmpresa)} />
                <Campo clave="empresa_telefono"     label="Teléfono"     placeholder="0000-0000"          value={empresa.empresa_telefono}     onChange={setField(setEmpresa)} />
              </div>
              <Campo clave="empresa_email"        label="Email"      placeholder="info@empresa.com"  tipo="email" value={empresa.empresa_email}     onChange={setField(setEmpresa)} />
              <Campo clave="empresa_direccion"    label="Dirección"  placeholder="Dirección completa"             value={empresa.empresa_direccion} onChange={setField(setEmpresa)} />
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <Campo clave="empresa_departamento" label="Departamento" placeholder="San Salvador" value={empresa.empresa_departamento} onChange={setField(setEmpresa)} />
                <Campo clave="empresa_municipio"    label="Municipio"    placeholder="San Salvador" value={empresa.empresa_municipio}    onChange={setField(setEmpresa)} />
              </div>
              <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-color)', marginTop: '0.5rem' }}>
                <button className="btn btn-primary" onClick={() => guardar(empresa)} disabled={guardando} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Save size={16} /> {guardando ? 'Guardando...' : 'Guardar Empresa'}
                </button>
              </div>
            </>
          )}

          {/* ── DTE ── */}
          {seccion === 'dte' && (
            <>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem', fontWeight: '600' }}>Facturación Electrónica (DTE)</h3>
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Ambiente</label>
                  <select value={dte.dte_ambiente} onChange={(e) => setDte(p => ({ ...p, dte_ambiente: e.target.value }))} className="form-select">
                    <option value="01">01 — Pruebas</option>
                    <option value="00">00 — Producción</option>
                  </select>
                </div>
                <Campo clave="dte_actividad_codigo" label="Código Actividad" placeholder="46900" value={dte.dte_actividad_codigo} onChange={setField(setDte)} />
              </div>
              <Campo clave="dte_actividad_desc"  label="Descripción Actividad"     placeholder="Venta al por mayor..." value={dte.dte_actividad_desc}  onChange={setField(setDte)} />
              <Campo clave="dte_url_firmador"    label="URL Servicio Firmador"      placeholder="https://..."           value={dte.dte_url_firmador}    onChange={setField(setDte)} />
              <Campo clave="dte_url_mh"          label="URL Ministerio de Hacienda" placeholder="https://..."           value={dte.dte_url_mh}          onChange={setField(setDte)} />
              <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-color)', marginTop: '0.5rem' }}>
                <button className="btn btn-primary" onClick={() => guardar(dte)} disabled={guardando} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Save size={16} /> {guardando ? 'Guardando...' : 'Guardar DTE'}
                </button>
              </div>
            </>
          )}

          {/* ── Email ── */}
          {seccion === 'email' && (
            <>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem', fontWeight: '600' }}>Configuración SMTP</h3>
              <Campo clave="email_host" label="Servidor SMTP"   placeholder="smtp.gmail.com"  value={email.email_host} onChange={setField(setEmail)} />
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <Campo clave="email_port" label="Puerto"  placeholder="587"              value={email.email_port} onChange={setField(setEmail)} />
                <Campo clave="email_user" label="Usuario" placeholder="correo@gmail.com" value={email.email_user} onChange={setField(setEmail)} />
              </div>
              <Campo clave="email_pass" label="Contraseña de aplicación" placeholder="••••••••" tipo="password" value={email.email_pass} onChange={setField(setEmail)} />
              <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-color)', marginTop: '0.5rem' }}>
                <button className="btn btn-primary" onClick={() => guardar(email)} disabled={guardando} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Save size={16} /> {guardando ? 'Guardando...' : 'Guardar Email'}
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}

export default Configuracion;

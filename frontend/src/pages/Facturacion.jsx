// src/pages/Facturacion.jsx
function Facturacion() {
  return (
    <div>
      <div className="page-header">
        <h2>Facturación Electrónica</h2>
        <p>Sistema de DTEs - Ministerio de Hacienda El Salvador</p>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Documentos Tributarios Electrónicos</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Este módulo permite generar, firmar y transmitir DTEs al Ministerio de Hacienda.
        </p>
        <div className="grid grid-cols-3" style={{ marginTop: '2rem' }}>
          <div className="card" style={{ background: 'var(--bg-secondary)' }}>
            <h4>01 - Factura</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Factura Electrónica
            </p>
          </div>
          <div className="card" style={{ background: 'var(--bg-secondary)' }}>
            <h4>03 - CCF</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Comprobante de Crédito Fiscal
            </p>
          </div>
          <div className="card" style={{ background: 'var(--bg-secondary)' }}>
            <h4>05 - Nota de Crédito</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Nota de Crédito Electrónica
            </p>
          </div>
        </div>
        <p style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Módulo en desarrollo - Próximamente disponible
        </p>
      </div>
    </div>
  );
}

export default Facturacion;

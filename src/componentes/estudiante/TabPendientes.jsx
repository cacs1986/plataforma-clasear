import React from 'react';
import { formatearTexto } from '../../utils/helpers';

const TabPendientes = ({ pendientes }) => {
  if (pendientes.length === 0) {
    return (
      <div className="text-center py-5 bg-light rounded-4 border">
        <span className="material-symbols-outlined display-1 text-muted mb-3 opacity-25">check_circle</span>
        <h5 className="fw-bold text-azul">¡Todo al día!</h5>
        <p className="text-muted mb-0">No tenés reservas pendientes de pago.</p>
      </div>
    );
  }

  return (
    <div className="animate__animated animate__fadeIn">
      <div className="alert alert-warning border-warning bg-warning bg-opacity-10 rounded-4 p-4 mb-4 d-flex align-items-start gap-3 shadow-sm">
        <span className="material-symbols-outlined text-warning fs-1">info</span>
        <div>
          <h5 className="fw-bold text-dark mb-1">¿Cómo confirmar estas clases?</h5>
          <p className="mb-0 text-dark small">Para habilitar el link de la videollamada, realizá el pago al alias <strong>CLASEAR.PAGOS</strong> y enviá el comprobante a nuestro WhatsApp.</p>
        </div>
      </div>
      <div className="row g-4">
        {pendientes.map(clase => (
          <div key={clase.id} className="col-md-6 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 h-100 border-start border-4 border-warning">
              <div className="card-body p-4 d-flex flex-column">
                <div className="d-flex justify-content-between mb-3">
                  <span className="badge bg-warning bg-opacity-10 text-dark border border-warning rounded-pill px-3 py-2 fw-bold d-flex align-items-center">
                    <span className="material-symbols-outlined fs-6 me-1">schedule</span> PENDIENTE
                  </span>
                </div>
                <h5 className="fw-bold mb-1 text-azul">{formatearTexto(clase.materiaNombre) || 'Clase Particular'}</h5>
                <p className="text-muted small mb-3">Prof. {formatearTexto(clase.profeNombre)}</p>
                <div className="bg-light rounded-3 p-3 mb-4 mt-auto">
                  <div className="d-flex justify-content-between small mb-1"><span className="text-muted">Fecha:</span><span className="fw-bold">{clase.fecha.split('-').reverse().join('/')}</span></div>
                  <div className="d-flex justify-content-between small"><span className="text-muted">Hora:</span><span className="fw-bold">{clase.hora} hs</span></div>
                </div>
                <button className="btn btn-light border text-muted w-100 rounded-pill fw-bold d-flex align-items-center justify-content-center py-2" disabled>
                  <span className="material-symbols-outlined me-2">lock</span> Link bloqueado
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TabPendientes;
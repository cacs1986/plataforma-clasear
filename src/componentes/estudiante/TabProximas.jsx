import React from 'react';
import { formatearTexto } from '../../utils/helpers';

const TabProximas = ({ proximasAgrupadas }) => {
  if (Object.keys(proximasAgrupadas).length === 0) {
    return (
      <div className="text-center py-5 bg-light rounded-4 border">
        <span className="material-symbols-outlined display-1 text-muted mb-3 opacity-25">event_available</span>
        <h5 className="fw-bold text-azul">No tenés clases confirmadas</h5>
        <p className="text-muted mb-0">Buscá una nueva tutoría o revisá tus pendientes.</p>
      </div>
    );
  }

  return (
    <div className="animate__animated animate__fadeIn">
      {Object.entries(proximasAgrupadas).map(([mes, clasesMes]) => (
        <div key={mes} className="mb-5">
          <h5 className="fw-bold text-muted text-uppercase mb-4" style={{ letterSpacing: '2px' }}>{mes}</h5>
          <div className="row g-4">
            {clasesMes.map(clase => (
              <div key={clase.id} className="col-md-6 col-lg-4">
                <div className="card border-0 shadow-sm rounded-4 h-100 border-start border-4 border-success">
                  <div className="card-body p-4 d-flex flex-column">
                    <div className="d-flex justify-content-between mb-3">
                      <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fw-bold">
                        CONFIRMADA
                      </span>
                      <div className="text-end">
                        <small className="text-muted d-block fw-bold">{clase.fecha.split('-').reverse().join('/')}</small>
                        <small className="text-azul fw-bold">{clase.hora} hs</small>
                      </div>
                    </div>
                    <h4 className="fw-bold mb-1 text-azul">{formatearTexto(clase.materiaNombre || 'Clase Particular')}</h4>
                    <p className="text-muted small mb-4 d-flex align-items-center">
                      <span className="material-symbols-outlined fs-6 me-1">person</span>
                      Prof. <strong className="ms-1 text-dark">{formatearTexto(clase.profeNombre)}</strong>
                    </p>
                    <a 
                      href={clase.linkClase || `https://meet.jit.si/ClaseAr-${(clase.materiaNombre || 'clase').replace(/\s+/g, '')}-${clase.id}`} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="btn btn-clasear-verde mt-auto text-white rounded-pill fw-bold d-flex align-items-center justify-content-center py-2 shadow-sm"
                    >
                      <span className="material-symbols-outlined me-2">videocam</span> Unirse a Jitsi
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TabProximas;
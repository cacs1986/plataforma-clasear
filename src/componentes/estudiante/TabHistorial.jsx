import React from 'react';
import { formatearTexto } from '../../utils/helpers';

const TabHistorial = ({ historial }) => {
  if (historial.length === 0) {
    return (
      <div className="text-center py-5 bg-light rounded-4 border">
        <span className="material-symbols-outlined display-1 text-muted mb-3 opacity-25">history_off</span>
        <h5 className="fw-bold text-azul">No hay historial</h5>
        <p className="text-muted mb-0">Tus clases pasadas aparecerán aquí.</p>
      </div>
    );
  }

  return (
    <div className="animate__animated animate__fadeIn table-responsive bg-white rounded-4 shadow-sm border p-3">
      <table className="table align-middle table-hover mb-0">
        <thead className="table-light text-muted small text-uppercase">
          <tr>
            <th className="px-3">Fecha</th>
            <th>Materia</th>
            <th>Profesor</th>
            <th className="text-end px-3">Grabación (Válida 30 días)</th>
          </tr>
        </thead>
        <tbody>
          {historial.map(clase => (
            <tr key={clase.id}>
              <td className="px-3 fw-bold text-azul">{clase.fecha.split('-').reverse().join('/')}</td>
              <td className="fw-bold text-dark">{formatearTexto(clase.materiaNombre) || 'Clase Particular'}</td>
              <td className="text-muted">{formatearTexto(clase.profeNombre)}</td>
              <td className="text-end px-3">
                {clase.linkGrabacion ? (
                  <a href={clase.linkGrabacion} target="_blank" rel="noreferrer" className="btn btn-sm btn-light border text-primary rounded-pill px-3 py-1 fw-bold d-inline-flex align-items-center shadow-sm">
                    <span className="material-symbols-outlined me-1" style={{fontSize: '18px'}}>play_circle</span> Ver Video
                  </a>
                ) : (
                  <span className="badge bg-light text-muted border px-3 py-2 rounded-pill fw-normal d-inline-flex align-items-center">
                    <span className="material-symbols-outlined me-1" style={{fontSize: '16px'}}>hourglass_empty</span> Procesando
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TabHistorial;
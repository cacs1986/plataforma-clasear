import React from 'react';
import { Link } from 'react-router-dom';

const TabAlumnos = () => {
  return (
    <div>
      {/* CARTEL DE PRÓXIMAMENTE */}
      <div className="row justify-content-center">
        <div className="col-md-8 text-center py-5">
          <div className="card border-0 shadow-sm rounded-4 p-5 bg-hueso">
            <div className="mb-4">
              <span className="display-1">🚀</span>
            </div>
            <h3 className="fw-bold text-azul mb-3">¡Estamos trabajando en esta sección!</h3>
            <p className="text-muted mx-auto" style={{ maxWidth: '500px' }}>
              Próximamente podrás ver aquí tu lista de alumnos registrados, el historial de asistencias y el progreso de cada uno de ellos.
            </p>
            <div className="mt-4">
              <Link to="/dashboard-profesor" className="btn btn-clasear-azul text-white px-5 rounded-pill fw-bold shadow-sm">
                Ir a mi Agenda
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TabAlumnos;
import React, { useState, useEffect } from 'react';
import { db } from "../../servicios/firebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";

const TabMetricas = () => {
  const [metricas, setMetricas] = useState({
    alumnos: 0,
    profesores: 0,
    admins: 0,
    turnos: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarMetricas = async () => {
      try {
        // 1. Contar Alumnos
        const qAlumnos = query(collection(db, "usuarios"), where("rol", "==", "estudiante"));
        const snapAlumnos = await getDocs(qAlumnos);
        
        // 2. Contar Profesores
        const qProfes = query(collection(db, "usuarios"), where("rol", "==", "profesor"));
        const snapProfes = await getDocs(qProfes);

        // 3. Contar Administradores
        const qAdmins = query(collection(db, "usuarios"), where("rol", "==", "admin"));
        const snapAdmins = await getDocs(qAdmins);

        // 4. Contar Turnos/Reservas (Ajustá el nombre de la colección si se llama distinto)
        const snapTurnos = await getDocs(collection(db, "turnos"));

        setMetricas({
          alumnos: snapAlumnos.size,
          profesores: snapProfes.size,
          admins: snapAdmins.size,
          turnos: snapTurnos.size
        });
      } catch (error) {
        console.error("Error cargando métricas:", error);
      }
      setLoading(false);
    };

    cargarMetricas();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="animate__animated animate__fadeIn">
      <div className="mb-4">
        <h4 className="fw-bold text-azul mb-1 d-flex align-items-center">
          <span className="material-symbols-outlined me-2 text-primary fs-3">analytics</span>
          Métricas Generales
        </h4>
        <p className="text-muted m-0 small">Resumen en tiempo real del estado de la plataforma.</p>
      </div>

      <div className="row g-4">
        {/* TARJETA ALUMNOS */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 bg-white position-relative overflow-hidden">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold text-muted m-0 text-uppercase" style={{ fontSize: '0.8rem' }}>Estudiantes</h6>
                <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                  <span className="material-symbols-outlined text-primary">school</span>
                </div>
              </div>
              <h2 className="fw-bold text-dark m-0">{metricas.alumnos}</h2>
              <p className="text-muted small m-0 mt-1">Registrados en la plataforma</p>
            </div>
            {/* Barrita decorativa inferior */}
            <div className="position-absolute bottom-0 start-0 w-100 bg-primary" style={{ height: '4px' }}></div>
          </div>
        </div>

        {/* TARJETA PROFESORES */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 bg-white position-relative overflow-hidden">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold text-muted m-0 text-uppercase" style={{ fontSize: '0.8rem' }}>Docentes</h6>
                <div className="rounded-circle bg-success bg-opacity-10 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                  <span className="material-symbols-outlined text-success">badge</span>
                </div>
              </div>
              <h2 className="fw-bold text-dark m-0">{metricas.profesores}</h2>
              <p className="text-muted small m-0 mt-1">Equipo educativo activo</p>
            </div>
            <div className="position-absolute bottom-0 start-0 w-100 bg-success" style={{ height: '4px' }}></div>
          </div>
        </div>

        {/* TARJETA RESERVAS / TURNOS */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 bg-white position-relative overflow-hidden">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold text-muted m-0 text-uppercase" style={{ fontSize: '0.8rem' }}>Clases Totales</h6>
                <div className="rounded-circle bg-warning bg-opacity-10 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                  <span className="material-symbols-outlined text-warning">calendar_month</span>
                </div>
              </div>
              <h2 className="fw-bold text-dark m-0">{metricas.turnos}</h2>
              <p className="text-muted small m-0 mt-1">Turnos en el sistema</p>
            </div>
            <div className="position-absolute bottom-0 start-0 w-100 bg-warning" style={{ height: '4px' }}></div>
          </div>
        </div>

        {/* TARJETA ADMINS */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 position-relative overflow-hidden" style={{ backgroundColor: '#192025' }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold text-white-50 m-0 text-uppercase" style={{ fontSize: '0.8rem' }}>Equipo Admin</h6>
                <div className="rounded-circle bg-white bg-opacity-10 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                  <span className="material-symbols-outlined text-white">admin_panel_settings</span>
                </div>
              </div>
              <h2 className="fw-bold text-white m-0">{metricas.admins}</h2>
              <p className="text-white-50 small m-0 mt-1">Gestores de la plataforma</p>
            </div>
            <div className="position-absolute bottom-0 start-0 w-100 bg-light opacity-50" style={{ height: '4px' }}></div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TabMetricas;
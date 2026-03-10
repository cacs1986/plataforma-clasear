import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../servicios/firebaseConfig';
import FormularioReserva from '../../componentes/reservas/FormularioReserva';
import { formatearTexto } from '../../utils/helpers';

const PaginaReserva = () => {
  const { materiaId } = useParams();
  const [materia, setMateria] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarMateria = async () => {
      try {
        const docRef = doc(db, 'materias', materiaId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setMateria({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        console.error("Error al cargar la materia:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarMateria();
  }, [materiaId]);

  if (loading) return <div className="vh-100 d-flex justify-content-center align-items-center"><div className="spinner-border text-success"></div></div>;

  if (!materia) return (
    <div className="container py-5 text-center mt-5">
      <h3 className="fw-bold text-azul">Materia no encontrada</h3>
      <Link to="/catalogo" className="btn btn-clasear-verde text-white mt-3 rounded-pill px-4 fw-bold shadow-sm">Volver al catálogo</Link>
    </div>
  );

  return (
    <div className="container py-5 animate__animated animate__fadeIn">
      
      {/* HEADER: Botón volver y Título */}
      <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
        <Link to="/catalogo" className="btn btn-light border rounded-circle d-flex align-items-center justify-content-center shadow-sm transition-all hover-scale" style={{ width: '45px', height: '45px' }}>
          <span className="material-symbols-outlined text-azul">arrow_back</span>
        </Link>
        <div>
          <h2 className="fw-bold text-azul m-0 d-flex align-items-center gap-2">
            <span className="material-symbols-outlined fs-2 text-success">event_available</span>
            Reservar Tutoría
          </h2>
          <p className="text-muted m-0 small">Elegí el profesor y el horario que mejor te quede.</p>
        </div>
      </div>

      {/* MAGIA: EL LIENZO UNIFICADO */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
        <div className="row g-0">

          {/* COLUMNA 1: INFO DE LA MATERIA (Fondo gris/hueso) */}
          <div className="col-lg-4 p-4 p-md-5 bg-light border-end d-flex flex-column">
            <div className="text-center mb-4">
              <div className="rounded-circle bg-white shadow-sm d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '80px', height: '80px' }}>
                <span className="material-symbols-outlined text-primary" style={{ fontSize: '40px' }}>school</span>
              </div>
              <h4 className="fw-bold text-azul m-0">{formatearTexto(materia.nombre)}</h4>
              <span className="badge bg-primary bg-opacity-10 text-primary border border-primary rounded-pill px-3 py-2 mt-3 shadow-sm">
                {formatearTexto(materia.nivel)}
              </span>
            </div>

            <hr className="opacity-10 my-4" />

            <div className="d-flex flex-column gap-3 mt-auto">
              <div className="d-flex align-items-center justify-content-between">
                <span className="text-muted small fw-bold text-uppercase d-flex align-items-center"><span className="material-symbols-outlined me-2 fs-6">calendar_today</span> Año / Ciclo</span>
                <span className="fw-bold text-dark">{materia.anio || 'General'}</span>
              </div>
              <div className="d-flex align-items-center justify-content-between">
                <span className="text-muted small fw-bold text-uppercase d-flex align-items-center"><span className="material-symbols-outlined me-2 fs-6">videocam</span> Modalidad</span>
                <span className="fw-bold text-dark">Online (Video)</span>
              </div>
              <div className="d-flex align-items-center justify-content-between">
                <span className="text-muted small fw-bold text-uppercase d-flex align-items-center"><span className="material-symbols-outlined me-2 fs-6">timer</span> Duración</span>
                <span className="fw-bold text-dark">1 Hora</span>
              </div>
              
              {materia.precio && (
                <div className="d-flex align-items-center justify-content-between bg-white p-3 rounded-4 shadow-sm mt-3 border">
                  <span className="text-success small fw-bold text-uppercase">Valor de la clase</span>
                  <span className="fw-bold text-success fs-5">${materia.precio}</span>
                </div>
              )}
            </div>
          </div>

          {/* COLUMNA 2: FORMULARIO DE RESERVA (Fondo Blanco) */}
          <div className="col-lg-8 p-4 p-md-5">
            <h5 className="fw-bold text-dark mb-4 d-flex align-items-center">
              <span className="material-symbols-outlined me-2 text-warning">schedule</span>
              Disponibilidad de Profesores
            </h5>
            
            {/* INYECTAMOS TU COMPONENTE */}
            <FormularioReserva materiaSeleccionada={materia} />
            
          </div>

        </div>
      </div>
    </div>
  );
};

export default PaginaReserva;
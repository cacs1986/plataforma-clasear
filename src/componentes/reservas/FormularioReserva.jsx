import React, { useState, useEffect, useMemo } from 'react';
import { buscarTurnosDisponibles, reservarTurno } from "../../servicios/turnosService";
import { auth } from "../../servicios/firebaseConfig";
import { useAuthState } from "react-firebase-hooks/auth";
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { formatearTexto, obtenerIniciales } from "../../utils/helpers"; 

const FormularioReserva = ({ materiaSeleccionada }) => {
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(null);
  const [user] = useAuthState(auth);
  const navigate = useNavigate();

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await buscarTurnosDisponibles();
        setTurnos(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  const turnosAgrupados = useMemo(() => {
    const grupos = {};
    if (!materiaSeleccionada || !materiaSeleccionada.id) return {};

    turnos.forEach(t => {
      if (!t.profeUid) return; 

      if (materiaSeleccionada && materiaSeleccionada.id) {
        if (!t.especialidades || !t.especialidades.includes(materiaSeleccionada.id)) {
          return; 
        }
      }

      if (!grupos[t.profeUid]) {
        grupos[t.profeUid] = {
          nombre: t.profeNombre || "Profesor",
          foto: t.profeFoto || t.fotoURL || null,
          turnos: []
        };
      }
      grupos[t.profeUid].turnos.push(t);
    });

    return grupos;
  }, [turnos, materiaSeleccionada]);

  const handleReservar = async (turno, profeNombre) => {
    if (!user) {
      Swal.fire('Atención', 'Debes iniciar sesión para reservar.', 'warning');
      return;
    }

    const { isConfirmed } = await Swal.fire({
      title: '¿Confirmar reserva?',
      html: `Vas a reservar una clase de <b>${formatearTexto(materiaSeleccionada.nombre)}</b><br/>con el <b>Prof. ${formatearTexto(profeNombre)}</b><br/>el día <b>${turno.fecha.split('-').reverse().join('/')}</b> a las <b>${turno.hora} hs</b>.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, reservar',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'rounded-4 shadow-lg border-0',
        confirmButton: 'btn btn-success rounded-pill px-4 mx-2 fw-bold shadow-sm',
        cancelButton: 'btn btn-light border rounded-pill px-4 mx-2 fw-bold shadow-sm'
      },
      buttonsStyling: false
    });

    if (isConfirmed) {
      setProcesando(turno.id);
      try {
        await reservarTurno(turno.id, {
          alumnoUid: user.uid,
          alumnoNombre: user.displayName || "Alumno",
          materiaId: materiaSeleccionada.id,
          materiaNombre: materiaSeleccionada.nombre,
          materiaAnio: materiaSeleccionada.anio || "",   
          materiaNivel: materiaSeleccionada.nivel || "",
          precio: materiaSeleccionada.precio || 0
        });
        
        Swal.fire({
          title: '¡Éxito!',
          text: 'Turno reservado correctamente.',
          icon: 'success',
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-success rounded-pill px-4 fw-bold' },
          buttonsStyling: false
        });
        navigate('/dashboard-estudiante');
      } catch (error) {
        Swal.fire('Error', 'No se pudo completar la reserva.', + error.message);
      } finally {
        setProcesando(null);
      }
    }
  };

  return (
    <div className="animate__animated animate__fadeIn">
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted small mt-3 fw-bold">Buscando horarios...</p>
        </div>
      ) : Object.keys(turnosAgrupados).length > 0 ? (
        <div className="d-flex flex-column gap-4">
          {Object.entries(turnosAgrupados).map(([profeUid, profe]) => (
            <div key={profeUid} className="bg-light p-4 rounded-4 border shadow-sm">
              
              {/* CABECERA DEL PROFESOR */}
              <div className="d-flex align-items-center gap-3 mb-4">
                {profe.foto ? (
                  <img src={profe.foto} alt="Avatar" className="rounded-circle border border-2 border-white shadow-sm object-fit-cover flex-shrink-0" style={{ width: '55px', height: '55px' }} />
                ) : (
                  <div className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center border border-2 border-white shadow-sm flex-shrink-0" style={{ width: '55px', height: '55px' }}>
                    <span className="fw-bold fs-5">{obtenerIniciales(profe.nombre, '')}</span>
                  </div>
                )}
                <div>
                  <h6 className="fw-bold m-0 text-azul d-flex align-items-center">
                    <span className="material-symbols-outlined me-1 fs-5 text-primary">person</span>
                    Prof. {formatearTexto(profe.nombre)}
                  </h6>
                  <span className="text-muted small">Seleccioná un horario para reservar</span>
                </div>
              </div>

              {/* BOTONES DE TURNOS */}
              <div className="d-flex flex-wrap gap-2">
                {profe.turnos.map(t => (
                  <button 
                    key={t.id} 
                    onClick={() => handleReservar(t, profe.nombre)}
                    disabled={procesando === t.id}
                    className="btn btn-white bg-white border text-azul rounded-4 px-3 py-2 fw-bold shadow-sm transition-all hover-scale d-flex align-items-center gap-2"
                  >
                    {procesando === t.id ? (
                      <span className="spinner-border spinner-border-sm text-success mx-3" role="status"></span>
                    ) : (
                      <>
                        <div className="text-start pe-2 border-end">
                          <span className="small text-muted d-block fw-normal" style={{ fontSize: '0.70rem' }}>
                            {new Date(t.fecha + 'T00:00').toLocaleDateString('es-AR', {weekday: 'short', day: 'numeric', month: 'short'}).toUpperCase()}
                          </span>
                        </div>
                        <span className="fs-6 m-0 fw-bold d-flex align-items-center text-dark">
                          {t.hora} hs
                        </span>
                      </>
                    )}
                  </button>
                ))}
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 bg-light rounded-4 border border-dashed">
          <span className="material-symbols-outlined display-1 text-muted mb-3 opacity-25">event_busy</span>
          <h5 className="fw-bold text-azul">Sin horarios disponibles</h5>
          <p className="text-muted mb-0 small px-4">Por el momento no hay profesores con disponibilidad para esta materia. ¡Intentá de nuevo más tarde!</p>
        </div>
      )}
    </div>
  );
};

export default FormularioReserva;
import React, { useState } from 'react';
import { db } from "../../servicios/firebaseConfig";
import { doc, updateDoc } from "firebase/firestore";
import Swal from 'sweetalert2';
import { formatearTexto } from '../../utils/helpers'; 

const TarjetaProximaClase = ({ turno }) => {
  const [linkGrabacion, setLinkGrabacion] = useState("");
  const [guardando, setGuardando] = useState(false);

  if (!turno) return null;

  // Lógica de fechas base
  const ahora = new Date();
  const fechaClaseObj = new Date(`${turno.fecha}T${turno.hora}`);
  const ahoraMs = ahora.getTime();
  const inicioClaseMs = fechaClaseObj.getTime();
  const finClaseMs = inicioClaseMs + (60 * 60 * 1000); 
  
  const claseEnCurso = ahoraMs >= inicioClaseMs && ahoraMs <= finClaseMs;
  const claseTerminada = ahoraMs > finClaseMs;

  // Cálculos de UX
  const diferenciaHoras = (inicioClaseMs - ahoraMs) / (1000 * 60 * 60);
  const esHoy = fechaClaseObj.toDateString() === ahora.toDateString();
  const diferenciaDias = Math.ceil(diferenciaHoras / 24);

  // Lógica de habilitación
  const minutosPrevios = 15;
  const yaSePuedeEntrar = ahoraMs >= (inicioClaseMs - minutosPrevios * 60 * 1000);
  
  // NUEVO: Verificamos si el admin ya dio el OK
  const pagoAprobado = turno.pagoValidado === true;

  // Semáforo visual
  let estadoUI = { color: 'primary', icono: 'calendar_clock', texto: 'PRÓXIMA CLASE' };
  
  if (claseTerminada) {
    estadoUI = { color: 'warning', icono: 'history', texto: 'FINALIZADA - SUBÍ EL VIDEO' };
  } else if (claseEnCurso) {
    estadoUI = { color: 'danger', icono: 'sensors', texto: 'EN VIVO AHORA' };
  } else if (esHoy && diferenciaHoras <= 3) {
    estadoUI = { color: 'danger', icono: 'timer', texto: `EMPIEZA EN ${Math.ceil(diferenciaHoras)} HORAS` };
  } else if (esHoy) {
    estadoUI = { color: 'success', icono: 'today', texto: 'TU CLASE DE HOY' };
  }

  const nombreMateria = turno.materiaNombre || "Materia";
  const nombreAlumno = turno.alumnoNombre || "Alumno";
  const linkReunion = turno.linkClase || `https://meet.jit.si/Clasear-${nombreMateria.replace(/\s+/g, '')}-${turno.id}`;

  const guardarGrabacion = async () => {
    if (!linkGrabacion) {
      Swal.fire('Atención', 'Por favor pegá el link del video de la clase.', 'warning');
      return;
    }
    
    setGuardando(true);
    try {
      const turnoRef = doc(db, "disponibilidad", turno.id);
      await updateDoc(turnoRef, {
        linkGrabacion: linkGrabacion,
        estado: "finalizado", 
        fechaFinalizacion: new Date()
      });
      
      await Swal.fire('¡Excelente!', 'Grabación guardada. El pago se procesará pronto.', 'success');
      window.location.reload(); 
    } catch (e) {
      console.error(e);
      Swal.fire('Error', 'Hubo un problema al guardar la grabación.', 'error');
    }
    setGuardando(false);
  };

  return (
    <div className={`card border-0 shadow-sm mb-4 overflow-hidden rounded-4`}>
      <div className={`card-body p-4 border-start border-5 border-${estadoUI.color}`}>
        
        <div className="row align-items-center">
          
          {/* COLUMNA 1: INFO DE LA CLASE */}
          <div className="col-md-7 mb-4 mb-md-0">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className={`badge rounded-pill fw-bold px-3 py-2 bg-${estadoUI.color} bg-opacity-10 text-${estadoUI.color} border border-${estadoUI.color} d-inline-flex align-items-center`}>
                  {claseEnCurso && <span className="spinner-grow spinner-grow-sm me-2"></span>}
                  <span className="material-symbols-outlined me-1" style={{fontSize: '16px'}}>{estadoUI.icono}</span> 
                  {estadoUI.texto}
              </span>
              
              <span className="text-muted small fw-bold text-uppercase" style={{letterSpacing: '1px'}}>
                  {turno.fecha.split('-').reverse().join('/')} • {turno.hora} hs
              </span>

              {!claseTerminada && !claseEnCurso && !esHoy && diferenciaDias > 0 && (
                 <span className="badge bg-light text-muted border ms-auto">Faltan {diferenciaDias} días</span>
              )}
            </div>
            
            <h3 className="fw-bold text-azul mb-2 d-flex align-items-center gap-2">
              {formatearTexto(nombreMateria)}
              {turno.materiaAnio && <span className="text-muted fw-normal fs-5">({turno.materiaAnio})</span>}
            </h3>
            
            <div className="d-flex flex-column gap-1">
              <div className="d-flex align-items-center gap-2">
                  <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center text-primary fw-bold" style={{width:'35px', height:'35px', fontSize:'1rem'}}>
                      {nombreAlumno.charAt(0).toUpperCase()}
                  </div>
                  <p className="text-muted m-0 fs-5 d-flex align-items-center">
                    Alumno: <strong className="text-dark ms-1">{formatearTexto(nombreAlumno)}</strong>
                  </p>
              </div>
              
              {/* NUEVO: ESTADO DEL PAGO VISIBLE EN LA TARJETA */}
              {!claseTerminada && (
                <div className="d-flex align-items-center ms-1 mt-1">
                  <span className={`material-symbols-outlined me-1 ${pagoAprobado ? 'text-success' : 'text-warning'}`} style={{fontSize: '18px'}}>
                    {pagoAprobado ? 'verified' : 'pending'}
                  </span>
                  <span className={`small fw-bold ${pagoAprobado ? 'text-success' : 'text-warning'}`}>
                    {pagoAprobado ? 'Pago validado' : 'Pago pendiente de verificación'}
                  </span>
                </div>
              )}
            </div>

          </div>

          {/* COLUMNA 2: BOTONES DE ACCIÓN */}
          <div className="col-md-5 d-flex flex-column justify-content-center align-items-md-end">
            
            {!claseTerminada && !turno.linkGrabacion && (
              <div className="d-flex flex-column align-items-md-end w-100">
                  
                  {/* ESCUDO DE SEGURIDAD: Lógica de 3 pasos */}
                  {!pagoAprobado ? (
                      // 1. Si no está aprobado, se bloquea por pago
                      <button className="btn btn-warning bg-opacity-10 text-dark border-warning rounded-pill px-4 py-3 fw-bold shadow-sm d-inline-flex align-items-center justify-content-center w-100 w-md-auto" disabled>
                          <span className="material-symbols-outlined me-2">admin_panel_settings</span>
                          Esperando Validación
                      </button>
                  ) : !yaSePuedeEntrar ? (
                      // 2. Si está aprobado pero es temprano, se bloquea por tiempo
                      <button className="btn btn-light border text-muted rounded-pill px-4 py-3 fw-bold shadow-sm d-inline-flex align-items-center justify-content-center w-100 w-md-auto" disabled>
                          <span className="material-symbols-outlined me-2">lock_clock</span>
                          Sala inhabilitada (Faltan {Math.ceil(diferenciaHoras * 60) - minutosPrevios} min)
                      </button>
                  ) : (
                      // 3. Si está aprobado y es la hora, se abre Jitsi
                      <a href={linkReunion} target="_blank" rel="noreferrer" className="text-decoration-none w-100 w-md-auto">
                          <button className={`btn btn-${estadoUI.color} text-white rounded-pill px-4 py-3 fw-bold shadow-sm d-inline-flex align-items-center justify-content-center w-100 w-md-auto animate__animated ${claseEnCurso ? 'animate__pulse animate__infinite' : ''}`}>
                              <span className="material-symbols-outlined me-2">videocam</span>
                              Unirse a la Sala Jitsi
                          </button>
                      </a>
                  )}

                  <small className="text-muted d-inline-flex align-items-center mt-2 mx-auto mx-md-0 text-center" style={{fontSize: '0.75rem', maxWidth: '250px'}}>
                     <span className="material-symbols-outlined me-1 flex-shrink-0" style={{fontSize:'14px'}}>info</span> 
                     {!pagoAprobado 
                        ? 'Administración debe validar el pago para habilitar la sala.' 
                        : 'Recordá grabar la clase y subir el link al finalizar.'}
                  </small>
              </div>
            )}

            {/* CASO B: PEDIR GRABACIÓN */}
            {claseTerminada && !turno.linkGrabacion && (
              <div className="bg-warning bg-opacity-10 p-3 rounded-4 border border-warning w-100 shadow-sm">
                  <label className="fw-bold text-dark small mb-2 d-flex align-items-center">
                      <span className="material-symbols-outlined text-warning me-2">upload_file</span> 
                      Sube el Link de Grabación
                  </label>
                  <div className="d-flex flex-column flex-sm-row gap-2">
                      <input 
                          type="url" 
                          className="form-control form-control-sm border-warning shadow-none px-3"
                          placeholder="Link de YouTube/Drive..."
                          value={linkGrabacion}
                          onChange={e => setLinkGrabacion(e.target.value)}
                      />
                      <button 
                        className="btn btn-warning text-dark fw-bold rounded-pill px-4 shadow-sm d-inline-flex align-items-center justify-content-center"
                        onClick={guardarGrabacion} 
                        disabled={guardando}
                      >
                          {guardando ? 'Enviando...' : 'Enviar'}
                      </button>
                  </div>
              </div>
            )}

            {/* CASO C: LISTO */}
            {turno.linkGrabacion && (
               <div className="text-success fw-bold border border-success bg-success bg-opacity-10 px-4 py-2 rounded-pill d-inline-flex align-items-center shadow-sm">
                  <span className="material-symbols-outlined me-2">check_circle</span>
                  Clase Finalizada
               </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default TarjetaProximaClase;
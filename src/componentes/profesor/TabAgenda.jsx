import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { formatearTexto } from "../../utils/helpers";
import { obtenerLunes, sumarDias, rangoSemanalHeader } from "../../utils/fechas";
import { borrarTurno } from "../../servicios/turnosService";
import Tarjeta from '../ui/Tarjeta'; 

const TabAgenda = ({ misHorarios, setMisHorarios }) => {
  const [fechaNavegacion, setFechaNavegacion] = useState(new Date());
  const [seleccionados, setSeleccionados] = useState([]);
  const [procesando, setProcesando] = useState(false);
  
  // NUEVO ESTADO PARA EL MODAL DE DETALLES
  const [turnoSeleccionado, setTurnoSeleccionado] = useState(null);

  // ==== CÁLCULOS DE SEMANA ====
  const inicioSemana = obtenerLunes(fechaNavegacion);
  const finSemana = sumarDias(inicioSemana, 6);
  const nombreSemana = rangoSemanalHeader(inicioSemana, finSemana);

  const turnosDeLaSemana = misHorarios.filter(h => {
    const f = new Date(h.fecha + 'T00:00:00');
    return f >= inicioSemana && f <= finSemana;
  });

  const cambiarSemana = (delta) => { 
    setFechaNavegacion(sumarDias(fechaNavegacion, delta * 7)); 
    setSeleccionados([]); 
  };
  
  const volverAHoy = () => { 
    setFechaNavegacion(new Date()); 
    setSeleccionados([]); 
  };

  // ==== LÓGICA DE CHECKBOXES Y BORRADO ====
  const toggleSeleccion = (id) => setSeleccionados(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  
  const toggleSeleccionarTodo = () => {
    const borrables = turnosDeLaSemana.filter(t => t.estado === 'disponible').map(t => t.id);
    const estanTodos = borrables.length > 0 && borrables.every(id => seleccionados.includes(id));
    setSeleccionados(estanTodos ? prev => prev.filter(id => !borrables.includes(id)) : [...new Set([...seleccionados, ...borrables])]);
  };

  const borrarSeleccionados = async () => {
    const result = await Swal.fire({ title: '¿Eliminar turnos?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc3545', confirmButtonText: 'Sí, eliminar' });
    if (!result.isConfirmed) return;
    setProcesando(true);
    try {
      await Promise.all(seleccionados.map(id => borrarTurno(id)));
      setMisHorarios(prev => prev.filter(t => !seleccionados.includes(t.id)));
      setSeleccionados([]);
      Swal.fire('¡Listo!', 'Turnos eliminados.', 'success');
    } catch (e) { Swal.fire('Error', 'No se pudieron borrar.', e); }
    setProcesando(false);
  };

  const confirmarEliminacionIndividual = async (id) => {
    const result = await Swal.fire({ title: '¿Borrar este turno?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc3545', confirmButtonText: 'Sí, borrar' });
    if (result.isConfirmed) {
      try { 
        await borrarTurno(id); 
        setMisHorarios(prev => prev.filter(x => x.id !== id)); 
      } catch (e) { console.error(e); }
    }
  };

  // FUNCIÓN AUXILIAR PARA EL COLOR DEL ESTADO
  const getColorEstado = (estado) => {
    if (estado === 'disponible') return 'success';
    if (estado === 'reservado' || estado === 'confirmado') return 'primary';
    if (estado === 'finalizado') return 'secondary';
    return 'warning';
  };

  return (
    <>
      <Tarjeta padding="p-0" className="animate__animated animate__fadeIn">
        {/* NAVEGADOR DE SEMANA */}
        <div className="bg-white py-3 px-4 border-bottom d-flex justify-content-between align-items-center rounded-top-4">
          <button onClick={() => cambiarSemana(-1)} className="btn btn-light rounded-circle p-0 d-flex align-items-center justify-content-center border shadow-sm" style={{ width: '40px', height: '40px' }}>
              <span className="material-symbols-outlined text-azul">chevron_left</span>
          </button>
          <div className="d-flex align-items-center gap-3">
              <h5 className="fw-bold text-azul m-0 text-uppercase" style={{ letterSpacing: '1px' }}>{nombreSemana}</h5>
              <button onClick={volverAHoy} className="btn btn-sm btn-light border text-primary rounded-pill px-3 fw-bold shadow-sm">HOY</button>
          </div>
          <button onClick={() => cambiarSemana(1)} className="btn btn-light rounded-circle p-0 d-flex align-items-center justify-content-center border shadow-sm" style={{ width: '40px', height: '40px' }}>
              <span className="material-symbols-outlined text-azul">chevron_right</span>
          </button>
        </div>

        {/* TABLA PRINCIPAL */}
        <div className="table-responsive">
          <table className="table align-middle mb-0 table-hover">
            <thead className="table-light text-uppercase text-muted small">
              <tr>
                <th className="px-4 py-3" style={{ width: '50px' }}>
                  <input type="checkbox" className="form-check-input cursor-pointer shadow-sm" checked={turnosDeLaSemana.filter(t => t.estado === 'disponible').length > 0 && turnosDeLaSemana.filter(t => t.estado === 'disponible').every(t => seleccionados.includes(t.id))} onChange={toggleSeleccionarTodo} />
                </th>
                <th>Día</th><th>Horario</th><th>Estado</th><th>Detalle</th><th className="text-end px-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {turnosDeLaSemana.length > 0 ? turnosDeLaSemana.map(h => {
                  const colorEst = getColorEstado(h.estado);
                  return (
                  <tr key={h.id} className={seleccionados.includes(h.id) ? "table-active bg-light" : ""}>
                    <td className="px-4">{h.estado === 'disponible' && <input type="checkbox" className="form-check-input cursor-pointer shadow-sm" checked={seleccionados.includes(h.id)} onChange={() => toggleSeleccion(h.id)} />}</td>
                    <td className="px-0"><div className="d-flex align-items-center gap-3"><div className={`rounded-3 text-center border p-2 shadow-sm ${h.estado !== 'disponible' ? `bg-${colorEst} bg-opacity-10 border-${colorEst}` : 'bg-white'}`} style={{ minWidth: '60px' }}><div className="fw-bold h5 m-0 text-azul">{new Date(h.fecha + 'T00:00:00').getDate()}</div><div className="small text-uppercase fw-bold text-muted" style={{ fontSize: '0.65rem' }}>{new Date(h.fecha + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'short' })}</div></div></div></td>
                    <td className="fw-bold text-azul fs-5">{h.hora} hs</td>
                    <td><span className={`badge rounded-pill fw-bold px-3 py-2 border shadow-sm bg-${colorEst} bg-opacity-10 text-${colorEst} border-${colorEst}`}>{h.estado === 'disponible' ? 'LIBRE' : h.estado.toUpperCase()}</span></td>
                    
                    {/* CELDA DETALLE MODIFICADA */}
                    <td>
                      {h.materiaNombre ? (
                        <div>
                          <div className="fw-bold text-dark text-truncate" style={{maxWidth: '200px'}}>
                            {formatearTexto(h.materiaNombre)}
                          </div>
                          {h.pagoValidado && h.linkClase && (<a href={h.linkClase} target="_blank" rel="noreferrer" className="badge bg-primary text-decoration-none rounded-pill mt-1 py-1 px-3 shadow-sm d-inline-flex align-items-center me-2"><span className="material-symbols-outlined me-1" style={{ fontSize: '12px' }}>videocam</span> Ir a clase</a>)}
                          <button 
                            className="btn btn-link text-primary p-0 text-decoration-none small fw-bold mt-1 d-flex align-items-center"
                            onClick={() => setTurnoSeleccionado(h)}
                            data-bs-toggle="modal" 
                            data-bs-target="#modalDetalleTurno"
                          >
                            <span className="material-symbols-outlined me-1" style={{fontSize: '14px'}}>visibility</span>
                            Ver más info
                          </button>
                        </div>
                      ) : <span className="text-muted opacity-25 small">—</span>}
                    </td>

                    <td className="text-end px-4">{h.estado === "disponible" && (<button onClick={() => confirmarEliminacionIndividual(h.id)} className="btn btn-sm btn-outline-danger rounded-pill shadow-sm d-inline-flex align-items-center"><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span></button>)}</td>
                  </tr>
              ) }) : ( <tr><td colSpan="6" className="text-center py-5"><span className="material-symbols-outlined display-1 text-muted mb-3 opacity-25">event_busy</span><h5 className="fw-bold text-azul">No hay turnos en esta semana</h5><p className="text-muted mb-0">Hacé clic en "Agregar Horarios" para abrir cupos.</p></td></tr> )}
            </tbody>
          </table>
        </div>
        
        {/* BARRA DE BORRADO MASIVO */}
        {seleccionados.length > 0 && (
          <div className="bg-danger bg-opacity-10 p-3 border-top d-flex justify-content-between align-items-center animate__animated animate__fadeInUp rounded-bottom-4"><span className="text-danger fw-bold ms-3 d-flex align-items-center"><span className="material-symbols-outlined me-2">check_box</span>{seleccionados.length} turnos seleccionados</span><button className="btn btn-danger rounded-pill px-4 fw-bold shadow-sm d-flex align-items-center" onClick={borrarSeleccionados} disabled={procesando}>{procesando ? <><span className="spinner-border spinner-border-sm me-2"></span> Borrando...</> : <><span className="material-symbols-outlined me-2">delete</span> Eliminar Seleccionados</>}</button></div>
        )}
      </Tarjeta>

      {/* ========================================================= */}
      {/* MODAL DE DETALLE DEL TURNO (Bootstrap nativo) */}
      {/* ========================================================= */}
      <div className="modal fade" id="modalDetalleTurno" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow rounded-4">
            
            <div className="modal-header border-bottom-0 pb-0">
              <h5 className="fw-bold text-azul m-0 d-flex align-items-center">
                <span className="material-symbols-outlined me-2 text-primary">info</span>
                Detalle del Turno
              </h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>

            <div className="modal-body p-4">
              {turnoSeleccionado ? (
                <>
                  {/* ESTADO Y FECHA */}
                  <div className="d-flex justify-content-between align-items-start mb-4 pb-3 border-bottom">
                    <div>
                      <h4 className="fw-bold text-dark m-0">{turnoSeleccionado.hora} hs</h4>
                      <p className="text-muted text-uppercase small m-0 fw-bold">
                        {new Date(turnoSeleccionado.fecha + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
                      </p>
                    </div>
                    <span className={`badge rounded-pill fw-bold px-3 py-2 border bg-${getColorEstado(turnoSeleccionado.estado)} bg-opacity-10 text-${getColorEstado(turnoSeleccionado.estado)} border-${getColorEstado(turnoSeleccionado.estado)}`}>
                      {turnoSeleccionado.estado.toUpperCase()}
                    </span>
                  </div>

                  {/* INFO DE LA MATERIA */}
                  <div className="mb-4">
                    <p className="text-muted small fw-bold mb-1 text-uppercase">Datos de la Clase</p>
                    <h5 className="fw-bold text-azul mb-1">
                      {formatearTexto(turnoSeleccionado.materiaNombre)}
                    </h5>
                    <ul className="list-unstyled text-muted small">
                      {turnoSeleccionado.materiaNivel && <li className="d-flex align-items-center mb-1"><span className="material-symbols-outlined me-2" style={{fontSize:'16px'}}>school</span> Nivel: {formatearTexto(turnoSeleccionado.materiaNivel)}</li>}
                      {turnoSeleccionado.materiaAnio && <li className="d-flex align-items-center mb-1"><span className="material-symbols-outlined me-2" style={{fontSize:'16px'}}>menu_book</span> Año: {turnoSeleccionado.materiaAnio}</li>}
                      {turnoSeleccionado.materiaOrientacion && <li className="d-flex align-items-center"><span className="material-symbols-outlined me-2" style={{fontSize:'16px'}}>explore</span> Orientación: {turnoSeleccionado.materiaOrientacion}</li>}
                    </ul>
                  </div>

                  {/* INFO DEL ALUMNO Y PAGO */}
                  <div className="bg-light rounded-4 p-3 border">
                    <p className="text-muted small fw-bold mb-2 text-uppercase">Alumno y Estado</p>
                    <div className="d-flex align-items-center mb-3">
                      <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center text-primary fw-bold me-3" style={{width:'40px', height:'40px'}}>
                        {turnoSeleccionado.alumnoNombre ? turnoSeleccionado.alumnoNombre.charAt(0).toUpperCase() : '?'}
                      </div>
                      <h6 className="fw-bold text-dark m-0">{formatearTexto(turnoSeleccionado.alumnoNombre || 'No asignado')}</h6>
                    </div>

                    <div className="d-flex align-items-center">
                      <span className="material-symbols-outlined me-2 text-muted" style={{fontSize: '20px'}}>
                        {turnoSeleccionado.pagoValidado ? 'verified' : 'pending'}
                      </span>
                      <span className="fw-bold small text-muted">Pago: </span>
                      <span className={`ms-1 fw-bold small ${turnoSeleccionado.pagoValidado ? 'text-success' : 'text-warning'}`}>
                        {turnoSeleccionado.pagoValidado ? 'Aprobado por Administración' : 'Pendiente de Validación'}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center text-muted py-3">Cargando información...</div>
              )}
            </div>

            <div className="modal-footer border-0 pt-0">
              <button type="button" className="btn btn-light rounded-pill px-4 fw-bold w-100" data-bs-dismiss="modal">
                Cerrar Detalles
              </button>
            </div>

          </div>
        </div>
      </div>
      {/* FIN MODAL */}
    </>
  );
};

export default TabAgenda;
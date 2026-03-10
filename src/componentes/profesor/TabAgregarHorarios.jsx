import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { crearTurno } from "../../servicios/turnosService";
import { obtenerEspecialidades, obtenerNombreProfesor } from "../../servicios/profesoresService";
import GeneradorTurnos from './GeneradorTurnos'; // Como están en la misma carpeta, ruta simple

const TabAgregarHorarios = ({ user, misHorarios, cargarAgenda, setTabActiva }) => {
  const [nuevaDispo, setNuevaDispo] = useState({ fecha: '', hora: '' });
  const [procesando, setProcesando] = useState(false);

  // Generamos el array de horas para el select
  const horariosDisponibles = (() => {
    const opciones = [];
    for (let h = 7; h <= 22; h++) {
      const horaFormateada = h < 10 ? `0${h}` : h;
      opciones.push(`${horaFormateada}:00`);
      if (h < 22) opciones.push(`${horaFormateada}:30`);
    }
    return opciones;
  })();

  const aMinutos = (horaStr) => { 
    const [h, m] = horaStr.split(':').map(Number); 
    return h * 60 + m; 
  };

  const publicarTurno = async (e) => {
    e.preventDefault();
    if (!nuevaDispo.fecha || !nuevaDispo.hora) return;
    
    const fechaTurno = new Date(`${nuevaDispo.fecha}T${nuevaDispo.hora}`);
    const ahora = new Date();
    
    if (fechaTurno < ahora) return Swal.fire('Error', 'No podés publicar en el pasado.', 'error');
    if ((fechaTurno - ahora) / (1000 * 60 * 60) < 2) return Swal.fire('Error', 'Mínimo 2 hs de anticipación.', 'error');
    
    const nuevoInicio = aMinutos(nuevaDispo.hora);
    const conflicto = misHorarios.find(t => t.fecha === nuevaDispo.fecha && t.estado === 'disponible' && aMinutos(t.hora) < nuevoInicio + 60 && nuevoInicio + 60 > aMinutos(t.hora));
    if (conflicto) return Swal.fire('Superposición', `Se superpone con tu turno de las ${conflicto.hora} hs.`, 'warning');

    setProcesando(true);
    try {
      const misEspecialidades = await obtenerEspecialidades(user.uid);
      const nombreReal = await obtenerNombreProfesor(user.uid);
      
      await crearTurno({ 
        fecha: nuevaDispo.fecha, hora: nuevaDispo.hora, 
        profeUid: user.uid, profeNombre: nombreReal, 
        especialidades: misEspecialidades, estado: "disponible", 
        pagoValidado: false, linkClase: "" 
      });
      
      cargarAgenda(); 
      setNuevaDispo({ ...nuevaDispo, hora: '' });
      Swal.fire({ icon: 'success', title: 'Turno creado', showConfirmButton: false, timer: 1500 });
      setTabActiva('agenda');
    } catch (e) { console.error(e); }
    setProcesando(false);
  };

  const finGeneracionMasiva = () => { 
    cargarAgenda(); 
    setTabActiva('agenda'); 
  };

  return (
    <div className="row g-4 animate__animated animate__fadeIn">
      {/* CREADOR INDIVIDUAL */}
      <div className="col-lg-4">
        <div className="card border-0 shadow-sm rounded-4 h-100">
          <div className="card-header bg-white border-bottom p-4">
            <h5 className="fw-bold text-azul m-0 d-flex align-items-center">
              <span className="material-symbols-outlined me-2 text-primary">add_task</span>
              Turno Individual
            </h5>
          </div>
          <div className="card-body p-4">
            <form onSubmit={publicarTurno}>
              <div className="mb-3">
                <label className="small fw-bold text-muted mb-1">Día específico</label>
                <input type="date" className="form-control bg-light border-0 shadow-sm rounded-3 py-2" required min={new Date().toISOString().split('T')[0]} value={nuevaDispo.fecha} onChange={e => setNuevaDispo({ ...nuevaDispo, fecha: e.target.value })} />
              </div>
              <div className="mb-4">
                <label className="small fw-bold text-muted mb-1">Horario de inicio</label>
                <select className="form-select bg-light border-0 shadow-sm rounded-3 py-2 cursor-pointer" required value={nuevaDispo.hora} onChange={e => setNuevaDispo({ ...nuevaDispo, hora: e.target.value })}>
                  <option value="">Seleccionar horario...</option>
                  {horariosDisponibles.map(h => <option key={h} value={h}>{h} hs</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn-clasear-azul text-white rounded-pill px-4 py-2 fw-bold shadow-sm w-100 d-flex align-items-center justify-content-center" disabled={procesando}>
                {procesando ? <span className="spinner-border spinner-border-sm me-2"></span> : <span className="material-symbols-outlined me-2">publish</span>}
                Publicar Turno
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* CREADOR MASIVO (Tu componente original inyectado) */}
      <div className="col-lg-8">
        <div className="card border-0 shadow-sm rounded-4 h-100 border-start border-4 border-success">
          <div className="card-header bg-white border-bottom p-4">
            <h5 className="fw-bold text-success m-0 d-flex align-items-center">
              <span className="material-symbols-outlined me-2">auto_awesome</span>
              Generador Masivo de Agenda
            </h5>
            <p className="text-muted small m-0 mt-1">Configurá tu disponibilidad semanal y el sistema creará todos los bloques automáticamente.</p>
          </div>
          <div className="card-body p-0">
            <GeneradorTurnos alTerminar={finGeneracionMasiva} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TabAgregarHorarios;
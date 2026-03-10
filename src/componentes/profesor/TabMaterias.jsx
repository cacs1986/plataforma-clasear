import React, { useState, useEffect, useMemo } from 'react';
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../../servicios/firebaseConfig";
import Swal from 'sweetalert2';

import { obtenerCatalogoMaterias } from "../../servicios/materiasService";
import { obtenerEspecialidades, actualizarEspecialidades } from "../../servicios/profesoresService";
import { NIVELES_EDUCATIVOS, ORIENTACIONES, INFO_TARJETAS } from "../../utils/constantes";
import { formatearTexto } from "../../utils/helpers";

const ITEMS_POR_PAGINA = 9; // 3 filas de 3 tarjetas

const TabMaterias = () => {
  const [user] = useAuthState(auth);
  
  // Estados de datos
  const [materiasMaster, setMateriasMaster] = useState([]);
  const [seleccionTemporal, setSeleccionTemporal] = useState([]);
  
  // Estados de UI
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Estados de Filtros
  const [busqueda, setBusqueda] = useState('');
  const [nivelActivo, setNivelActivo] = useState('Todos');
  const [orientacionActiva, setOrientacionActiva] = useState('Todas');
  const [anioActivo, setAnioActivo] = useState('Todos');

  // Estado de Paginación
  const [paginaActual, setPaginaActual] = useState(1);

  // 1. Cargar Datos
  useEffect(() => {
    const cargarDatos = async () => {
      if (!user) return;
      try {
        const [catalogo, misMateriasIds] = await Promise.all([
          obtenerCatalogoMaterias(),
          obtenerEspecialidades(user.uid)
        ]);
        setMateriasMaster(catalogo);
        setSeleccionTemporal(misMateriasIds || []);
      } catch (error) {
        console.error("Error cargando materias del profesor:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, [user]);

  // 2. Lógica de Checkbox (Límite de 10)
  const manejarCheck = (idMateria) => {
    setSeleccionTemporal(prev => {
      if (prev.includes(idMateria)) {
        return prev.filter(id => id !== idMateria); // Quitarla
      } else {
        if (prev.length >= 10) {
          Swal.fire('Límite alcanzado', 'Podés enseñar un máximo de 10 materias.', 'warning');
          return prev;
        }
        return [...prev, idMateria]; // Agregarla
      }
    });
  };

  // 3. Guardar en Base de Datos
  const guardarCambios = async () => {
    setGuardando(true);
    try {
      await actualizarEspecialidades(user.uid, seleccionTemporal);
      Swal.fire({
        icon: 'success',
        title: 'Materias actualizadas',
        text: 'Tu catálogo de enseñanza fue guardado con éxito.',
        timer: 2000,
        showConfirmButton: false
      });
    } catch (error) {
      Swal.fire('Error', 'No pudimos guardar los cambios.', error);
    }
    setGuardando(false);
  };

  // 4. Lógica de Filtros
  const limpiarTexto = (texto) => texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const handleCambioNivel = (nivel) => {
    setNivelActivo(nivel);
    setOrientacionActiva('Todas');
    setAnioActivo('Todos');
    setBusqueda('');
    setPaginaActual(1); // Reset al cambiar nivel
  };

  const materiasFiltradas = useMemo(() => {
    return materiasMaster.filter(m => {
      const nombreLimpio = limpiarTexto(m.nombre || "");
      const busquedaLimpia = limpiarTexto(busqueda);
      
      const matchBusqueda = nombreLimpio.includes(busquedaLimpia);
      const matchNivel = nivelActivo === 'Todos' || m.nivel === nivelActivo;
      const matchOrientacion = 
        orientacionActiva === 'Todas' || 
        m.orientacion === orientacionActiva || 
        m.orientacion === 'Ciclo Superior (Comunes)' || 
        m.orientacion === 'Ciclo Básico (1ro a 3ro)' ||
        !m.orientacion;
      const matchAnio = anioActivo === 'Todos' || m.anio === anioActivo;
      
      return matchBusqueda && matchNivel && matchOrientacion && matchAnio;
    });
  }, [materiasMaster, busqueda, nivelActivo, orientacionActiva, anioActivo]);

  const aniosDisponibles = useMemo(() => {
    if (nivelActivo === 'Todos' || !NIVELES_EDUCATIVOS[nivelActivo]) return [];
    const aniosBase = NIVELES_EDUCATIVOS[nivelActivo];
    if (orientacionActiva !== 'Todas') {
      if (orientacionActiva.includes('Ciclo Básico')) return aniosBase.filter(a => ['1ro', '2do', '3ro'].includes(a));
      else return aniosBase.filter(a => ['4to', '5to', '6to', '7mo'].includes(a));
    }
    return aniosBase;
  }, [nivelActivo, orientacionActiva]);

  // 5. Cálculo de Paginación
  const totalPaginas = Math.ceil(materiasFiltradas.length / ITEMS_POR_PAGINA);
  const indiceInicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const materiasPaginadas = materiasFiltradas.slice(indiceInicio, indiceInicio + ITEMS_POR_PAGINA);

  if (loading) return <div className="py-5 text-center"><div className="spinner-border text-success"></div></div>;

  return (
    <div className="bg-white rounded-4 shadow-sm border p-4 p-md-5">
      
      {/* HEADER DE LA SECCIÓN Y BOTÓN GUARDAR */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center border-bottom pb-4 mb-4 gap-3">
        <div>
          <h3 className="fw-bold text-azul m-0 d-flex align-items-center">
            <span className="material-symbols-outlined me-2 text-primary fs-3">library_add_check</span>
            ¿Qué materias enseñás?
          </h3>
          <p className="text-muted m-0 mt-1">Seleccioná hasta 10 materias para aparecer en las búsquedas.</p>
        </div>
        
        <div className="d-flex align-items-center gap-3 bg-light p-2 pe-3 rounded-pill border">
          <span className={`fw-bold ms-3 ${seleccionTemporal.length === 10 ? 'text-danger' : 'text-azul'}`}>
            {seleccionTemporal.length} / 10
          </span>
          <button 
            onClick={guardarCambios}
            disabled={guardando}
            className="btn btn-clasear-verde text-white rounded-pill px-4 fw-bold shadow-sm d-flex align-items-center"
          >
            {guardando ? <span className="spinner-border spinner-border-sm me-2"></span> : <span className="material-symbols-outlined me-2 fs-5">save</span>}
            Guardar Cambios
          </button>
        </div>
      </div>

      {/* FILTROS */}
      <div className="mb-4">
        <div className="position-relative shadow-sm rounded-pill bg-light border p-1 mb-3 mx-auto" style={{ maxWidth: '500px' }}>
          <span className="material-symbols-outlined position-absolute text-muted" style={{ top: '50%', transform: 'translateY(-50%)', left: '15px' }}>search</span>
          <input 
            type="text" className="form-control border-0 bg-transparent shadow-none px-5 rounded-pill" 
            placeholder="Buscar materia rápidamente..." value={busqueda}
            onChange={(e) => { 
              setBusqueda(e.target.value); 
              if(e.target.value) { setNivelActivo('Todos'); }
              setPaginaActual(1); // Reset página al buscar
            }}
          />
        </div>

        <div className="d-flex flex-wrap justify-content-center gap-2 mb-3">
          <button onClick={() => handleCambioNivel('Todos')} className={`btn btn-sm rounded-pill px-3 fw-bold ${nivelActivo === 'Todos' && busqueda === '' ? 'btn-clasear-azul text-white' : 'btn-light border text-muted'}`}>Todas</button>
          {INFO_TARJETAS.map(info => (
            <button key={info.id} onClick={() => handleCambioNivel(info.id)} className={`btn btn-sm rounded-pill px-3 fw-bold ${nivelActivo === info.id && busqueda === '' ? 'btn-clasear-azul text-white' : 'btn-light border text-muted'}`}>
              {formatearTexto(info.titulo.split(' ')[1] || info.titulo)}
            </button>
          ))}
        </div>

        {busqueda === '' && nivelActivo !== 'Todos' && (ORIENTACIONES[nivelActivo] || NIVELES_EDUCATIVOS[nivelActivo]) && (
          <div className="row g-2 justify-content-center mx-auto" style={{ maxWidth: '600px' }}>
            {ORIENTACIONES[nivelActivo] && (
              <div className="col-12 col-sm-6">
                <select className="form-select form-select-sm border rounded-pill px-3 cursor-pointer" value={orientacionActiva} 
                  onChange={(e) => { setOrientacionActiva(e.target.value); setAnioActivo('Todos'); setPaginaActual(1); }}>
                  <option value="Todas">Todas las especialidades</option>
                  {ORIENTACIONES[nivelActivo].map(ori => <option key={ori} value={ori}>{ori}</option>)}
                </select>
              </div>
            )}
            {aniosDisponibles.length > 0 && (
              <div className="col-12 col-sm-6">
                <select className="form-select form-select-sm border rounded-pill px-3 cursor-pointer" value={anioActivo} 
                  onChange={(e) => { setAnioActivo(e.target.value); setPaginaActual(1); }}>
                  <option value="Todos">Todos los años</option>
                  {aniosDisponibles.map(anio => <option key={anio} value={anio}>{anio}</option>)}
                </select>
              </div>
            )}
          </div>
        )}
      </div>

      {/* GRILLA DE SELECCIÓN PAGINADA */}
      <div className="row g-3">
        {materiasPaginadas.length > 0 ? materiasPaginadas.map(m => {
          const estaSeleccionada = seleccionTemporal.includes(m.id);
          const bloqueada = !estaSeleccionada && seleccionTemporal.length >= 10;

          return (
            <div key={m.id} className="col-12 col-md-6 col-lg-4">
              <label 
                className={`card h-100 border-2 transition-all cursor-pointer ${estaSeleccionada ? 'border-success bg-success bg-opacity-10 shadow-sm' : 'border-light bg-light hover-bg-white'} ${bloqueada ? 'opacity-50' : ''}`}
              >
                <div className="card-body p-3 d-flex align-items-center gap-3">
                  <div className="flex-shrink-0">
                    <input 
                      type="checkbox" 
                      className="form-check-input mt-0 shadow-sm" 
                      style={{ width: '1.5rem', height: '1.5rem', cursor: bloqueada ? 'not-allowed' : 'pointer' }}
                      checked={estaSeleccionada}
                      disabled={bloqueada}
                      onChange={() => manejarCheck(m.id)}
                    />
                  </div>
                  <div>
                    <h6 className={`fw-bold mb-0 lh-sm ${estaSeleccionada ? 'text-success' : 'text-azul'}`}>
                      {formatearTexto(m.nombre)}
                    </h6>
                    <div className="small text-muted mt-1 d-flex flex-wrap gap-1 align-items-center">
                      {m.anio && (
                        <span className="badge bg-white text-muted border border-secondary border-opacity-25 rounded-pill px-2">
                          {m.anio}
                        </span>
                      )}
                      {m.orientacion && (
                        <span className="text-truncate" style={{ maxWidth: '140px', fontSize: '0.7rem' }}>
                          • {m.orientacion}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </label>
            </div>
          );
        }) : (
          <div className="col-12 text-center py-4">
            <span className="material-symbols-outlined display-4 text-muted opacity-25 mb-2">search_off</span>
            <p className="text-muted fw-bold">No hay materias que coincidan con los filtros.</p>
          </div>
        )}
      </div>

      {/* CONTROLES DE PAGINACIÓN */}
      {totalPaginas > 1 && (
        <div className="d-flex justify-content-center mt-5 mb-2">
          <div className="bg-white shadow-sm border rounded-pill px-3 py-2 d-flex align-items-center gap-2">
            <button 
              className="btn btn-sm btn-light rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: '35px', height: '35px' }}
              disabled={paginaActual === 1}
              onClick={() => setPaginaActual(p => p - 1)}
            >
              <span className="material-symbols-outlined fs-6">chevron_left</span>
            </button>
            
            <span className="text-muted small fw-bold px-2">
              Página {paginaActual} de {totalPaginas}
            </span>

            <button 
              className="btn btn-sm btn-light rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: '35px', height: '35px' }}
              disabled={paginaActual === totalPaginas}
              onClick={() => setPaginaActual(p => p + 1)}
            >
              <span className="material-symbols-outlined fs-6">chevron_right</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default TabMaterias;
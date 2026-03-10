import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { obtenerCatalogoMaterias } from '../../servicios/materiasService';
import { INFO_TARJETAS, ORIENTACIONES, NIVELES_EDUCATIVOS } from '../../utils/constantes'; 
import { formatearTexto } from '../../utils/helpers';

const ITEMS_POR_PAGINA = 12;

const CatalogoMaterias = () => {
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [busqueda, setBusqueda] = useState('');
  const [nivelActivo, setNivelActivo] = useState('Todos');
  const [orientacionActiva, setOrientacionActiva] = useState('Todas');
  const [anioActivo, setAnioActivo] = useState('Todos');
  
  const [paginaActual, setPaginaActual] = useState(1);

  useEffect(() => {
    const cargarMaterias = async () => {
      try {
        const data = await obtenerCatalogoMaterias();
        setMaterias(data);
      } catch (error) {
        console.error("Error cargando catálogo:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarMaterias();
  }, []);

  const handleBusquedaGlobal = (e) => {
    const texto = e.target.value;
    setBusqueda(texto);
    if (texto.trim() !== '') {
      setNivelActivo('Todos');
      setOrientacionActiva('Todas');
      setAnioActivo('Todos');
    }
    setPaginaActual(1); 
  };

  const handleCambioNivel = (nivel) => {
    setNivelActivo(nivel);
    setOrientacionActiva('Todas');
    setAnioActivo('Todos');
    setBusqueda(''); 
    setPaginaActual(1);
  };

  const limpiarTexto = (texto) => texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const aniosDisponibles = useMemo(() => {
    if (nivelActivo === 'Todos' || !NIVELES_EDUCATIVOS[nivelActivo]) return [];
    const aniosBase = NIVELES_EDUCATIVOS[nivelActivo];
    if (orientacionActiva !== 'Todas') {
      if (orientacionActiva.includes('Ciclo Básico')) return aniosBase.filter(a => ['1ro', '2do', '3ro'].includes(a));
      else return aniosBase.filter(a => ['4to', '5to', '6to', '7mo'].includes(a));
    }
    return aniosBase;
  }, [nivelActivo, orientacionActiva]);

  const materiasFiltradas = useMemo(() => {
    return materias.filter(m => {
      const nombreLimpio = limpiarTexto(m.nombre || "");
      const busquedaLimpia = limpiarTexto(busqueda);
      
      const matchBusqueda = nombreLimpio.includes(busquedaLimpia);
      const matchNivel = nivelActivo === 'Todos' || m.nivel === nivelActivo;
      const matchOrientacion = 
        orientacionActiva === 'Todas' || 
        m.orientacion === orientacionActiva || 
        m.orientacion === 'Ciclo Superior (Comunes)' || 
        !m.orientacion;
      const matchAnio = anioActivo === 'Todos' || m.anio === anioActivo;
      
      return matchBusqueda && matchNivel && matchOrientacion && matchAnio;
    });
  }, [materias, busqueda, nivelActivo, orientacionActiva, anioActivo]);

  const totalPaginas = Math.ceil(materiasFiltradas.length / ITEMS_POR_PAGINA);
  const indiceInicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const materiasPaginadas = materiasFiltradas.slice(indiceInicio, indiceInicio + ITEMS_POR_PAGINA);

  if (loading) return <div className="vh-100 d-flex justify-content-center align-items-center"><div className="spinner-border text-success"></div></div>;

  return (
    <div className="container py-5 animate__animated animate__fadeIn">
      
      {/* BLOQUE BLANCO DE BÚSQUEDA Y FILTROS (Ahora ocupa el 100% del contenedor) */}
      <div className="bg-white rounded-4 shadow-sm border p-4 p-md-5 mb-5 w-100">
        
        <div className="text-center mb-4">
          <h2 className="fw-bold text-azul mb-2" style={{ letterSpacing: '-0.5px' }}>
            ¿Qué materia querés <span style={{ color: 'var(--color-verde)' }}>preparar</span> hoy?
          </h2>
          <p className="text-muted fs-6 m-0">Buscá tu materia o filtrá por nivel educativo para encontrar a tu profesor ideal.</p>
        </div>
        
        {/* El input de búsqueda lo mantenemos centrado y con un límite para que no sea larguísimo */}
        <div className="position-relative shadow-sm rounded-pill bg-light border p-1 mb-4 mx-auto" style={{ maxWidth: '500px' }}>
          <span className="material-symbols-outlined position-absolute text-muted" style={{ top: '50%', transform: 'translateY(-50%)', left: '15px' }}>
            search
          </span>
          <input 
            type="text" 
            className="form-control border-0 bg-transparent shadow-none px-5 rounded-pill" 
            placeholder="Buscar materia rápidamente..."
            value={busqueda}
            onChange={handleBusquedaGlobal}
          />
        </div>

        <div className="d-flex flex-wrap justify-content-center gap-2 mb-2">
          <button 
            onClick={() => handleCambioNivel('Todos')}
            className={`btn btn-sm rounded-pill px-4 py-2 fw-bold transition-all d-flex align-items-center ${nivelActivo === 'Todos' && busqueda === '' ? 'btn-clasear-azul text-white shadow-sm' : 'btn-light border text-muted'}`}
          >
            <span className="material-symbols-outlined me-2 fs-6">apps</span> Todas
          </button>

          {INFO_TARJETAS.map(info => (
            <button 
              key={info.id}
              onClick={() => handleCambioNivel(info.id)}
              className={`btn btn-sm rounded-pill px-4 py-2 fw-bold transition-all d-flex align-items-center ${nivelActivo === info.id && busqueda === '' ? 'btn-clasear-azul text-white shadow-sm' : 'btn-light border text-muted'}`}
            >
              <span className="material-symbols-outlined me-2 fs-6">{info.icono}</span>
              {formatearTexto(info.titulo.split(' ')[1] || info.titulo)}
            </button>
          ))}
        </div>

        {busqueda === '' && nivelActivo !== 'Todos' && (ORIENTACIONES[nivelActivo] || NIVELES_EDUCATIVOS[nivelActivo]) && (
          <div className="row g-2 justify-content-center mt-3 mx-auto animate__animated animate__fadeIn" style={{ maxWidth: '600px' }}>
            {ORIENTACIONES[nivelActivo] && (
              <div className="col-12 col-sm-6">
                <select className="form-select form-select-sm border rounded-pill px-3 py-2 cursor-pointer shadow-sm bg-light" value={orientacionActiva} 
                  onChange={(e) => { setOrientacionActiva(e.target.value); setAnioActivo('Todos'); setPaginaActual(1); }}>
                  <option value="Todas">Todas las especialidades</option>
                  {ORIENTACIONES[nivelActivo].map(ori => <option key={ori} value={ori}>{ori}</option>)}
                </select>
              </div>
            )}
            {aniosDisponibles.length > 0 && (
              <div className="col-12 col-sm-6">
                <select className="form-select form-select-sm border rounded-pill px-3 py-2 cursor-pointer shadow-sm bg-light" value={anioActivo} 
                  onChange={(e) => { setAnioActivo(e.target.value); setPaginaActual(1); }}>
                  <option value="Todos">Todos los años</option>
                  {aniosDisponibles.map(anio => <option key={anio} value={anio}>{anio}</option>)}
                </select>
              </div>
            )}
          </div>
        )}
      </div>

      {/* GRILLA DE MATERIAS PAGINADA */}
      {materiasPaginadas.length > 0 ? (
        <>
          <div className="row g-3 mb-4">
            {materiasPaginadas.map((materia) => {
              const infoNivel = INFO_TARJETAS.find(i => i.id === materia.nivel);
              const iconoMateria = infoNivel ? infoNivel.icono : 'school';

              return (
                <div key={materia.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                  <Link to={`/reservar/${materia.id}`} className="text-decoration-none">
                    <div className="card border-0 shadow-sm rounded-4 h-100 transition-all cursor-pointer border-start border-4 border-primary hover-scale">
                      <div className="card-body p-3 d-flex flex-column">
                        
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div 
                            className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center text-primary"
                            style={{ width: '40px', height: '40px' }}
                          >
                            <span className="material-symbols-outlined fs-4">{iconoMateria}</span>
                          </div>
                          {materia.anio && (
                            <span className="badge bg-light text-muted border rounded-pill px-2 py-1 fw-normal text-truncate" style={{ fontSize: '0.7rem', maxWidth: '100px' }}>
                              {materia.anio}
                            </span>
                          )}
                        </div>

                        <h6 className="fw-bold text-azul mb-1 lh-sm fs-5">
                          {formatearTexto(materia.nombre)}
                        </h6>
                        <p className="text-muted small mb-0" style={{ fontSize: '0.8rem' }}>
                          {formatearTexto(materia.nivel)}
                        </p>
                        
                        {materia.orientacion && (
                          <p className="text-muted small mb-0 mt-1 fst-italic text-truncate" style={{ fontSize: '0.7rem' }}>
                            {materia.orientacion}
                          </p>
                        )}
                        
                        <div className="mt-auto pt-2 border-top mt-2">
                          <span className="fw-bold text-success d-flex align-items-center" style={{ fontSize: '0.85rem' }}>
                            Ver horarios <span className="material-symbols-outlined ms-1" style={{ fontSize: '1.1rem' }}>arrow_forward</span>
                          </span>
                        </div>

                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>

          {/* CONTROLES DE PAGINACIÓN */}
          {totalPaginas > 1 && (
            <div className="d-flex justify-content-center mb-5 mt-4">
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
        </>
      ) : (
        <div className="text-center py-5 bg-white rounded-4 shadow-sm border mx-auto mb-5" style={{ maxWidth: '600px' }}>
          <span className="material-symbols-outlined display-1 text-muted mb-3 opacity-25">search_off</span>
          <h4 className="fw-bold text-azul">No encontramos resultados</h4>
          <p className="text-muted mb-0">No hay materias que coincidan con esta búsqueda.</p>
          <button 
            className="btn btn-clasear-verde text-white rounded-pill mt-4 px-4 fw-bold shadow-sm" 
            onClick={() => { setBusqueda(''); setNivelActivo('Todos'); setOrientacionActiva('Todas'); setAnioActivo('Todos'); }}
          >
            Ver catálogo completo
          </button>
        </div>
      )}

    </div>
  );
};

export default CatalogoMaterias;
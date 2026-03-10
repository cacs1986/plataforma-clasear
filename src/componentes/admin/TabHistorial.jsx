import React, { useState, useEffect, useMemo } from 'react';
import { db } from "../../servicios/firebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";
import { formatearTexto } from '../../utils/helpers';

const ITEMS_POR_PAGINA = 10;

const TabHistorial = () => {
  const [clases, setClases] = useState([]);
  const [loading, setLoading] = useState(true);

  // ESTADOS DE FILTROS Y BÚSQUEDA
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [paginaActual, setPaginaActual] = useState(1);

  const cargarHistorial = async () => {
    setLoading(true);
    try {
      // Traemos tanto las confirmadas (por darse) como las finalizadas
      const q = query(
        collection(db, "disponibilidad"), 
        where("estado", "in", ["confirmado", "finalizado"])
      );
      const snap = await getDocs(q);
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      
      // Ordenamos por fecha más reciente primero
      docs.sort((a, b) => new Date(`${b.fecha}T${b.hora}`) - new Date(`${a.fecha}T${a.hora}`));
      setClases(docs);
    } catch (e) { 
      console.error("Error cargando historial:", e); 
    }
    setLoading(false);
  };

  useEffect(() => { cargarHistorial(); }, []);

  // LÓGICA DE FILTRADO (Buscador por Profe/Alumno y Estado)
  const clasesFiltradas = useMemo(() => {
    return clases.filter(c => {
      const termino = busqueda.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const matchProfe = (c.profeNombre || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(termino);
      const matchAlumno = (c.alumnoNombre || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(termino);
      const matchMateria = (c.materiaNombre || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(termino);
      
      const matchBusqueda = matchProfe || matchAlumno || matchMateria;
      const matchEstado = filtroEstado === 'Todos' || c.estado === filtroEstado;
      
      return matchBusqueda && matchEstado;
    });
  }, [clases, busqueda, filtroEstado]);

  // CÁLCULO DE PAGINACIÓN
  const totalPaginas = Math.ceil(clasesFiltradas.length / ITEMS_POR_PAGINA);
  const indiceInicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const clasesPaginadas = clasesFiltradas.slice(indiceInicio, indiceInicio + ITEMS_POR_PAGINA);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="animate__animated animate__fadeIn">
      
      <div className="mb-4">
        <h4 className="fw-bold text-azul mb-1 d-flex align-items-center">
          <span className="material-symbols-outlined me-2 text-primary fs-3">history_edu</span>
          Historial Global de Clases
        </h4>
        <p className="text-muted m-0 small">Supervisá las clases validadas, auditá los videos y gestioná liquidaciones.</p>
      </div>

      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        
        {/* BARRA DE HERRAMIENTAS (Filtros y Búsqueda) */}
        <div className="bg-light p-3 border-bottom d-flex flex-column flex-md-row gap-3 align-items-md-center justify-content-between">
          
          <div className="position-relative" style={{ minWidth: '300px' }}>
            <span className="material-symbols-outlined position-absolute text-muted" style={{ top: '50%', transform: 'translateY(-50%)', left: '15px' }}>search</span>
            <input 
              type="text" 
              className="form-control border-0 shadow-sm rounded-pill px-5" 
              placeholder="Buscar profe, alumno o materia..."
              value={busqueda}
              onChange={(e) => { setBusqueda(e.target.value); setPaginaActual(1); }}
            />
          </div>

          <div className="d-flex align-items-center gap-2 bg-white px-3 py-1 rounded-pill shadow-sm border">
            <span className="small fw-bold text-muted text-uppercase">Ver:</span>
            <select 
              className="form-select form-select-sm border-0 shadow-none fw-bold text-azul bg-transparent cursor-pointer"
              value={filtroEstado}
              onChange={(e) => { setFiltroEstado(e.target.value); setPaginaActual(1); }}
            >
              <option value="Todos">Todas las clases</option>
              <option value="confirmado">Confirmadas (Por darse)</option>
              <option value="finalizado">Finalizadas (Ya se dieron)</option>
            </select>
          </div>

        </div>

        {/* TABLA DE RESULTADOS */}
        <div className="table-responsive">
          <table className="table align-middle table-hover mb-0">
            <thead className="table-light text-uppercase text-muted small">
              <tr>
                <th className="px-4 py-3">Fecha y Hora</th>
                <th>Materia</th>
                <th>Involucrados</th>
                <th>Estado</th>
                <th className="text-end px-4">Grabación</th>
              </tr>
            </thead>
            <tbody>
              {clasesPaginadas.length > 0 ? clasesPaginadas.map(c => (
                <tr key={c.id}>
                  <td className="px-4">
                    <div className="fw-bold text-dark">{c.hora} hs</div>
                    <div className="small text-muted fw-bold text-uppercase">{c.fecha.split('-').reverse().join('/')}</div>
                  </td>
                  <td>
                    <div className="fw-bold text-azul text-truncate" style={{maxWidth: '180px'}}>{formatearTexto(c.materiaNombre || "Materia")}</div>
                    {c.precio && <small className="text-success fw-bold">${c.precio}</small>}
                  </td>
                  <td>
                    <div className="d-flex flex-column gap-1">
                      <div className="small d-flex align-items-center"><span className="badge bg-primary bg-opacity-10 text-primary border border-primary me-2" style={{width:'25px'}}>A</span> <strong>{formatearTexto(c.alumnoNombre || "Alumno")}</strong></div>
                      <div className="small d-flex align-items-center"><span className="badge bg-secondary bg-opacity-10 text-secondary border border-secondary me-2" style={{width:'25px'}}>P</span> <strong>{formatearTexto(c.profeNombre || "Profesor")}</strong></div>
                    </div>
                  </td>
                  <td>
                    {c.estado === 'finalizado' ? (
                      <span className="badge bg-dark rounded-pill px-3 py-2 border shadow-sm" style={{ backgroundColor: '#192025' }}>FINALIZADA</span>
                    ) : (
                      <span className="badge bg-success bg-opacity-10 text-success border border-success rounded-pill px-3 py-2 shadow-sm">CONFIRMADA</span>
                    )}
                  </td>
                  <td className="text-end px-4">
                    {c.linkGrabacion ? (
                      <a href={c.linkGrabacion} target="_blank" rel="noreferrer" className="btn btn-sm btn-clasear-azul text-white rounded-pill px-3 fw-bold shadow-sm d-inline-flex align-items-center">
                        <span className="material-symbols-outlined me-1" style={{fontSize: '16px'}}>play_circle</span> VER VIDEO
                      </a>
                    ) : c.estado === 'confirmado' ? (
                      <span className="small text-muted fst-italic">Pendiente de clase</span>
                    ) : (
                      <span className="small text-danger fw-bold d-flex align-items-center justify-content-end">
                        <span className="material-symbols-outlined me-1" style={{fontSize: '16px'}}>warning</span> Faltan datos
                      </span>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="text-center py-5">
                    <span className="material-symbols-outlined display-4 text-muted opacity-25 mb-2">history_off</span>
                    <h5 className="fw-bold text-azul">Sin resultados</h5>
                    <p className="text-muted mb-0">No encontramos clases que coincidan con la búsqueda.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CONTROLES DE PAGINACIÓN */}
      {totalPaginas > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <div className="bg-white shadow-sm border rounded-pill px-3 py-2 d-flex align-items-center gap-2">
            <button className="btn btn-sm btn-light rounded-circle d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }} disabled={paginaActual === 1} onClick={() => setPaginaActual(p => p - 1)}>
              <span className="material-symbols-outlined fs-6">chevron_left</span>
            </button>
            <span className="text-muted small fw-bold px-2">Página {paginaActual} de {totalPaginas}</span>
            <button className="btn btn-sm btn-light rounded-circle d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }} disabled={paginaActual === totalPaginas} onClick={() => setPaginaActual(p => p + 1)}>
              <span className="material-symbols-outlined fs-6">chevron_right</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default TabHistorial;
import React, { useState, useEffect, useMemo } from 'react';
import { db } from "../../servicios/firebaseConfig";
import { collection, addDoc, getDocs, updateDoc, doc, query, orderBy } from "firebase/firestore";
import { NIVELES_EDUCATIVOS, ORIENTACIONES, RANGOS_ANIOS } from "../../utils/constantes"; 
import { formatearTexto } from '../../utils/helpers'; // IMPORT NUEVO

const ITEMS_POR_PAGINA = 10;

const obtenerAniosPosibles = (nivelActual, orientacionActual) => {
  if (nivelActual === "EDUCACIÓN PRIMARIA") return RANGOS_ANIOS.PRIMARIA;
  if (nivelActual === "EDUCACIÓN SUPERIOR") return RANGOS_ANIOS.SUPERIOR;

  const esBasico = orientacionActual.toLowerCase().includes("básico"); 

  if (esBasico) {
      return RANGOS_ANIOS.BASICO;
  } else {
      if (nivelActual === "EDUCACIÓN TÉCNICO PROFESIONAL") {
          return RANGOS_ANIOS.SUPERIOR_TECNICA;
      } else {
          return RANGOS_ANIOS.SUPERIOR_SECUNDARIA;
      }
  }
};

const TabMaterias = () => {
  const [materias, setMaterias] = useState([]);
  const [nuevaMateria, setNuevaMateria] = useState("");
  
  // ESTADOS DEL FORMULARIO
  const [nivel, setNivel] = useState("EDUCACIÓN SECUNDARIA");
  const [anio, setAnio] = useState("1ro");
  const [orientacion, setOrientacion] = useState("Ciclo Básico (1ro a 3ro)");
  const [precio, setPrecio] = useState(15000);
  
  const [loading, setLoading] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  // FILTROS VISUALES Y PAGINACIÓN
  const [filtroNivel, setFiltroNivel] = useState("");
  const [filtroOrientacion, setFiltroOrientacion] = useState("todas");
  const [filtroAnio, setFiltroAnio] = useState("todos");
  const [paginaActual, setPaginaActual] = useState(1); // NUEVO ESTADO

  useEffect(() => {
    let sugerencia = 15000;
    if (nivel.includes("SUPERIOR")) sugerencia = 20000;
    if (nivel.includes("PRIMARIA")) sugerencia = 12000;
    setPrecio(sugerencia);

    const orientacionesDelNivel = ORIENTACIONES[nivel] || [];
    let orientacionActual = orientacion;

    if (!orientacionesDelNivel.includes(orientacion) && orientacionesDelNivel.length > 0) {
      orientacionActual = orientacionesDelNivel[0];
      setOrientacion(orientacionActual);
    }

    const aniosDisponibles = obtenerAniosPosibles(nivel, orientacionActual);
    
    if (!aniosDisponibles.includes(anio)) {
        setAnio(aniosDisponibles[0]);
    }

  }, [nivel, orientacion, anio]); 

  const traerMaterias = async () => {
    const q = query(collection(db, "materias"), orderBy("nombre", "asc"));
    const querySnapshot = await getDocs(q);
    setMaterias(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => { traerMaterias(); }, []);

  // LÓGICA DE FILTRADO (ahora con useMemo para optimizar)
  const materiasFiltradas = useMemo(() => {
    return materias.filter(m => {
      if (filtroNivel === "") return false;
      const coincideNivel = m.nivel === filtroNivel;
      const coincideOrientacion = filtroOrientacion === "todas" || m.orientacion === filtroOrientacion;
      const coincideAnio = filtroAnio === "todos" || m.anio === filtroAnio;
      return coincideNivel && coincideOrientacion && coincideAnio;
    });
  }, [materias, filtroNivel, filtroOrientacion, filtroAnio]);

  // CÁLCULO DE PAGINACIÓN
  const totalPaginas = Math.ceil(materiasFiltradas.length / ITEMS_POR_PAGINA);
  const indiceInicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const materiasPaginadas = materiasFiltradas.slice(indiceInicio, indiceInicio + ITEMS_POR_PAGINA);


  const limpiarFormulario = () => {
    setNuevaMateria("");
    setEditandoId(null);
    setNivel("EDUCACIÓN SECUNDARIA");
    setOrientacion("Ciclo Básico (1ro a 3ro)"); 
  };

  const guardarMateria = async (e) => {
    e.preventDefault();
    setLoading(true);
    const nombreLimpio = nuevaMateria.trim().toUpperCase();

    const duplicada = materias.find(m => 
      m.id !== editandoId &&
      m.nombre === nombreLimpio && 
      m.nivel === nivel && 
      m.anio === anio &&
      m.orientacion === orientacion
    );

    if (duplicada) {
      alert(`⛔ ERROR: Ya existe "${nombreLimpio}" para ${anio} (${orientacion}).`);
      setLoading(false);
      return;
    }

    const datosMateria = {
      nombre: nombreLimpio, 
      nivel, 
      anio,
      orientacion, 
      precio: Number(precio), 
      habilitada: true
    };

    try {
      if (editandoId) {
        await updateDoc(doc(db, "materias", editandoId), datosMateria);
      } else {
        await addDoc(collection(db, "materias"), { ...datosMateria, fechaCreacion: new Date() });
      }
      limpiarFormulario();
      traerMaterias();
    } catch (error) { console.error(error); }
    setLoading(false);
  };

  const prepararEdicion = (m) => {
    setEditandoId(m.id);
    setNuevaMateria(m.nombre);
    setNivel(m.nivel);
    setOrientacion(m.orientacion || "Ciclo Básico (1ro a 3ro)");
    setAnio(m.anio); 
    setPrecio(m.precio);
    window.scrollTo(0, 0);
  };

  const toggleHabilitada = async (id, estadoActual) => {
    await updateDoc(doc(db, "materias", id), { habilitada: !estadoActual });
    traerMaterias();
  };

  const tieneOrientaciones = (n) => ORIENTACIONES[n] && ORIENTACIONES[n].length > 0;
  
  const aniosParaFormulario = obtenerAniosPosibles(nivel, orientacion);

  return (
    <div className="animate__animated animate__fadeIn">
      <div className="mb-4">
        <h4 className="fw-bold text-azul mb-1 d-flex align-items-center">
          <span className="material-symbols-outlined me-2 text-primary fs-3">library_books</span>
          {editandoId ? "Editando Materia" : "Catálogo de Materias"}
        </h4>
        <p className="text-muted m-0 small">Habilitá, cargá o editá las materias y sus precios base.</p>
      </div>

      {/* FORMULARIO DE CARGA */}
      <div className="card border-0 shadow-sm p-4 mb-5 rounded-4 bg-hueso">
        <form onSubmit={guardarMateria} className="row g-3 align-items-end">
          
          <div className="col-md-3">
            <label className="form-label small fw-bold text-muted">Nombre</label>
            <input type="text" className="form-control border-0 shadow-sm" value={nuevaMateria} onChange={(e) => setNuevaMateria(e.target.value)} placeholder="Ej: MATEMATICA" required />
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-bold text-muted">Nivel</label>
            <select className="form-select border-0 shadow-sm" style={{fontSize:'0.85rem'}} value={nivel} onChange={(e) => setNivel(e.target.value)}>
              {Object.keys(NIVELES_EDUCATIVOS).map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>

          {tieneOrientaciones(nivel) ? (
            <div className="col-md-2">
              <label className="form-label small fw-bold text-muted">Orientación</label>
              <select className="form-select border-0 shadow-sm" style={{fontSize: '0.8rem'}} value={orientacion} onChange={(e) => setOrientacion(e.target.value)}>
                {ORIENTACIONES[nivel].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          ) : <div className="col-md-2"></div>}

          <div className="col-md-2">
            <label className="form-label small fw-bold text-muted">Año</label>
            <select className="form-select border-0 shadow-sm" value={anio} onChange={(e) => setAnio(e.target.value)}>
              {aniosParaFormulario.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-bold text-muted">Precio</label>
            <input type="number" className="form-control border-0 shadow-sm fw-bold text-success" value={precio} onChange={(e) => setPrecio(e.target.value)} required />
          </div>

          <div className="col-md-2 offset-md-10 mt-3 text-end">
            <button type="submit" className="btn btn-clasear-azul text-white fw-bold rounded-3 shadow-sm px-4 w-100" disabled={loading}>
              {loading ? "..." : (editandoId ? "Actualizar" : "Cargar +")}
            </button>
          </div>
        </form>
      </div>

      <hr className="my-5 opacity-25" />

      {/* ZONA DE FILTROS */}
      <div className="row mb-3 g-2 align-items-center bg-white p-3 rounded-4 border shadow-sm">
        <div className="col-auto border-end pe-3 me-2">
          <span className="fw-bold text-muted small text-uppercase" style={{letterSpacing: '1px'}}>Filtros</span>
        </div>
        
        <div className="col">
          <select className="form-select border-0 bg-light rounded-3 text-secondary fw-bold" style={{fontSize: '0.9rem'}}
            value={filtroNivel} 
            onChange={(e) => { setFiltroNivel(e.target.value); setFiltroOrientacion("todas"); setFiltroAnio("todos"); setPaginaActual(1); }}>
            <option value="">Seleccionar Nivel...</option>
            {Object.keys(NIVELES_EDUCATIVOS).map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        
        <div className="col">
           <select className="form-select border-0 bg-light rounded-3 text-secondary fw-bold" style={{fontSize: '0.9rem'}}
            value={filtroOrientacion} onChange={(e) => { setFiltroOrientacion(e.target.value); setPaginaActual(1); }} disabled={!tieneOrientaciones(filtroNivel)}>
              <option value="todas">Todas las orientaciones</option>
              {filtroNivel && ORIENTACIONES[filtroNivel]?.map(o => <option key={o} value={o}>{o}</option>)}
           </select>
        </div>

        <div className="col-md-2">
           <select className="form-select border-0 bg-light rounded-3 text-secondary fw-bold" style={{fontSize: '0.9rem'}}
            value={filtroAnio} onChange={(e) => { setFiltroAnio(e.target.value); setPaginaActual(1); }} disabled={filtroNivel === ""}>
              <option value="todos">Todos los años</option>
              {filtroNivel && NIVELES_EDUCATIVOS[filtroNivel]?.map(a => <option key={a} value={a}>{a}</option>)}
           </select>
        </div>

        <div className="col-auto">
          {filtroNivel !== "" && (
            <button className="btn btn-outline-danger border-2 d-flex align-items-center justify-content-center" 
              style={{ width: '38px', height: '38px', borderRadius: '12px' }}
              onClick={() => { setFiltroNivel(""); setFiltroOrientacion("todas"); setFiltroAnio("todos"); setPaginaActual(1); }} title="Borrar filtros">
              <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>close</span>
            </button>
          )}
        </div>
      </div>

      {/* TABLA DE RESULTADOS */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr className="small text-uppercase text-muted">
                <th className="px-4 py-3">Materia</th>
                <th>Orientación / Año</th>
                <th>Tarifa</th>
                <th className="text-center">Estado</th>
                <th className="text-center px-4">Editar</th>
              </tr>
            </thead>
            <tbody>
              {materiasPaginadas.length > 0 ? materiasPaginadas.map(m => (
                <tr key={m.id}>
                  <td className="px-4">
                    {/* APLICADO FORMATEAR TEXTO */}
                    <div className="fw-bold text-azul">{formatearTexto(m.nombre)}</div>
                    <div className="text-muted fw-bold" style={{fontSize:'0.70rem'}}>{m.nivel}</div>
                  </td>
                  <td>
                    {m.orientacion && (
                        <div className="badge bg-secondary bg-opacity-10 text-dark border mb-1 fw-normal text-wrap text-start">
                            {m.orientacion}
                        </div>
                    )}
                    <div className="small fw-bold text-dark">{m.anio}</div>
                  </td>
                  <td className="fw-bold text-success">${m.precio.toLocaleString()}</td>
                  <td className="text-center">
                    <div className="form-check form-switch d-inline-block">
                      <input className="form-check-input cursor-pointer shadow-sm" type="checkbox" checked={m.habilitada} onChange={() => toggleHabilitada(m.id, m.habilitada)} />
                    </div>
                  </td>
                  <td className="text-center px-4">
                    <button className="btn btn-sm btn-light border text-primary rounded-circle shadow-sm" onClick={() => prepararEdicion(m)}>
                      <span className="material-symbols-outlined align-middle" style={{ fontSize: '18px' }}>edit</span>
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="text-center py-5">
                    <span className="material-symbols-outlined display-4 text-muted opacity-25 mb-2">menu_book</span>
                    <h5 className="fw-bold text-azul">Catálogo de materias</h5>
                    <p className="text-muted mb-0">Seleccioná un nivel en los filtros para ver las materias.</p>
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

export default TabMaterias;
import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { firebaseConfig, db } from "../../servicios/firebaseConfig";
import { collection, getDocs, query, where, setDoc, doc, updateDoc } from "firebase/firestore";
import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import Swal from 'sweetalert2';
import { formatearTexto } from '../../utils/helpers'; 

const TabProfesores = () => {
  const [profesores, setProfesores] = useState([]);
  const [materiasMaster, setMateriasMaster] = useState([]);
  const [filtroApellido, setFiltroApellido] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingBusqueda, setLoadingBusqueda] = useState(false);
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [docenteDetalle, setDocenteDetalle] = useState(null);

  const [nuevoProfe, setNuevoProfe] = useState({
    nombre: '', apellido: '', email: '', password: '',
    dni: '', celular: '', emailPersonal: '', alias: ''
  });

  useEffect(() => {
    const cargarMaterias = async () => {
      const matSnap = await getDocs(collection(db, "materias"));
      setMateriasMaster(matSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    cargarMaterias();
  }, []);

const buscarProfesores = async (e) => {
    if (e) e.preventDefault();
    if (filtroApellido.trim().length < 2) {
      return Swal.fire({
        title: 'Búsqueda muy corta',
        text: 'Por favor ingresá al menos 2 letras para buscar.',
        icon: 'warning',
        buttonsStyling: false,
        customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' }
      });
    }

    setLoadingBusqueda(true);
    setBusquedaRealizada(true);

    try {
      const busquedaNorm = filtroApellido.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const qP = query(collection(db, "usuarios"), where("rol", "==", "profesor"));
      const snapP = await getDocs(qP);

      const filtrados = snapP.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(p => (p.apellido || "").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(busquedaNorm));

      const resultadoFinal = filtrados.map(p => ({
        ...p,
        materiasFull: (p.especialidades || []).map(id => {
          const m = materiasMaster.find(mat => mat.id === id);
          return m ? { nombre: m.nombre, anio: m.anio } : null;
        }).filter(Boolean)
      }));

      setProfesores(resultadoFinal);
    } catch (e) { console.error(e); }
    setLoadingBusqueda(false);
  };

  const guardarProfesor = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editandoId) {
        await updateDoc(doc(db, "usuarios", editandoId), {
          nombre: nuevoProfe.nombre.trim(),
          apellido: nuevoProfe.apellido.trim().toUpperCase(),
          dni: nuevoProfe.dni.trim(),
          celular: nuevoProfe.celular.trim(),
          emailPersonal: nuevoProfe.emailPersonal.trim().toLowerCase(),
          alias: nuevoProfe.alias.trim()
        });
        
        Swal.fire({
          title: '¡Actualizado!',
          text: 'Los datos del docente se actualizaron correctamente.',
          icon: 'success',
          buttonsStyling: false,
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-success rounded-pill px-4 fw-bold' }
        });
      } else {
        const appName = `Temp_${Date.now()}`;
        const secApp = initializeApp(firebaseConfig, appName);
        const secAuth = getAuth(secApp);
        const res = await createUserWithEmailAndPassword(secAuth, nuevoProfe.email, nuevoProfe.password);

        await setDoc(doc(db, "usuarios", res.user.uid), {
          uid: res.user.uid,
          nombre: nuevoProfe.nombre.trim(),
          apellido: nuevoProfe.apellido.trim().toUpperCase(),
          email: nuevoProfe.email.toLowerCase().trim(),
          dni: nuevoProfe.dni.trim(),
          celular: nuevoProfe.celular.trim(),
          emailPersonal: nuevoProfe.emailPersonal.trim().toLowerCase(),
          alias: nuevoProfe.alias.trim(),
          rol: "profesor",
          fechaAlta: new Date(),
          especialidades: []
        });
        await signOut(secAuth);
        
        Swal.fire({
          title: '¡Alta exitosa!',
          text: 'El docente fue registrado y ya puede ingresar al sistema.',
          icon: 'success',
          buttonsStyling: false,
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-success rounded-pill px-4 fw-bold' }
        });
      }
      cancelarEdicion();
      if(busquedaRealizada) buscarProfesores();
    } catch (err) { 
      if (err.code === 'auth/email-already-in-use') {
        Swal.fire({
          title: 'Correo en uso',
          text: 'Ese email de login ya está registrado en la plataforma. Usá uno distinto.',
          icon: 'warning',
          buttonsStyling: false,
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' }
        });
      } else {
        Swal.fire('Error', err.message, 'error');
      }
    }
    setLoading(false);
  };

  const prepararEdicion = (p) => {
    setEditandoId(p.id);
    setNuevoProfe({ ...p, password: '*****' });
    window.scrollTo(0, 0);
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setNuevoProfe({ nombre: '', apellido: '', email: '', password: '', dni: '', celular: '', emailPersonal: '', alias: '' });
  };

  const obtenerIniciales = (nombre, apellido) => {
    return `${(nombre || "").charAt(0)}${(apellido || "").charAt(0)}`.toUpperCase();
  };

  return (
    <div className="animate__animated animate__fadeIn">
      
      <div className="mb-4">
        <h4 className="fw-bold text-azul mb-1 d-flex align-items-center">
          <span className="material-symbols-outlined me-2 text-primary fs-3">badge</span>
          {editandoId ? "Editando Docente" : "Gestión de Docentes"}
        </h4>
        <p className="text-muted m-0 small">Validá nuevos docentes, editalos y revisá sus materias asignadas.</p>
      </div>

      {/* MAGIA: EL LIENZO UNIFICADO */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="row g-0">
          
          {/* COLUMNA IZQUIERDA: FORMULARIO */}
          <div className="col-md-4 bg-hueso p-4 border-end">
            <h6 className="fw-bold mb-4 text-dark d-flex align-items-center">
              <span className="material-symbols-outlined me-2 fs-5">person_add</span>
              {editandoId ? "Actualizar Datos" : "Registrar Profesor"}
            </h6>
            <form onSubmit={guardarProfesor}>
              <div className="row g-2 mb-2">
                <div className="col-6">
                  <input type="text" className="form-control bg-white shadow-sm border-0" placeholder="Nombre" value={nuevoProfe.nombre} onChange={e => setNuevoProfe({ ...nuevoProfe, nombre: e.target.value })} required />
                </div>
                <div className="col-6">
                  <input type="text" className="form-control bg-white shadow-sm border-0" placeholder="Apellido" value={nuevoProfe.apellido} onChange={e => setNuevoProfe({ ...nuevoProfe, apellido: e.target.value })} required />
                </div>
              </div>
              <input type="text" className="form-control mb-2 bg-white shadow-sm border-0" placeholder="DNI" value={nuevoProfe.dni} onChange={e => setNuevoProfe({ ...nuevoProfe, dni: e.target.value })} required />
              <input type="text" className="form-control mb-2 bg-white shadow-sm border-0" placeholder="Celular / WhatsApp" value={nuevoProfe.celular} onChange={e => setNuevoProfe({ ...nuevoProfe, celular: e.target.value })} required />
              <input type="text" className="form-control mb-2 bg-white shadow-sm border-0" placeholder="Alias CBU/CVU" value={nuevoProfe.alias} onChange={e => setNuevoProfe({ ...nuevoProfe, alias: e.target.value })} required />
              
              <hr className="my-4 opacity-10" />
              
              <input type="email" className="form-control mb-2 bg-white shadow-sm border-0" placeholder="Email Login" value={nuevoProfe.email} onChange={e => setNuevoProfe({ ...nuevoProfe, email: e.target.value })} required disabled={!!editandoId} />
              <input type="email" className="form-control mb-3 bg-white shadow-sm border-0" placeholder="Email Personal" value={nuevoProfe.emailPersonal} onChange={e => setNuevoProfe({ ...nuevoProfe, emailPersonal: e.target.value })} required />
              
              {!editandoId && <input type="password" className="form-control mb-4 bg-white shadow-sm border-0" placeholder="Clave Temporal" value={nuevoProfe.password} onChange={e => setNuevoProfe({ ...nuevoProfe, password: e.target.value })} required />}

              <button type="submit" className="btn btn-clasear-verde w-100 text-white rounded-pill fw-bold shadow-sm mb-2" disabled={loading}>
                {loading ? "Procesando..." : (editandoId ? "GUARDAR CAMBIOS" : "DAR DE ALTA")}
              </button>
              {editandoId && <button type="button" className="btn btn-light border w-100 rounded-pill fw-bold shadow-sm" onClick={cancelarEdicion}>CANCELAR</button>}
            </form>
          </div>

          {/* COLUMNA DERECHA: TABLA Y BÚSQUEDA */}
          <div className="col-md-8 d-flex flex-column">
            <form onSubmit={buscarProfesores} className="p-3 bg-white border-bottom d-flex gap-2 align-items-center">
              <span className="material-symbols-outlined text-muted ms-2">search</span>
              <input type="text" className="form-control rounded-pill border-0 shadow-none bg-light px-3" placeholder="Buscar por apellido del profesor..." value={filtroApellido} onChange={e => setFiltroApellido(e.target.value)} />
              <button type="submit" className="btn btn-clasear-azul text-white rounded-pill px-4 btn-sm fw-bold shadow-sm" disabled={loadingBusqueda}>
                {loadingBusqueda ? "BUSCANDO..." : "BUSCAR"}
              </button>
            </form>

            <div className="flex-grow-1 bg-white">
              {loadingBusqueda ? (
                <div className="p-5 text-center"><div className="spinner-border text-primary" role="status"></div></div>
              ) : busquedaRealizada && profesores.length === 0 ? (
                <div className="p-5 text-center">
                  <span className="material-symbols-outlined display-4 text-muted opacity-25 mb-2">person_off</span>
                  <h5 className="fw-bold text-azul">Sin resultados</h5>
                  <p className="text-muted mb-0">No se encontraron profesores con ese apellido.</p>
                </div>
              ) : !busquedaRealizada ? (
                <div className="p-5 text-center text-muted opacity-50 d-flex flex-column align-items-center mt-4">
                  <span className="material-symbols-outlined display-4 mb-2">group</span>
                  <p>Utilizá el buscador de arriba para encontrar docentes.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0 align-middle">
                    <thead className="table-light small text-uppercase text-muted border-top-0">
                      <tr>
                        <th className="px-4 py-3 border-top-0 border-bottom-0">Docente</th>
                        <th className="border-top-0 border-bottom-0">Fichas e Info</th>
                        <th className="text-center px-4 border-top-0 border-bottom-0">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profesores.map(p => (
                        <tr key={p.id}>
                          <td className="px-4 py-3">
                            <div className="d-flex align-items-center gap-3">
                            {p.fotoURL ? (
                             <img src={p.fotoURL} alt={`Foto de ${p.nombre}`} className="rounded-circle object-fit-cover shadow-sm border" style={{ width: '40px', height: '40px' }} />
                              ) : (
                                <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center text-primary shadow-sm border border-primary border-opacity-25" style={{ width: '40px', height: '40px' }}>
                                  <span className="fw-bold fs-6">{obtenerIniciales(p.nombre, p.apellido)}</span>
                                </div>
                              )}
                              <div>
                                <div className="fw-bold text-dark fs-6">
                                  {formatearTexto(p.apellido)}, {formatearTexto(p.nombre)}
                                </div>
                                <div className="small text-muted">{p.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex flex-wrap gap-2">
                              <button className="btn btn-sm btn-light border rounded-pill fw-bold px-3 shadow-sm d-flex align-items-center" style={{ fontSize: '0.7rem' }} data-bs-toggle="modal" data-bs-target="#modalFicha" onClick={() => setDocenteDetalle(p)}>
                                <span className="material-symbols-outlined me-1" style={{fontSize: '14px'}}>person</span> FICHA
                              </button>
                              <button className="btn btn-sm btn-light border rounded-pill fw-bold px-3 shadow-sm d-flex align-items-center" style={{ fontSize: '0.7rem' }} data-bs-toggle="modal" data-bs-target="#modalMat" onClick={() => setDocenteDetalle(p)}>
                                <span className="material-symbols-outlined me-1" style={{fontSize: '14px'}}>menu_book</span> MATERIAS
                              </button>
                            </div>
                          </td>
                          <td className="text-center px-4">
                            <button className="btn btn-sm btn-light border text-primary rounded-circle shadow-sm" onClick={() => prepararEdicion(p)} title="Editar Docente">
                              <span className="material-symbols-outlined align-middle" style={{fontSize: '18px'}}>edit</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL FICHA (SE MANTIENE IGUAL) */}
      <div className="modal fade" id="modalFicha" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content rounded-4 border-0 shadow-lg">
            <div className="modal-header border-bottom-0 pb-0 pt-4 px-4 text-center d-block position-relative">
              <div className="mx-auto rounded-circle d-flex align-items-center justify-content-center mb-2 shadow-sm border border-3 border-white bg-light" style={{ width: '80px', height: '80px', overflow: 'hidden', marginTop: '-10px' }}>
              {docenteDetalle?.fotoURL ? (
                <img src={docenteDetalle.fotoURL} alt="Foto" className="w-100 h-100 object-fit-cover" />
                ) : (
                  <span className="fw-bold text-azul display-6">{obtenerIniciales(docenteDetalle?.nombre, docenteDetalle?.apellido)}</span>
                )}
              </div>
              <h5 className="fw-bold mb-0 text-azul">Ficha del Docente</h5>
              <p className="text-muted small mb-0 mt-1">{formatearTexto(docenteDetalle?.nombre || "")} {formatearTexto(docenteDetalle?.apellido || "")}</p>
              <button className="btn-close position-absolute end-0 top-0 m-3 shadow-none" data-bs-dismiss="modal"></button>
            </div>
            
            <div className="modal-body p-4 pt-3">
              <div className="bg-light p-4 rounded-4 border border-light mb-3 shadow-sm">
                <div className="row mb-3 g-3">
                  <div className="col-6 border-end">
                    <label className="small fw-bold text-muted text-uppercase d-flex align-items-center gap-1 mb-1" style={{ fontSize: '0.7rem' }}><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>badge</span> DNI</label>
                    <p className="fw-bold mb-0 text-dark fs-5">{docenteDetalle?.dni || "—"}</p>
                  </div>
                  <div className="col-6 ps-3">
                    <label className="small fw-bold text-muted text-uppercase d-flex align-items-center gap-1 mb-1" style={{ fontSize: '0.7rem' }}><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>smartphone</span> Celular</label>
                    <p className="fw-bold mb-0 text-dark fs-5">{docenteDetalle?.celular || "—"}</p>
                  </div>
                </div>
                <hr className="opacity-10 my-3" />
                <label className="small fw-bold text-muted text-uppercase d-flex align-items-center gap-1 mb-1" style={{ fontSize: '0.7rem' }}><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>mail</span> Email de Contacto</label>
                <p className="fw-bold mb-3 text-dark">{docenteDetalle?.emailPersonal || "—"}</p>
                <label className="small fw-bold text-muted text-uppercase d-flex align-items-center gap-1 mb-1" style={{ fontSize: '0.7rem' }}><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>login</span> Usuario Login</label>
                <p className="fw-bold mb-0 text-muted">{docenteDetalle?.email}</p>
              </div>
              <div className="p-4 rounded-4 shadow-sm text-white" style={{ backgroundColor: '#192025' }}>
                <label className="small fw-bold text-white-50 text-uppercase d-flex align-items-center gap-1 mb-2" style={{ fontSize: '0.7rem' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>account_balance</span> Datos de Cobro
                </label>
                <p className="fw-bold mb-0 fs-5 text-white" style={{ wordBreak: 'break-all' }}>{docenteDetalle?.alias || "No configurado"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL MATERIAS (SE MANTIENE IGUAL) */}
      <div className="modal fade" id="modalMat" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content rounded-4 border-0 shadow-lg">
            <div className="modal-header border-bottom-0 pb-0 pt-4 px-4 text-center d-block position-relative">
              <div className="mx-auto bg-light rounded-circle d-flex align-items-center justify-content-center mb-2" style={{ width: '50px', height: '50px' }}>
                <span className="material-symbols-outlined fs-3 text-azul">menu_book</span>
              </div>
              <h5 className="fw-bold mb-0 text-azul">Materias Asignadas</h5>
              <p className="text-muted small mb-0 mt-1">{formatearTexto(docenteDetalle?.nombre || "")} {formatearTexto(docenteDetalle?.apellido || "")}</p>
              <button className="btn-close position-absolute end-0 top-0 m-3 shadow-none" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body p-4 pt-4 d-flex flex-wrap gap-2 justify-content-center">
              {docenteDetalle?.materiasFull && docenteDetalle.materiasFull.length > 0 ? (
                docenteDetalle.materiasFull.map((m, i) => (
                  <div key={i} className="rounded-pill py-2 px-3 shadow-sm border bg-white d-flex align-items-center transition-all hover-scale" style={{ fontSize: '0.85rem' }}>
                    <span className="fw-bold text-dark">{formatearTexto(m.nombre)}</span>
                    <span className="ms-2 badge rounded-pill px-2 py-1 text-white shadow-sm" style={{ backgroundColor: '#192025', fontSize: '0.7rem' }}>{m.anio}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4">
                  <span className="material-symbols-outlined display-4 text-muted opacity-25 mb-2">library_books</span>
                  <p className="text-muted small m-0">Este docente aún no ha seleccionado materias.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default TabProfesores;
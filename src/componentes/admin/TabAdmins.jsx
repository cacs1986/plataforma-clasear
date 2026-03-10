import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { firebaseConfig, db, auth } from "../../servicios/firebaseConfig";
import { collection, getDocs, query, where, setDoc, doc, updateDoc } from "firebase/firestore";
import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import Swal from 'sweetalert2';
import { formatearTexto } from '../../utils/helpers';

const TabAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [nuevoAdmin, setNuevoAdmin] = useState({ nombre: '', apellido: '', email: '', password: '' });

  const cargarAdmins = async () => {
    try {
      const q = query(collection(db, "usuarios"), where("rol", "==", "admin"));
      const snap = await getDocs(q);
      setAdmins(snap.docs.map(d => ({ id: d.id, activo: true, ...d.data() })));
    } catch (e) { console.error(e); }
  };

  useEffect(() => { cargarAdmins(); }, []);

  const crearAdministrador = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const appName = `TempAdmin_${Date.now()}`;
      const secApp = initializeApp(firebaseConfig, appName);
      const secAuth = getAuth(secApp);
      
      const res = await createUserWithEmailAndPassword(secAuth, nuevoAdmin.email, nuevoAdmin.password);

      await setDoc(doc(db, "usuarios", res.user.uid), {
        uid: res.user.uid,
        nombre: nuevoAdmin.nombre.trim(),
        apellido: nuevoAdmin.apellido.trim(),
        email: nuevoAdmin.email.toLowerCase().trim(),
        rol: "admin",
        superAdmin: false, 
        activo: true, 
        fechaAlta: new Date()
      });
      
      await signOut(secAuth);
      
      Swal.fire({
        title: '¡Éxito!',
        text: 'Nuevo administrador creado correctamente.',
        icon: 'success',
        customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-success rounded-pill px-4 fw-bold' },
        buttonsStyling: false
      });
      
      setNuevoAdmin({ nombre: '', apellido: '', email: '', password: '' });
      cargarAdmins();
    } catch (err) { 
      if (err.code === 'auth/email-already-in-use') {
        Swal.fire({
          title: 'Correo en uso',
          text: 'Ese email ya está registrado. Ingresá uno diferente.',
          icon: 'warning',
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' },
          buttonsStyling: false
        });
      } else {
        Swal.fire('Error', err.message, 'error'); 
      }
    }
    setLoading(false);
  };

  const toggleEstadoAdmin = async (idAdmin, nombreAdmin, estadoActual) => {
    if (idAdmin === auth.currentUser.uid) return;

    const nuevoEstado = !estadoActual;
    const accionTexto = nuevoEstado ? 'reactivar' : 'suspender';
    
    const confirmacion = await Swal.fire({
      title: `¿${nuevoEstado ? 'Reactivar' : 'Suspender'} acceso?`,
      text: `¿Estás seguro de que querés ${accionTexto} a ${formatearTexto(nombreAdmin)}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: `Sí, ${accionTexto}`,
      cancelButtonText: 'Cancelar',
      buttonsStyling: false,
      customClass: {
        popup: 'rounded-4 shadow-lg border-0',
        title: nuevoEstado ? 'fw-bold text-success' : 'fw-bold text-danger',
        confirmButton: `btn ${nuevoEstado ? 'btn-success' : 'btn-danger'} rounded-pill px-4 mx-2 fw-bold shadow-sm`,
        cancelButton: 'btn btn-light border rounded-pill px-4 mx-2 fw-bold shadow-sm'
      }
    });

    if (confirmacion.isConfirmed) {
      try {
        await updateDoc(doc(db, "usuarios", idAdmin), { activo: nuevoEstado });
        Swal.fire({
          title: '¡Actualizado!',
          text: `El administrador fue ${nuevoEstado ? 'reactivado' : 'suspendido'} correctamente.`,
          icon: 'success',
          buttonsStyling: false,
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' }
        });
        cargarAdmins();
      } catch (error) {
        Swal.fire('Error', error.message, 'error');
      }
    }
  };

  return (
    <div className="animate__animated animate__fadeIn">
      
      <div className="mb-4">
        <h4 className="fw-bold text-azul mb-1 d-flex align-items-center">
          <span className="material-symbols-outlined me-2 text-primary fs-3">security</span>
          Equipo de Administración
        </h4>
        <p className="text-muted m-0 small">Creá cuentas, suspendé accesos y gestioná los permisos operativos.</p>
      </div>

      {/* MAGIA: EL LIENZO UNIFICADO */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="row g-0">

          {/* COLUMNA IZQUIERDA: FORMULARIO */}
          <div className="col-lg-4 p-4 text-white" style={{ backgroundColor: '#192025' }}>
            <h5 className="fw-bold m-0 d-flex align-items-center mb-4 text-white">
              <span className="material-symbols-outlined me-2">person_add</span>
              Nuevo Admin
            </h5>
            <form onSubmit={crearAdministrador}>
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="small fw-bold text-white-50 mb-1">Nombre</label>
                  <input type="text" className="form-control bg-white bg-opacity-10 border-0 text-white shadow-none" value={nuevoAdmin.nombre} onChange={e => setNuevoAdmin({...nuevoAdmin, nombre: e.target.value})} required />
                </div>
                <div className="col-6">
                  <label className="small fw-bold text-white-50 mb-1">Apellido</label>
                  <input type="text" className="form-control bg-white bg-opacity-10 border-0 text-white shadow-none" value={nuevoAdmin.apellido} onChange={e => setNuevoAdmin({...nuevoAdmin, apellido: e.target.value})} required />
                </div>
              </div>
              <div className="mb-3">
                <label className="small fw-bold text-white-50 mb-1">Email de acceso</label>
                <input type="email" className="form-control bg-white bg-opacity-10 border-0 text-white shadow-none" value={nuevoAdmin.email} onChange={e => setNuevoAdmin({...nuevoAdmin, email: e.target.value})} required />
              </div>
              <div className="mb-4">
                <label className="small fw-bold text-white-50 mb-1">Contraseña temporal</label>
                <input type="password" className="form-control bg-white bg-opacity-10 border-0 text-white shadow-none" value={nuevoAdmin.password} onChange={e => setNuevoAdmin({...nuevoAdmin, password: e.target.value})} required minLength="6" />
              </div>
              <button type="submit" className="btn btn-light w-100 rounded-pill fw-bold shadow-sm mt-2" disabled={loading}>
                {loading ? 'Creando...' : 'Crear Administrador'}
              </button>
            </form>
          </div>

          {/* COLUMNA DERECHA: TABLA DE ADMINISTRADORES */}
          <div className="col-lg-8 bg-white p-0">
            <div className="table-responsive h-100">
              <table className="table align-middle table-hover m-0 h-100">
                <thead className="table-light text-uppercase small text-muted border-top-0">
                  <tr>
                    <th className="px-4 py-3 border-top-0 border-bottom-0">Nombre y Apellido</th>
                    <th className="border-top-0 border-bottom-0">Email</th>
                    <th className="text-center border-top-0 border-bottom-0">Rol / Nivel</th>
                    <th className="text-center px-4 border-top-0 border-bottom-0">Acceso</th>
                  </tr>
                </thead>
                <tbody className="border-top-0">
                  {admins.map(admin => (
                    <tr key={admin.id} className={!admin.activo ? 'opacity-50' : ''}>
                      <td className="fw-bold text-dark px-4 py-3">
                        {formatearTexto(admin.nombre)} {admin.apellido ? formatearTexto(admin.apellido) : ''}
                        {!admin.activo && <span className="badge bg-danger ms-2" style={{fontSize: '0.65rem'}}>SUSPENDIDO</span>}
                      </td>
                      <td className="text-muted">{admin.email}</td>
                      <td className="text-center">
                        {admin.superAdmin ? (
                          <span className="badge rounded-pill px-3 py-2 text-white shadow-sm" style={{ backgroundColor: '#192025' }}>
                            <span className="material-symbols-outlined align-middle me-1" style={{fontSize:'12px'}}>stars</span>
                            Super Admin
                          </span>
                        ) : (
                          <span className="badge rounded-pill px-3 py-2 bg-primary bg-opacity-10 text-primary border border-primary shadow-sm">
                            <span className="material-symbols-outlined align-middle me-1" style={{fontSize:'12px'}}>shield_person</span>
                            Admin
                          </span>
                        )}
                      </td>
                      <td className="text-center px-4">
                        {!admin.superAdmin ? (
                          <div className="form-check form-switch d-inline-block m-0" title={admin.activo ? "Suspender acceso" : "Reactivar acceso"}>
                            <input 
                              className="form-check-input cursor-pointer shadow-sm" 
                              type="checkbox" 
                              checked={admin.activo} 
                              onChange={() => toggleEstadoAdmin(admin.id, admin.nombre, admin.activo)} 
                              style={{ width: '2.5em', height: '1.25em' }}
                            />
                          </div>
                        ) : (
                          <span className="material-symbols-outlined text-success" title="Acceso permanente">verified_user</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};

export default TabAdmins;
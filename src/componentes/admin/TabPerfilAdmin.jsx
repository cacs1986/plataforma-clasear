import React, { useState } from 'react';
import { db, auth } from "../../servicios/firebaseConfig";
import { doc, updateDoc } from "firebase/firestore";
import { updatePassword } from "firebase/auth";
import Swal from 'sweetalert2';

const TabPerfilAdmin = ({ usuario }) => {
  const [datos, setDatos] = useState({
    nombre: usuario?.nombre || '',
    apellido: usuario?.apellido || ''
  });
  
  const [passwords, setPasswords] = useState({
    nueva: '',
    confirmar: ''
  });

  const [loadingDatos, setLoadingDatos] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);

  const guardarDatos = async (e) => {
    e.preventDefault();
    setLoadingDatos(true);
    try {
      const userRef = doc(db, "usuarios", auth.currentUser.uid);
      await updateDoc(userRef, {
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim()
      });

      Swal.fire({
        title: '¡Perfil actualizado!',
        text: 'Tus datos personales se guardaron correctamente.',
        icon: 'success',
        customClass: {
          popup: 'rounded-4 shadow-lg border-0',
          confirmButton: 'btn btn-success rounded-pill px-4 fw-bold'
        },
        buttonsStyling: false
      });
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: error.message,
        icon: 'error',
        customClass: { popup: 'rounded-4 border-0 shadow-lg', confirmButton: 'btn btn-dark rounded-pill px-4' },
        buttonsStyling: false
      });
    }
    setLoadingDatos(false);
  };

  const cambiarContrasena = async (e) => {
    e.preventDefault();
    
    if (passwords.nueva.length < 6) {
      return Swal.fire({
        title: 'Clave muy corta',
        text: 'La contraseña debe tener al menos 6 caracteres.',
        icon: 'warning',
        customClass: { popup: 'rounded-4 border-0 shadow-lg', confirmButton: 'btn btn-dark rounded-pill px-4' },
        buttonsStyling: false
      });
    }
    
    if (passwords.nueva !== passwords.confirmar) {
      return Swal.fire({
        title: 'No coinciden',
        text: 'Las contraseñas ingresadas no son iguales.',
        icon: 'warning',
        customClass: { popup: 'rounded-4 border-0 shadow-lg', confirmButton: 'btn btn-dark rounded-pill px-4' },
        buttonsStyling: false
      });
    }

    setLoadingPass(true);
    try {
      await updatePassword(auth.currentUser, passwords.nueva);
      
      Swal.fire({
        title: '¡Contraseña actualizada!',
        text: 'Tu clave de acceso fue cambiada exitosamente.',
        icon: 'success',
        customClass: {
          popup: 'rounded-4 shadow-lg border-0',
          confirmButton: 'btn btn-success rounded-pill px-4 fw-bold'
        },
        buttonsStyling: false
      });
      
      setPasswords({ nueva: '', confirmar: '' });
      
    } catch (error) {
      if (error.code === 'auth/requires-recent-login') {
        Swal.fire({
          title: 'Sesión expirada',
          text: 'Por seguridad, para cambiar tu contraseña necesitás cerrar sesión y volver a ingresar.',
          icon: 'warning',
          customClass: { popup: 'rounded-4 border-0 shadow-lg', confirmButton: 'btn btn-dark rounded-pill px-4' },
          buttonsStyling: false
        });
      } else {
        Swal.fire({
          title: 'Error',
          text: error.message,
          icon: 'error',
          customClass: { popup: 'rounded-4 border-0 shadow-lg', confirmButton: 'btn btn-dark rounded-pill px-4' },
          buttonsStyling: false
        });
      }
    }
    setLoadingPass(false);
  };

  return (
    <div className="animate__animated animate__fadeIn">
      
      <div className="mb-4">
        <h4 className="fw-bold text-azul mb-1 d-flex align-items-center">
          <span className="material-symbols-outlined me-2 text-primary fs-3">manage_accounts</span>
          Mi Perfil de Administrador
        </h4>
        <p className="text-muted m-0 small">Mantené tus datos actualizados y tu cuenta segura.</p>
      </div>

      {/* MAGIA: EL LIENZO UNIFICADO */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="row g-0">

          {/* COLUMNA 1: DATOS PERSONALES */}
          <div className="col-lg-6 p-4 p-md-5 border-end">
            <h6 className="fw-bold mb-4 d-flex align-items-center text-dark">
              <span className="material-symbols-outlined me-2 text-muted">badge</span>
              Datos Personales
            </h6>
            <form onSubmit={guardarDatos}>
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Nombre</label>
                  <input type="text" className="form-control bg-light border-0 shadow-sm" value={datos.nombre} onChange={e => setDatos({...datos, nombre: e.target.value})} required disabled={loadingDatos}/>
                </div>
                <div className="col-md-6">
                  <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Apellido</label>
                  <input type="text" className="form-control bg-light border-0 shadow-sm" value={datos.apellido} onChange={e => setDatos({...datos, apellido: e.target.value})} required disabled={loadingDatos}/>
                </div>
              </div>
              
              <div className="mb-5">
                <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Email de Acceso (Solo Lectura)</label>
                <input type="email" className="form-control bg-light border-0 text-muted shadow-none" value={usuario?.email || ''} disabled readOnly />
                <small className="text-muted" style={{fontSize: '0.75rem'}}>El correo electrónico no puede ser modificado.</small>
              </div>

              <button type="submit" className="btn btn-clasear-verde text-white w-100 rounded-pill fw-bold shadow-sm" disabled={loadingDatos}>
                {loadingDatos ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </form>
          </div>

          {/* COLUMNA 2: SEGURIDAD (CONTRASEÑA) */}
          <div className="col-lg-6 p-4 p-md-5 bg-hueso">
            <h6 className="fw-bold mb-4 d-flex align-items-center text-dark">
              <span className="material-symbols-outlined me-2 text-warning">lock</span>
              Seguridad
            </h6>
            <form onSubmit={cambiarContrasena}>
              <div className="mb-3">
                <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Nueva Contraseña</label>
                <input 
                  type="password" 
                  className="form-control border-0 shadow-sm bg-white" 
                  placeholder="Mínimo 6 caracteres" 
                  value={passwords.nueva} 
                  onChange={e => setPasswords({...passwords, nueva: e.target.value})} 
                  required 
                  disabled={loadingPass}
                />
              </div>
              <div className="mb-5">
                <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Confirmar Contraseña</label>
                <input 
                  type="password" 
                  className="form-control border-0 shadow-sm bg-white" 
                  placeholder="Repetir contraseña" 
                  value={passwords.confirmar} 
                  onChange={e => setPasswords({...passwords, confirmar: e.target.value})} 
                  required 
                  disabled={loadingPass}
                />
              </div>

              <button type="submit" className="btn text-white w-100 rounded-pill fw-bold shadow-sm" style={{ backgroundColor: '#192025' }} disabled={loadingPass}>
                {loadingPass ? 'Actualizando...' : 'Cambiar Contraseña'}
              </button>
            </form>
          </div>

        </div>
      </div>

    </div>
  );
};

export default TabPerfilAdmin;
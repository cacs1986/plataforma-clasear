import React, { useState, useEffect } from 'react';
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../../servicios/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { AVATARES_DISPONIBLES } from '../../utils/constantes';
import Swal from 'sweetalert2';

const TabPerfilEstudiante = () => {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    telefono: '',
    fotoURL: ''
  });

  useEffect(() => {
    const cargarPerfil = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, "usuarios", user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setFormData({
            nombre: data.nombre || '',
            apellido: data.apellido || '',
            telefono: data.telefono || '',
            fotoURL: data.fotoURL || AVATARES_DISPONIBLES[0]
          });
        }
      } catch (error) {
        console.error("Error cargando el perfil:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarPerfil();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await updateDoc(doc(db, "usuarios", user.uid), {
        nombre: formData.nombre.trim(),
        apellido: formData.apellido.trim(),
        telefono: formData.telefono.trim(),
        fotoURL: formData.fotoURL
      });
      
      Swal.fire({
        title: '¡Perfil actualizado!',
        text: 'Tus datos y tu avatar se guardaron correctamente.',
        icon: 'success',
        customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-success rounded-pill px-4 fw-bold' },
        buttonsStyling: false
      });
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'No se pudo guardar el perfil.'+error.message,
        icon: 'error',
        customClass: { popup: 'rounded-4 border-0 shadow-lg', confirmButton: 'btn btn-dark rounded-pill px-4' },
        buttonsStyling: false
      });
    }
    setGuardando(false);
  };

  if (loading) return <div className="py-5 d-flex justify-content-center"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="animate__animated animate__fadeIn">
      
      <div className="mb-4">
        <h4 className="fw-bold text-azul mb-1 d-flex align-items-center">
          <span className="material-symbols-outlined me-2 text-primary fs-3">manage_accounts</span>
          Mi Perfil
        </h4>
        <p className="text-muted m-0 small">Personalizá tus datos de contacto y elegí tu avatar.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
          <div className="row g-0">
            
            {/* COLUMNA 1: DATOS PERSONALES */}
            <div className="col-lg-6 p-4 p-md-5 border-end">
              <h6 className="fw-bold mb-4 d-flex align-items-center text-dark">
                <span className="material-symbols-outlined me-2 text-muted">badge</span>
                Datos Personales
              </h6>
              
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Nombre</label>
                  <input type="text" className="form-control bg-light border-0 shadow-sm" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} required />
                </div>
                <div className="col-md-6">
                  <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Apellido</label>
                  <input type="text" className="form-control bg-light border-0 shadow-sm" value={formData.apellido} onChange={e => setFormData({...formData, apellido: e.target.value})} required />
                </div>
              </div>

              <div className="mb-4">
                <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Teléfono / WhatsApp</label>
                <input type="text" className="form-control bg-light border-0 shadow-sm" value={formData.telefono} onChange={e => setFormData({...formData, telefono: e.target.value})} placeholder="Ej: 11 1234 5678" required />
              </div>

              <div className="mb-2">
                <label className="small fw-bold text-muted text-uppercase mb-1" style={{fontSize: '0.75rem'}}>Email de Acceso (Solo Lectura)</label>
                <input type="email" className="form-control bg-light border-0 text-muted shadow-none" value={user?.email || ''} disabled readOnly />
                <small className="text-muted mt-1 d-block" style={{fontSize: '0.70rem'}}>El correo electrónico no puede ser modificado.</small>
              </div>
            </div>

            {/* COLUMNA 2: AVATARES */}
            <div className="col-lg-6 p-4 p-md-5 bg-hueso">
              <h6 className="fw-bold mb-4 d-flex align-items-center text-dark">
                <span className="material-symbols-outlined me-2 text-primary">face</span>
                Elegí tu Personaje
              </h6>
              
              <div className="d-flex justify-content-center mb-4">
                <div className="rounded-circle border border-4 border-white shadow bg-white overflow-hidden position-relative" style={{ width: '130px', height: '130px' }}>
                  <img src={formData.fotoURL} alt="Avatar seleccionado" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </div>

              <p className="text-center small text-muted mb-3 fw-bold" style={{ letterSpacing: '1px' }}>COLECCIÓN DE AVATARES</p>
              
              <div className="d-flex flex-wrap justify-content-center gap-3">
                {AVATARES_DISPONIBLES.map((avatar, index) => {
                  const isSelected = formData.fotoURL === avatar;
                  return (
                    <div 
                      key={index} 
                      className={`rounded-circle cursor-pointer transition-all hover-scale position-relative shadow-sm ${isSelected ? 'border border-3 border-success' : 'border border-2 border-transparent opacity-75'}`}
                      style={{ width: '55px', height: '55px', backgroundColor: '#fff' }}
                      onClick={() => setFormData({...formData, fotoURL: avatar})}
                    >
                      <img src={avatar} alt={`Avatar ${index}`} className="rounded-circle" style={{ width: '100%', height: '100%', objectFit: 'cover', padding: '2px' }} />
                      {isSelected && (
                        <span className="position-absolute bottom-0 end-0 bg-success text-white rounded-circle d-flex align-items-center justify-content-center border border-2 border-white" style={{ width: '22px', height: '22px', transform: 'translate(10%, 10%)' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '14px', fontWeight: 'bold' }}>check</span>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        <div className="d-flex justify-content-end mt-4">
          <button type="submit" className="btn btn-clasear-verde text-white rounded-pill px-5 py-2 fw-bold shadow-sm d-inline-flex align-items-center transition-all hover-scale" disabled={guardando}>
            {guardando ? (
              <><span className="spinner-border spinner-border-sm me-2"></span> Guardando...</>
            ) : (
              <><span className="material-symbols-outlined me-2">save</span> Guardar Perfil</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TabPerfilEstudiante;
import React, { useState, useEffect } from 'react';
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../../servicios/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { subirAvatarProfesor, actualizarDatosPerfil } from "../../servicios/profesoresService";
import { comprimirImagen } from "../../utils/ficheros";
import Swal from 'sweetalert2';
import { Link } from 'react-router-dom';

const TabPerfil = () => {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [comprimiendoFoto, setComprimiendoFoto] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  
  const [formData, setFormData] = useState({
    dni: '',
    celular: '',
    emailPersonal: '',
    alias: '',
    biografia: '',
    fotoURL: ''
  });

  const [datosSoloLectura, setDatosSoloLectura] = useState({
    nombre: '',
    apellido: '',
    email: ''
  });

  useEffect(() => {
    const cargarDatos = async () => {
      if (!user) return;
      
      try {
        const docRef = doc(db, "usuarios", user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          
          // Datos de solo lectura
          setDatosSoloLectura({
            nombre: data.nombre || '',
            apellido: data.apellido || '',
            email: data.email || ''
          });
          
          // Datos editables
          setFormData({
            dni: data.dni || '',
            celular: data.celular || '',
            emailPersonal: data.emailPersonal || '',
            alias: data.alias || '',
            biografia: data.biografia || '',
            fotoURL: data.fotoURL || ''
          });
        }
      } catch (error) {
        console.error("Error cargando datos:", error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar los datos del perfil.'
        });
      } finally {
        setLoading(false);
      }
    };
    
    cargarDatos();
  }, [user]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Por favor seleccioná una imagen válida.'
        });
        return;
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'La imagen no debe superar los 5MB.'
        });
        return;
      }

      // Mostrar preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, fotoURL: reader.result }));
      };
      reader.readAsDataURL(file);
      
      // Guardar el archivo para subirlo después
      setFormData(prev => ({ ...prev, archivoNuevo: file }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) return;

    setGuardando(true);
    setComprimiendoFoto(false);
    setSubiendoFoto(false);

    try {
      let fotoURLFinal = formData.fotoURL;

      // Si hay una foto nueva, comprimir y subirla
      if (formData.archivoNuevo) {
        setComprimiendoFoto(true);
        const blobComprimido = await comprimirImagen(formData.archivoNuevo, 400);
        
        setComprimiendoFoto(false);
        setSubiendoFoto(true);
        fotoURLFinal = await subirAvatarProfesor(blobComprimido, user.uid);
      }

      // Preparar datos para actualizar
      const datosActualizar = {
        dni: formData.dni.trim(),
        celular: formData.celular.trim(),
        emailPersonal: formData.emailPersonal.trim().toLowerCase(),
        alias: formData.alias.trim(),
        biografia: formData.biografia.trim()
      };

      // Solo agregar fotoURL si cambió
      if (formData.archivoNuevo) {
        datosActualizar.fotoURL = fotoURLFinal;
      }

      // Actualizar en Firestore
      await actualizarDatosPerfil(user.uid, datosActualizar);

      // Limpiar archivo temporal
      setFormData(prev => {
        const { archivoNuevo: _archivoNuevo, ...rest } = prev;
        return { ...rest, fotoURL: fotoURLFinal };
      });

      Swal.fire({
        icon: 'success',
        title: '¡Perfil actualizado!',
        text: 'Tus datos se guardaron correctamente.',
        timer: 2000,
        showConfirmButton: false
      });

    } catch (error) {
      console.error("Error guardando perfil:", error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Hubo un problema al guardar los datos. Intentá nuevamente.'
      });
    } finally {
      setGuardando(false);
      setComprimiendoFoto(false);
      setSubiendoFoto(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                {/* AVATAR */}
                <div className="text-center mb-4">
                  <div className="position-relative d-inline-block">
                    <div 
                      className="rounded-circle border border-3 border-primary overflow-hidden"
                      style={{ 
                        width: '150px', 
                        height: '150px',
                        backgroundColor: '#f0f0f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {formData.fotoURL ? (
                        <img 
                          src={formData.fotoURL} 
                          alt="Avatar" 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <span className="material-symbols-outlined display-1 text-muted">account_circle</span>
                      )}
                    </div>
                    <label 
                      htmlFor="inputFoto"
                      className="btn btn-primary rounded-circle position-absolute bottom-0 end-0 shadow-sm"
                      style={{ 
                        width: '45px', 
                        height: '45px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '3px solid white'
                      }}
                      title="Cambiar foto"
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>camera_alt</span>
                    </label>
                    <input
                      type="file"
                      id="inputFoto"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="d-none"
                      disabled={guardando}
                    />
                  </div>
                  {(comprimiendoFoto || subiendoFoto) && (
                    <div className="mt-2">
                      <small className="text-muted">
                        {comprimiendoFoto ? 'Comprimiendo imagen...' : 'Subiendo foto...'}
                      </small>
                    </div>
                  )}
                </div>

                {/* DATOS DE IDENTIDAD (Solo lectura) */}
                <div className="mb-4">
                  <h5 className="fw-bold text-azul mb-3">Datos de Identidad</h5>
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label small fw-bold text-muted">Nombre</label>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={datosSoloLectura.nombre}
                        disabled
                        readOnly
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-bold text-muted">Apellido</label>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={datosSoloLectura.apellido}
                        disabled
                        readOnly
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-bold text-muted">Email Login</label>
                      <input 
                        type="email" 
                        className="form-control bg-light" 
                        value={datosSoloLectura.email}
                        disabled
                        readOnly
                      />
                    </div>
                  </div>
                  <small className="text-muted">Estos datos son gestionados por el administrador.</small>
                </div>

                <hr className="my-4" />

                {/* DATOS EDITABLES */}
                <div className="mb-4">
                  <h5 className="fw-bold text-azul mb-3">Información de Contacto</h5>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">DNI</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.dni}
                        onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
                        placeholder="12345678"
                        disabled={guardando}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">Celular / WhatsApp</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.celular}
                        onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
                        placeholder="+54 9 11 1234-5678"
                        disabled={guardando}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">Email Personal</label>
                      <input 
                        type="email" 
                        className="form-control" 
                        value={formData.emailPersonal}
                        onChange={(e) => setFormData({ ...formData, emailPersonal: e.target.value })}
                        placeholder="tu@email.com"
                        disabled={guardando}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">Alias CBU/CVU</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.alias}
                        onChange={(e) => setFormData({ ...formData, alias: e.target.value })}
                        placeholder="ALIAS.MERCADOPAGO"
                        disabled={guardando}
                      />
                    </div>
                  </div>
                </div>

                {/* BIOGRAFÍA */}
                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">Biografía / Presentación</label>
                  <textarea 
                    className="form-control" 
                    rows="5"
                    value={formData.biografia}
                    onChange={(e) => setFormData({ ...formData, biografia: e.target.value })}
                    placeholder="Contá sobre tu experiencia, formación y especialidades..."
                    disabled={guardando}
                  />
                  <small className="text-muted">Esta información será visible para los estudiantes.</small>
                </div>

                {/* BOTÓN GUARDAR */}
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <Link 
                    to="/dashboard-profesor" 
                    className="btn btn-light border rounded-pill px-4 fw-bold"
                    disabled={guardando}
                  >
                    Cancelar
                  </Link>
                  <button 
                    type="submit" 
                    className="btn btn-clasear-verde text-white rounded-pill px-4 fw-bold shadow-sm"
                    disabled={guardando || comprimiendoFoto || subiendoFoto}
                  >
                    {guardando || comprimiendoFoto || subiendoFoto ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        {comprimiendoFoto ? 'Procesando imagen...' : subiendoFoto ? 'Subiendo foto...' : 'Guardando...'}
                      </>
                    ) : (
                      'Guardar Cambios'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TabPerfil;

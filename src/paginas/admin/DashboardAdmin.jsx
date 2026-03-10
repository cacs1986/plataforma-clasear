import React, { useState, useEffect } from 'react';
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../../servicios/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

// IMPORTAMOS LAS HERRAMIENTAS
import { formatearTexto, getBotonEstilo } from "../../utils/helpers"; 

// IMPORTAMOS LAS PESTAÑAS
import TabReservas from '../../componentes/admin/TabReservas';
import TabHistorial from '../../componentes/admin/TabHistorial'; 
import TabMaterias from '../../componentes/admin/TabMaterias';
import TabProfesores from '../../componentes/admin/TabProfesores';
import TabAdmins from '../../componentes/admin/TabAdmins';
import TabPerfilAdmin from '../../componentes/admin/TabPerfilAdmin'; 
import TabMetricas from '../../componentes/admin/TabMetricas';
import TabConfiguracion from '../../componentes/admin/TabConfiguracion';

const DashboardAdmin = () => {
  const [user] = useAuthState(auth);
  const [datosUsuario, setDatosUsuario] = useState({ nombre: '', apellido: '', superAdmin: false });
  // Si es superAdmin arranca en metricas, si no, en reservas
  const [tabActiva, setTabActiva] = useState('reservas');

  useEffect(() => {
    const cargarDatos = async () => {
      if (!user) return;
      const docSnap = await getDoc(doc(db, "usuarios", user.uid));
      if (docSnap.exists()) {
        const data = docSnap.data();
        setDatosUsuario(data);
        if (data.superAdmin) setTabActiva('metricas');
      }
    };
    cargarDatos();
  }, [user]);

  return (
    <div className="container py-5 animate__animated animate__fadeIn">
      
      {/* HEADER ESTÁTICO */}
      <div className="d-flex align-items-center gap-3 mb-5 border-bottom pb-4">
        <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '70px', height: '70px', flexShrink: 0, backgroundColor: '#192025' }}>
          <span className="material-symbols-outlined text-white fs-1">admin_panel_settings</span>
        </div>
        <div>
          <h2 className="fw-bold text-azul m-0 d-flex align-items-center gap-3" style={{ letterSpacing: '-0.5px' }}>
            Panel de Control
            {datosUsuario?.superAdmin && (
              <span className="badge rounded-pill px-3 py-1 fs-6 text-white shadow-sm d-flex align-items-center" style={{ backgroundColor: '#192025', fontWeight: 'normal' }}>
                <span className="material-symbols-outlined align-middle me-1" style={{fontSize: '16px'}}>stars</span>
                Super Admin
              </span>
            )}
          </h2>
          <p className="text-muted m-0 fs-6">
            Hola, {formatearTexto(datosUsuario.nombre) || 'Administrador'}. Gestioná toda la plataforma desde acá.
          </p>
        </div>
      </div>

      <div className="row g-4">
        {/* COLUMNA IZQUIERDA: MENÚ LATERAL (SIDEBAR) */}
        <div className="col-lg-3">
          <div className="sticky-top pe-lg-3" style={{ top: '100px', zIndex: 10 }}>
            
            {/* GRUPO SUPER ADMIN (Color Carbón) */}
            {datosUsuario?.superAdmin && (
              <>
                <p className="small fw-bold text-muted text-uppercase mb-2 px-3" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Centro de Comando</p>
                
                <button onClick={() => setTabActiva('metricas')} className={getBotonEstilo('metricas', tabActiva, true)} style={{ backgroundColor: tabActiva === 'metricas' ? '#192025' : '' }}>
                  <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">analytics</span> Métricas</div>
                </button>
                
                <button onClick={() => setTabActiva('admins')} className={getBotonEstilo('admins', tabActiva, true)} style={{ backgroundColor: tabActiva === 'admins' ? '#192025' : '' }}>
                  <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">security</span> Equipo Admin</div>
                </button>
                
                <button onClick={() => setTabActiva('configuracion')} className={getBotonEstilo('configuracion', tabActiva, true)} style={{ backgroundColor: tabActiva === 'configuracion' ? '#192025' : '' }}>
                  <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">settings_applications</span> Configuración</div>
                </button>

                <hr className="my-3 opacity-25" />
              </>
            )}

            {/* GRUPO OPERATIVO (Color Azul) */}
            <p className="small fw-bold text-muted text-uppercase mb-2 px-3" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Gestión Operativa</p>
            
            <button onClick={() => setTabActiva('reservas')} className={getBotonEstilo('reservas', tabActiva)}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">receipt_long</span> Validar Pagos</div>
            </button>
            
            <button onClick={() => setTabActiva('historial')} className={getBotonEstilo('historial', tabActiva)}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">history_edu</span> Historial</div>
            </button>
            
            <button onClick={() => setTabActiva('materias')} className={getBotonEstilo('materias', tabActiva)}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">library_books</span> Materias</div>
            </button>
            
            <button onClick={() => setTabActiva('profesores')} className={getBotonEstilo('profesores', tabActiva)}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">badge</span> Docentes</div>
            </button>

            <hr className="my-3 opacity-25" />

            {/* GRUPO PERFIL (Color Azul) */}
            <p className="small fw-bold text-muted text-uppercase mb-2 px-3" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Mi Cuenta</p>
            
            <button onClick={() => setTabActiva('perfil')} className={getBotonEstilo('perfil', tabActiva)}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">manage_accounts</span> Mi Perfil</div>
            </button>

          </div>
        </div>

        {/* COLUMNA DERECHA: ÁREA DE CONTENIDO */}
        <div className="col-lg-9">
          <div className="card border-0 bg-transparent h-100">
            {tabActiva === 'metricas' && datosUsuario?.superAdmin && <TabMetricas />}
            {tabActiva === 'admins' && datosUsuario?.superAdmin && <TabAdmins />}
            {tabActiva === 'configuracion' && datosUsuario?.superAdmin && <TabConfiguracion />}
            
            {tabActiva === 'reservas' && <TabReservas />}
            {tabActiva === 'historial' && <TabHistorial />}
            {tabActiva === 'materias' && <TabMaterias />}
            {tabActiva === 'profesores' && <TabProfesores />}
            {tabActiva === 'perfil' && <TabPerfilAdmin usuario={datosUsuario} />}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardAdmin;
import React, { useState, useEffect, useCallback } from 'react';
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../../servicios/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

// IMPORTAMOS HERRAMIENTAS Y SERVICIOS
import { formatearTexto } from "../../utils/helpers";
import { obtenerTurnosDelProfesor } from "../../servicios/turnosService";

// IMPORTAMOS TODOS LOS TABS
import TarjetaProximaClase from '../../componentes/profesor/TarjetaProximaClase';
import TabAgenda from '../../componentes/profesor/TabAgenda';
import TabAgregarHorarios from '../../componentes/profesor/TabAgregarHorarios';
import TabMaterias from '../../componentes/profesor/TabMaterias';
import TabAlumnos from '../../componentes/profesor/TabAlumnos';
import TabPerfil from '../../componentes/profesor/TabPerfil';

const DashboardProfesor = () => {
  const [user] = useAuthState(auth);
  const [misHorarios, setMisHorarios] = useState([]);
  const [datosUsuario, setDatosUsuario] = useState({ fotoURL: '', nombre: '', apellido: '' });
  
  const [loading, setLoading] = useState(true);
  const [tabActiva, setTabActiva] = useState('agenda'); 

  const cargarAgenda = useCallback(async () => {
    if (!user) return;
    try {
      const datos = await obtenerTurnosDelProfesor(user.uid);
      datos.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora));
      setMisHorarios(datos);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user]);

  useEffect(() => { cargarAgenda(); }, [cargarAgenda]);

  useEffect(() => {
    const cargarDatosUsuario = async () => {
      if (!user) return;
      try {
        const docSnap = await getDoc(doc(db, "usuarios", user.uid));
        if (docSnap.exists()) setDatosUsuario(docSnap.data());
      } catch (e) { console.error(e); }
    };
    cargarDatosUsuario();
  }, [user]);

  // Cálculo de la próxima clase global
  const ahora = new Date();
  const candidatas = misHorarios.filter(t => (t.estado === 'reservado' || t.estado === 'confirmado') && !t.linkGrabacion && new Date(`${t.fecha}T${t.hora}`) > new Date(ahora.getTime() - 24*60*60*1000));
  const proximaClase = candidatas.length > 0 ? candidatas.sort((a, b) => new Date(`${a.fecha}T${a.hora}`) - new Date(`${b.fecha}T${b.hora}`))[0] : null;

  if (loading) return <div className="vh-100 d-flex justify-content-center align-items-center"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="container py-5">

      {/* 1. HEADER ESTÁTICO PREMIUM */}
      <div className="d-flex align-items-center gap-3 mb-5 border-bottom pb-4">
        {datosUsuario.fotoURL ? (
          <div className="rounded-circle overflow-hidden border border-2 border-primary shadow-sm" style={{ width: '70px', height: '70px', flexShrink: 0 }}>
            <img src={datosUsuario.fotoURL} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        ) : (
          <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center border border-2 border-primary shadow-sm" style={{ width: '70px', height: '70px', flexShrink: 0 }}>
            <span className="text-primary fw-bold fs-3">{(datosUsuario.nombre || user?.displayName || 'P').charAt(0).toUpperCase()}</span>
          </div>
        )}
        <div>
          <h2 className="fw-bold text-azul m-0" style={{ letterSpacing: '-0.5px' }}>
            ¡Hola, {formatearTexto(datosUsuario.nombre || user?.displayName?.split(' ')[0] || 'Profesor')}!
          </h2>
          <p className="text-muted m-0 fs-6">Este es tu panel de control de enseñanza.</p>
        </div>
      </div>

      {/* TARJETA PRÓXIMA CLASE */}
      {proximaClase && (
        <div className="mb-4 animate__animated animate__fadeIn">
          <TarjetaProximaClase turno={proximaClase} />
        </div>
      )}

      {/* 2. BARRA DE NAVEGACIÓN DE PESTAÑAS */}
      <div className="d-flex gap-2 border-bottom pb-3 mb-4 overflow-auto scrollbar-hide">
        <button onClick={() => setTabActiva('agenda')} className={`btn rounded-pill px-4 py-2 fw-bold transition-all text-nowrap d-flex align-items-center ${tabActiva === 'agenda' ? 'btn-clasear-azul text-white shadow-sm' : 'btn-light border text-azul'}`}>
          <span className="material-symbols-outlined me-2 fs-6">calendar_month</span> Mi Agenda
        </button>
        <button onClick={() => setTabActiva('crear')} className={`btn rounded-pill px-4 py-2 fw-bold transition-all text-nowrap d-flex align-items-center ${tabActiva === 'crear' ? 'btn-clasear-verde text-white shadow-sm' : 'btn-light border text-azul'}`}>
          <span className="material-symbols-outlined me-2 fs-6">add_circle</span> Agregar Horarios
        </button>
        <button onClick={() => setTabActiva('materias')} className={`btn rounded-pill px-4 py-2 fw-bold transition-all text-nowrap d-flex align-items-center ${tabActiva === 'materias' ? 'btn-clasear-azul text-white shadow-sm' : 'btn-light border text-azul'}`}>
          <span className="material-symbols-outlined me-2 fs-6">book</span> Mis Materias
        </button>
        <button onClick={() => setTabActiva('alumnos')} className={`btn rounded-pill px-4 py-2 fw-bold transition-all text-nowrap d-flex align-items-center ${tabActiva === 'alumnos' ? 'btn-clasear-azul text-white shadow-sm' : 'btn-light border text-azul'}`}>
          <span className="material-symbols-outlined me-2 fs-6">groups</span> Mis Alumnos
        </button>
        <button onClick={() => setTabActiva('perfil')} className={`btn rounded-pill px-4 py-2 fw-bold transition-all text-nowrap d-flex align-items-center ${tabActiva === 'perfil' ? 'btn-clasear-azul text-white shadow-sm' : 'btn-light border text-azul'}`}>
          <span className="material-symbols-outlined me-2 fs-6">person</span> Mi Perfil
        </button>
      </div>

      {/* 3. INYECCIÓN DEL COMPONENTE DINÁMICO (ROUTER INTERNO) */}
      <div className="mt-4">
        {tabActiva === 'agenda' && <TabAgenda misHorarios={misHorarios} setMisHorarios={setMisHorarios} />}
        {tabActiva === 'crear' && <TabAgregarHorarios user={user} misHorarios={misHorarios} cargarAgenda={cargarAgenda} setTabActiva={setTabActiva} />}
        {tabActiva === 'materias' && <div className="animate__animated animate__fadeIn"><TabMaterias /></div>}
        {tabActiva === 'alumnos' && <div className="animate__animated animate__fadeIn"><TabAlumnos /></div>}
        {tabActiva === 'perfil' && <div className="animate__animated animate__fadeIn"><TabPerfil /></div>}
      </div>

    </div>
  );
};

export default DashboardProfesor;
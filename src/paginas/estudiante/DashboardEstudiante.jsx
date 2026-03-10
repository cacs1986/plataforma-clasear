import React, { useState, useEffect, useMemo } from 'react';
import { auth, db } from "../../servicios/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import { Link } from 'react-router-dom';
import { obtenerClasesEstudiante } from "../../servicios/turnosService";

// IMPORTAMOS NUESTROS HELPERS
import { formatearTexto, obtenerIniciales, getBotonEstilo } from "../../utils/helpers";

// IMPORTAMOS COMPONENTES
import TarjetaProximaClaseEstudiante from '../../componentes/estudiante/TarjetaProximaClaseEstudiante';
import TabProximas from '../../componentes/estudiante/TabProximas';
import TabPendientes from '../../componentes/estudiante/TabPendientes';
import TabHistorial from '../../componentes/estudiante/TabHistorial';
import TabPerfilEstudiante from '../../componentes/estudiante/TabPerfilEstudiante';

const DashboardEstudiante = () => {
  const [user] = useAuthState(auth);
  const [clases, setClases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [datosUsuario, setDatosUsuario] = useState({ fotoURL: '', nombre: '', apellido: '' });
  const [tabActiva, setTabActiva] = useState('proximas');

  useEffect(() => {
    const cargarUsuario = async () => {
      if (!user) return;
      try {
        const docSnap = await getDoc(doc(db, "usuarios", user.uid));
        if (docSnap.exists()) setDatosUsuario(docSnap.data());
      } catch (e) { console.error(e); }
    };
    cargarUsuario();
  }, [user]);

  useEffect(() => {
    const cargarMisClases = async () => {
      if (!user) return;
      try {
        const data = await obtenerClasesEstudiante(user.uid);
        setClases(data);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    cargarMisClases();
  }, [user]);

  // Motor de clasificación
  const { proximasList, proximasAgrupadas, pendientes, historial } = useMemo(() => {
    const ahora = new Date();
    const prox = [], pend = [], hist = [];

    clases.forEach(c => {
      const fechaClase = new Date(`${c.fecha}T${c.hora}`);
      const termino = ahora > new Date(fechaClase.getTime() + 60 * 60 * 1000);

      if (c.estado === 'finalizado' || termino) hist.push(c);
      else if (c.estado === 'reservado') pend.push(c);
      else if (c.estado === 'confirmado') prox.push(c);
    });

    prox.sort((a, b) => new Date(`${a.fecha}T${a.hora}`) - new Date(`${b.fecha}T${b.hora}`));
    pend.sort((a, b) => new Date(`${a.fecha}T${a.hora}`) - new Date(`${b.fecha}T${b.hora}`));
    hist.sort((a, b) => new Date(`${b.fecha}T${b.hora}`) - new Date(`${a.fecha}T${a.hora}`));

    const agrupadas = prox.reduce((acc, clase) => {
      const mesAnio = new Date(clase.fecha + 'T00:00:00').toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }).toUpperCase();
      if (!acc[mesAnio]) acc[mesAnio] = [];
      acc[mesAnio].push(clase);
      return acc;
    }, {});

    return { proximasList: prox, proximasAgrupadas: agrupadas, pendientes: pend, historial: hist };
  }, [clases]);

  const claseDestacada = proximasList.length > 0 ? proximasList[0] : null;

  if (loading) return <div className="vh-100 d-flex justify-content-center align-items-center"><div className="spinner-border text-success"></div></div>;

  return (
    <div className="container py-5 animate__animated animate__fadeIn">

      {/* HEADER ESTÁTICO PREMIUM */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3 border-bottom pb-4">
        <div className="d-flex align-items-center gap-3">
          {datosUsuario.fotoURL ? (
            <div className="rounded-circle overflow-hidden border border-2 border-primary shadow-sm bg-light" style={{ width: '70px', height: '70px', flexShrink: 0 }}>
              <img src={datosUsuario.fotoURL} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ) : (
            <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center border border-2 border-primary shadow-sm" style={{ width: '70px', height: '70px', flexShrink: 0 }}>
              <span className="text-primary fw-bold fs-3">
                {obtenerIniciales(datosUsuario.nombre, datosUsuario.apellido)}
              </span>
            </div>
          )}
          <div>
            <h2 className="fw-bold text-azul m-0" style={{ letterSpacing: '-0.5px' }}>
              ¡Hola, {formatearTexto(datosUsuario.nombre || user?.displayName?.split(' ')[0] || 'Estudiante')}!
            </h2>
            <p className="text-muted m-0 fs-6">Este es tu centro de estudio.</p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* COLUMNA IZQUIERDA: MENÚ LATERAL */}
        <div className="col-lg-3">
          <div className="sticky-top pe-lg-3" style={{ top: '100px', zIndex: 10 }}>

            <p className="small fw-bold text-muted text-uppercase mb-2 px-3" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Mi Aprendizaje</p>

            {/* Pestañas (Color Azul estándar) */}
            <button onClick={() => setTabActiva('proximas')} className={`d-flex align-items-center justify-content-between ${getBotonEstilo('proximas', tabActiva)}`}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">calendar_month</span> Próximas</div>
              <span className={`badge rounded-pill ${tabActiva === 'proximas' ? 'bg-white text-primary' : 'bg-light text-muted border'}`}>{proximasList.length}</span>
            </button>

            <button onClick={() => setTabActiva('pendientes')} className={`d-flex align-items-center justify-content-between ${getBotonEstilo('pendientes', tabActiva)}`}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">pending_actions</span> Pagos Pendientes</div>
              {pendientes.length > 0 && <span className={`badge rounded-pill ${tabActiva === 'pendientes' ? 'bg-white text-primary' : 'bg-warning text-dark'}`}>{pendientes.length}</span>}
            </button>

            <button onClick={() => setTabActiva('historial')} className={getBotonEstilo('historial', tabActiva)}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">history</span> Historial</div>
            </button>

            <hr className="my-4 opacity-25" />

            <p className="small fw-bold text-muted text-uppercase mb-2 px-3" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Acciones</p>

            <button onClick={() => setTabActiva('perfil')} className={getBotonEstilo('perfil', tabActiva)}>
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">manage_accounts</span> Mi Perfil</div>
            </button>

            {/* BOTÓN BUSCAR TUTORÍA SOLUCIONADO */}
            <Link 
              to="/catalogo" 
              className="btn rounded-4 px-4 py-3 fw-bold transition-all d-flex align-items-center justify-content-between w-100 border-0 mt-3 shadow-sm hover-scale text-white" 
              style={{ backgroundColor: '#198754' }} /* Verde success fuerte y seguro */
            >
              <div className="d-flex align-items-center"><span className="material-symbols-outlined me-3 fs-5">search</span> Buscar Tutoría</div>
              <span className="material-symbols-outlined fs-5 opacity-75">arrow_forward</span>
            </Link>

          </div>
        </div>

        {/* COLUMNA DERECHA: ÁREA DE CONTENIDO */}
        <div className="col-lg-9">
          {tabActiva === 'proximas' && (
            <div className="animate__animated animate__fadeIn">
              {claseDestacada && <TarjetaProximaClaseEstudiante turno={claseDestacada} />}
              <TabProximas proximasAgrupadas={proximasAgrupadas} />
            </div>
          )}
          {tabActiva === 'pendientes' && <TabPendientes pendientes={pendientes} />}
          {tabActiva === 'historial' && <TabHistorial historial={historial} />}
          {tabActiva === 'perfil' && <TabPerfilEstudiante />}
        </div>

      </div>
    </div>
  );
};

export default DashboardEstudiante;
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { buscarTurnosDisponibles, reservarTurno } from "../../servicios/turnosService"; // Reutilizamos tus servicios
import { auth } from "../../servicios/firebaseConfig";
import { useAuthState } from "react-firebase-hooks/auth";
import Swal from 'sweetalert2'; // Opcional: Para alertas lindas (o usa window.confirm)

// HELPERS DE FECHAS (Los mismos del Dashboard)
const getLunes = (d) => {
  d = new Date(d);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
};

const sumarDias = (fecha, dias) => {
  const result = new Date(fecha);
  result.setDate(result.getDate() + dias);
  return result;
};

const PerfilPublico = () => {
  const { uidProfesor } = useParams(); // Leemos el ID del profe desde la URL
  const [user] = useAuthState(auth);
  const navigate = useNavigate();

  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // ESTADO DE NAVEGACIÓN SEMANAL
  const [fechaNavegacion, setFechaNavegacion] = useState(new Date());

  // MOCK DATA DEL PROFESOR (Esto luego vendría de una colección 'usuarios')
  const profesorInfo = {
    nombre: "Profe Juan", // Deberíamos buscar esto en la DB
    titulo: "Profesor de Matemáticas y Física",
    bio: "Más de 10 años preparando alumnos para ingreso universitario. Paciencia infinita.",
    materias: ["Matemática", "Física", "Química"], // Las materias que dicta
    foto: "https://ui-avatars.com/api/?name=Juan+Perez&background=random"
  };

  // CARGA DE DATOS
  useEffect(() => {
    const cargarTurnos = async () => {
      try {
        // Traemos TODOS los disponibles (idealmente el servicio debería filtrar por UID)
        const todosLosTurnos = await buscarTurnosDisponibles();
        
        // Filtramos en memoria solo los de este profesor
        const turnosDelProfe = todosLosTurnos.filter(t => t.profeUid === uidProfesor);
        setTurnos(turnosDelProfe);
      } catch (error) {
        console.error("Error cargando perfil:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarTurnos();
  }, [uidProfesor]);

  // LÓGICA DE FILTRADO SEMANAL
  const inicioSemana = getLunes(fechaNavegacion);
  const finSemana = sumarDias(inicioSemana, 6);

  const turnosSemana = turnos.filter(t => {
    const fechaTurno = new Date(t.fecha + 'T00:00:00');
    const inicio = new Date(inicioSemana.toISOString().split('T')[0] + 'T00:00:00');
    const fin = new Date(finSemana.toISOString().split('T')[0] + 'T23:59:59');
    return fechaTurno >= inicio && fechaTurno <= fin;
  });

  // LÓGICA DE RESERVA (Adaptada de FormularioReserva.jsx)
  const handleReservar = async (turno) => {
    if (!user) {
      // Guardamos la intención de reserva para redirigirlo después del login (avanzado)
      alert("Necesitás iniciar sesión para reservar.");
      navigate("/login");
      return;
    }

    // Modal de confirmación nativo (puedes usar SweetAlert o un Modal Bootstrap)
    const confirmacion = window.confirm(
      `📅 ¿Confirmar clase con ${profesorInfo.nombre}?\n\n` +
      `📆 Fecha: ${turno.fecha.split('-').reverse().join('/')}\n` +
      `⏰ Hora: ${turno.hora} hs\n` +
      `📚 Materia: Clase Particular` // Aquí podríamos dejar elegir materia
    );

    if (!confirmacion) return;

    try {
      const datosAlumno = {
        alumnoUid: user.uid,
        alumnoNombre: user.displayName || user.email,
        materiaNombre: "Clase Particular", // Por defecto, o agregamos un select
        pagoValidado: false
      };

      await reservarTurno(turno.id, datosAlumno);
      
      // Actualizamos UI local
      setTurnos(prev => prev.filter(t => t.id !== turno.id));
      
      alert("¡Reserva Exitosa! 🚀\nPodés ver los detalles en 'Mis Clases'.");
      navigate("/dashboard-alumno"); // O donde quieras llevarlo

    } catch (error) {
      console.error(error);
      alert("Upps, alguien te ganó de mano o hubo un error.");
    }
  };

  // RENDERIZADO
  const opcionesFecha = { day: 'numeric', month: 'short' };
  const tituloRango = `${inicioSemana.toLocaleDateString('es-AR', opcionesFecha)} - ${finSemana.toLocaleDateString('es-AR', opcionesFecha)}`.toUpperCase();

  if (loading) return <div className="vh-100 d-flex justify-content-center align-items-center"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="bg-light min-vh-100 pb-5">
      
      {/* HEADER DEL PERFIL */}
      <div className="bg-white shadow-sm pt-5 pb-4 mb-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-2 text-center text-md-start">
              <img src={profesorInfo.foto} alt="Profe" className="rounded-circle shadow mb-3 mb-md-0" style={{width: '120px', height:'120px'}} />
            </div>
            <div className="col-md-7 text-center text-md-start">
              <h1 className="fw-bold text-dark mb-1">{profesorInfo.nombre}</h1>
              <p className="text-muted mb-2">{profesorInfo.titulo}</p>
              <div className="d-flex gap-2 justify-content-center justify-content-md-start mb-3">
                {profesorInfo.materias.map(m => (
                    <span key={m} className="badge bg-light text-primary border border-primary-subtle">{m}</span>
                ))}
              </div>
              <p className="small text-secondary m-0">{profesorInfo.bio}</p>
            </div>
          </div>
        </div>
      </div>

      {/* CALENDARIO DE TURNOS */}
      <div className="container">
        <div className="card border-0 shadow-sm overflow-hidden">
            
            {/* NAVEGADOR SEMANAL (Igual al Dashboard) */}
            <div className="bg-white py-3 px-4 border-bottom d-flex justify-content-between align-items-center">
                <div className="d-flex gap-2">
                    <button className="btn btn-outline-secondary rounded-circle" onClick={() => setFechaNavegacion(sumarDias(fechaNavegacion, -7))}>
                        <span className="material-symbols-outlined">chevron_left</span>
                    </button>
                    <button className="btn btn-sm btn-light border fw-bold" onClick={() => setFechaNavegacion(new Date())}>HOY</button>
                </div>
                
                <h5 className="fw-bold text-azul m-0 text-uppercase text-center">
                    {tituloRango}
                </h5>

                <button className="btn btn-outline-secondary rounded-circle" onClick={() => setFechaNavegacion(sumarDias(fechaNavegacion, 7))}>
                    <span className="material-symbols-outlined">chevron_right</span>
                </button>
            </div>

            {/* LISTA DE TURNOS DISPONIBLES */}
            <div className="card-body p-0">
                {turnosSemana.length === 0 ? (
                    <div className="text-center py-5">
                        <span className="material-symbols-outlined display-4 text-muted opacity-25">event_busy</span>
                        <p className="text-muted mt-2">No hay turnos disponibles esta semana.</p>
                    </div>
                ) : (
                    <div className="list-group list-group-flush">
                        {turnosSemana.sort((a,b) => a.hora.localeCompare(b.hora)).map(turno => (
                            <div key={turno.id} className="list-group-item p-3 d-flex align-items-center justify-content-between hover-bg-light">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="bg-success bg-opacity-10 text-success rounded p-2 text-center" style={{minWidth: '60px'}}>
                                        <span className="d-block fw-bold h5 m-0">{turno.hora}</span>
                                        <span className="small text-uppercase">hs</span>
                                    </div>
                                    <div>
                                        <h6 className="fw-bold m-0 text-dark">
                                            {/* Convertir fecha YYYY-MM-DD a texto legible */}
                                            {new Date(turno.fecha + 'T00:00').toLocaleDateString('es-AR', {weekday: 'long', day: 'numeric', month: 'long'})}
                                        </h6>
                                        <span className="badge bg-success">DISPONIBLE</span>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => handleReservar(turno)}
                                    className="btn btn-outline-success rounded-pill fw-bold px-4"
                                >
                                    Reservar
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default PerfilPublico;
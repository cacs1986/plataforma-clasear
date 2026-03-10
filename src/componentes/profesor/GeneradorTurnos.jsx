import React, { useState } from 'react';
import { db, auth } from "../../servicios/firebaseConfig";
import { collection, addDoc, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import { obtenerEspecialidades, obtenerNombreProfesor } from "../../servicios/profesoresService";

const GeneradorTurnos = ({ alTerminar }) => {
  const [user] = useAuthState(auth);
  
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [horaInicio, setHoraInicio] = useState("16:00");
  const [horaFin, setHoraFin] = useState("20:00");
  const [intervalo, setIntervalo] = useState(0); 
  const [diasSeleccionados, setDiasSeleccionados] = useState([]); 
  
  const [loading, setLoading] = useState(false);
  // CORRECCIÓN UX: Pasamos el mensaje a un objeto para manejar el tipo de icono sin usar emojis
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });

  const DIAS_SEMANA = [
    { id: 1, nombre: "Lun" }, { id: 2, nombre: "Mar" }, { id: 3, nombre: "Mié" }, 
    { id: 4, nombre: "Jue" }, { id: 5, nombre: "Vie" }, { id: 6, nombre: "Sáb" }, { id: 0, nombre: "Dom" }
  ];

  const toggleDia = (id) => {
    if (diasSeleccionados.includes(id)) {
        setDiasSeleccionados(diasSeleccionados.filter(d => d !== id));
    } else {
        setDiasSeleccionados([...diasSeleccionados, id]);
    }
  };

  // --- 1. VALIDACIONES DE NEGOCIO (Limpias de emojis) ---
  const validarReglas = () => {
    const hoy = new Date();
    hoy.setHours(0,0,0,0);
    const inicio = new Date(fechaInicio + "T00:00:00");
    const fin = new Date(fechaFin + "T00:00:00");

    if (inicio < hoy) return "No podés crear turnos en el pasado.";
    
    const diffDias = (fin - inicio) / (1000 * 3600 * 24);
    if (diffDias > 45) return "El rango máximo de planificación es de 45 días.";
    if (diffDias < 0) return "La fecha de fin debe ser posterior al inicio.";

    if (horaInicio < "07:00" || horaInicio > "23:00") return "El horario permitido es de 07:00 a 23:00.";
    if (horaFin < "07:00" || horaFin > "23:00") return "El horario permitido es de 07:00 a 23:00.";
    if (horaInicio >= horaFin) return "La hora de inicio debe ser menor a la hora de fin.";

    return null; 
  };

  const validarBuffer = (fechaStr, horaStr) => {
    const ahora = new Date();
    const turno = new Date(`${fechaStr}T${horaStr}`);
    const diffHoras = (turno - ahora) / (1000 * 60 * 60);
    return diffHoras >= 2; 
  };

  // --- 2. MOTOR DE GENERACIÓN ---
  const ejecutarGeneracion = async () => {
    if (!fechaInicio || !fechaFin || diasSeleccionados.length === 0) {
        setMensaje({ texto: "Faltan datos obligatorios.", tipo: "error" });
        return;
    }

    const error = validarReglas();
    if (error) {
        setMensaje({ texto: error, tipo: "error" });
        return;
    }
    
    setLoading(true);
    setMensaje({ texto: "Procesando agenda...", tipo: "info" });

    try {
        const misEspecialidades = await obtenerEspecialidades(user.uid);
        const nombreReal = await obtenerNombreProfesor(user.uid);
        const fechaActual = new Date(fechaInicio + "T00:00:00");
        const fechaLimite = new Date(fechaFin + "T00:00:00");
        const duracionClase = 60; 
        const intervaloNum = Number(intervalo);

        const promesas = [];
        let omitidosBuffer = 0;

        while (fechaActual <= fechaLimite) {
            if (diasSeleccionados.includes(fechaActual.getDay())) {
                
                let [hActual, mActual] = horaInicio.split(":").map(Number);
                const [hFin, mFin] = horaFin.split(":").map(Number);
                let minActual = hActual * 60 + mActual;
                const minLimite = hFin * 60 + mFin;

                while (minActual + duracionClase <= minLimite) {
                    const hh = Math.floor(minActual / 60).toString().padStart(2, '0');
                    const mm = (minActual % 60).toString().padStart(2, '0');
                    const horaStr = `${hh}:${mm}`;
                    const fechaStr = fechaActual.toISOString().split('T')[0];

                    if (validarBuffer(fechaStr, horaStr)) {
                        promesas.push(crearSiNoExiste(fechaStr, horaStr, misEspecialidades, nombreReal));
                    } else {
                        omitidosBuffer++;
                    }

                    minActual += duracionClase + intervaloNum;
                }
            }
            fechaActual.setDate(fechaActual.getDate() + 1);
        }

        const resultados = await Promise.all(promesas);
        const creados = resultados.reduce((acc, val) => acc + val, 0);

        let msgFinal = `Generados ${creados} turnos con éxito.`;
        if (omitidosBuffer > 0) msgFinal += ` (Omitimos ${omitidosBuffer} por cercanía de horario).`;
        
        setMensaje({ texto: msgFinal, tipo: "exito" });
        if (alTerminar) {
            setTimeout(() => alTerminar(), 2000); // Pequeño delay para que lea el éxito
        }

    } catch (e) {
        console.error(e);
        setMensaje({ texto: "Error: " + e.message, tipo: "error" });
    }
    setLoading(false);
  };

  const crearSiNoExiste = async (fecha, hora, misEspecialidades, nombreReal) => {
    try {
        const q = query(collection(db, "disponibilidad"), 
            where("profeUid", "==", user.uid),
            where("fecha", "==", fecha),
            where("hora", "==", hora)
        );
        const snap = await getDocs(q);
        
        if (snap.empty) {
            await addDoc(collection(db, "disponibilidad"), {
                fecha, hora,
                estado: "disponible",
                profeUid: user.uid,
                profeNombre: nombreReal,
                especialidades: misEspecialidades || [],
                creado: serverTimestamp(),
                pagoValidado: false,
                linkClase: ""
            });
            return 1;
        }
        return 0;
    } catch (e) { console.error(e); return 0; }
  };

  return (
    <div className="p-4">
      <div className="row g-4">
        {/* FECHAS */}
        <div className="col-md-6">
            <label className="small fw-bold text-azul mb-1">Fecha de Inicio</label>
            <input type="date" className="form-control bg-light border-0 shadow-sm rounded-3 px-3 py-2" value={fechaInicio} onChange={e => setFechaInicio(e.target.value)} />
        </div>
        <div className="col-md-6">
            <label className="small fw-bold text-azul mb-1">Fecha de Fin (Max 45 días)</label>
            <input type="date" className="form-control bg-light border-0 shadow-sm rounded-3 px-3 py-2" value={fechaFin} onChange={e => setFechaFin(e.target.value)} />
        </div>

        {/* DIAS (BOTONES PILL) */}
        <div className="col-12">
            <label className="small fw-bold text-azul d-block mb-2">Días a repetir en el rango</label>
            <div className="d-flex flex-wrap gap-2">
                {DIAS_SEMANA.map(d => (
                    <button 
                        key={d.id} 
                        /* REGLA 2: Botones Pill con colores institucionales */
                        className={`btn btn-sm rounded-pill fw-bold px-3 shadow-sm transition-all ${diasSeleccionados.includes(d.id) ? 'btn-clasear-azul text-white border-0' : 'btn-light border text-azul'}`}
                        onClick={() => toggleDia(d.id)}
                    >
                        {d.nombre}
                    </button>
                ))}
            </div>
        </div>

        {/* HORAS */}
        <div className="col-md-4">
            <label className="small fw-bold text-azul mb-1">Hora Inicio</label>
            <input type="time" className="form-control bg-light border-0 shadow-sm rounded-3 px-3 py-2 text-center" min="07:00" max="23:00" value={horaInicio} onChange={e => setHoraInicio(e.target.value)} />
        </div>
        <div className="col-md-4">
            <label className="small fw-bold text-azul mb-1">Hora Fin</label>
            <input type="time" className="form-control bg-light border-0 shadow-sm rounded-3 px-3 py-2 text-center" min="07:00" max="23:00" value={horaFin} onChange={e => setHoraFin(e.target.value)} />
        </div>
        <div className="col-md-4">
            <label className="small fw-bold text-azul mb-1">Descanso</label>
            <select className="form-select bg-light border-0 shadow-sm rounded-3 px-3 py-2 text-center text-muted fw-bold" value={intervalo} onChange={e => setIntervalo(e.target.value)}>
                <option value="0">Sin pausa</option>
                <option value="15">15 min</option>
                <option value="30">30 min</option>
                <option value="60">60 min</option>
            </select>
        </div>
      </div>

      <div className="mt-5 pt-4 border-top d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
         
         {/* FEEDBACK DE ESTADO (Regla 1: Material Symbols en vez de Emojis) */}
         <div className="flex-grow-1">
            {mensaje.texto && (
                <div className={`small fw-bold d-flex align-items-center ${mensaje.tipo === 'error' ? 'text-danger' : mensaje.tipo === 'exito' ? 'text-success' : 'text-azul'}`}>
                    <span className="material-symbols-outlined me-2 fs-5">
                        {mensaje.tipo === 'error' ? 'error' : mensaje.tipo === 'exito' ? 'check_circle' : 'info'}
                    </span>
                    {mensaje.texto}
                </div>
            )}
         </div>
         
         {/* BOTÓN PRIMARIO (Reglas 1, 2 y 5) */}
         <button 
            onClick={ejecutarGeneracion} 
            disabled={loading} 
            className="btn btn-clasear-azul text-white rounded-pill px-4 py-2 fw-bold shadow-sm d-inline-flex align-items-center flex-shrink-0"
         >
            {loading ? (
                <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Generando...
                </>
            ) : (
                <>
                    <span className="material-symbols-outlined me-2">auto_awesome</span>
                    Generar Agenda
                </>
            )}
         </button>
      </div>
    </div>
  );
};

export default GeneradorTurnos;
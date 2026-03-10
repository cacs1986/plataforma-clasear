import { db } from "./firebaseConfig"
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  addDoc, 
  deleteDoc,
  Timestamp 
} from "firebase/firestore";

export const obtenerClasesEstudiante = async (alumnoUid) => {
  const q = query(collection(db, "disponibilidad"), where("alumnoUid", "==", alumnoUid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const buscarTurnosDisponibles = async () => {
  try {
    const hoy = new Date().toISOString().split('T')[0];
    const q = query(
      collection(db, "disponibilidad"),
      where("estado", "==", "disponible"),
      where("fecha", ">=", hoy)
    );

    const snapshot = await getDocs(q);
    
    // 3. Mapeamos los datos
    const turnos = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    return turnos.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora));

  } catch (error) {
    console.error("Error buscando turnos:", error);
    throw error;
  }
};

import { runTransaction } from "firebase/firestore";

export const reservarTurno = async (turnoId, datosReserva) => {
  const turnoRef = doc(db, "disponibilidad", turnoId);

  await runTransaction(db, async (transaction) => {
    const turnoDoc = await transaction.get(turnoRef);

    if (!turnoDoc.exists()) {
      throw new Error("El turno no existe.");
    }

    const turnoData = turnoDoc.data();

    if (turnoData.estado !== "disponible") {
      throw new Error("El turno ya fue reservado.");
    }

    transaction.update(turnoRef, {
      estado: "reservado",
      ...datosReserva,
      fechaReserva: new Date()
    });
  });
};

export const obtenerTurnosDelProfesor = async (profeUid) => {
  try {
    const q = query(
      collection(db, "disponibilidad"), 
      where("profeUid", "==", profeUid)
    );
    const snapshot = await getDocs(q);
    
    // Devolvemos los datos crudos, el ordenamiento lo puede hacer el componente o aquí
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error("Error cargando agenda del profesor:", error);
    throw error;
  }
};

// 2. Crear un nuevo turno
export const crearTurno = async (datosTurno) => {
  try {
    const docRef = await addDoc(collection(db, "disponibilidad"), {
      ...datosTurno,
      creado: new Date() // Timestamp del servidor o local
    });
    return { id: docRef.id, ...datosTurno }; // Devolvemos el objeto creado para la UI
  } catch (error) {
    console.error("Error creando turno:", error);
    throw error;
  }
};

// 3. Eliminar turno
export const borrarTurno = async (turnoId) => {
  try {
    await deleteDoc(doc(db, "disponibilidad", turnoId));
  } catch (error) {
    console.error("Error eliminando turno:", error);
    throw error;
  }
};
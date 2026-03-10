import { db } from "./firebaseConfig"
import { collection, getDocs, query, where } from "firebase/firestore";

// Esta función aplica SRP: Su única responsabilidad es PROVEER DATOS.
// También encapsula la lógica de caché (Proxy Pattern simplificado).
export const obtenerCatalogoMaterias = async () => {
  try {
    // 1. Preguntar al caché (Session Storage)
    const cached = sessionStorage.getItem('catalogo_materias');
    if (cached) {
      return JSON.parse(cached); // Retorno rápido
    }

    // 2. Si no hay caché, preguntar a la Base de Datos
    const q = query(collection(db, "materias"), where("habilitada", "==", true));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return [];

    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // 3. Guardar en caché para la próxima
    sessionStorage.setItem('catalogo_materias', JSON.stringify(data));
    
    return data;
  } catch (error) {
    console.error("Error en servicio de materias:", error);
    throw error; // Relanzamos para que el componente decida qué hacer (mostrar alerta, etc)
  }
};
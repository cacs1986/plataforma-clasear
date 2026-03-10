import { db, storage } from "./firebaseConfig"
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// Obtener qué materias da este profesor
export const obtenerEspecialidades = async (uid) => {
  try {
    const docRef = doc(db, "usuarios", uid);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data().especialidades || [];
    }
    return [];
  } catch (error) {
    console.error("Error obteniendo especialidades:", error);
    throw error;
  }
};

// Guardar la lista de IDs de materias
export const actualizarEspecialidades = async (uid, listaIds) => {
  try {
    const docRef = doc(db, "usuarios", uid);
    await updateDoc(docRef, {
      especialidades: listaIds
    });
  } catch (error) {
    console.error("Error actualizando especialidades:", error);
    throw error;
  }
};

// Obtener el nombre real del profesor desde la colección usuarios
export const obtenerNombreProfesor = async (uid) => {
  try {
    const docRef = doc(db, "usuarios", uid);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      // Buscar nombre completo (nombre + apellido) o solo nombre
      if (data.nombre && data.apellido) {
        return `${data.nombre} ${data.apellido}`.trim();
      }
      if (data.nombre) {
        return data.nombre.trim();
      }
    }
    return "Profesor"; // Fallback
  } catch (error) {
    console.error("Error obteniendo nombre del profesor:", error);
    return "Profesor"; // Fallback en caso de error
  }
};

// Subir avatar del profesor a Firebase Storage (acepta File o Blob)
export const subirAvatarProfesor = async (file, uid) => {
  try {
    const storageRef = ref(storage, `avatares/${uid}`);
    await uploadBytes(storageRef, file, { contentType: "image/jpeg" });
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error("Error subiendo avatar:", error);
    throw error;
  }
};

// Actualizar datos del perfil del profesor
export const actualizarDatosPerfil = async (uid, data) => {
  try {
    const docRef = doc(db, "usuarios", uid);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error("Error actualizando datos del perfil:", error);
    throw error;
  }
};
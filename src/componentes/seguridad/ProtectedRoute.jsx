import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../../servicios/firebaseConfig';
import { doc, getDoc } from "firebase/firestore";

const ProtectedRoute = ({ rolRequerido }) => {
  const [user, loading] = useAuthState(auth);
  
  // Estado inicial del rol leyendo localStorage
  const [rolActual, setRolActual] = useState(() => {
    try {
        const storageKeys = Object.keys(localStorage);
        const rolKey = storageKeys.find(key => key.startsWith('rol_'));
        return rolKey ? localStorage.getItem(rolKey) : null;
    } catch (e) { console.error("Error al obtener rol:", e); return null; }
  });

  const [buscandoRol, setBuscandoRol] = useState(true); // Arrancamos en true por seguridad

  useEffect(() => {
    // 🛑 FRENO DE MANO: Si Firebase está cargando, NO HACEMOS NADA.
    // Esto evita que te eche mientras reconecta la sesión.
    if (loading) return;

    const obtenerRol = async () => {
      // 1. Si terminó de cargar y NO hay usuario, ahí sí dejamos de buscar.
      if (!user) {
        setBuscandoRol(false);
        return;
      }

      try {
        const uid = user.uid;
        
        // Estrategia "Cache First": Si ya tengo el rol en memoria o local, lo uso.
        if (rolActual) {
             setBuscandoRol(false);
             // Opcional: Validar que el rol del storage sea del usuario actual
             // (Para evitar bugs si dos personas usan la misma PC)
             const cachedKey = `rol_${uid}`;
             if(localStorage.getItem(cachedKey) !== rolActual) {
                 // Si no coincide, forzamos buscar en DB
                 setRolActual(null); 
                 return; // Re-ejecutará el efecto
             }
             return;
        }

        // Si no está en memoria, buscamos en DB
        const docRef = doc(db, "usuarios", uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const nuevoRol = docSnap.data().rol;
          setRolActual(nuevoRol);
          localStorage.setItem(`rol_${uid}`, nuevoRol);
        }
      } catch (error) {
        console.error("Error al obtener rol:", error);
      } finally {
        setBuscandoRol(false);
      }
    };

    obtenerRol();
  }, [user, loading, rolActual]); // IMPORTANTE: Agregamos 'loading' a las dependencias

  // EL ORDEN SAGRADO (Renderizado)
  if (loading || buscandoRol) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center bg-light" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="text-muted fw-bold small text-uppercase" style={{letterSpacing: '1px'}}>Iniciando Sesión...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (rolRequerido && rolActual !== rolRequerido) {
    return <Navigate to="/" replace />; // O a una página de "No autorizado"
  }

  return <Outlet />;
};

export default ProtectedRoute;
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import React, { useEffect } from 'react';
import { auth } from "./servicios/firebaseConfig";
import { signOut } from "firebase/auth";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";

import Navbar from './componentes/layout/Navbar';
import Footer from './componentes/layout/Footer';
import Home from "./paginas/publico/Home";
import Login from "./paginas/Login";
import ProtectedRoute from "./componentes/seguridad/ProtectedRoute";
import Admin from "./paginas/admin/DashboardAdmin";
import Estudiante from "./paginas/estudiante/DashboardEstudiante";
import Profesor from "./paginas/profesor/DashboardProfesor";
import PerfilPublico from './paginas/publico/PerfilPublico';
import CatalogoMaterias from './paginas/publico/CatalogoMaterias';
import PaginaReserva from './paginas/estudiante/PaginaReserva';

// 1. CREAMOS EL VIGILANTE COMO UN COMPONENTE APARTE
const VigilanteSesion = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Configuración de Tiempos
    const TIEMPO_INACTIVIDAD = 30 * 60 * 1000; // 30 min sin tocar nada
    const TIEMPO_MAXIMO_SESION = 8 * 60 * 60 * 1000; // 8 horas máximo de vida
    let timer;

    const cerrarSesionAutomatica = async (mensaje) => {
      if (auth.currentUser) {
        await signOut(auth);
        localStorage.clear();
        sessionStorage.clear();
        alert(mensaje);
        navigate("/login");
      }
    };

    const reiniciarTimer = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => cerrarSesionAutomatica("Tu sesión ha expirado por inactividad."), TIEMPO_INACTIVIDAD);
    };

    const verificarTiempoAbsoluto = () => {
      const loginTime = localStorage.getItem('last_login_timestamp');
      if (loginTime) {
        const ahora = new Date().getTime();
        if (ahora - parseInt(loginTime) > TIEMPO_MAXIMO_SESION) {
          cerrarSesionAutomatica("Tu sesión ha expirado (Límite de 8 horas alcanzado).");
        }
      }
    };

    const eventos = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        // Al detectar usuario, verificamos si su "ticket" es muy viejo
        verificarTiempoAbsoluto();
        
        eventos.forEach(evt => window.addEventListener(evt, reiniciarTimer));
        reiniciarTimer();
      } else {
        eventos.forEach(evt => window.removeEventListener(evt, reiniciarTimer));
        if (timer) clearTimeout(timer);
      }
    });

    return () => {
      unsubscribe();
      eventos.forEach(evt => window.removeEventListener(evt, reiniciarTimer));
      if (timer) clearTimeout(timer);
    };
  }, [navigate]);

  return null;
};

// 2. NUESTRO COMPONENTE APP QUEDA LIMPIO
const App = () => {
  return (
    <Router>
      {/* Ponemos al Vigilante adentro del Router pero afuera de las rutas */}
      <VigilanteSesion />
      
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        <div className="flex-grow-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/perfil-publico" element={<PerfilPublico />} />
            <Route path="/catalogo" element={<CatalogoMaterias />} />

            {/* Estudiantes */}
            <Route element={<ProtectedRoute rolRequerido="estudiante" />}>
              <Route path="/dashboard-estudiante" element={<Estudiante />} />
              <Route path="/reservar/:materiaId" element={<PaginaReserva />} /> 
            </Route>

            {/* Profesores */}
            <Route element={<ProtectedRoute rolRequerido="profesor" />}>
              <Route path="/dashboard-profesor" element={<Profesor />} /> {/* Agenda */}
            </Route>

            {/* Administradores */}
            <Route element={<ProtectedRoute rolRequerido="admin" />}>
              <Route path="/dashboard-admin" element={<Admin />} />
            </Route>

            <Route path="*" element={<div className="container mt-5">Página no encontrada</div>} />
          </Routes>
        </div>

        <Footer />
      </div>
    </Router>
  );
};

export default App;
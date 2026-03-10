import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from "../../servicios/firebaseConfig";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";

// IMPORTAMOS LAS FUNCIONES CENTRALIZADAS DESDE HELPERS
import { formatearTexto, obtenerIniciales } from "../../utils/helpers";

const Navbar = () => {
  const [user] = useAuthState(auth);
  const [rol, setRol] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [avatarGlobal, setAvatarGlobal] = useState("");

  useEffect(() => {
    const getDatosUsuario = async () => {
      if (user) {
        const uid = user.uid;

        const cachedRol = localStorage.getItem(`rol_${uid}`);
        if (cachedRol) setRol(cachedRol);

        const docSnap = await getDoc(doc(db, "usuarios", uid));
        if (docSnap.exists()) {
          const datos = docSnap.data();
          setRol(datos.rol);
          localStorage.setItem(`rol_${uid}`, datos.rol);

          if (datos.nombre && datos.apellido) {
            setNombreCompleto(`${datos.nombre} ${datos.apellido}`);
          } else {
            setNombreCompleto(datos.nombre || user.displayName || user.email.split('@')[0]);
          }

          if (datos.fotoURL) {
            setAvatarGlobal(datos.fotoURL);
          }
        }
      } else {
        setRol(null);
        setNombreCompleto("");
        setAvatarGlobal("");
        localStorage.removeItem('rol');
      }
    };
    getDatosUsuario();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem(`rol_${user?.uid}`);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path ? "active" : "";

  return (
    <nav className="navbar navbar-expand-lg border-bottom sticky-top py-3" style={{ backgroundColor: 'var(--color-hueso)', borderBottom: '1px solid #ddd' }}>
      <div className="container">

        {/* LOGO TIPOGRÁFICO */}
        <Link className="navbar-brand fw-bold fs-3" to="/" style={{ color: 'var(--color-azul)' }}>
          Clase<span style={{ color: 'var(--color-verde)' }}>AR</span>
        </Link>

        <button className="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center gap-2 gap-lg-3 mt-3 mt-lg-0">

            <li className="nav-item">
              <Link className={`nav-link-custom ${isActive("/")}`} to="/">Inicio</Link>
            </li>

            {/* LINKS SEGÚN ROL */}
            {user && (
              <>
                {rol === 'profesor' && (
                  <li className="nav-item">
                    <Link className={`nav-link-custom ${isActive("/dashboard-profesor")}`} to="/dashboard-profesor">Mi Agenda</Link>
                  </li>
                )}
                {rol === 'estudiante' && (
                  <li className="nav-item">
                    <Link className={`nav-link-custom ${isActive("/dashboard-estudiante")}`} to="/dashboard-estudiante">Mis Clases</Link>
                  </li>
                )}
                {rol === 'admin' && (
                  <li className="nav-item">
                    <Link className={`nav-link-custom ${isActive("/dashboard-admin")}`} to="/dashboard-admin">Panel Admin</Link>
                  </li>
                )}
              </>
            )}

            {/* SECCIÓN DE IDENTIDAD */}
            <li className="nav-item ms-lg-4 d-flex align-items-center mt-2 mt-lg-0">
              {user ? (
                <>
                  <div className="d-flex align-items-center gap-3 pe-4 me-2 border-end">

                    {/* USAMOS EL HELPER CENTRALIZADO PARA EL NOMBRE */}
                    <div className="text-end d-none d-md-block">
                      <span className="fw-bold text-azul m-0" style={{ fontSize: '0.9rem', letterSpacing: '0.3px' }}>
                        {formatearTexto(nombreCompleto)}
                      </span>
                    </div>

                    {/* AVATAR DINÁMICO */}
                    {avatarGlobal ? (
                      <img
                        src={avatarGlobal}
                        alt="Avatar"
                        className="rounded-circle border border-primary object-fit-cover shadow-sm"
                        style={{ width: '40px', height: '40px' }}
                      />
                    ) : (
                      <div
                        className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center border border-primary shadow-sm"
                        style={{ width: '40px', height: '40px' }}
                      >
                        {/* USAMOS EL HELPER CENTRALIZADO PARA LAS INICIALES */}
                        <span className="fw-bold m-0" style={{ fontSize: '1rem' }}>
                          {obtenerIniciales(nombreCompleto)}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    className="btn btn-sm text-white rounded-pill px-3 shadow-sm d-flex align-items-center justify-content-center transition-all ms-1"
                    style={{ backgroundColor: 'var(--color-azul)', height: '36px' }}
                    onClick={handleLogout}
                    title="Cerrar Sesión"
                  >
                    <span className="material-symbols-outlined fs-5">logout</span>
                  </button>
                </>
              ) : (
                <Link
                  className="btn btn-sm fw-bold px-4 rounded-pill text-white shadow-sm"
                  style={{ backgroundColor: 'var(--color-verde)', fontSize: '0.8rem' }}
                  to="/login"
                >
                  Ingresar
                </Link>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
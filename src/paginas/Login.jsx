import { auth, googleProvider, db } from "../servicios/firebaseConfig";
// Agregamos signOut a la importación
import { signInWithPopup, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from "firebase/auth"; 
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuthState } from "react-firebase-hooks/auth"; 
import Swal from 'sweetalert2'; // Importamos nuestros carteles premium
import loginImg from "../img/login.webp";
import logoImg from "../img/logoClaseArVde&AzulB.webp";

const Login = () => {
  const navigate = useNavigate();
  const [user, loadingAuth] = useAuthState(auth); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // --- REDIRECCIÓN Y PATOVICA (SI YA ESTÁ LOGUEADO) ---
  useEffect(() => {
    const verificarYRedirigir = async () => {
      if (!loadingAuth && user) {
        try {
          // Buscamos siempre en la BD para tener el dato más fresco
          const docSnap = await getDoc(doc(db, "usuarios", user.uid));
          
          if (docSnap.exists()) {
            const userData = docSnap.data();

            // EL PATOVICA DIGITAL: Si está suspendido, lo expulsamos
            if (userData.activo === false) {
              await signOut(auth);
              localStorage.removeItem(`rol_${user.uid}`);
              Swal.fire({
                title: 'Acceso Restringido',
                text: 'Tu usuario no tiene los permisos necesarios para ingresar en este momento. Por favor, comunicate con la administración.',
                icon: 'info',
                customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' },
                buttonsStyling: false
              });
              return; // Cortamos la ejecución, no lo dejamos pasar
            }

            const rolDestino = userData.rol;
            localStorage.setItem(`rol_${user.uid}`, rolDestino);

            if (rolDestino === "admin") navigate("/dashboard-admin");
            else if (rolDestino === "profesor") navigate("/dashboard-profesor");
            else navigate("/dashboard-estudiante");
          }
        } catch (error) {
          console.error("Error verificando sesión:", error);
        }
      }
    };
    verificarYRedirigir();
  }, [user, loadingAuth, navigate]);

  // --- RECUPERAR CONTRASEÑA (Ahora con SweetAlert) ---
  const handleResetPassword = async () => {
    const { value: emailToReset } = await Swal.fire({
      title: 'Recuperar Contraseña',
      input: 'email',
      inputLabel: 'Ingresá tu correo electrónico',
      inputPlaceholder: 'tu@email.com',
      showCancelButton: true,
      confirmButtonText: 'Enviar enlace',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'rounded-4 shadow-lg border-0 p-4',
        title: 'fw-bold text-azul fs-5',
        confirmButton: 'btn btn-clasear-verde text-white rounded-pill px-4 fw-bold shadow-sm mx-1',
        cancelButton: 'btn btn-light border rounded-pill px-4 fw-bold shadow-sm mx-1',
        input: 'form-control bg-light border-0 shadow-sm mt-2'
      },
      buttonsStyling: false
    });

    if (emailToReset) {
      try {
        await sendPasswordResetEmail(auth, emailToReset.trim());
        Swal.fire({
          title: '¡Enlace enviado!',
          text: 'Revisá tu casilla de correo (incluyendo SPAM).',
          icon: 'success',
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-success rounded-pill px-4 fw-bold' },
          buttonsStyling: false
        });
      } catch (error) {
        Swal.fire({
          title: 'Error',
          text: 'No se pudo enviar el correo. Verificá que esté bien escrito.'+error.message,
          icon: 'error',
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' },
          buttonsStyling: false
        });
      }
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const userGoogle = result.user;
      localStorage.setItem('last_login_timestamp', new Date().getTime());

      const docRef = doc(db, "usuarios", userGoogle.uid);
      let docSnap = await getDoc(docRef);
      let rolFinal = "estudiante";

      if (!docSnap.exists()) {
        const nuevoUsuario = {
          uid: userGoogle.uid,
          nombre: userGoogle.displayName,
          email: userGoogle.email,
          rol: "estudiante",
          fechaRegistro: new Date()
        };
        await setDoc(docRef, nuevoUsuario);
      } else {
        rolFinal = docSnap.data().rol;
      }

      localStorage.setItem(`rol_${userGoogle.uid}`, rolFinal);
      // La redirección y el chequeo de "activo" la maneja el useEffect
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'Hubo un problema al iniciar sesión con Google.'+ error.message,
        icon: 'error',
        customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' },
        buttonsStyling: false
      });
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const userEmail = userCredential.user;
      localStorage.setItem('last_login_timestamp', new Date().getTime());

      const docRef = doc(db, "usuarios", userEmail.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const userData = docSnap.data();
        
        // 🛑 EL PATOVICA DIGITAL: Atajamos antes de guardar el local storage
        if (userData.activo === false) {
          await signOut(auth);
          return; // El cartel lo dispara automáticamente el useEffect
        }

        const rol = userData.rol.toLowerCase().trim();
        localStorage.setItem(`rol_${userEmail.uid}`, rol);
      }
    } catch (error) {
      if (error.code === "auth/user-not-found" || error.code === "auth/invalid-credential") {
        Swal.fire({
          title: 'Usuario no encontrado',
          text: 'Revisá que el correo esté bien escrito.',
          icon: 'warning',
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' },
          buttonsStyling: false
        });
      } else if (error.code === "auth/wrong-password") {
        Swal.fire({
          title: 'Clave incorrecta',
          text: 'La contraseña ingresada no es válida.',
          icon: 'error',
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' },
          buttonsStyling: false
        });
      } else {
        Swal.fire({
          title: 'Error de acceso',
          text: 'Ocurrió un error inesperado al intentar ingresar.',
          icon: 'error',
          customClass: { popup: 'rounded-4 shadow-lg border-0', confirmButton: 'btn btn-dark rounded-pill px-4 fw-bold' },
          buttonsStyling: false
        });
      }
    }
  };

  if (loadingAuth) return null;

  return (
    <section className="d-flex align-items-center justify-content-center" style={{
      minHeight: '100vh',
      backgroundImage: `linear-gradient(rgba(248, 249, 250, 0.8), rgba(248, 249, 250, 0.8)), url(${loginImg})`,
      backgroundSize: 'cover',
      padding: '20px'
    }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-6 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4" style={{ backgroundColor: 'var(--color-hueso)' }}>
              <div className="text-center mb-4">
                <img src={logoImg} alt="ClaseAr" className="mb-2" style={{ height: "50px" }} />
                <h4 className="fw-bold m-0 text-azul" style={{ letterSpacing: '-1px' }}>Bienvenidos</h4>
              </div>

              <form onSubmit={handleEmailLogin} className="d-flex flex-column align-items-center">
                <div className="mb-2 w-100">
                  <input
                    type="email"
                    className="form-control form-control-sm border-0 shadow-sm"
                    placeholder="Email Staff"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3 w-100">
                  <input
                    type="password"
                    className="form-control form-control-sm border-0 shadow-sm"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  className="btn btn-sm rounded-pill fw-bold text-white shadow-sm w-100 mb-1 transition-all"
                  style={{ backgroundColor: 'var(--color-azul)' }}
                  type="submit"
                >
                  Ingreso Staff
                </button>
                <span style={{ fontSize: '0.65rem' }} className="text-muted mb-3">Administradores y Profesores</span>
              </form>

              <div className="text-center my-2 position-relative">
                <hr className="m-0" />
                <span className="position-absolute top-50 start-50 translate-middle px-2 text-muted fw-bold" style={{ backgroundColor: 'var(--color-hueso)', fontSize: '0.7rem' }}>O ALUMNOS</span>
              </div>

              <div className="d-flex flex-column align-items-center mt-3">
                <button
                  className="btn btn-sm btn-outline-dark rounded-pill fw-bold w-100 d-flex align-items-center justify-content-center gap-2 transition-all"
                  type="button"
                  onClick={handleGoogleLogin}
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" style={{ width: '14px' }} />
                  Ingresar con Google
                </button>
              </div>

              <div className="text-center mt-3">
                <button
                  className="btn btn-link text-muted text-decoration-none shadow-none"
                  style={{ fontSize: '0.7rem' }}
                  onClick={handleResetPassword}
                  type="button"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Login;
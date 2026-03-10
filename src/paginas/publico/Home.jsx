import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { obtenerCatalogoMaterias } from "../../servicios/materiasService";
import imagenFondo from "../../img/hero.webp";
import { INFO_TARJETAS } from "../../utils/constantes";

const Home = () => {
  const [materiasDb, setMateriasDb] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const data = await obtenerCatalogoMaterias();
        setMateriasDb(data);
      } catch (error) { 
        console.error(error); 
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, []);

  const irANiveles = () => {
    document.getElementById('niveles').scrollIntoView({ behavior: 'smooth' });
  };

  const irAlCatalogo = () => {
    // mandamos a la página catálogo general
    navigate('/catalogo');
  };

  if (loading) return <div className="vh-100 d-flex justify-content-center align-items-center"><div className="spinner-border text-success"></div></div>;

  return (
    <div className="home-wrapper animate__animated animate__fadeIn">
      
      {/* HERO OSCURO CENTRADO */}
      <section className="hero-clasear position-relative" style={{ backgroundImage: `url(${imagenFondo})`, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
        {/* Capa oscura para que el texto resalte */}
        <div className="position-absolute w-100 h-100" style={{ backgroundColor: 'rgba(0,0,0,0.6)', top: 0, left: 0 }}></div>
        
        <div className="container text-center text-white position-relative" style={{ zIndex: 2 }}>
          <h1 className="display-3 fw-bold mb-3" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>Clases Particulares a tu Medida</h1>
          <p className="fs-5 mb-5 opacity-75 mx-auto fw-light" style={{ maxWidth: '600px' }}>
            Elegí nivel, año y materia y reservá tu clase en segundos con los mejores profesores.
          </p>
          
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <button 
              onClick={irANiveles} 
              className="btn btn-clasear-verde text-white rounded-pill px-5 py-3 fw-bold shadow border-0 hover-scale d-inline-flex align-items-center transition-all"
            >
              COMENZAR AHORA
            </button>
            <Link 
              to="/catalogo" 
              className="btn btn-outline-light rounded-pill px-5 py-3 fw-bold shadow-sm hover-scale d-inline-flex align-items-center transition-all"
            >
              <span className="material-symbols-outlined me-2">search</span>
              VER CATÁLOGO
            </Link>
          </div>
        </div>
      </section>

      {/* SECCIÓN NIVELES AIREADA */}
      <div className="container py-5 my-5" id="niveles">
        
        <div className="text-center mb-5">
          <h3 className="fw-bold text-azul mb-2" style={{ letterSpacing: '1px' }}>NUESTROS NIVELES</h3>
          <p className="text-muted">Acompañamiento escolar para todas las etapas educativas.</p>
        </div>
        
        <div className="row g-4 justify-content-center"> 
          {INFO_TARJETAS.map(t => {
            // Solo mostramos la tarjeta si hay al menos una materia de ese nivel cargada en la DB
            const tieneMaterias = materiasDb.some(m => m.nivel === t.id);
            if (!tieneMaterias) return null;

            return (
              <div key={t.id} className="col-12 col-sm-6 col-lg-3">
                <div className="card h-100 rounded-4 border-0 shadow p-4 text-center transition-all hover-scale cursor-pointer" onClick={() => irAlCatalogo()}>
                  <div className="py-3 mb-2">
                    <span className="material-symbols-outlined display-3 text-primary bg-primary bg-opacity-10 p-3 rounded-circle">
                      {t.icono}
                    </span>
                  </div>
                  <h5 className="fw-bold mb-2 text-dark">{t.titulo}</h5>
                  <p className="small text-muted mb-4 px-2 lh-lg">{t.desc}</p>
                  
                  <button className="btn btn-light border text-azul rounded-pill w-100 fw-bold shadow-sm d-flex align-items-center justify-content-center mt-auto py-2 transition-all">
                    <span className="material-symbols-outlined me-2 fs-5">menu_book</span>
                    Ver materias
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
    </div>
  );
};

export default Home;
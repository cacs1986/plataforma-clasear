import React, { useState, useEffect } from 'react';
import { formatearTexto } from '../../utils/helpers';

const TarjetaProximaClaseEstudiante = ({ turno }) => {
  const [tiempoRestante, setTiempoRestante] = useState('');
  const [claseLista, setClaseLista] = useState(false);

  useEffect(() => {
    if (!turno) return;

    const calcularTiempo = () => {
      const ahora = new Date();
      const fechaClase = new Date(`${turno.fecha}T${turno.hora}`);
      const diferencia = fechaClase - ahora;

      if (diferencia <= 0) {
        setTiempoRestante('¡La clase ya empezó!');
        setClaseLista(true);
        return;
      }

      const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
      const minutos = Math.floor((diferencia / 1000 / 60) % 60);

      if (horas > 24) {
        setTiempoRestante(`Faltan ${Math.floor(horas / 24)} días`);
      } else if (horas > 0) {
        setTiempoRestante(`Falta ${horas}h ${minutos}m`);
      } else {
        setTiempoRestante(`Faltan ${minutos} minutos`);
        // Si faltan menos de 15 minutos, habilitamos el botón verde llamativo
        if (minutos <= 15) setClaseLista(true);
      }
    };

    calcularTiempo();
    const intervalo = setInterval(calcularTiempo, 60000); // Actualiza cada minuto
    return () => clearInterval(intervalo);
  }, [turno]);

  if (!turno) return null;

  return (
    <div className={`card border-0 rounded-4 shadow-sm mb-4 overflow-hidden position-relative ${claseLista ? 'bg-clasear-verde text-white' : 'bg-white'}`} style={{ transition: 'all 0.3s ease' }}>
      
      {/* Animación de pulso si la clase está lista */}
      {claseLista && (
        <div className="position-absolute top-0 start-0 w-100 h-100 bg-white opacity-25" style={{ animation: 'pulse 2s infinite' }}></div>
      )}

      <div className="card-body p-4 p-md-5 position-relative z-1 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-4">
        
        <div className="d-flex align-items-center gap-3">
          <div className={`rounded-circle d-flex align-items-center justify-content-center shadow-sm ${claseLista ? 'bg-white text-success' : 'bg-primary bg-opacity-10 text-primary'}`} style={{ width: '60px', height: '60px', flexShrink: 0 }}>
            <span className="material-symbols-outlined fs-2">school</span>
          </div>
          <div>
            <span className={`badge rounded-pill px-3 py-2 mb-2 shadow-sm ${claseLista ? 'bg-white text-success' : 'bg-success text-white'}`}>
              <span className="material-symbols-outlined align-middle me-1" style={{fontSize: '14px'}}>timer</span>
              {tiempoRestante}
            </span>
            <h3 className={`fw-bold m-0 mb-1 ${claseLista ? 'text-white' : 'text-azul'}`}>
              {formatearTexto(turno.materiaNombre || 'Clase Particular')}
            </h3>
            <p className={`m-0 fs-6 d-flex align-items-center ${claseLista ? 'text-white-50' : 'text-muted'}`}>
              <span className="material-symbols-outlined fs-6 me-1">person</span>
              Profesor: <strong className={`ms-1 ${claseLista ? 'text-white' : 'text-dark'}`}>{formatearTexto(turno.profeNombre)}</strong>
            </p>
          </div>
        </div>

        <div className="text-md-end border-start-md ps-md-4">
          <p className={`small fw-bold text-uppercase mb-2 ${claseLista ? 'text-white-50' : 'text-muted'}`}>
            {turno.fecha.split('-').reverse().join('/')} • {turno.hora} hs
          </p>
          <a 
            href={turno.linkClase || `https://meet.jit.si/ClaseAr-${(turno.materiaNombre || 'clase').replace(/\s+/g, '')}-${turno.id}`}
            target="_blank" 
            rel="noreferrer" 
            className={`btn rounded-pill px-5 py-3 fw-bold shadow transition-all hover-scale d-inline-flex align-items-center justify-content-center ${claseLista ? 'btn-light text-success fs-5' : 'btn-clasear-verde text-white'}`}
          >
            <span className="material-symbols-outlined me-2">{claseLista ? 'play_circle' : 'videocam'}</span> 
            {claseLista ? 'INGRESAR AL AULA' : 'Ver Link de Clase'}
          </a>
        </div>

      </div>
      {/* Etiqueta flotante superior derecha */}
      <div className="position-absolute top-0 end-0 bg-dark text-white px-3 py-1 rounded-bottom-4 shadow-sm" style={{ fontSize: '0.7rem', fontWeight: 'bold', letterSpacing: '1px', borderTopRightRadius: '0 !important', right: '20px' }}>
        TU PRÓXIMA CLASE
      </div>
    </div>
  );
};

export default TarjetaProximaClaseEstudiante;
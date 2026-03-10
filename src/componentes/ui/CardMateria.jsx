import React from 'react';

const CardMateria = ({ nombre, anio, precio, nivel, orientacion, children, onClick }) => {
  return (
    <div 
      className="card h-100 border-0 shadow-sm p-3 position-relative bg-white" 
      style={{ borderRadius: '16px', transition: 'transform 0.2s', cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
      <div className="d-flex justify-content-between align-items-start mb-2">
        {/* Badge Nivel */}
        <span className="badge bg-light text-muted border fw-normal" style={{ fontSize: '0.65rem' }}>
          {nivel ? nivel.replace("EDUCACIÓN ", "") : "MATERIA"}
        </span>
        {/* Badge Año */}
        <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25">
          {anio}
        </span>
      </div>

      <h6 className="fw-bold text-azul text-uppercase mb-1 text-truncate" title={nombre}>
        {nombre}
      </h6>

      {/* Orientación (Si existe) */}
      {orientacion && (
        <p className="text-muted extra-small mb-3 text-truncate" style={{ fontSize: '0.75rem' }}>
          {orientacion}
        </p>
      )}

      <div className="mt-auto d-flex justify-content-between align-items-end border-top pt-2">
        {precio && (
            <div>
                <small className="text-muted extra-small d-block" style={{fontSize:'0.65rem'}}>Valor x hora</small>
                <span className="fw-bold text-success">${precio.toLocaleString()}</span>
            </div>
        )}
        
        {/* AQUI ESTABA EL BOTON LARGO. AHORA ES UN SLOT PARA ICONOS PEQUEÑOS */}
        <div>
            {children}
        </div>
      </div>
    </div>
  );
};

export default CardMateria;
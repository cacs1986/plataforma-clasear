import React from 'react';

/**
 * @param {string} variante - 'primario' (azul), 'secundario' (gris), 'exito' (verde), 'peligro' (rojo)
 * @param {boolean} lleno - true (ancho 100%), false (ancho auto)
 */
const Boton = ({ children, onClick, variante = 'primario', lleno = false, type = 'button', disabled = false, textoDeshabilitado, className, ...rest }) => {
  const clasesBase = "btn rounded-pill fw-bold shadow-sm px-4 transition-all";
  const estilos = {
    primario: "btn-clasear-azul text-white",
    secundario: "btn-light border text-muted",
    exito: "btn-success text-white",
    peligro: "btn-outline-danger",
    fantasma: "btn-link text-decoration-none"
  };
  const claseAncho = lleno ? "w-100" : "";
  const etiqueta = disabled && textoDeshabilitado != null ? textoDeshabilitado : children;

  return (
    <button 
      type={type}
      className={`${clasesBase} ${estilos[variante] || estilos.primario} ${claseAncho} ${className || ''}`.trim()}
      onClick={onClick}
      disabled={disabled}
      style={{ transition: 'transform 0.1s' }}
      onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
      onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
      {...rest}
    >
      {etiqueta}
    </button>
  );
};

export default Boton;
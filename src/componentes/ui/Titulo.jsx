import React from 'react';

const Titulo = ({ children, subtitulo }) => {
  return (
    <div className="mb-4">
      <h2 className="fw-bold text-azul mb-1">{children}</h2>
      {subtitulo && <p className="text-muted m-0">{subtitulo}</p>}
    </div>
  );
};

export default Titulo;
import React from 'react';

const Tarjeta = ({ children, padding = "p-4", className = "" }) => {
  return (
    <div className={`card border-0 shadow-sm rounded-4 bg-white overflow-hidden ${padding} ${className}`}>
      {children}
    </div>
  );
};

export default Tarjeta;
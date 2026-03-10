import React from 'react';

const Input = ({ label, type = "text", value, onChange, placeholder, required = false }) => {
  return (
    <div className="mb-3">
      {label && <label className="small fw-bold text-muted mb-1">{label}</label>}
      <input 
        type={type} 
        className="form-control border-0 shadow-sm bg-light text-dark"
        style={{ padding: '10px 15px' }} // Un poco más "gorditos" queda más moderno
        value={value} 
        onChange={onChange} 
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
};

export default Input;
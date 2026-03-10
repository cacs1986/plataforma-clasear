// src/utils/fechas.js

// Devuelve una Date correspondiente al lunes de la semana
export function obtenerLunes(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = d.getDay(); 
    const diff = day === 0 ? -6 : 1 - day; 
    d.setDate(d.getDate() + diff);
    return d;
  }
  
  // Suma n días a una fecha (no modifica la original)
  export function sumarDias(date, dias) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + dias);
    return d;
  }
  
  // Formatea un rango de fechas como "17 FEB - 23 FEB"
  export function rangoSemanalHeader(lunes, domingo) {
    const op = { day: "2-digit", month: "short" };
    const inicio = lunes.toLocaleDateString('es-AR', op).toUpperCase();
    const fin = domingo.toLocaleDateString('es-AR', op).toUpperCase();
    return `${inicio} - ${fin}`;
  }
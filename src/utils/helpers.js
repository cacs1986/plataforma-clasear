/**
 * Convierte cualquier texto a formato "Title Case" (Capitaliza la primera letra de cada palabra).
 * Ideal para nombres de usuarios, materias y ciudades.
 * Ejemplo: "matemática AVANZADA" -> "Matemática Avanzada"
 */
export const formatearTexto = (texto) => {
    if (!texto) return "";
    return texto.toLowerCase().split(' ').map(palabra => 
      palabra.charAt(0).toUpperCase() + palabra.slice(1)
    ).join(' ');
  };

// Extrae "CC" de "Carla Colina"
export const obtenerIniciales = (nombreCompleto) => {
  if (!nombreCompleto) return "U";
  const palabras = nombreCompleto.trim().split(/\s+/);
  if (palabras.length === 1) return palabras[0].charAt(0).toUpperCase();
  return (palabras[0].charAt(0) + palabras[palabras.length - 1].charAt(0)).toUpperCase();
};

export const getBotonEstilo = (tabName, tabActiva, esSuperAdmin = false) => {
  const isActive = tabActiva === tabName;
  
  // Estructura base limpia
  let baseStyle = "btn text-start rounded-4 px-4 py-3 fw-bold transition-all w-100 border-0 mb-2 ";
  
  if (isActive) {
    // REGLA DE COLORES: 
    // Gris Carbón para SuperAdmin. Azul corporativo para TODO lo demás. Fin del mareo.
    if (esSuperAdmin) return baseStyle + "text-white shadow-sm"; 
    return baseStyle + "btn-clasear-azul text-white shadow-sm"; 
  } 
  
  // Inactivo (Azul transparente)
  return baseStyle + "bg-transparent text-azul opacity-75"; 
};
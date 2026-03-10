// Definimos los Niveles Oficiales (ABC.gov.ar)
export const NIVELES_EDUCATIVOS = {
  "EDUCACIÓN PRIMARIA": ["1ro", "2do", "3ro", "4to", "5to", "6to"],
  "EDUCACIÓN SECUNDARIA": ["1ro", "2do", "3ro", "4to", "5to", "6to"],
  "EDUCACIÓN TÉCNICO PROFESIONAL": ["1ro", "2do", "3ro", "4to", "5to", "6to", "7mo"],
  "EDUCACIÓN SUPERIOR": ["Inicial", "1ro", "2do", "3ro", "4to", "Final"]
};

// Definimos las Orientaciones por Nivel
// Si el nivel no está acá, es porque es "Ciclo Común" o "General"
export const ORIENTACIONES = {
  "EDUCACIÓN SECUNDARIA": [
    "Ciclo Básico (1ro a 3ro)",
    "Ciclo Superior (Comunes)",
    "Ciencias Sociales",
    "Ciencias Naturales",
    "Economía y Administración",
    "Arte (Música, Visuales, Teatro, Danza)",
    "Educación Física",
    "Lenguas Extranjeras",
    "Comunicación",
    "Turismo"
  ],
  "EDUCACIÓN TÉCNICO PROFESIONAL": [
    "Ciclo Básico Técnico (1ro a 3ro)",
    "Ciclo Superior (Comunes)",
    "Aeronáutica",
    "Automotores",
    "Aviónica",
    "Electrónica",
    "Electromecánica",
    "Energías Renovables",
    "Informática",
    "Maestro Mayor de Obras",
    "Química",
  ],
  "EDUCACIÓN SUPERIOR": [
    "Tecnicatura en Desarrollo de Software",
    "Tecnicatura en Enfermería",
    "Tecnicatura en Acompañante Terapéutico",
    "Profesorado",
    "Ingeniería"
  ]
};

export const RANGOS_ANIOS = {
  "BASICO": ["1ro", "2do", "3ro"],
  "SUPERIOR_SECUNDARIA": ["4to", "5to", "6to"],
  "SUPERIOR_TECNICA": ["4to", "5to", "6to", "7mo"],
  "PRIMARIA": ["1ro", "2do", "3ro", "4to", "5to", "6to"],
  "SUPERIOR": ["Inicial", "1ro", "2do", "3ro", "4to", "Final"]
};

// Íconos para el Home (Mantenemos la estética)
export const ICONOS_NIVEL = {
  "EDUCACIÓN PRIMARIA": "child_care",
  "EDUCACIÓN SECUNDARIA": "menu_book",
  "EDUCACIÓN TÉCNICO PROFESIONAL": "precision_manufacturing",
  "EDUCACIÓN SUPERIOR": "account_balance"
};

export const INFO_TARJETAS = [
  { 
    id: "EDUCACIÓN PRIMARIA", // Tiene que coincidir EXACTO con la DB
    titulo: "Educación Primaria", 
    desc: "Apoyo escolar integral y bases pedagógicas.", 
    icono: "child_care" 
  },
  { 
    id: "EDUCACIÓN SECUNDARIA", 
    titulo: "Educación Secundaria", 
    desc: "Bachilleratos, Ciclo Básico y Orientado.", 
    icono: "menu_book" 
  },
  { 
    id: "EDUCACIÓN TÉCNICO PROFESIONAL", 
    titulo: "Educación Técnico Profesional", 
    desc: "Talleres, Especialidades y Séptimo año.", 
    icono: "precision_manufacturing" 
  },
  { 
    id: "EDUCACIÓN SUPERIOR", 
    titulo: "Educación Superior y Universitaria", 
    desc: "Ingresos, Tecnicaturas y Grado Universitario.", 
    icono: "account_balance" 
  }
];

export const AVATARES_DISPONIBLES = [
  '/avatares/astronauta.webp',
  '/avatares/buho.webp',
  '/avatares/chicaConAuriculares.webp',
  '/avatares/chicaLeyendo.webp',
  '/avatares/chicoConGorro.webp',
  '/avatares/chicoConVisor.webp',
  '/avatares/dinosaurio.webp',
  '/avatares/gamer.webp',
  '/avatares/gato.webp',
  '/avatares/joven.webp',
  '/avatares/mujer.webp',
  '/avatares/ninja.webp',
  '/avatares/pinguino.webp',
  '/avatares/robot.webp',
  '/avatares/super.webp',
  '/avatares/wizard.webp',
  '/avatares/zorro.webp',
  
  
];
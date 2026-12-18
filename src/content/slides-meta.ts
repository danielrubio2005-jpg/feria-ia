/**
 * Orden y notas de ponente de la presentación.
 * El componente visual de cada diapositiva está en src/components/stand/slides.tsx
 */

export type SlideMeta = {
  id: string;
  section: string; // apartado al que pertenece
  title: string;
  minutes: number; // tiempo orientativo (el stand dura unos 15 minutos)
  notes: string[]; // notas de ponente (solo en /admin)
  interactive?: boolean; // conviene liberar la navegación
};

export const SLIDES: SlideMeta[] = [
  {
    id: "portada",
    section: "Inicio",
    title: "Bienvenida",
    minutes: 0.5,
    notes: [
      "Presentaos: Daniel y Emiliano, 3º de ADE.",
      "Promesa: en 15 minutos salís sabiendo elegir modelo, escribir prompts profesionales y con dos regalos.",
      "Comprobad que todos han rellenado la encuesta de entrada (contador arriba).",
    ],
  },
  {
    id: "sala",
    section: "Inicio",
    title: "La sala en datos",
    minutes: 0.5,
    notes: [
      "Proyectad los resultados de la encuesta en vivo.",
      "Comentad 2 datos: qué % ha usado IA y qué modelo gana.",
      "Pregunta al público: ¿quién la usa solo para resumir? Ese es el uso amateur que vamos a romper.",
    ],
  },
  {
    id: "que-es",
    section: "1 · Fundamentos",
    title: "Qué es la IA generativa",
    minutes: 1,
    notes: [
      "Idea clave: predice la siguiente pieza de texto. No busca en una base de datos ni 'sabe' como una persona.",
      "Por eso escribe genial y a veces se inventa cosas con total seguridad (alucinaciones).",
      "Abrid las tarjetas de 'cómo empezar bien' una a una.",
    ],
  },
  {
    id: "ecosistema",
    section: "1 · Fundamentos",
    title: "Las 5 grandes IA",
    minutes: 1,
    interactive: true,
    notes: [
      "Recorred las 5 pestañas. Mensaje: todos tienen un modelo rápido y uno que razona más.",
      "Plan gratuito: suficiente para estudiar. Avisad de que los nombres cambian cada pocos meses.",
      "Opcional: liberad la navegación 1 minuto para que exploren.",
    ],
  },
  {
    id: "razonamiento",
    section: "1 · Fundamentos",
    title: "¿Rápido o pensando?",
    minutes: 1,
    interactive: true,
    notes: [
      "Moved el selector bajo → medio → alto: la misma pregunta cambia de respuesta.",
      "Regla práctica: rápido para redactar y dudas sueltas; alto para problemas de varios pasos (optimización, contrastes, VAN).",
      "Más razonamiento = más espera y gasta antes tu cuota gratuita.",
    ],
  },
  {
    id: "tokens",
    section: "1 · Fundamentos",
    title: "Tokens y contexto",
    minutes: 1,
    interactive: true,
    notes: [
      "Un token ≈ 3–4 caracteres en español.",
      "Moved el deslizador de páginas de apuntes: 100 páginas caben de sobra en todos; el problema es la calidad, no el límite.",
      "Consejo: sube solo el tema que toca y dile qué buscar.",
    ],
  },
  {
    id: "matriz",
    section: "1 · Fundamentos",
    title: "¿Qué IA para cada tarea?",
    minutes: 1,
    interactive: true,
    notes: [
      "Pulsad cada tarea. Recomendación + alternativa + modo.",
      "Para datos actualizados, siempre una herramienta con búsqueda y fuentes.",
    ],
  },
  {
    id: "ranking",
    section: "1 · Fundamentos",
    title: "El podio de tu carrera",
    minutes: 1,
    interactive: true,
    notes: [
      "Filtrad por carrera del público (preguntad quién es de Finanzas, de Marketing…).",
      "Es una valoración orientativa nuestra, calculada por el peso de cada tarea en la carrera. No es un benchmark.",
    ],
  },
  {
    id: "amateur-pro",
    section: "2 · Prompts",
    title: "Misma duda, dos resultados",
    minutes: 1,
    notes: [
      "Cambiad de asignatura (Contabilidad, Macro con gráfico IS-LM, Estadística) y comparad los dos chats.",
      "Que lean la diferencia: nivel, notación, formato y autoevaluación.",
    ],
  },
  {
    id: "framework",
    section: "2 · Prompts",
    title: "La fórmula de las 5 piezas",
    minutes: 1,
    interactive: true,
    notes: [
      "Pasad el ratón por cada pieza: se ilumina su parte del prompt. Luego «Construye el tuyo» con navegación libre.",
      "Rol, Contexto, Restricciones, Formato y Verificación. La última es la que nadie usa y la que más nota da.",
    ],
  },
  {
    id: "biblioteca",
    section: "2 · Prompts",
    title: "Biblioteca de prompts",
    minutes: 1,
    interactive: true,
    notes: [
      "Navegación libre: que copien 1 prompt de su asignatura y lo prueben en su IA favorita.",
      "Recordad: los [corchetes] se sustituyen por sus datos.",
    ],
  },
  {
    id: "trucos",
    section: "3 · Trucos",
    title: "Trucos que sorprenden",
    minutes: 1,
    interactive: true,
    notes: [
      "Haced en directo el truco del examen tipo test con respuestas trampa.",
      "Después el modo profesor socrático: la IA pregunta y tú respondes.",
    ],
  },
  {
    id: "errores",
    section: "3 · Trucos",
    title: "Suspende vs. aprueba",
    minutes: 0.5,
    notes: ["Lo más importante: nunca copiar un cálculo o una cita sin auditarlo.", "Normativa: preguntad al profesor qué uso de IA permite."],
  },
  {
    id: "curiosidades",
    section: "3 · Trucos",
    title: "Cómo 'piensan' los LLM",
    minutes: 0.5,
    notes: ["Curiosidades rápidas. Si vais justos de tiempo, saltad esta."],
  },
  {
    id: "regalo",
    section: "Regalo",
    title: "Tu regalo",
    minutes: 1,
    interactive: true,
    notes: [
      "Liberad la navegación y que pulsen 'Abrir regalo'.",
      "Revisad en /admin → Regalos que los correos salen como 'enviado'.",
    ],
  },
  {
    id: "test",
    section: "5 · Test",
    title: "Test rápido",
    minutes: 1,
    interactive: true,
    notes: ["Navegación libre. 7 preguntas, feedback inmediato.", "Mirad la nota media en /admin → Estadísticas y comentadla."],
  },
  {
    id: "valoracion",
    section: "6 · Valoración",
    title: "¿Qué te ha parecido?",
    minutes: 0.5,
    interactive: true,
    notes: ["Navegación libre. Pedid que valoren antes de irse: es 30 segundos."],
  },
  {
    id: "cierre",
    section: "Cierre",
    title: "Gracias",
    minutes: 0.5,
    notes: ["Recordad el asistente y la plantilla. Agradeced y sacad foto del stand."],
  },
];

export const FIRST_SLIDE_ID = SLIDES[0]!.id;
export const slideIndex = (id: string) => Math.max(0, SLIDES.findIndex((s) => s.id === id));

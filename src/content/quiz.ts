export type QuizQuestion = {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correct: string;
  explanation: string;
};

export const QUIZ: QuizQuestion[] = [
  {
    id: "q1",
    question: "¿Qué es un token?",
    options: [
      { id: "a", text: "Una palabra completa del diccionario" },
      { id: "b", text: "Un fragmento de texto de unos 3-4 caracteres en español" },
      { id: "c", text: "Un mensaje que envías al chat" },
      { id: "d", text: "La contraseña de tu cuenta de IA" },
    ],
    correct: "b",
    explanation: "Los modelos trocean el texto en tokens. En español, un token son unos 3-4 caracteres: una página de apuntes son unos 800 tokens.",
  },
  {
    id: "q2",
    question: "Quieres que la IA trabaje con 300 páginas de apuntes. ¿Qué característica importa más?",
    options: [
      { id: "a", text: "La ventana de contexto" },
      { id: "b", text: "El color de la interfaz" },
      { id: "c", text: "Que tenga modo de voz" },
      { id: "d", text: "El número de idiomas que habla" },
    ],
    correct: "a",
    explanation: "La ventana de contexto es cuánto texto puede tener en cuenta a la vez. 300 páginas son unos 240.000 tokens.",
  },
  {
    id: "q3",
    question: "¿Cuándo merece la pena el razonamiento alto?",
    options: [
      { id: "a", text: "Para traducir un correo al inglés" },
      { id: "b", text: "Para un problema de optimización con restricciones" },
      { id: "c", text: "Para preguntar una definición" },
      { id: "d", text: "Siempre, porque es gratis e instantáneo" },
    ],
    correct: "b",
    explanation: "El razonamiento alto tarda más y gasta más cuota. Compensa en problemas de varios pasos donde un error arrastra al resto.",
  },
  {
    id: "q4",
    question: "¿Qué pieza del prompt indica cómo quieres la respuesta (tabla, pasos, 200 palabras)?",
    options: [
      { id: "a", text: "Rol" },
      { id: "b", text: "Restricciones" },
      { id: "c", text: "Formato de salida" },
      { id: "d", text: "Verificación" },
    ],
    correct: "c",
    explanation: "El formato de salida define la forma de la respuesta. Las restricciones dicen qué evitar o respetar.",
  },
  {
    id: "q5",
    question: "La IA te da una cita con autor, año y página. ¿Qué haces?",
    options: [
      { id: "a", text: "La copio tal cual, parece muy exacta" },
      { id: "b", text: "La compruebo en la fuente original antes de usarla" },
      { id: "c", text: "Le pregunto si está segura y, si dice que sí, la uso" },
      { id: "d", text: "La cambio un poco para que no se note" },
    ],
    correct: "b",
    explanation: "Los modelos pueden inventar citas con total seguridad (alucinaciones). Preguntarle «¿seguro?» no basta: hay que ir a la fuente.",
  },
  {
    id: "q6",
    question: "Necesitas el dato del IPC del último mes. ¿Qué haces?",
    options: [
      { id: "a", text: "Se lo pido a cualquier IA sin búsqueda web" },
      { id: "b", text: "Uso una herramienta con búsqueda y compruebo el dato en el INE" },
      { id: "c", text: "Lo calculo a ojo con la inflación del año pasado" },
      { id: "d", text: "Le pido que se lo invente aproximadamente" },
    ],
    correct: "b",
    explanation: "Sin búsqueda, el modelo solo sabe lo que aprendió hasta su fecha de corte. Para datos oficiales, acaba siempre en la fuente (INE).",
  },
  {
    id: "q7",
    question: "¿Para qué sirven delimitadores como \"\"\" o <apuntes>?",
    options: [
      { id: "a", text: "Para que la respuesta salga en negrita" },
      { id: "b", text: "Para separar tus instrucciones del texto que pegas" },
      { id: "c", text: "Para gastar menos tokens" },
      { id: "d", text: "Para que la IA responda más rápido" },
    ],
    correct: "b",
    explanation: "Marcan dónde empieza y acaba el material. Así la IA no confunde tus apuntes con instrucciones.",
  },
];

export function scoreQuiz(answers: Record<string, string>): number {
  return QUIZ.reduce((acc, q) => acc + (answers[q.id] === q.correct ? 1 : 0), 0);
}

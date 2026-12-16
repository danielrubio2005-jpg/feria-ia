/* ---------------- Las 5 piezas del prompt profesional ---------------- */

export const PIECES = [
  {
    id: "rol",
    name: "Rol",
    question: "¿Quién quieres que sea la IA?",
    example: "Actúa como profesor de Microeconomía de 2º de ADE en una universidad española.",
    placeholder: "Actúa como profesor de [asignatura] de [curso] en una universidad española.",
  },
  {
    id: "contexto",
    name: "Contexto académico y tarea",
    question: "¿Qué estudias, para qué examen y qué necesitas exactamente?",
    example:
      "Tengo examen de elasticidades el viernes. El profesor pregunta ejercicios numéricos y una pregunta corta de teoría. Explícame la elasticidad cruzada con un ejercicio resuelto.",
    placeholder: "Tengo examen de [tema] el [día]. El examen tiene [tipo de preguntas]. Necesito que [tarea].",
  },
  {
    id: "restricciones",
    name: "Restricciones",
    question: "¿Qué debe evitar o respetar?",
    example: "Usa la notación de clase (Exy). No te saltes pasos. No uses conceptos de cursos superiores.",
    placeholder: "Usa [notación/método de clase]. No [lo que no quieres]. Máximo [extensión].",
  },
  {
    id: "formato",
    name: "Formato de salida",
    question: "¿Cómo quieres la respuesta?",
    example: "1) Definición en 2 líneas 2) Fórmula 3) Ejercicio paso a paso 4) Tabla resumen de casos (sustitutivos, complementarios, independientes).",
    placeholder: "Responde en: [tabla / pasos numerados / esquema / 200 palabras].",
  },
  {
    id: "verificacion",
    name: "Verificación",
    question: "¿Cómo comprueba que lo ha hecho bien?",
    example:
      "Al final, revisa los cálculos, señala el paso donde más fallan los alumnos y hazme 3 preguntas tipo test para ver si lo he entendido.",
    placeholder: "Al final, revisa [cálculos/supuestos], indica tu nivel de confianza y hazme [n] preguntas para comprobar que lo he entendido.",
  },
] as const;

/* ---------------- Amateur vs profesional ---------------- */

export const COMPARISONS = [
  {
    id: "micro",
    subject: "Microeconomía",
    amateur: "explícame la elasticidad",
    amateurOut:
      "La elasticidad es una medida de cómo responde una variable ante cambios en otra. En economía hay varios tipos de elasticidad, como la elasticidad precio de la demanda, la elasticidad renta y la elasticidad cruzada. Es un concepto muy importante para entender los mercados…",
    pro: "Actúa como profesor de Microeconomía de 2º de ADE. Tengo examen el viernes con ejercicios numéricos de elasticidad precio y cruzada. Explícame la elasticidad cruzada usando la notación Exy, sin saltarte pasos. Formato: definición en 2 líneas, fórmula, un ejercicio resuelto con datos y una tabla de interpretación. Al final, dime el error más típico y hazme 2 preguntas tipo test.",
    proOut:
      "**Definición.** Mide cuánto cambia la cantidad demandada de X cuando varía el precio de Y.\n\n**Fórmula.** Exy = (ΔQx/Qx) / (ΔPy/Py)\n\n**Ejercicio.** Py sube de 2 € a 2,20 € (+10 %) y Qx pasa de 100 a 108 (+8 %). Exy = 8 % / 10 % = **0,8 > 0 → sustitutivos**.\n\n| Exy | Relación |\n|---|---|\n| > 0 | Sustitutivos |\n| < 0 | Complementarios |\n| = 0 | Independientes |\n\n**Error típico:** usar el precio de X en el denominador.\n\n**Test:** 1) Si Exy = −1,2, ¿qué relación hay?…",
  },
  {
    id: "conta",
    subject: "Contabilidad",
    amateur: "hazme el asiento de una compra",
    amateurOut:
      "Para registrar una compra se carga la cuenta de compras y se abona la de proveedores o caja. El importe dependerá de la operación. Si hay IVA, también hay que tenerlo en cuenta en el asiento…",
    pro: "Actúa como profesor de Contabilidad Financiera (PGC español). Contexto: compro mercaderías por 5.000 € + 21 % de IVA, con un descuento comercial del 2 % en factura, a pagar en 60 días. Haz el asiento en una tabla Debe/Haber con número y nombre de cuenta. No uses cuentas que no estén en el PGC. Explica cada línea en una frase y comprueba que Debe = Haber.",
    proOut:
      "| Cuenta | Debe | Haber |\n|---|---|---|\n| (600) Compras de mercaderías | 4.900,00 | |\n| (472) HP, IVA soportado | 1.029,00 | |\n| (400) Proveedores | | 5.929,00 |\n\n- El descuento comercial en factura **reduce el precio**: 5.000 × 0,98 = 4.900.\n- IVA: 4.900 × 21 % = 1.029.\n- Pago a 60 días → deuda con (400) Proveedores.\n\n✅ Comprobación: Debe 5.929,00 = Haber 5.929,00.",
  },
  {
    id: "esta",
    subject: "Estadística",
    amateur: "qué es un p valor",
    amateurOut:
      "El p-valor es la probabilidad asociada a un contraste de hipótesis. Si el p-valor es pequeño se rechaza la hipótesis nula. Normalmente se usa un nivel de significación del 5 %…",
    pro: "Actúa como profesor de Estadística II. Tengo esta salida de Excel de un contraste t para la media: t = 2,31; p-valor = 0,027; α = 0,05; H0: μ = 50. Explícame paso a paso qué significa, toma la decisión y escribe la conclusión como la pondría en el examen (en el lenguaje del enunciado). Después dime qué cambiaría con α = 0,01.",
    proOut:
      "1. **Qué mide el p-valor:** la probabilidad de obtener un estadístico tan extremo como t = 2,31 *si H0 fuera cierta*.\n2. **Decisión:** p = 0,027 < α = 0,05 → **se rechaza H0**.\n3. **Conclusión de examen:** «Con un nivel de significación del 5 %, hay evidencia estadística suficiente para afirmar que la media poblacional es distinta de 50».\n4. **Con α = 0,01:** 0,027 > 0,01 → **no se rechaza H0**. El resultado depende del nivel exigido.\n\n⚠️ El p-valor **no** es la probabilidad de que H0 sea cierta.",
  },
] as const;

/* ---------------- Biblioteca por asignatura ---------------- */

export type LibraryPrompt = { id: string; title: string; use: string; text: string };
export type LibrarySubject = { id: string; name: string; topics: string; prompts: LibraryPrompt[] };

export const LIBRARY: LibrarySubject[] = [
  {
    id: "mates",
    name: "Matemáticas",
    topics: "Cálculo, álgebra, optimización",
    prompts: [
      {
        id: "mates-opt",
        title: "Optimización paso a paso",
        use: "Lagrange, máximos y mínimos con restricciones",
        text: `Actúa como profesor de Matemáticas para la Economía y la Empresa de [curso] en una universidad española.
Contexto: preparo el examen de [tema, p. ej. optimización con restricciones de igualdad]. En clase usamos [notación/método del profesor].
Tarea: resuelve paso a paso este ejercicio:
"""
[pega aquí el enunciado]
"""
Restricciones: explica en una frase el porqué de cada paso; no te saltes operaciones; usa el método que se pide en examen.
Formato: 1) Planteamiento y función lagrangiana 2) Condiciones de primer orden 3) Resolución del sistema 4) Condiciones de segundo orden 5) Interpretación económica del multiplicador en 2 líneas.
Verificación: comprueba el resultado sustituyendo en la restricción, dime tu nivel de confianza y el paso donde más fallan los alumnos.`,
      },
      {
        id: "mates-marginal",
        title: "Derivadas con sentido económico",
        use: "Coste marginal, ingreso marginal, elasticidades",
        text: `Actúa como tutor de Matemáticas para ADE.
Contexto: no entiendo para qué sirven las derivadas en economía. Tema del examen: [tema].
Tarea: con esta función [p. ej. C(q) = 0,5q² + 10q + 200], calcula la derivada paso a paso y explica qué significa económicamente (coste marginal) con un ejemplo numérico para q = [valor].
Restricciones: lenguaje sencillo, sin demostraciones formales.
Formato: tabla con columnas «Concepto | Fórmula | Resultado | Qué significa».
Verificación: termina con 3 ejercicios parecidos de dificultad creciente y sus soluciones ocultas al final bajo el título «Soluciones».`,
      },
      {
        id: "mates-similares",
        title: "Fabrica ejercicios de examen",
        use: "Practicar con ejercicios nuevos del mismo estilo",
        text: `Actúa como profesor que redacta exámenes de Matemáticas de [curso] de ADE.
Contexto: este es un ejercicio real de un examen anterior:
"""
[pega aquí el ejercicio]
"""
Tarea: crea 5 ejercicios nuevos del mismo tipo y nivel, cambiando datos y contexto económico.
Restricciones: que tengan solución exacta y no requieran calculadora científica avanzada.
Formato: primero los 5 enunciados numerados; después, bajo «SOLUCIONES», cada solución paso a paso.
Verificación: revisa que cada solución sea correcta antes de entregarla e indica cuál es el más difícil.`,
      },
    ],
  },
  {
    id: "economia",
    name: "Economía",
    topics: "Micro, macro, IS-LM, política económica",
    prompts: [
      {
        id: "eco-islm",
        title: "Modelo IS-LM con gráfico explicado",
        use: "Política fiscal y monetaria, desplazamientos de curvas",
        text: `Actúa como profesor de Macroeconomía Intermedia en una universidad española.
Contexto: examen de [tema, p. ej. modelo IS-LM en economía cerrada]. Nos piden razonar con gráficos.
Tarea: analiza los efectos de [p. ej. una política fiscal expansiva con aumento del gasto público] en el modelo IS-LM.
Restricciones: corto plazo, precios fijos, sin economía abierta salvo que lo pida.
Formato: 1) Supuestos 2) Qué curva se desplaza y hacia dónde 3) Describe el gráfico (ejes, curvas, punto inicial E0 y final E1) 4) Efecto sobre Y, i, C, I 5) Mecanismo de transmisión en 4 pasos con flechas (↑G → ↑Y → …) 6) Efecto expulsión.
Verificación: compara con lo que pasaría con una política monetaria expansiva y hazme 2 preguntas de razonamiento.`,
      },
      {
        id: "eco-excedente",
        title: "Equilibrio, excedentes e impuestos",
        use: "Microeconomía: oferta, demanda y bienestar",
        text: `Actúa como profesor de Microeconomía de [curso].
Contexto: Demanda: [Qd = …]. Oferta: [Qs = …]. Se introduce [un impuesto de t € por unidad / un precio máximo].
Tarea: calcula el equilibrio inicial y final, el excedente del consumidor, del productor, la recaudación y la pérdida irrecuperable de eficiencia.
Restricciones: muestra todas las operaciones; redondea a 2 decimales.
Formato: tabla comparativa «Antes | Después | Variación» y explicación breve de quién soporta el impuesto y por qué.
Verificación: comprueba que la suma de excedentes + recaudación + pérdida cuadra con el excedente total inicial.`,
      },
      {
        id: "eco-noticia",
        title: "Comenta una noticia con teoría",
        use: "Preguntas de actualidad y ensayo",
        text: `Actúa como profesor de Política Económica.
Contexto: tengo que comentar esta noticia en el examen relacionándola con la teoría:
"""
[pega aquí la noticia]
"""
Tarea: identifica los conceptos y modelos de clase que aplican, explica el mecanismo económico y valora pros y contras de la medida.
Restricciones: separa hechos de opiniones; no inventes datos que no estén en la noticia.
Formato: esquema de comentario (introducción, análisis con modelo, efectos a corto y largo plazo, conclusión) en máximo 400 palabras.
Verificación: lista qué datos debería comprobar en fuentes oficiales (INE, Banco de España, BCE) antes de usarlos.`,
      },
    ],
  },
  {
    id: "estadistica",
    name: "Estadística y Econometría",
    topics: "Contrastes, probabilidad, salidas de Excel/R/SPSS",
    prompts: [
      {
        id: "est-contraste",
        title: "Contraste de hipótesis guiado",
        use: "Medias, proporciones, varianzas",
        text: `Actúa como profesor de Estadística II.
Contexto: tengo este ejercicio de contraste:
"""
[pega aquí el enunciado]
"""
Tarea: resuélvelo siguiendo el esquema de examen.
Restricciones: usa α = [nivel] salvo que el enunciado diga otro; indica si el contraste es bilateral o unilateral y por qué.
Formato: 1) H0 y H1 2) Estadístico y su distribución 3) Valor del estadístico 4) Región crítica o p-valor 5) Decisión 6) Conclusión en el lenguaje del enunciado.
Verificación: comprueba los cálculos y explícame qué error conceptual sobre el p-valor debo evitar.`,
      },
      {
        id: "est-salida",
        title: "Interpreta una salida de regresión",
        use: "Excel, R, SPSS o Gretl",
        text: `Actúa como profesor de Econometría.
Contexto: he estimado este modelo con [Excel/R/SPSS/Gretl] para explicar [variable dependiente]:
"""
[pega aquí la salida completa]
"""
Tarea: interpreta cada coeficiente en unidades reales, su significación individual (t y p-valor), la significación conjunta (F), el R² y el R² ajustado.
Restricciones: no supongas datos que no estén en la salida.
Formato: tabla «Coeficiente | Valor | ¿Significativo al 5 %? | Interpretación» y después 4 líneas de conclusión.
Verificación: señala posibles problemas (multicolinealidad, heterocedasticidad, variables omitidas) y qué contraste usaría para comprobarlos.`,
      },
      {
        id: "est-distribucion",
        title: "¿Qué distribución uso?",
        use: "Probabilidad: binomial, Poisson, normal…",
        text: `Actúa como tutor de Estadística I.
Contexto: siempre dudo qué distribución aplicar. Problema:
"""
[pega aquí el problema]
"""
Tarea: dime qué distribución aplicar y por qué, plantea la probabilidad pedida y resuélvela.
Restricciones: antes de resolver, haz una lista de las «pistas del enunciado» que delatan la distribución.
Formato: 1) Pistas 2) Distribución y parámetros 3) Planteamiento 4) Resultado 5) Interpretación en una frase.
Verificación: termina con un mini árbol de decisión (texto) para elegir distribución en futuros problemas.`,
      },
    ],
  },
  {
    id: "contabilidad",
    name: "Contabilidad",
    topics: "Asientos, balances, PyG, costes",
    prompts: [
      {
        id: "conta-asientos",
        title: "Asientos con el PGC",
        use: "Libro diario, IVA, descuentos, amortizaciones",
        text: `Actúa como profesor de Contabilidad Financiera (Plan General de Contabilidad español).
Contexto: tengo esta operación:
"""
[pega aquí la operación, con importes y fechas]
"""
Tarea: haz el asiento o asientos necesarios.
Restricciones: usa solo cuentas del PGC con su número; aplica el IVA de [21 %] salvo que se indique otro; respeta el principio de devengo.
Formato: tabla «Fecha | Cuenta (número y nombre) | Debe | Haber» y debajo una frase por línea explicando por qué.
Verificación: comprueba que Debe = Haber y dime qué cuenta suele confundirse en este tipo de operación.`,
      },
      {
        id: "conta-revisa",
        title: "Revisa mi balance y mi PyG",
        use: "Detectar errores antes de entregar",
        text: `Actúa como auditor y profesor de Contabilidad.
Contexto: este es mi balance y mi cuenta de pérdidas y ganancias de un ejercicio de clase:
"""
[pega aquí tus estados]
"""
Tarea: encuentra errores de clasificación (corriente/no corriente), de signo o de cálculo, sin rehacerlo todo.
Restricciones: no cambies nada que esté bien; si algo es ambiguo, pregúntame.
Formato: lista de errores con «Dónde | Qué está mal | Cómo corregirlo», ordenada de más a menos grave.
Verificación: comprueba que Activo = Patrimonio neto + Pasivo después de las correcciones.`,
      },
      {
        id: "conta-costes",
        title: "Costes completos vs. variables",
        use: "Contabilidad de costes y analítica",
        text: `Actúa como profesor de Contabilidad de Costes.
Contexto: datos de la empresa:
"""
[pega aquí producción, ventas, costes fijos y variables]
"""
Tarea: calcula el coste unitario y el resultado con full costing y con direct costing, y explica por qué difieren.
Restricciones: muestra el reparto de costes fijos paso a paso.
Formato: dos tablas paralelas y una conclusión de 3 líneas sobre qué método conviene para tomar decisiones.
Verificación: concilia la diferencia de resultados con la variación de existencias.`,
      },
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    topics: "DAFO, PESTEL, segmentación, estrategia",
    prompts: [
      {
        id: "mkt-dafo",
        title: "DAFO + CAME de un caso",
        use: "Casos prácticos de estrategia",
        text: `Actúa como consultor de marketing estratégico y profesor universitario.
Contexto: caso práctico sobre [empresa/sector]:
"""
[pega aquí el caso]
"""
Tarea: elabora un DAFO y, a partir de él, un CAME (corregir, afrontar, mantener, explotar).
Restricciones: cada punto debe salir del caso; marca con (supuesto) lo que no esté en el texto; máximo 4 puntos por cuadrante.
Formato: tabla 2×2 para el DAFO y tabla para el CAME enlazando cada acción con el punto del DAFO que resuelve.
Verificación: indica qué 2 acciones priorizarías y con qué indicador (KPI) medirías el éxito.`,
      },
      {
        id: "mkt-pestel",
        title: "PESTEL para un mercado",
        use: "Análisis del entorno",
        text: `Actúa como analista de mercados.
Contexto: [empresa] quiere lanzar [producto] en [país/región].
Tarea: haz un análisis PESTEL con impacto para la empresa.
Restricciones: separa hechos verificables de tendencias; no inventes cifras: si das un dato, di de qué fuente oficial debería obtenerse.
Formato: tabla «Factor | Tendencia | Impacto (+/−) | Intensidad 1-5 | Implicación para la empresa».
Verificación: termina con los 3 factores más críticos y por qué.`,
      },
      {
        id: "mkt-segmentacion",
        title: "Segmentación y buyer persona",
        use: "Público objetivo y posicionamiento",
        text: `Actúa como profesor de Marketing.
Contexto: producto: [descripción]. Precio aproximado: [precio]. Canal: [canal].
Tarea: propone 3 segmentos con criterios (demográficos, psicográficos, conductuales), elige el segmento objetivo y crea un buyer persona.
Restricciones: justifica la elección con atractivo del segmento y capacidad de la empresa.
Formato: tabla de segmentos, ficha del buyer persona y una frase de posicionamiento («Para [segmento] que [necesidad], [marca] es [categoría] que [beneficio] porque [razón]»).
Verificación: dime qué dato de mercado tendría que comprobar para validar el segmento.`,
      },
    ],
  },
];

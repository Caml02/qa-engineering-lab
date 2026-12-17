import type { PracticeQuestion } from "./practice";

/**
 * Questions that only appear in the level check, so the exam is not just the practice questions
 * again. Written for this lab on the ISTQB Foundation Level syllabus (v4.0): they are not official
 * ISTQB exam questions.
 */
export const examOnlyQuestions: PracticeQuestion[] = [
  // Chapter 1
  {
    id: "e1-debugging",
    chapter: 1,
    prompt: {
      en: "What is the difference between testing and debugging?",
      es: "¿Cuál es la diferencia entre probar y depurar?",
    },
    options: [
      {
        en: "Testing can show failures caused by defects; debugging finds, analyses and removes their cause.",
        es: "Probar puede mostrar fallas causadas por defectos; depurar encuentra, analiza y elimina su causa.",
      },
      { en: "They are two names for the same activity.", es: "Son dos nombres para la misma actividad." },
      {
        en: "Testing removes defects and debugging reports them.",
        es: "Probar elimina defectos y depurar los reporta.",
      },
      { en: "Only testers may debug.", es: "Solo los testers pueden depurar." },
    ],
    answer: 0,
    explanation: {
      en: "Testing triggers failures (or finds defects directly, in static testing). Debugging is the developer's work of finding the defect behind a failure and fixing it; then confirmation testing checks the fix.",
      es: "Probar provoca fallas (o encuentra defectos directamente, en pruebas estáticas). Depurar es el trabajo del desarrollador de encontrar el defecto detrás de una falla y corregirlo; luego la prueba de confirmación revisa la corrección.",
    },
  },
  {
    id: "e1-clustering",
    chapter: 1,
    prompt: {
      en: "Most of the defects in the last release came from the payment module. Which testing principle does this match?",
      es: "La mayoría de los defectos de la última versión vinieron del módulo de pagos. ¿Con qué principio de pruebas coincide esto?",
    },
    options: [
      { en: "Defects cluster together.", es: "Los defectos se agrupan." },
      { en: "Early testing saves time and money.", es: "Probar temprano ahorra tiempo y dinero." },
      { en: "Testing is context dependent.", es: "Las pruebas dependen del contexto." },
      { en: "Absence-of-defects fallacy.", es: "La falacia de la ausencia de defectos." },
    ],
    answer: 0,
    explanation: {
      en: "A small number of components usually hold most of the defects. Knowing where they cluster helps decide where to test more.",
      es: "Unos pocos componentes suelen tener la mayoría de los defectos. Saber dónde se agrupan ayuda a decidir dónde probar más.",
    },
  },
  {
    id: "e1-qa-qc",
    chapter: 1,
    prompt: {
      en: "How is quality assurance different from testing?",
      es: "¿En qué se diferencia el aseguramiento de la calidad de las pruebas?",
    },
    options: [
      {
        en: "Quality assurance improves the process; testing is quality control that checks the product.",
        es: "El aseguramiento de la calidad mejora el proceso; las pruebas son control de calidad que revisa el producto.",
      },
      {
        en: "Testing improves the process; quality assurance checks the product.",
        es: "Las pruebas mejoran el proceso; el aseguramiento de la calidad revisa el producto.",
      },
      { en: "Quality assurance is only done after release.", es: "El aseguramiento de la calidad solo se hace después del lanzamiento." },
      { en: "They mean exactly the same thing.", es: "Significan exactamente lo mismo." },
    ],
    answer: 0,
    explanation: {
      en: "Quality assurance is process-oriented and preventive: a good process gives a good product. Testing is a main form of quality control, which is product-oriented and corrective.",
      es: "El aseguramiento de la calidad se enfoca en el proceso y es preventivo: un buen proceso da un buen producto. Las pruebas son una forma principal de control de calidad, que se enfoca en el producto y es correctivo.",
    },
  },
  // Chapter 2
  {
    id: "e2-acceptance",
    chapter: 2,
    prompt: {
      en: "Shop staff try the new returns process with real orders before it goes live, to confirm it fits their daily work. Which test level is this?",
      es: "El personal de la tienda prueba el nuevo proceso de devoluciones con pedidos reales antes de lanzarlo, para confirmar que sirve en su trabajo diario. ¿Qué nivel de prueba es?",
    },
    options: [
      { en: "Acceptance testing", es: "Prueba de aceptación" },
      { en: "Component testing", es: "Prueba de componentes" },
      { en: "Component integration testing", es: "Prueba de integración de componentes" },
      { en: "System integration testing", es: "Prueba de integración de sistemas" },
    ],
    answer: 0,
    explanation: {
      en: "Acceptance testing checks that the system is ready to use and meets the users' needs, often done by the users themselves (user acceptance testing).",
      es: "La prueba de aceptación revisa que el sistema esté listo para usarse y cubra las necesidades de los usuarios, muchas veces hecha por ellos mismos (prueba de aceptación de usuario).",
    },
  },
  {
    id: "e2-confirmation",
    chapter: 2,
    prompt: {
      en: "A developer fixes a defect in the coupon code. Which testing checks that this defect is really fixed?",
      es: "Un desarrollador corrige un defecto en el código de cupones. ¿Qué prueba revisa que ese defecto de verdad quedó corregido?",
    },
    options: [
      { en: "Confirmation testing", es: "Prueba de confirmación" },
      { en: "Regression testing", es: "Prueba de regresión" },
      { en: "Static testing", es: "Prueba estática" },
      { en: "Performance testing", es: "Prueba de rendimiento" },
    ],
    answer: 0,
    explanation: {
      en: "Confirmation testing reruns the tests that failed because of the defect. Regression testing then checks that the change broke nothing else.",
      es: "La prueba de confirmación vuelve a correr las pruebas que fallaron por el defecto. Después, la prueba de regresión revisa que el cambio no rompiera nada más.",
    },
  },
  {
    id: "e2-white-box",
    chapter: 2,
    prompt: {
      en: "Measuring which lines of code the tests ran is part of which test type?",
      es: "Medir qué líneas de código ejecutaron las pruebas es parte de ¿qué tipo de prueba?",
    },
    options: [
      { en: "White-box testing", es: "Prueba de caja blanca" },
      { en: "Black-box testing", es: "Prueba de caja negra" },
      { en: "Usability testing", es: "Prueba de usabilidad" },
      { en: "Maintenance testing", es: "Prueba de mantenimiento" },
    ],
    answer: 0,
    explanation: {
      en: "White-box testing is based on the internal structure of the code, and code coverage measures how much of that structure the tests exercised. Black-box testing is based on the specification.",
      es: "La prueba de caja blanca se basa en la estructura interna del código, y la cobertura de código mide cuánto de esa estructura ejercitaron las pruebas. La de caja negra se basa en la especificación.",
    },
  },
  {
    id: "e2-tdd",
    chapter: 2,
    prompt: {
      en: "In test-driven development (TDD), what comes first?",
      es: "En el desarrollo guiado por pruebas (TDD), ¿qué va primero?",
    },
    options: [
      { en: "A test that fails, before the code exists.", es: "Una prueba que falla, antes de que exista el código." },
      { en: "The finished code, then its tests.", es: "El código terminado, y después sus pruebas." },
      { en: "A manual test plan signed by the client.", es: "Un plan de pruebas manual firmado por el cliente." },
      { en: "A performance test of the whole system.", es: "Una prueba de rendimiento de todo el sistema." },
    ],
    answer: 0,
    explanation: {
      en: "TDD repeats a short cycle: write a failing test, write just enough code to pass it, then refactor. The tests guide the design.",
      es: "TDD repite un ciclo corto: escribir una prueba que falla, escribir el código justo para que pase y luego refactorizar. Las pruebas guían el diseño.",
    },
  },
  // Chapter 3
  {
    id: "e3-review-leader",
    chapter: 3,
    prompt: {
      en: "In a formal review, who takes overall responsibility for it, such as deciding who takes part and when it happens?",
      es: "En una revisión formal, ¿quién tiene la responsabilidad general de ella, como decidir quién participa y cuándo se hace?",
    },
    options: [
      { en: "The review leader", es: "El líder de la revisión" },
      { en: "The author", es: "El autor" },
      { en: "The scribe", es: "El escriba" },
      { en: "A reviewer", es: "Un revisor" },
    ],
    answer: 0,
    explanation: {
      en: "The review leader organises the review. The author wrote the work product, the scribe records anomalies and decisions, and reviewers look for anomalies.",
      es: "El líder de la revisión la organiza. El autor escribió el producto de trabajo, el escriba registra anomalías y decisiones, y los revisores buscan anomalías.",
    },
  },
  {
    id: "e3-early-feedback",
    chapter: 3,
    prompt: {
      en: "Why is it worth reviewing requirements with users early?",
      es: "¿Por qué vale la pena revisar los requisitos con los usuarios desde temprano?",
    },
    options: [
      {
        en: "Misunderstandings are found before they are built, when they are cheaper to fix.",
        es: "Los malentendidos se encuentran antes de construirlos, cuando corregirlos cuesta menos.",
      },
      { en: "It replaces system testing.", es: "Reemplaza la prueba de sistema." },
      { en: "It proves the requirements are complete.", es: "Demuestra que los requisitos están completos." },
      { en: "It lets developers skip unit tests.", es: "Permite que los desarrolladores no hagan pruebas unitarias." },
    ],
    answer: 0,
    explanation: {
      en: "Early, frequent feedback from stakeholders keeps the team building the right thing. A defect found in a requirement costs far less than the same defect found after release.",
      es: "La retroalimentación temprana y frecuente de los interesados mantiene al equipo construyendo lo correcto. Un defecto encontrado en un requisito cuesta mucho menos que el mismo defecto encontrado después del lanzamiento.",
    },
  },
  // Chapter 4
  {
    id: "e4-statement-coverage",
    chapter: 4,
    prompt: {
      en: "Code: shipping = 5; if (total > 50) { shipping = 0; } What is the fewest number of tests that gives 100% statement coverage?",
      es: "Código: shipping = 5; if (total > 50) { shipping = 0; } ¿Cuál es el menor número de pruebas que da 100% de cobertura de sentencias?",
    },
    options: [
      { en: "1", es: "1" },
      { en: "2", es: "2" },
      { en: "3", es: "3" },
      { en: "4", es: "4" },
    ],
    answer: 0,
    explanation: {
      en: "One test with a total over 50 runs every statement. Branch coverage needs 2, because the false outcome of the if (total of 50 or less) is a branch of its own.",
      es: "Una prueba con un total mayor a 50 ejecuta todas las sentencias. La cobertura de ramas necesita 2, porque el resultado falso del if (total de 50 o menos) es una rama aparte.",
    },
  },
  {
    id: "e4-error-guessing",
    chapter: 4,
    prompt: {
      en: "A tester tries an empty email, a 300-character name and emoji in the price field, based on bugs seen in similar forms. Which technique is this?",
      es: "Un tester prueba un correo vacío, un nombre de 300 caracteres y emojis en el campo de precio, según errores vistos en formularios parecidos. ¿Qué técnica es?",
    },
    options: [
      { en: "Error guessing", es: "Predicción de errores" },
      { en: "Boundary value analysis", es: "Análisis de valores límite" },
      { en: "Decision table testing", es: "Prueba con tabla de decisión" },
      { en: "Statement testing", es: "Prueba de sentencias" },
    ],
    answer: 0,
    explanation: {
      en: "Error guessing is an experience-based technique: the tester predicts mistakes, defects and failures from knowledge of how similar software has failed before.",
      es: "La predicción de errores es una técnica basada en la experiencia: el tester anticipa equivocaciones, defectos y fallas por lo que sabe de cómo ha fallado software parecido.",
    },
  },
  {
    id: "e4-given-when-then",
    chapter: 4,
    prompt: {
      en: "Which format is commonly used to write acceptance criteria as scenarios?",
      es: "¿Qué formato se usa comúnmente para escribir criterios de aceptación como escenarios?",
    },
    options: [
      { en: "Given / When / Then", es: "Dado / Cuando / Entonces (Given / When / Then)" },
      { en: "Plan / Do / Check / Act", es: "Planear / Hacer / Verificar / Actuar" },
      { en: "Error / Defect / Failure", es: "Error / Defecto / Falla" },
      { en: "Entry / Exit / Suspend", es: "Entrada / Salida / Suspensión" },
    ],
    answer: 0,
    explanation: {
      en: "Scenario-oriented acceptance criteria use Given (the starting state), When (the action) and Then (the expected result), the format used in behaviour-driven development.",
      es: "Los criterios de aceptación orientados a escenarios usan Dado (el estado inicial), Cuando (la acción) y Entonces (el resultado esperado), el formato del desarrollo guiado por comportamiento (BDD).",
    },
  },
  {
    id: "e4-checklist",
    chapter: 4,
    prompt: {
      en: "Which technique works from a list of items to check, often built from experience, such as “every field has a visible label”?",
      es: "¿Qué técnica trabaja con una lista de puntos a revisar, muchas veces armada con la experiencia, como “cada campo tiene una etiqueta visible”?",
    },
    options: [
      { en: "Checklist-based testing", es: "Prueba basada en listas de verificación" },
      { en: "Equivalence partitioning", es: "Partición de equivalencia" },
      { en: "State transition testing", es: "Prueba de transición de estados" },
      { en: "Branch testing", es: "Prueba de ramas" },
    ],
    answer: 0,
    explanation: {
      en: "Checklist-based testing is experience-based: the checklist items come from experience of what matters to users or of why software fails.",
      es: "La prueba basada en listas de verificación se basa en la experiencia: los puntos de la lista salen de saber qué le importa a los usuarios o por qué falla el software.",
    },
  },
  {
    id: "e4-atdd",
    chapter: 4,
    prompt: {
      en: "In acceptance test-driven development (ATDD), when are the acceptance tests written?",
      es: "En el desarrollo guiado por pruebas de aceptación (ATDD), ¿cuándo se escriben las pruebas de aceptación?",
    },
    options: [
      {
        en: "Before the feature is built, from its acceptance criteria.",
        es: "Antes de construir la funcionalidad, a partir de sus criterios de aceptación.",
      },
      { en: "After release, from the defects users report.", es: "Después del lanzamiento, con los defectos que reportan los usuarios." },
      { en: "Only when the build fails.", es: "Solo cuando falla la compilación." },
      { en: "During the final review meeting.", es: "Durante la reunión final de revisión." },
    ],
    answer: 0,
    explanation: {
      en: "ATDD is test-first: the team writes the tests from the acceptance criteria together, then builds the feature to pass them.",
      es: "ATDD es primero la prueba: el equipo escribe las pruebas juntos a partir de los criterios de aceptación y luego construye la funcionalidad para que pasen.",
    },
  },
  // Chapter 5
  {
    id: "e5-entry-criteria",
    chapter: 5,
    prompt: {
      en: "Before system testing starts, the team requires a stable build in the test environment and test data ready. What are these?",
      es: "Antes de empezar la prueba de sistema, el equipo exige una versión estable en el ambiente de pruebas y datos de prueba listos. ¿Qué son estos?",
    },
    options: [
      { en: "Entry criteria", es: "Criterios de entrada" },
      { en: "Exit criteria", es: "Criterios de salida" },
      { en: "Test cases", es: "Casos de prueba" },
      { en: "Defect reports", es: "Reportes de defectos" },
    ],
    answer: 0,
    explanation: {
      en: "Entry criteria are the preconditions for starting an activity. Exit criteria say when it can be called done.",
      es: "Los criterios de entrada son las condiciones para empezar una actividad. Los de salida dicen cuándo se puede dar por terminada.",
    },
  },
  {
    id: "e5-project-risk",
    chapter: 5,
    prompt: {
      en: "Which of these is a project risk rather than a product risk?",
      es: "¿Cuál de estos es un riesgo del proyecto y no del producto?",
    },
    options: [
      { en: "A key tester may leave in the middle of the release.", es: "Un tester clave podría irse a mitad de la versión." },
      { en: "The checkout may charge the wrong total.", es: "El pago podría cobrar un total equivocado." },
      { en: "Pages may load too slowly for shoppers.", es: "Las páginas podrían cargar demasiado lento para los clientes." },
      { en: "A locked account may still be able to sign in.", es: "Una cuenta bloqueada podría seguir pudiendo entrar." },
    ],
    answer: 0,
    explanation: {
      en: "Project risks affect the management and control of the project, such as staff, schedule and budget. Product risks are about the quality of the software itself.",
      es: "Los riesgos del proyecto afectan la gestión y el control del proyecto, como el personal, los tiempos y el presupuesto. Los del producto son sobre la calidad del software mismo.",
    },
  },
  {
    id: "e5-three-point",
    chapter: 5,
    prompt: {
      en: "Testing a release will take 4 days at best, 6 most likely and 14 at worst. With three-point estimation, E = (a + 4m + b) / 6, what is the estimate?",
      es: "Probar una versión tomará 4 días en el mejor caso, 6 lo más probable y 14 en el peor. Con estimación de tres puntos, E = (a + 4m + b) / 6, ¿cuál es el estimado?",
    },
    options: [
      { en: "6 days", es: "6 días" },
      { en: "7 days", es: "7 días" },
      { en: "8 days", es: "8 días" },
      { en: "14 days", es: "14 días" },
    ],
    answer: 1,
    explanation: {
      en: "(4 + 4 × 6 + 14) / 6 = 42 / 6 = 7 days. The most likely value weighs four times as much as the best and worst cases.",
      es: "(4 + 4 × 6 + 14) / 6 = 42 / 6 = 7 días. El valor más probable pesa cuatro veces más que el mejor y el peor caso.",
    },
  },
  {
    id: "e5-configuration",
    chapter: 5,
    prompt: {
      en: "Why does testing need configuration management?",
      es: "¿Por qué las pruebas necesitan gestión de la configuración?",
    },
    options: [
      {
        en: "So every result can be traced to the exact version of the software and test items it ran on.",
        es: "Para que cada resultado se pueda rastrear a la versión exacta del software y de los elementos de prueba con que se corrió.",
      },
      { en: "So tests run faster.", es: "Para que las pruebas corran más rápido." },
      { en: "So no defects reach production.", es: "Para que ningún defecto llegue a producción." },
      { en: "So testers do not need test plans.", es: "Para que los testers no necesiten planes de prueba." },
    ],
    answer: 0,
    explanation: {
      en: "Configuration management identifies and versions the test object and testware, so a failure can be reproduced on the same versions and results stay traceable.",
      es: "La gestión de la configuración identifica y versiona el objeto de prueba y el material de prueba, así una falla se puede reproducir en las mismas versiones y los resultados se pueden rastrear.",
    },
  },
  // Chapter 6
  {
    id: "e6-ci",
    chapter: 6,
    prompt: {
      en: "In a continuous integration pipeline like this lab's, what happens on every push?",
      es: "En un flujo de integración continua como el de este laboratorio, ¿qué pasa con cada push?",
    },
    options: [
      {
        en: "The code is built and the automated tests run, giving quick feedback.",
        es: "Se compila el código y corren las pruebas automatizadas, lo que da retroalimentación rápida.",
      },
      { en: "A tester runs every test by hand.", es: "Un tester corre cada prueba a mano." },
      { en: "The release goes to users without checks.", es: "La versión llega a los usuarios sin revisiones." },
      { en: "Only the documentation is checked.", es: "Solo se revisa la documentación." },
    ],
    answer: 0,
    explanation: {
      en: "DevOps and CI tools automate the build and the tests on each change, so problems show up minutes after they are introduced.",
      es: "Las herramientas de DevOps e integración continua automatizan la compilación y las pruebas en cada cambio, así los problemas aparecen minutos después de introducirse.",
    },
  },
  {
    id: "e6-expectations",
    chapter: 6,
    prompt: {
      en: "A manager expects a new test tool to find every defect on its own. Which risk of test automation is this?",
      es: "Un gerente espera que una nueva herramienta de pruebas encuentre todos los defectos por sí sola. ¿Qué riesgo de la automatización es este?",
    },
    options: [
      { en: "Unrealistic expectations about what the tool can do", es: "Expectativas poco realistas sobre lo que puede hacer la herramienta" },
      { en: "Depending too much on one vendor", es: "Depender demasiado de un proveedor" },
      { en: "The tool not running on the team's platform", es: "Que la herramienta no funcione en la plataforma del equipo" },
      { en: "Tests that take too long to run", es: "Pruebas que tardan demasiado en correr" },
    ],
    answer: 0,
    explanation: {
      en: "A tool only checks what someone designed it to check. Expecting it to find everything, or to need no upkeep, is one of the main risks the syllabus lists.",
      es: "Una herramienta solo revisa lo que alguien diseñó que revisara. Esperar que encuentre todo, o que no necesite mantenimiento, es uno de los riesgos principales que menciona el temario.",
    },
  },
];

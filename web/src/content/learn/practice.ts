import type { Text } from "@/lib/i18n";
import type { QuizQuestion } from "./quiz";

/**
 * Practice questions for the ISTQB Certified Tester Foundation Level, grouped by the six chapters
 * of its syllabus (v4.0). Written for this lab: they are not official ISTQB exam questions.
 */
export type Chapter = { id: number; title: Text };
export type PracticeQuestion = QuizQuestion & { chapter: number };

export const chapters: Chapter[] = [
  { id: 1, title: { en: "Fundamentals of testing", es: "Fundamentos de las pruebas" } },
  { id: 2, title: { en: "Testing through the life cycle", es: "Pruebas en el ciclo de vida" } },
  { id: 3, title: { en: "Static testing", es: "Pruebas estáticas" } },
  { id: 4, title: { en: "Test analysis and design", es: "Análisis y diseño de pruebas" } },
  { id: 5, title: { en: "Managing the test activities", es: "Gestión de las actividades de prueba" } },
  { id: 6, title: { en: "Test tools", es: "Herramientas de prueba" } },
];

export const practiceQuestions: PracticeQuestion[] = [
  // Chapter 1
  {
    id: "c1-objective",
    chapter: 1,
    prompt: { en: "Which of these is an objective of testing?", es: "¿Cuál de estos es un objetivo de las pruebas?" },
    options: [
      { en: "Prove that the software has no defects.", es: "Demostrar que el software no tiene defectos." },
      {
        en: "Find defects and reduce the risk of failures in use.",
        es: "Encontrar defectos y reducir el riesgo de fallas en uso.",
      },
      { en: "Fix the defects that are found.", es: "Corregir los defectos que se encuentran." },
      { en: "Replace reviews of the code.", es: "Reemplazar las revisiones del código." },
    ],
    answer: 1,
    explanation: {
      en: "Testing can show that defects are present, never that there are none. Fixing them is debugging, a separate activity, and reviews find other kinds of defects.",
      es: "Las pruebas pueden mostrar que hay defectos, nunca que no hay ninguno. Corregirlos es depuración, otra actividad, y las revisiones encuentran otros tipos de defectos.",
    },
  },
  {
    id: "c1-failure",
    chapter: 1,
    prompt: {
      en: "A developer misreads a requirement and writes a wrong discount formula. Later a shopper sees a wrong total. Which of these is the failure?",
      es: "Un desarrollador lee mal un requisito y escribe una fórmula de descuento equivocada. Después un cliente ve un total incorrecto. ¿Cuál de estos es la falla?",
    },
    options: [
      { en: "The developer misreading the requirement.", es: "Que el desarrollador leyera mal el requisito." },
      { en: "The wrong formula in the code.", es: "La fórmula equivocada en el código." },
      { en: "The wrong total the shopper sees.", es: "El total incorrecto que ve el cliente." },
      { en: "The requirement document.", es: "El documento de requisitos." },
    ],
    answer: 2,
    explanation: {
      en: "The misreading is the error (a human mistake), the wrong formula is the defect, and the wrong total seen while the software runs is the failure.",
      es: "Leer mal es el error (una equivocación humana), la fórmula equivocada es el defecto, y el total incorrecto que se ve al correr el software es la falla.",
    },
  },
  {
    id: "c1-exhaustive",
    chapter: 1,
    prompt: {
      en: "A form has 10 fields and each takes 100 valid values. What does the matching testing principle say?",
      es: "Un formulario tiene 10 campos y cada uno acepta 100 valores válidos. ¿Qué dice el principio de pruebas que aplica?",
    },
    options: [
      { en: "Test every combination before release.", es: "Probar todas las combinaciones antes de liberar." },
      {
        en: "Testing everything is impossible, so use risk and test techniques to choose what to test.",
        es: "Probar todo es imposible, así que usa el riesgo y las técnicas de prueba para elegir qué probar.",
      },
      { en: "Forms do not need testing.", es: "Los formularios no necesitan pruebas." },
      { en: "Only automated tests can cover it.", es: "Solo las pruebas automatizadas pueden cubrirlo." },
    ],
    answer: 1,
    explanation: {
      en: "100 to the power of 10 combinations is far too many, even for automation. Exhaustive testing is impossible except in trivial cases, so testing is focused on what matters most.",
      es: "100 elevado a la 10 combinaciones son demasiadas, incluso para la automatización. Probar todo es imposible salvo en casos triviales, así que las pruebas se enfocan en lo que más importa.",
    },
  },
  {
    id: "c1-wear-out",
    chapter: 1,
    prompt: {
      en: "The same regression tests have run for months and no longer find new defects. Which principle explains this?",
      es: "Las mismas pruebas de regresión llevan meses corriendo y ya no encuentran defectos nuevos. ¿Qué principio lo explica?",
    },
    options: [
      { en: "Defects cluster together.", es: "Los defectos se agrupan." },
      { en: "Tests wear out.", es: "Las pruebas se desgastan." },
      { en: "Early testing saves time and money.", es: "Probar temprano ahorra tiempo y dinero." },
      { en: "Testing is context dependent.", es: "Las pruebas dependen del contexto." },
    ],
    answer: 1,
    explanation: {
      en: "Repeating the same tests mostly confirms what already works. To keep finding defects, tests and test data need to be changed or new ones written.",
      es: "Repetir las mismas pruebas sobre todo confirma lo que ya funciona. Para seguir encontrando defectos hay que cambiar las pruebas y sus datos, o escribir nuevas.",
    },
  },
  // Chapter 2
  {
    id: "c2-shift-left",
    chapter: 2,
    prompt: { en: "Which of these is an example of shift left?", es: "¿Cuál de estos es un ejemplo de shift left?" },
    options: [
      {
        en: "Reviewing the user stories before any code is written.",
        es: "Revisar las historias de usuario antes de escribir código.",
      },
      { en: "Running a load test the day before release.", es: "Correr una prueba de carga un día antes de liberar." },
      { en: "Monitoring the site after release.", es: "Monitorear el sitio después de liberar." },
      { en: "Adding more testers at the end of the project.", es: "Agregar más testers al final del proyecto." },
    ],
    answer: 0,
    explanation: {
      en: "Shift left means testing earlier in the life cycle. Reviewing requirements catches defects when they are cheapest to fix.",
      es: "Shift left significa probar más temprano en el ciclo de vida. Revisar los requisitos atrapa defectos cuando es más barato corregirlos.",
    },
  },
  {
    id: "c2-integration",
    chapter: 2,
    prompt: {
      en: "A test checks that the cart and the pricing service work together correctly. Which test level is it?",
      es: "Una prueba revisa que el carrito y el servicio de precios funcionen bien juntos. ¿Qué nivel de prueba es?",
    },
    options: [
      { en: "Component testing", es: "Prueba de componente" },
      { en: "Component integration testing", es: "Prueba de integración de componentes" },
      { en: "Acceptance testing", es: "Prueba de aceptación" },
      { en: "Static testing", es: "Prueba estática" },
    ],
    answer: 1,
    explanation: {
      en: "Component testing checks one part on its own. Checking how two parts talk to each other is component integration testing.",
      es: "La prueba de componente revisa una parte sola. Revisar cómo se comunican dos partes es prueba de integración de componentes.",
    },
  },
  {
    id: "c2-regression",
    chapter: 2,
    prompt: {
      en: "After a fix, the team runs the whole checkout suite to make sure nothing else broke. What type of testing is this?",
      es: "Después de una corrección, el equipo corre toda la suite de pago para asegurar que nada más se rompió. ¿Qué tipo de prueba es?",
    },
    options: [
      { en: "Confirmation testing", es: "Prueba de confirmación" },
      { en: "Regression testing", es: "Prueba de regresión" },
      { en: "Exploratory testing", es: "Prueba exploratoria" },
      { en: "Acceptance testing", es: "Prueba de aceptación" },
    ],
    answer: 1,
    explanation: {
      en: "Re-running the test that failed to check the fix is confirmation testing. Checking that the change broke nothing else is regression testing.",
      es: "Volver a correr la prueba que falló para revisar la corrección es prueba de confirmación. Revisar que el cambio no rompió nada más es prueba de regresión.",
    },
  },
  {
    id: "c2-non-functional",
    chapter: 2,
    prompt: {
      en: "Checking that the shop loads in under 2 seconds with 500 shoppers at once is which kind of testing?",
      es: "¿Qué tipo de prueba es revisar que la tienda cargue en menos de 2 segundos con 500 clientes a la vez?",
    },
    options: [
      { en: "Functional testing", es: "Prueba funcional" },
      { en: "Non-functional testing", es: "Prueba no funcional" },
      { en: "White-box testing", es: "Prueba de caja blanca" },
      { en: "Confirmation testing", es: "Prueba de confirmación" },
    ],
    answer: 1,
    explanation: {
      en: "Functional testing checks what the system does. How well it does it, like speed under load, is non-functional testing (here, performance).",
      es: "La prueba funcional revisa qué hace el sistema. Qué tan bien lo hace, como la velocidad bajo carga, es prueba no funcional (aquí, rendimiento).",
    },
  },
  // Chapter 3
  {
    id: "c3-static",
    chapter: 3,
    prompt: { en: "Which of these is static testing?", es: "¿Cuál de estas es una prueba estática?" },
    options: [
      { en: "Running the end-to-end suite.", es: "Correr la suite end-to-end." },
      {
        en: "Reviewing a user story before it is built.",
        es: "Revisar una historia de usuario antes de construirla.",
      },
      { en: "A load test against the site.", es: "Una prueba de carga contra el sitio." },
      { en: "An exploratory session in the shop.", es: "Una sesión exploratoria en la tienda." },
    ],
    answer: 1,
    explanation: {
      en: "Static testing examines work products without running them: reviews and static analysis. The other three all run the software.",
      es: "La prueba estática examina productos de trabajo sin ejecutarlos: revisiones y análisis estático. Las otras tres ejecutan el software.",
    },
  },
  {
    id: "c3-benefit",
    chapter: 3,
    prompt: {
      en: "What can static testing find that dynamic testing cannot?",
      es: "¿Qué puede encontrar la prueba estática que la dinámica no?",
    },
    options: [
      { en: "Slow pages under load.", es: "Páginas lentas bajo carga." },
      { en: "A crash when the user clicks Pay.", es: "Un error al hacer clic en Pagar." },
      {
        en: "A contradiction in a requirements document, before any code exists.",
        es: "Una contradicción en un documento de requisitos, antes de que exista código.",
      },
      { en: "A failure on one browser only.", es: "Una falla en un solo navegador." },
    ],
    answer: 2,
    explanation: {
      en: "Dynamic testing needs software that runs. Static testing can be used on documents like requirements, so it finds their defects early.",
      es: "La prueba dinámica necesita software que corra. La prueba estática se puede usar en documentos como los requisitos, así que encuentra sus defectos temprano.",
    },
  },
  {
    id: "c3-inspection",
    chapter: 3,
    prompt: {
      en: "Which review type is the most formal, follows a defined process with roles and collects metrics?",
      es: "¿Qué tipo de revisión es el más formal, sigue un proceso definido con roles y recoge métricas?",
    },
    options: [
      { en: "Informal review", es: "Revisión informal" },
      { en: "Walkthrough", es: "Walkthrough (recorrido)" },
      { en: "Technical review", es: "Revisión técnica" },
      { en: "Inspection", es: "Inspección" },
    ],
    answer: 3,
    explanation: {
      en: "Inspections are the most formal review type: a full process, defined roles, entry and exit criteria, and metrics to improve the process.",
      es: "Las inspecciones son el tipo de revisión más formal: un proceso completo, roles definidos, criterios de entrada y salida, y métricas para mejorar el proceso.",
    },
  },
  {
    id: "c3-scribe",
    chapter: 3,
    prompt: {
      en: "In a review meeting, who records the anomalies found and the decisions made?",
      es: "En una reunión de revisión, ¿quién registra las anomalías encontradas y las decisiones tomadas?",
    },
    options: [
      { en: "The author", es: "El autor" },
      { en: "The scribe (recorder)", es: "El escriba (registrador)" },
      { en: "The manager", es: "El gerente" },
      { en: "The customer", es: "El cliente" },
    ],
    answer: 1,
    explanation: {
      en: "The scribe collects anomalies and records decisions. The moderator runs the meeting, the author owns the work product and reviewers look for anomalies.",
      es: "El escriba reúne las anomalías y registra las decisiones. El moderador dirige la reunión, el autor es dueño del producto de trabajo y los revisores buscan anomalías.",
    },
  },
  // Chapter 4
  {
    id: "c4-partitions",
    chapter: 4,
    prompt: {
      en: "A quantity field accepts whole numbers from 1 to 10. With equivalence partitioning, what is the fewest values that cover every partition?",
      es: "Un campo de cantidad acepta números enteros del 1 al 10. Con particiones de equivalencia, ¿cuál es el mínimo de valores que cubre todas las particiones?",
    },
    options: [
      { en: "1", es: "1" },
      { en: "2", es: "2" },
      { en: "3", es: "3" },
      { en: "10", es: "10" },
    ],
    answer: 2,
    explanation: {
      en: "There are three partitions: below 1 (invalid), 1 to 10 (valid) and above 10 (invalid). One value from each covers them all, for example 0, 5 and 11.",
      es: "Hay tres particiones: menos de 1 (inválida), de 1 a 10 (válida) y más de 10 (inválida). Un valor de cada una las cubre todas, por ejemplo 0, 5 y 11.",
    },
  },
  {
    id: "c4-boundaries",
    chapter: 4,
    prompt: {
      en: "The same field accepts 1 to 10. Which values does two-value boundary value analysis test?",
      es: "El mismo campo acepta del 1 al 10. ¿Qué valores prueba el análisis de valores límite de dos valores?",
    },
    options: [
      { en: "1 and 10", es: "1 y 10" },
      { en: "0, 1, 10 and 11", es: "0, 1, 10 y 11" },
      { en: "0, 1, 2, 9, 10 and 11", es: "0, 1, 2, 9, 10 y 11" },
      { en: "5", es: "5" },
    ],
    answer: 1,
    explanation: {
      en: "Two-value analysis tests each boundary and its closest neighbor in the next partition: 0 and 1, 10 and 11. Adding 2 and 9 is the three-value version.",
      es: "El análisis de dos valores prueba cada límite y su vecino más cercano en la siguiente partición: 0 y 1, 10 y 11. Agregar 2 y 9 es la versión de tres valores.",
    },
  },
  {
    id: "c4-decision-table",
    chapter: 4,
    prompt: {
      en: "Shipping is free if the order is over $50 or the shopper is a member. How many rules does a full decision table have for these two conditions?",
      es: "El envío es gratis si el pedido pasa de $50 o el cliente es miembro. ¿Cuántas reglas tiene una tabla de decisión completa con estas dos condiciones?",
    },
    options: [
      { en: "2", es: "2" },
      { en: "3", es: "3" },
      { en: "4", es: "4" },
      { en: "8", es: "8" },
    ],
    answer: 2,
    explanation: {
      en: "Two yes-or-no conditions give 2 × 2 = 4 combinations. Free shipping applies in three of them.",
      es: "Dos condiciones de sí o no dan 2 × 2 = 4 combinaciones. El envío gratis aplica en tres de ellas.",
    },
  },
  {
    id: "c4-state-transition",
    chapter: 4,
    prompt: {
      en: "Lab Shop's sign-in locks after three wrong passwords in a row. Which technique fits best to design tests for it?",
      es: "El inicio de sesión de Lab Shop se bloquea tras tres contraseñas incorrectas seguidas. ¿Qué técnica encaja mejor para diseñar sus pruebas?",
    },
    options: [
      { en: "State transition testing", es: "Prueba de transición de estados" },
      { en: "Equivalence partitioning", es: "Particiones de equivalencia" },
      { en: "Statement testing", es: "Prueba de sentencias" },
      { en: "Error guessing", es: "Adivinación de errores" },
    ],
    answer: 0,
    explanation: {
      en: "The sign-in moves between states (signed out, one wrong try, two, locked) on events. State transition testing covers those states and moves. The lab's lockout test does exactly that.",
      es: "El inicio de sesión pasa entre estados (sin sesión, un intento fallido, dos, bloqueado) según eventos. La prueba de transición de estados cubre esos estados y cambios. La prueba de bloqueo del laboratorio hace justo eso.",
    },
  },
  {
    id: "c4-exploratory",
    chapter: 4,
    prompt: {
      en: "Which describes exploratory testing best?",
      es: "¿Qué describe mejor la prueba exploratoria?",
    },
    options: [
      {
        en: "Running scripted tests written in advance.",
        es: "Correr pruebas con guion escritas de antemano.",
      },
      {
        en: "Designing, running and learning at the same time, often guided by a charter.",
        es: "Diseñar, ejecutar y aprender al mismo tiempo, a menudo guiado por un charter.",
      },
      { en: "Clicking at random with no goal.", es: "Hacer clic al azar sin un objetivo." },
      { en: "Reviewing code without running it.", es: "Revisar código sin ejecutarlo." },
    ],
    answer: 1,
    explanation: {
      en: "Exploratory testing is structured: a charter gives the goal and a time box, and what you learn shapes the next test. It is experience-based, not random.",
      es: "La prueba exploratoria tiene estructura: un charter da el objetivo y un tiempo límite, y lo que aprendes define la siguiente prueba. Se basa en experiencia, no es al azar.",
    },
  },
  // Chapter 5
  {
    id: "c5-exit",
    chapter: 5,
    prompt: {
      en: "“All high-priority tests pass and no critical defects are open.” What is this?",
      es: "“Todas las pruebas de alta prioridad pasan y no hay defectos críticos abiertos.” ¿Qué es esto?",
    },
    options: [
      { en: "Entry criteria", es: "Criterios de entrada" },
      { en: "Exit criteria", es: "Criterios de salida" },
      { en: "A test case", es: "Un caso de prueba" },
      { en: "A test charter", es: "Un charter de prueba" },
    ],
    answer: 1,
    explanation: {
      en: "Exit criteria (or a definition of done) say when an activity can be called finished. Entry criteria say when it can start.",
      es: "Los criterios de salida (o definición de hecho) dicen cuándo una actividad se da por terminada. Los de entrada dicen cuándo puede empezar.",
    },
  },
  {
    id: "c5-risk",
    chapter: 5,
    prompt: { en: "What sets the level of a risk?", es: "¿Qué define el nivel de un riesgo?" },
    options: [
      { en: "Likelihood and impact", es: "Probabilidad e impacto" },
      { en: "The number of testers", es: "La cantidad de testers" },
      { en: "The number of test cases", es: "La cantidad de casos de prueba" },
      { en: "The programming language", es: "El lenguaje de programación" },
    ],
    answer: 0,
    explanation: {
      en: "Risk level combines how likely the problem is and how bad it would be. High-risk areas get tested first and most.",
      es: "El nivel de riesgo combina qué tan probable es el problema y qué tan grave sería. Las áreas de alto riesgo se prueban primero y más.",
    },
  },
  {
    id: "c5-pyramid",
    chapter: 5,
    prompt: {
      en: "In the test pyramid, which tests should there be the most of?",
      es: "En la pirámide de pruebas, ¿de qué pruebas debería haber más?",
    },
    options: [
      { en: "End-to-end tests through the user interface", es: "Pruebas end-to-end por la interfaz" },
      { en: "Manual acceptance tests", es: "Pruebas manuales de aceptación" },
      { en: "Unit (component) tests", es: "Pruebas unitarias (de componente)" },
      { en: "Load tests", es: "Pruebas de carga" },
    ],
    answer: 2,
    explanation: {
      en: "Unit tests are fast and cheap, so they form the wide base. End-to-end tests are slower and more fragile, so there are fewer at the top. This lab has 100+ unit tests and a smaller e2e suite.",
      es: "Las pruebas unitarias son rápidas y baratas, por eso forman la base ancha. Las end-to-end son más lentas y frágiles, así que hay menos arriba. Este laboratorio tiene más de 100 pruebas unitarias y una suite e2e más chica.",
    },
  },
  {
    id: "c5-defect-report",
    chapter: 5,
    prompt: {
      en: "What makes a defect report most useful to a developer?",
      es: "¿Qué hace más útil un reporte de defecto para un desarrollador?",
    },
    options: [
      { en: "A strong title in capital letters.", es: "Un título fuerte en mayúsculas." },
      {
        en: "Steps to reproduce, the expected result and the actual result.",
        es: "Pasos para reproducirlo, el resultado esperado y el resultado real.",
      },
      { en: "Who caused the defect.", es: "Quién causó el defecto." },
      { en: "The tester's opinion of the feature.", es: "La opinión del tester sobre la funcionalidad." },
    ],
    answer: 1,
    explanation: {
      en: "A developer needs to see the failure for themselves. Clear steps, expected and actual results, plus evidence like a screenshot or trace, make that possible.",
      es: "Un desarrollador necesita ver la falla por sí mismo. Pasos claros, resultado esperado y real, más evidencia como una captura o un trace, lo hacen posible.",
    },
  },
  // Chapter 6
  {
    id: "c6-benefit",
    chapter: 6,
    prompt: { en: "Which is a real benefit of test automation?", es: "¿Cuál es un beneficio real de automatizar pruebas?" },
    options: [
      { en: "It removes the need for testers.", es: "Elimina la necesidad de testers." },
      {
        en: "Repeated runs, like regression tests, are faster and more consistent.",
        es: "Las corridas repetidas, como las de regresión, son más rápidas y consistentes.",
      },
      { en: "It finds every defect.", es: "Encuentra todos los defectos." },
      { en: "It needs no maintenance.", es: "No necesita mantenimiento." },
    ],
    answer: 1,
    explanation: {
      en: "Automation shines at repetition: same steps, same checks, every push. It still needs people to design tests, keep them working and explore what scripts do not cover.",
      es: "La automatización destaca en la repetición: mismos pasos, mismas revisiones, en cada push. Aun así necesita personas que diseñen las pruebas, las mantengan funcionando y exploren lo que los scripts no cubren.",
    },
  },
  {
    id: "c6-risk",
    chapter: 6,
    prompt: { en: "Which is a risk of test automation?", es: "¿Cuál es un riesgo de automatizar pruebas?" },
    options: [
      { en: "Tests run too consistently.", es: "Las pruebas corren de forma demasiado consistente." },
      {
        en: "Expecting too much of the tool and underestimating the effort to maintain the scripts.",
        es: "Esperar demasiado de la herramienta y subestimar el esfuerzo de mantener los scripts.",
      },
      { en: "Reports are too detailed.", es: "Los reportes son demasiado detallados." },
      { en: "Tests can run at night.", es: "Las pruebas pueden correr de noche." },
    ],
    answer: 1,
    explanation: {
      en: "Unrealistic expectations and maintenance cost are classic automation risks. Scripts must change when the product changes, or they fail for the wrong reasons.",
      es: "Las expectativas poco realistas y el costo de mantenimiento son riesgos clásicos de la automatización. Los scripts deben cambiar cuando cambia el producto, o fallan por las razones equivocadas.",
    },
  },
  {
    id: "c6-categories",
    chapter: 6,
    prompt: {
      en: "In this lab, Playwright opens a browser, runs the steps and records the results. Which kind of tool is it mainly?",
      es: "En este laboratorio, Playwright abre un navegador, ejecuta los pasos y registra los resultados. ¿Qué tipo de herramienta es principalmente?",
    },
    options: [
      { en: "A test management tool", es: "Una herramienta de gestión de pruebas" },
      { en: "A static testing tool", es: "Una herramienta de prueba estática" },
      { en: "A test execution tool", es: "Una herramienta de ejecución de pruebas" },
      { en: "A collaboration tool", es: "Una herramienta de colaboración" },
    ],
    answer: 2,
    explanation: {
      en: "Tools that run tests and record their results are test execution tools. Linters are static testing tools, and tools that track test cases and defects are test management tools.",
      es: "Las herramientas que ejecutan pruebas y registran sus resultados son de ejecución de pruebas. Los linters son de prueba estática, y las que siguen casos de prueba y defectos son de gestión de pruebas.",
    },
  },
];

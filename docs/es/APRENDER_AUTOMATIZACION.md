# Aprende automatización de pruebas con este laboratorio

Una guía corta para leer una prueba de Playwright mientras corre, y para practicar para el examen ISTQB Foundation Level. La versión en inglés está en [docs/LEARN_AUTOMATION.md](../LEARN_AUTOMATION.md).

## 1. Lee la prueba antes de correrla

La página **Cómo funciona una prueba** del sitio (`/dashboard/how-it-works/`) recorre la prueba de inicio de sesión línea por línea, junto a lo que hace cada línea en pantalla. Una prueba unitaria revisa que cada línea que se muestra siga en los archivos reales, así que la página no se puede desfasar de la prueba.

Abre la prueba en paralelo:

- `tests/e2e/specs/shop.spec.ts`, el bloque `Lab Shop sign-in`: qué hace y qué revisa la prueba.
- `tests/e2e/pages/shop.ts`, `SignInPage`: el page object, donde viven los campos y acciones de la página.

## 2. Mírala correr y luego avánzala paso a paso

```bash
pnpm install
pnpm lab:run sign-in           # la corre en un navegador visible, más lento
pnpm lab:run sign-in --debug   # abre el Playwright Inspector, en pausa en la primera línea
```

En el Inspector, **Step over** ejecuta una acción a la vez. Antes de cada acción el navegador resalta el elemento que encontró el locator, así ves cómo `getByRole("link", { name: "Sign in" })` se convierte en un clic sobre ese enlace exacto.

## 3. Lee el trace

Cada corrida guarda un trace en `tests/e2e/theater-results/artifacts`. Ábrelo con:

```bash
pnpm --filter e2e exec playwright show-trace <ruta al trace.zip>
```

El trace muestra una línea de tiempo de las acciones, la página antes y después de cada una, las peticiones de red y la consola. Es el primer lugar donde buscar cuando una prueba falla.

## 4. Rómpela a propósito

Las fallas enseñan más que los éxitos. Prueba un cambio a la vez, corre la prueba, lee lo que reporta Playwright y luego deshaz el cambio con `git checkout -- tests/e2e`.

1. Cambia el título esperado de `"Sign in"` a `"Sign up"`. La aserción espera unos 5 segundos y falla mostrando el texto que encontró.
2. Cambia `toHaveURL(/\/demo\/$/)` para que espere `/demo/cart/`. La falla muestra la dirección que de verdad tenía la página.
3. Corre `pnpm lab:run lockout` y compara sus pasos con la prueba de inicio de sesión: el mismo page object, otra historia.

## 5. Graba tus propios pasos

Con el sitio servido en local (`pnpm --filter e2e exec node serve.mjs ../../web/out`, después de `pnpm --filter web build`), Playwright puede escribir código a partir de tus clics:

```bash
pnpm --filter e2e exec playwright codegen http://localhost:4173/demo/
```

Compara lo que escribe con las pruebas del laboratorio: codegen te da un punto de partida, y las pruebas del laboratorio agregan page objects, pasos claros y revisiones después de cada acción.

## 6. Practica para el ISTQB Foundation Level

La página **Práctica de QA** (`/dashboard/practice/`) tiene preguntas de opción múltiple sobre los seis capítulos del temario Certified Tester Foundation Level, con cada respuesta explicada. Se escribieron para este laboratorio y no son preguntas oficiales del examen.

Una rutina que funciona:

1. Elige un capítulo al día y responde sus preguntas.
2. Lee cada explicación, también cuando acertaste.
3. Por cada error, busca el tema en el temario oficial y lee esa sección.
4. Para practicar cómo encontrar elementos, usa la **Práctica de localizadores** (`/dashboard/locators/`): escribe un selector CSS, una expresión XPath o un localizador de Playwright y mira qué encuentra, luego resuelve los retos.
5. Una vez por semana, haz el **Examen de nivel de QA** (`/dashboard/exam/`): 20 preguntas en la misma proporción de capítulos que el examen real, calificadas con el mismo 65% para aprobar, con puntaje por capítulo y enlaces para practicar los más débiles. Activa los 30 minutos para acostumbrarte al ritmo. Los últimos 10 resultados se quedan en tu navegador para ver tu avance.
6. Cuando todos los capítulos se sientan firmes, haz los exámenes de muestra oficiales con cronómetro. El temario y los exámenes de muestra son gratis en istqb.org; revisa ahí la versión vigente y el formato del examen.

Muchas preguntas usan este laboratorio como ejemplo (el bloqueo del inicio de sesión es una transición de estados, el campo de cantidad tiene valores límite), así que el sitio también sirve como material de estudio.

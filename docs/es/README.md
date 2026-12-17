# QA Engineering Lab (español)

**Mira pruebas reales en acción. Revisa evidencia real.**

Un laboratorio de QA Engineering de código abierto: pruebas end-to-end con Playwright, pruebas de API, monitores sintéticos y evidencia de CI, publicados como un dashboard público. Se construye en abierto como portafolio y como recurso para la comunidad QA.

> [!NOTE]
> El proyecto va en la **fase 4 (Evidencia del CI y Pruébalo tú)**. El sitio está en línea en https://qa-engineering-lab.vercel.app en inglés y español, con tema claro y oscuro, y muestra revisiones reales de los monitores en vivo y corridas grabadas de Playwright. Las páginas cuyos resultados aún no existen lo dicen. Consulta el [estado del proyecto](../PROJECT_STATUS.md) (en inglés).

## Qué vas a poder hacer

| Función | Qué significa | Fase |
| --- | --- | --- |
| Test Theater | Repetir corridas grabadas de Playwright: video del navegador, trace, cada paso y sus logs, ligados al commit | 3 |
| Córrelo tú | Lanzar una prueba aprobada desde el dashboard y ver cómo termina la corrida en CI | 4 |
| Live Monitors | Revisiones programadas a APIs públicas: precios de cartas Pokémon TCG, sismos del USGS, oro y USD/MXN | 2 |
| Playwright vs Selenium | Los mismos escenarios en ambas herramientas, comparados con corridas reales | 5 |
| Accesibilidad y rendimiento | axe-core, Lighthouse CI y k6 contra la app de este mismo proyecto | 6 |

## Principios

- **Nada de datos falsos.** Cada número sale de un resultado guardado. Mientras no exista, la página lo dice y menciona la fase que lo trae.
- **Primero estático, hosting de $0.** El dashboard es un export estático servido por el plan gratis (Hobby) de Vercel; puede moverse a GitHub Pages sin cambiar código.
- **Seguro por diseño.** Los visitantes solo pueden lanzar pruebas de un catálogo fijo y aprobado. No hay ejecución arbitraria ni terminal real.
- **Dos capas de pruebas.** Las pruebas deterministas usan mocks y nunca dependen de terceros. Los monitores sintéticos llaman a las APIs reales con horario y marcan "degradado" en vez de romper CI.

## Correrlo en local

Requisitos: Node.js 20.9 o más reciente (se recomienda 22, ver `.nvmrc`) y pnpm 10 (`corepack enable`).

```bash
pnpm install
pnpm dev                 # http://localhost:3000
pnpm check               # lint, tipos, pruebas unitarias y build
pnpm --filter e2e exec playwright install --with-deps chromium
pnpm test:e2e            # E2E contra el export estático (corre pnpm build antes)
pnpm lab:run             # lista los escenarios de Lab Shop; pnpm lab:run sign-in corre uno en un navegador visible
pnpm lab:run sign-in --debug  # avanza una prueba línea por línea (ver docs/es/APRENDER_AUTOMATIZACION.md)
```

## Licencia

Código: [MIT](../../LICENSE). Documentación: [CC BY 4.0](../LICENSE.md).

Hecho por Cristian Morales.

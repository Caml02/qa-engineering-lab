## El objetivo

Quería un portafolio que muestre cómo trabajo como QA engineer, no solo una lista de herramientas. Cada número del dashboard sale de una corrida real, y una sección que todavía no tiene datos lo dice en lugar de mostrar datos de relleno.

## Qué incluye

- **Monitores en vivo:** cuatro revisiones programadas en GitHub Actions contra APIs públicas: sismos del USGS, el tipo de cambio USD/MXN de Frankfurter, el precio del oro de XAUS y precios de cartas Pokémon TCG de TCGdex. Cada una revisa el contrato de la respuesta, qué tan recientes son los datos y cuánto tarda la API en responder.
- **Lab Shop:** una tienda de demostración hecha para probarse, con búsqueda, categorías, límites de inventario, cupones y checkout.
- **Test Theater:** una suite de Playwright con page objects corre contra Lab Shop en GitHub Actions. Cada corrida se publica con su video, trace y capturas, para que cualquiera pueda ver lo que hizo la prueba, incluidas las fallas cuando las hay.
- **Pruebas responsivas y de accesibilidad:** las páginas aprobadas se revisan en tamaño móvil, tableta y escritorio, y axe corre en inglés y español, en tema claro y oscuro.

## Cómo se revisa la calidad

Cada cambio pasa por lint, revisión de tipos, pruebas unitarias, un build de producción y la suite end-to-end en el CI antes de llegar al sitio en Vercel. Los archivos de resultados se validan con esquemas de zod, así que un archivo que rompe el contrato se rechaza en lugar de mostrarse. Este caso de estudio también es un archivo del repositorio y se revisa igual al hacer el build.

## Decisiones importantes

El sitio es un export estático, así que no hay servidor que atacar ni que pagar. Las revisiones de URL solo corren contra una lista de páginas que yo aprobé, nunca contra cualquier URL, para que el laboratorio no sirva para escanear sitios ajenos ni gastar minutos del CI. Cada decisión queda registrada como ADR en el repositorio.

## Qué sigue

El runner que permite a un visitante iniciar una de las pruebas aprobadas ya está hecho, protegido con Cloudflare Turnstile y un límite de corridas. Lo siguiente es un login de demostración en Lab Shop con escenarios que cualquiera puede correr desde el sitio o en local con un solo comando.

# nachomuesa.github.io

[![Publicación](https://github.com/NachoMuesa/nachomuesa.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/NachoMuesa/nachomuesa.github.io/actions/workflows/deploy.yml)

Sitio personal de análisis de datos e IA aplicada. Astro (estático) publicado en GitHub Pages.

## Correr localmente

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run check    # chequeo de tipos
```

## Dónde se edita el contenido

| Qué | Archivo |
|---|---|
| Tarjetas de proyectos (título, tipo, resultado, métrica, links) | `src/data/proyectos.json` |
| Caso de estudio de cada proyecto | `src/content/proyectos/<slug>.md` |
| Paquetes de servicios | `src/data/servicios.json` |
| Notas del laboratorio | `src/content/laboratorio/<nota>.md` (frontmatter: `titulo`, `fecha`, `resumen`, `tecnica?`, `fuente?`) |
| CV | `public/cv.pdf` |

Reglas de contenido:

- Nunca cargar resultados, clientes, testimonios ni cifras inventadas. Lo que falta se muestra como **pendiente**.
- `metrica` en `proyectos.json` alimenta los números de la portada: solo valores medidos, por ejemplo
  `{ "valor": 87, "sufijo": "%", "etiqueta": "de preguntas de prueba respondidas con la fuente correcta" }`.
- Cada proyecto declara su fuente de datos (`fuenteDatos`) y si es pública, sintética o simulada.

## Publicar en GitHub Pages

1. En *Settings → Pages*, elegir **GitHub Actions** como fuente.
2. Cada push a `main` ejecuta `.github/workflows/deploy.yml`.

El workflow calcula la ruta base: un repo `<usuario>.github.io` se sirve en la raíz; cualquier otro en `/<nombre-del-repo>/`.
Para simular la ruta base localmente: `BASE_PATH=/<nombre-del-repo> npm run build && npm run preview`.

## Diseño

- Dos temas (claro y oscuro) con una sola señal de color, azul (--senal: #1d4ed8 en claro, #7fb0ff en oscuro). La paleta del sitio está en src/styles/concepto.css; public/tokens.css queda para las demos.
- Tipografías autoalojadas con Fontsource: Bricolage Grotesque variable (títulos, texto y cifras; ejes opsz y wght) y Martian Mono variable (etiquetas de técnica y fuente). De ambas se carga solo el subconjunto latino. IBM Plex Sans se conserva únicamente para las páginas de demo (/fonts/ibm-plex-sans.css).
- La portada es una serie: la cifra gigante se reescribe con el día que señalas en el gráfico de EcoBici (334 días de `src/data/ecobici-2026.json`), con teclado y sin JS (promedio 8.358 y error 802). Está en `src/components/concepto/Hero.astro`. Una sola señal de color (`--senal`) y un bolígrafo rojo (`--pluma`) para las anotaciones.
- Anotaciones del analista solo en las páginas de caso (`src/lib/anotaciones.ts`, `src/components/concepto/{Circulo,Nota,ControlNotas}.astro`, `src/styles/anotaciones.css`): círculos, flechas y subrayados que se dibujan al entrar en pantalla, con interruptor (guardado en `localStorage`, clave `notas-analista`). Cada texto sale de los datos del proyecto; sin JS o con movimiento reducido se ven ya dibujados.
- Movimiento, sin frameworks (CSS, Web Animations, View Transitions y scripts de Astro):
  - `TituloCinetico`: el título entra de condensado y liviano a sus valores de reposo y, con mouse, las letras cercanas al cursor se ensanchan y ganan peso. Cada palabra reserva su ancho final, así que las líneas no se mueven.
  - `NumeroDestacado`: la cifra sube desde una máscara al entrar en pantalla, siempre con su valor final. Nunca se cuenta ni se muestra un valor intermedio.
  - `FiltroProyectos`: las tarjetas se reacomodan con View Transitions al filtrar.
  - `PerfilEcobici`: el gráfico de 2026 del caso de EcoBici es un SVG generado en el servidor y sus líneas se dibujan al entrar en pantalla.
  - Barra de progreso de lectura en CSS puro (`animation-timeline: scroll()`); donde no hay soporte, no aparece.
- Reglas de movimiento:
  - El HTML muestra siempre el estado final: sin JavaScript no falta ningún texto ni cifra. Las entradas se arman solo para lo que todavía está debajo del pliegue cuando corre el script.
  - Con `prefers-reduced-motion: reduce` los gráficos y las anotaciones aparecen ya dibujados y no hay entradas, proximidad ni View Transitions.
  - Las entradas duran menos de 0,9 s y no se repiten. No hay scroll suave ni se reemplaza el cursor.

## Datos del gráfico de EcoBici

`src/data/ecobici-2026.json` se genera con `node scripts/datos-ecobici.mjs`, que lee `reportes/predicciones.csv` de `portfolio-demanda-ecobici` desde una URL fija a un commit (o desde una copia local: `node scripts/datos-ecobici.mjs <ruta>`). El script falla si los datos no dan 334 días, 25 días con 10 mm de lluvia o más y un error absoluto medio de 801,6 viajes.

## Imágenes para compartir

Cada proyecto publicado con métrica tiene su imagen de vista previa (1200×630) en `public/og/`. Después de cambiar `src/data/proyectos.json`, se regeneran con:

```bash
node scripts/og/generar.mjs "<ruta a Edge o Chrome>"
```

## Licencia

El código está bajo licencia [MIT](LICENSE).

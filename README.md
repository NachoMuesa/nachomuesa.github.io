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

- Dos temas (claro 'Azul tinta' y oscuro 'Azul noche') con un solo color de acento. Los tokens de color están en `public/tokens.css` y los comparten las demos.
- Tipografías autoalojadas con Fontsource: Bricolage Grotesque (títulos), IBM Plex Sans (texto), IBM Plex Mono (etiquetas de técnica y fuente).
- Dos efectos: la serie "ruido → señal" de la portada (`HeroSenal`) y el conteo animado de `NumeroDestacado` (solo con cifras reales). Ambos respetan `prefers-reduced-motion`.

## Imágenes para compartir

Cada proyecto publicado con métrica tiene su imagen de vista previa (1200×630) en `public/og/`. Después de cambiar `src/data/proyectos.json`, se regeneran con:

```bash
node scripts/og/generar.mjs "<ruta a Edge o Chrome>"
```

## Licencia

El código está bajo licencia [MIT](LICENSE).

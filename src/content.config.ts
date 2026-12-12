import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Case study bodies. Card metadata lives in src/data/proyectos.json, keyed by the same slug.
const proyectos = defineCollection({
  loader: glob({ base: './src/content/proyectos', pattern: '**/[^_]*.md' }),
  schema: z.object({
    slug: z.string(),
  }),
});

const laboratorio = defineCollection({
  loader: glob({ base: './src/content/laboratorio', pattern: '**/[^_]*.md' }),
  schema: z.object({
    titulo: z.string(),
    fecha: z.coerce.date(),
    resumen: z.string(),
    tecnica: z.string().optional(),
    fuente: z.string().optional(),
  }),
});

export const collections = { proyectos, laboratorio };

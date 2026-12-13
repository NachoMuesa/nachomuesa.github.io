import proyectosJson from '../data/proyectos.json';
import serviciosJson from '../data/servicios.json';
import type { Proyecto, Servicio } from './tipos';

// Every project in src/data/proyectos.json, including the ones still being built.
export const todosLosProyectos = (proyectosJson as Proyecto[]).toSorted((a, b) => a.orden - b.orden);
// What the site shows: only published projects. Planned ones appear by switching their estado to "publicado".
export const proyectos = todosLosProyectos.filter((p) => p.estado === 'publicado');
export const servicios = serviciosJson as Servicio[];
// Projects that have a chart (see src/components/GraficoProyecto.astro).
export const conGrafico = (slug: string) => ['modelo-predictivo', 'inflacion-indec', 'asistente-rag-con-evaluacion'].includes(slug);

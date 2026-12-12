import proyectosJson from '../data/proyectos.json';
import serviciosJson from '../data/servicios.json';
import type { Proyecto, Servicio } from './tipos';

export const proyectos = (proyectosJson as Proyecto[]).toSorted((a, b) => a.orden - b.orden);
export const servicios = serviciosJson as Servicio[];

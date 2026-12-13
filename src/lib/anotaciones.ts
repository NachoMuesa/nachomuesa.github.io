// Texts of the analyst's margin notes on the case pages. Every figure is computed here from the same
// files as the charts (ecobici-2026.json, graficos.json, proyectos.json): nothing is typed by hand.
import graficos from '../data/graficos.json';
import serie from '../data/ecobici-2026.json';
import type { Proyecto } from './tipos';
import { numero } from './format';

export interface Anotaciones {
  /** Fragment of the one-line summary (p.linea) to underline; null if it is not found there. */
  subrayar: string | null;
  /** Index of the figure (destacados) that gets the pen ring. */
  anillo: number;
  /** One optional note under each figure, same order as destacados. */
  deDestacado: (string | null)[];
  /** Notes under the large chart. */
  deGrafico: { texto: string; enlace?: { texto: string; href: string } }[];
  /** EcoBici only: position (percent of the plot) of the day that gets a pen ring on the chart. */
  punto?: { izquierda: number; arriba: number };
}

type Dia = [string, number, number, number, number];
const MESES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];
const mesAnio = (iso: string) => MESES[Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(0, 4);

function ecobici(): Omit<Anotaciones, 'subrayar'> {
  const dias = serie as Dia[];
  const n = dias.length;
  const promedio = dias.reduce((t, d) => t + d[1], 0) / n;
  const error = (d: Dia) => Math.abs(d[1] - d[2]);
  const errorMedio = dias.reduce((t, d) => t + error(d), 0) / n;
  const peor = dias.reduce((a, d) => (error(d) > error(a) ? d : a));
  const iPeor = dias.indexOf(peor);
  // Same scale as PerfilEcobici (top of the plot = next multiple of 5,000 above the highest value).
  const techo = Math.ceil(Math.max(...dias.map((d) => Math.max(d[1], d[2]))) / 5000) * 5000;
  const lluvia = dias.filter((d) => d[3] >= 10);
  const tasa = (lista: Dia[]) => lista.reduce((t, d) => t + error(d), 0) / lista.reduce((t, d) => t + d[1], 0);
  const veces = tasa(lluvia) / tasa(dias.filter((d) => d[3] < 10));
  const fecha = new Date(peor[0] + 'T12:00:00Z')
    .toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
    .replace(', ', ' ');
  return {
    anillo: 0,
    deDestacado: [
      'Es el ' + numero((errorMedio / promedio) * 100, 1) + ' % de los ' + numero(promedio) + ' viajes de un día promedio.',
      null,
      'Son ' + lluvia.length + ' de ' + n + ' días (' + numero((lluvia.length / n) * 100, 1) + ' %), pero ahí el error es ' + numero(veces, 1) + ' veces el del resto.',
    ],
    deGrafico: [
      {
        texto: 'El círculo marca el día que más erró: el ' + fecha + ' hubo ' + numero(peor[1]) + ' viajes y el modelo había dicho ' + numero(peor[2]) + ' (' + numero(error(peor)) + ' de diferencia).',
      },
    ],
    punto: { izquierda: (iPeor / (n - 1)) * 100, arriba: 100 - (peor[1] / techo) * 100 },
  };
}

function inflacion(): Omit<Anotaciones, 'subrayar'> {
  const rel = graficos.inflacion.relativo as [string, number][];
  const minimo = rel.reduce((a, r) => (r[1] < a[1] ? r : a));
  const ultimo = rel[rel.length - 1];
  return {
    anillo: 0,
    deDestacado: ['Es una estimación: las ponderaciones se recuperaron de los propios datos.', null, null],
    deGrafico: [
      {
        texto: 'El círculo marca el punto más bajo: ' + numero(minimo[1], 1) + ' en ' + mesAnio(minimo[0]) + ' (dic. 2016 = 100). En ' + mesAnio(ultimo[0]) + ' los regulados llegan a ' + numero(ultimo[1], 1) + '.',
      },
    ],
  };
}

function rag(p: Proyecto): Omit<Anotaciones, 'subrayar'> {
  const r = graficos.rag;
  const enlace = p.demo ? { texto: 'Mira cada falla en la evaluación', href: p.demo.replace(/\/?$/, '/') + 'evaluacion.html' } : undefined;
  return {
    anillo: 0,
    deDestacado: [
      r.primero + ' de ' + r.respondibles + ' aciertan en 1.er lugar; mirando los 3 primeros son ' + (r.primero + r.segundoOTercero) + '.',
      null,
      null,
    ],
    deGrafico: [
      {
        texto: 'Los cuadrados vacíos son las ' + r.fueraDeLosTres + ' preguntas con respuesta en la ley cuyo artículo no apareció entre los 3 primeros.',
        enlace,
      },
    ],
  };
}

const SUBRAYAR: Record<string, string> = {
  'modelo-predictivo': '48 % menos que la mejor referencia simple',
  'inflacion-indec': '29 % de la inflación 2016-2026',
  'asistente-rag-con-evaluacion': '74 % de 47 preguntas de prueba',
};

export function anotacionesDe(p: Proyecto): Anotaciones | null {
  const base =
    p.slug === 'modelo-predictivo' ? ecobici() : p.slug === 'inflacion-indec' ? inflacion() : p.slug === 'asistente-rag-con-evaluacion' ? rag(p) : null;
  if (!base) return null;
  const fragmento = SUBRAYAR[p.slug];
  return { ...base, subrayar: p.linea && fragmento && p.linea.includes(fragmento) ? fragmento : null };
}

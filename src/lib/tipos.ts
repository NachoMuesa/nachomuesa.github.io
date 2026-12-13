/** One of the figures highlighted at the top of a case study. Only real, measured values. */
export interface Destacado {
  valor: number;
  sufijo?: string;
  etiqueta: string;
  /** Small print under the label: denominator, comparison or cost of the figure. */
  detalle?: string;
}

export interface Proyecto {
  slug: string;
  orden: number;
  titulo: string;
  pregunta: string;
  tipo: 'BI' | 'IA' | 'Automatización' | 'ML';
  servicio: string;
  estado: 'planificado' | 'publicado';
  resultado: string | null;
  /** The result in one short sentence, shown under the title of the case study. */
  linea?: string;
  // Headline number of the project card. Only real, measured values.
  // `etiquetaCorta` is the label next to the figure on the card; `etiqueta` is the full one.
  // `detalle` is the small print under the label: the denominator, the comparison or the cost of the figure.
  metrica: { valor: number; sufijo?: string; etiqueta: string; etiquetaCorta?: string; detalle?: string } | null;
  /** Up to three figures for the case study. */
  destacados?: Destacado[];
  /** How it was done, in three steps: data, method, result. */
  proceso?: { paso: string; texto: string }[];
  stack: string[];
  fuenteDatos: string | null;
  demo: string | null;
  // Shown under the static preview of the demo (for example, a large download on first use).
  avisoDemo?: string;
  codigo: string | null;
}

export interface Servicio {
  id: string;
  nombre: string;
  /** The service in one sentence, for the home page. */
  corto: string;
  paraQuien: string;
  incluye: string[];
  plazo: string | null;
  desde: string | null;
  demo: string | null;
}

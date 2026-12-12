export interface Proyecto {
  slug: string;
  orden: number;
  titulo: string;
  pregunta: string;
  tipo: 'BI' | 'IA' | 'Automatización' | 'ML';
  servicio: string;
  estado: 'planificado' | 'publicado';
  resultado: string | null;
  // Headline number for the home page. Only real, measured values.
  metrica: { valor: number; sufijo?: string; etiqueta: string } | null;
  stack: string[];
  fuenteDatos: string | null;
  demo: string | null;
  // When set, the demo is not embedded on page load: the visitor reads this notice and loads it on demand.
  avisoDemo?: string;
  codigo: string | null;
}

export interface Servicio {
  id: string;
  nombre: string;
  paraQuien: string;
  incluye: string[];
  plazo: string | null;
  desde: string | null;
  demo: string | null;
}

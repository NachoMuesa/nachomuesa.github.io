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

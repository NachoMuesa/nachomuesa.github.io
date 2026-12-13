// Builds src/data/graficos.json, the data behind the charts of the inflation and RAG projects.
// Sources, published in the project repos:
//   NachoMuesa/portfolio-inflacion-indec  data/processed/{incidencias.csv,precios_relativos.csv,fuente.json}
//   NachoMuesa/portfolio-rag-laboral      eval/resultados.json
//
//   node scripts/datos-graficos.mjs <folder> [<folder> ...]
//
// Each argument is a folder that holds the files directly, or a checkout of one of the repos (the
// script also looks in its data/processed and eval folders). With both repos next to this one:
//
//   node scripts/datos-graficos.mjs ../portfolio-inflacion-indec ../portfolio-rag-laboral
//
// The script fails, and writes nothing, unless the data matches the figures the site publishes:
// food explains 29 % of the accumulated inflation; the regulated/core series has 119 points, starts
// at 100 and bottoms at 64.5 in 2023-12; the RAG test set splits into [25, 10, 12, 5, 2] = 54 questions.
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT = fileURLToPath(new URL('../src/data/graficos.json', import.meta.url));
const SUBFOLDERS = ['', 'data/processed', 'eval'];

const folders = process.argv.slice(2);
if (folders.length === 0) {
  throw new Error('Uso: node scripts/datos-graficos.mjs <carpeta> [<carpeta> ...] (ver el encabezado del script)');
}

async function read(name) {
  for (const folder of folders) {
    for (const sub of SUBFOLDERS) {
      const path = join(folder, sub, name);
      if (existsSync(path)) return (await readFile(path, 'utf8')).replace(/^﻿/, '');
    }
  }
  throw new Error(`No se encontró ${name} en: ${folders.join(', ')}`);
}

function check(condition, message) {
  if (!condition) throw new Error(`Los datos no coinciden con las cifras publicadas: ${message}`);
}

// Minimal CSV reader: commas, double quotes and doubled quotes inside quoted fields. Returns objects by header.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') field += char;
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...lines] = rows;
  return lines.map((line) => Object.fromEntries(header.map((name, i) => [name, line[i]])));
}

const round = (value, decimals) => Number(value.toFixed(decimals));

// --- Inflation: share of the accumulated inflation by division, and regulated prices relative to core.
const fuente = JSON.parse(await read('fuente.json'));
const desde = `${fuente.periodo_desde}-01`;
const hasta = `${fuente.periodo_hasta}-01`;

const rubros = parseCsv(await read('incidencias.csv'))
  .filter((r) => r.region === 'Nacional' && r.grupo === 'División' && r.desde === desde && r.hasta === hasta)
  .map((r) => ({ codigo: r.codigo, nombre: r.nombre, participacion: Number(r.participacion_pct) }))
  .sort((a, b) => b.participacion - a.participacion);
check(rubros.length === 12, `se esperaban 12 divisiones para ${desde} a ${hasta}, hay ${rubros.length}`);
check(rubros[0].codigo === '01', `el primer rubro es ${rubros[0]?.nombre}, se esperaba alimentos`);
check(rubros[0].participacion.toFixed(0) === '29', `alimentos = ${rubros[0].participacion.toFixed(1)} %, se esperaba 29 %`);
const total = rubros.reduce((sum, r) => sum + r.participacion, 0);
check(Math.abs(total - 100) < 0.5, `las participaciones suman ${total.toFixed(2)}, se esperaba 100`);

const relativo = parseCsv(await read('precios_relativos.csv'))
  .filter((r) => r.region === 'Nacional' && r.comparacion === 'Regulados/Núcleo')
  .map((r) => [r.fecha.slice(0, 7), Number(r.indice_relativo)])
  .sort((a, b) => a[0].localeCompare(b[0]));
check(relativo.length === 119, `regulados/núcleo tiene ${relativo.length} puntos, se esperaban 119`);
check(relativo.every(([, value]) => Number.isFinite(value)), 'regulados/núcleo tiene valores no numéricos');
check(relativo[0][0] === fuente.periodo_desde && relativo[0][1] === 100, `la serie no empieza en ${fuente.periodo_desde} = 100`);
check(relativo.at(-1)[0] === fuente.periodo_hasta, `la serie termina en ${relativo.at(-1)[0]}, se esperaba ${fuente.periodo_hasta}`);
const minimo = relativo.reduce((low, point) => (point[1] < low[1] ? point : low));
check(minimo[0] === '2023-12' && minimo[1].toFixed(1) === '64.5', `mínimo ${minimo[1].toFixed(1)} en ${minimo[0]}, se esperaba 64,5 en 2023-12`);

// --- RAG: one outcome per test question, and recall@3 of each retrieval configuration.
const rag = JSON.parse(await read('resultados.json'));
const detalle = rag.respuestas.detalle;
const respondibles = detalle.filter((q) => q.esperados.length > 0);
const fueraDeAlcance = detalle.filter((q) => q.esperados.length === 0);
const conteos = {
  primero: respondibles.filter((q) => q.posicion === 1).length,
  segundoOTercero: respondibles.filter((q) => q.posicion === 2 || q.posicion === 3).length,
  fueraDeLosTres: respondibles.filter((q) => q.posicion == null).length,
  rechazadas: fueraDeAlcance.filter((q) => q.resultado === 'rechazo_correcto').length,
  respondidasIgual: fueraDeAlcance.filter((q) => q.resultado === 'respondio_fuera_de_alcance').length,
};
const found = Object.values(conteos);
check(found.join() === '25,10,12,5,2', `preguntas por resultado = [${found.join(', ')}], se esperaba [25, 10, 12, 5, 2]`);
check(found.reduce((a, b) => a + b) === 54 && rag.preguntas === 54, `el total de preguntas no es 54`);
check(rag.respondibles === 47 && rag.fuera_de_alcance === 7, `respondibles/fuera de alcance = ${rag.respondibles}/${rag.fuera_de_alcance}, se esperaba 47/7`);

const recall3 = rag.recuperacion.map((r) => ({ configuracion: r.configuracion, valor: r.metricas['recall@3'] }));
check(recall3.length > 0 && recall3.every((r) => r.valor > 0 && r.valor <= 1), 'recall@3 fuera de rango');
check(recall3.some((r) => r.configuracion === rag.demo), `la configuración de la demo ("${rag.demo}") no está en la tabla de recuperación`);

const output = {
  inflacion: {
    desde: fuente.periodo_desde,
    hasta: fuente.periodo_hasta,
    // Share of the accumulated national inflation, in %, largest first.
    rubros: rubros.map((r) => ({ ...r, participacion: round(r.participacion, 1) })),
    // [month, regulated index / core index, base desde = 100]
    relativo: relativo.map(([fecha, value]) => [fecha, round(value, 1)]),
  },
  rag: {
    preguntas: rag.preguntas,
    respondibles: rag.respondibles,
    fueraDeAlcance: rag.fuera_de_alcance,
    ...conteos,
    // Name of the configuration the published demo runs, one of recall3.
    demo: rag.demo,
    recall3,
  },
};

// One item per line keeps the file readable and its diffs small.
const lines = (items) => `[\n${items.map((item) => `      ${JSON.stringify(item)}`).join(',\n')}\n    ]`;
const { rubros: r, relativo: s, ...inflacion } = output.inflacion;
const { recall3: c, ...ragRest } = output.rag;
const body = (object) => JSON.stringify(object).slice(1, -1).replaceAll(',"', ',\n    "').replaceAll('":', '": ');
await writeFile(
  OUTPUT,
  `{\n  "inflacion": {\n    ${body(inflacion)},\n    "rubros": ${lines(r)},\n    "relativo": ${lines(s)}\n  },\n` +
    `  "rag": {\n    ${body(ragRest)},\n    "recall3": ${lines(c)}\n  }\n}\n`,
);
console.log(
  `graficos.json: alimentos ${output.inflacion.rubros[0].participacion.toFixed(1).replace('.', ',')} %, ` +
    `${relativo.length} puntos de regulados/núcleo (mínimo ${minimo[1].toFixed(1).replace('.', ',')} en ${minimo[0]}), ` +
    `RAG [${found.join(', ')}] = ${rag.preguntas} preguntas`,
);

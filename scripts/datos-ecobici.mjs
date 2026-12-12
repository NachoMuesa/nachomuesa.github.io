// Builds src/data/ecobici-2026.json, the daily series behind the EcoBici chart of the case study.
// Source: reportes/predicciones.csv of NachoMuesa/portfolio-demanda-ecobici, pinned to one commit.
//
//   node scripts/datos-ecobici.mjs            downloads the pinned file
//   node scripts/datos-ecobici.mjs <path>     reads a local copy of the same file instead
//
// Each row of the output is [fecha, viajes, pronóstico, lluvia_mm, feriado].
// The script fails, and writes nothing, unless the data matches the figures the site publishes:
// 334 days, 25 of them with 10 mm of rain or more, and a mean absolute error of 801.6 trips.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const COMMIT = '242cb956d75251dfc1e55b63bc13967348b631a1';
const SOURCE = `https://raw.githubusercontent.com/NachoMuesa/portfolio-demanda-ecobici/${COMMIT}/reportes/predicciones.csv`;
const OUTPUT = fileURLToPath(new URL('../src/data/ecobici-2026.json', import.meta.url));

const MODEL_COLUMN = 'Gradient boosting relativo al nivel reciente';
const HEAVY_RAIN_MM = 10;
const EXPECTED = { days: 334, heavyRainDays: 25, mae: '801.6' };

// Minimal CSV reader: commas, double quotes and doubled quotes inside quoted fields.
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
  return rows;
}

async function load(localPath) {
  if (localPath) return readFile(localPath, 'utf8');
  const response = await fetch(SOURCE);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} al descargar ${SOURCE}`);
  return response.text();
}

const text = (await load(process.argv[2])).replace(/^﻿/, '');
const [header, ...lines] = parseCsv(text);
const column = (name) => {
  const index = header.indexOf(name);
  if (index === -1) throw new Error(`Falta la columna "${name}" en predicciones.csv`);
  return index;
};
const cols = {
  fecha: column('fecha'),
  viajes: column('viajes'),
  pronostico: column(MODEL_COLUMN),
  lluvia: column('lluvia_mm'),
  feriado: column('feriado'),
};

const days = lines.map((line) => {
  const day = [
    line[cols.fecha],
    Number(line[cols.viajes]),
    Number(line[cols.pronostico]),
    Number(line[cols.lluvia]),
    Number(line[cols.feriado]),
  ];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day[0]) || day.slice(1).some((value) => !Number.isFinite(value))) {
    throw new Error(`Fila inválida en predicciones.csv: ${line.join(',')}`);
  }
  return day;
});

const found = {
  days: days.length,
  heavyRainDays: days.filter((day) => day[3] >= HEAVY_RAIN_MM).length,
  mae: (days.reduce((sum, day) => sum + Math.abs(day[1] - day[2]), 0) / days.length).toFixed(1),
};
for (const key of Object.keys(EXPECTED)) {
  if (found[key] !== EXPECTED[key]) {
    throw new Error(`predicciones.csv no coincide con las cifras publicadas: ${key} = ${found[key]}, se esperaba ${EXPECTED[key]}`);
  }
}

// One day per line keeps the file readable and its diffs small.
await writeFile(OUTPUT, `[\n${days.map((day) => `  ${JSON.stringify(day)}`).join(',\n')}\n]\n`);
console.log(`ecobici-2026.json: ${found.days} días, ${found.heavyRainDays} con lluvia >= ${HEAVY_RAIN_MM} mm, MAE ${found.mae.replace('.', ',')}`);

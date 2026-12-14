// Generates the social preview images (1200x630) in public/og/ from src/data/proyectos.json:
// one per published project with its measured metric, plus the site default.
// Usage: node scripts/og/generar.mjs "<path to Edge or Chrome>"
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const browser = process.argv[2];
const template = pathToFileURL(join(here, "plantilla.html")).href;
const projects = JSON.parse(readFileSync(join(root, "src/data/proyectos.json"), "utf8"));

const images = [{ file: "default.png", label: "Portfolio · Analista de datos y BI",
  titulo: "Dashboards, modelos y asistentes de IA con resultados medidos", valor: "", etiqueta: "" }];
for (const p of projects.filter((x) => x.estado === "publicado" && x.metrica)) {
  images.push({ file: `${p.slug}.png`, label: `Proyecto · ${p.tipo}`, titulo: p.titulo,
    // Keep the space before "%" (Spanish style, as on the site) but never let it break the line.
    valor: `${p.metrica.valor}${(p.metrica.sufijo ?? "").replace(" ", " ")}`, etiqueta: p.metrica.etiqueta });
}
for (const img of images) {
  const query = new URLSearchParams({ label: img.label, titulo: img.titulo, valor: img.valor, etiqueta: img.etiqueta });
  const out = join(root, "public/og", img.file);
  execFileSync(browser, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--window-size=1200,630", "--virtual-time-budget=3000", `--screenshot=${out}`, `${template}?${query}`], { stdio: "ignore" });
  console.log("generada", img.file);
}

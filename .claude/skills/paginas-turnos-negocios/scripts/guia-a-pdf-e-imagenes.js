#!/usr/bin/env node
/*
 * Convierte la guía del cliente (HTML) en PDF y en una imagen JPG por página
 * (por Instagram no se pueden mandar PDFs, pero sí imágenes).
 *
 * Uso:  node guia-a-pdf-e-imagenes.js guia.html carpeta-salida "Guia-Negocio"
 * Necesita: playwright y pdftoppm (poppler-utils) + ImageMagick (convert).
 * La guía tiene que tener las imágenes que usa (ej. listo.png) en su misma carpeta.
 */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const path = require("path"), fs = require("fs");
const [html, out = ".", nombre = "Guia"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("file://" + path.resolve(html), { waitUntil: "networkidle" });
  const pdf = path.join(out, nombre + ".pdf");
  await p.pdf({ path: pdf, format: "A4", printBackground: true, preferCSSPageSize: true });
  await b.close();
  const info = execFileSync("pdfinfo", [pdf]).toString();
  const paginas = Number(info.match(/Pages:\s+(\d+)/)[1]);
  execFileSync("pdftoppm", ["-r", "150", "-png", pdf, path.join(out, "pag")]);
  for (const f of fs.readdirSync(out).filter((f) => /^pag-\d+\.png$/.test(f))) {
    const n = Number(f.match(/\d+/)[0]);
    execFileSync("convert", [path.join(out, f), "-quality", "90", path.join(out, `${nombre}-${n}de${paginas}.jpg`)]);
    fs.unlinkSync(path.join(out, f));
  }
  console.log(`PDF de ${paginas} página(s) + ${paginas} imagen(es) en ${out}`);
  console.log("Revisá que ninguna sección quede sola en una página casi vacía: si pasa, acortá textos.");
})();

#!/usr/bin/env node
/*
 * Prueba la página en ~200 celulares, tablets y computadoras (emulados con Chromium):
 * carga sin errores, nada se sale de la pantalla, imágenes OK, botones sin cortar,
 * y una reserva completa de punta a punta en cada dispositivo.
 *
 * Uso:  node probar-dispositivos.js http://localhost:8765/ /ruta/capturas
 *       (servir la página antes: python3 -m http.server 8765 en la carpeta del sitio)
 * Necesita: playwright (ya viene en los entornos de Claude Code en la nube).
 */
const { chromium, devices } = require("playwright");
const fs = require("fs");
const BASE = process.argv[2] || "http://localhost:8765/";
const OUT = process.argv[3] || "./capturas-dispositivos";
fs.mkdirSync(OUT, { recursive: true });

const extra = [
  ["Pantalla 320 (muy chica)", { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
  ["Notebook 1366x768", { viewport: { width: 1366, height: 768 } }],
  ["Desktop 1920x1080", { viewport: { width: 1920, height: 1080 } }],
  ["Desktop 2560x1440", { viewport: { width: 2560, height: 1440 } }],
  ["Tablet 1024x768", { viewport: { width: 1024, height: 768 }, hasTouch: true }],
];
const list = Object.keys(devices).filter((n) => !/Desktop/.test(n)).map((n) => [n, devices[n]]).concat(extra);

// Revisa problemas visuales en la pantalla actual
const audit = () => {
  const vw = window.innerWidth, probs = [];
  if (document.documentElement.scrollWidth > vw + 1) probs.push("scroll horizontal " + document.documentElement.scrollWidth + ">" + vw);
  const clipped = (el) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") return true; return false; };
  document.querySelectorAll("body *").forEach((el) => {
    const r = el.getBoundingClientRect(); if (!r.width || getComputedStyle(el).visibility === "hidden") return;
    if (el.closest("[hidden]") || el.matches(".hero-img,.hero-glow")) return;
    if ((r.right > vw + 1 || r.left < -1) && !clipped(el)) probs.push("se sale: " + el.tagName + "." + el.className);
  });
  document.querySelectorAll(".btn, .opt-title, .slot, .day").forEach((el) => { if (el.offsetParent && el.scrollWidth > el.clientWidth + 2) probs.push("texto cortado: " + el.textContent.trim().slice(0, 30)); });
  document.querySelectorAll(".btn").forEach((el) => { if (el.offsetParent && el.getBoundingClientRect().height > 62 && !el.closest(".actions")) probs.push("botón en 2 renglones: " + el.textContent.trim().slice(0, 30)); });
  if (window.innerHeight < 500) { const h1 = document.querySelector(".hero h1"); if (h1 && h1.getBoundingClientRect().height > window.innerHeight * 0.75) probs.push("título demasiado alto"); }
  document.querySelectorAll("img").forEach((i) => { if (i.complete && !i.naturalWidth) probs.push("imagen rota " + i.src); });
  return [...new Set(probs)].slice(0, 6);
};

(async () => {
  const b = await chromium.launch(); const results = [];
  for (const [name, dev] of list) {
    const ctx = await b.newContext({ ...dev, timezoneId: "America/Argentina/Buenos_Aires", locale: "es-AR" });
    await ctx.route("https://wa.me/**", (r) => r.fulfill({ body: "wa" }));  // no abrir WhatsApp de verdad
    const p = await ctx.newPage(); const errs = [];
    ctx.on("page", (w) => { if (w !== p) w.close().catch(() => {}); });
    p.on("pageerror", (e) => errs.push("JS: " + e.message));
    p.on("console", (m) => m.type() === "error" && errs.push("consola: " + m.text()));
    let probs = [], done = false, step = "";
    try {
      await p.goto(BASE, { waitUntil: "networkidle" });
      probs.push(...(await p.evaluate(audit)).map((x) => "inicio: " + x));
      const safe = name.replace(/[^a-z0-9]+/gi, "_");
      await p.screenshot({ path: `${OUT}/${safe}.png` });
      const check = async (label) => {
        probs.push(...(await p.evaluate(audit)).map((x) => label + ": " + x));
        const nb = await p.locator("#bk-next").boundingBox(); const vh = p.viewportSize().height;
        if (nb && (nb.y + nb.height > vh + 1 || nb.y < 0)) probs.push(label + ": botón Continuar fuera de la pantalla");
      };
      step = "abrir"; await p.locator("[data-open-booking]:visible").first().click(); await p.waitForTimeout(350);
      step = "sucursal"; await p.locator("[data-val]").first().click(); await check("sucursal"); await p.click("#bk-next");
      step = "servicio"; await p.locator("[data-val]").first().click(); await check("servicio"); await p.click("#bk-next");
      step = "horario"; await p.locator(".slot:not([disabled])").first().click(); await check("horario"); await p.click("#bk-next");
      step = "profesional"; await p.locator(".opt:not([disabled])").first().click(); await check("profesional"); await p.click("#bk-next");
      step = "datos"; await p.fill("#in-nombre", "Prueba Dispositivo"); await p.fill("#in-tel", "1122334455"); await check("datos"); await p.click("#bk-next");
      step = "listo"; await p.waitForSelector(".done", { timeout: 5000 });
      probs.push(...(await p.evaluate(audit)).map((x) => "listo: " + x));
      done = true;
    } catch (e) { probs.push("falló en paso " + step + ": " + e.message.split("\n")[0]); }
    const vp = p.viewportSize();
    results.push({ name, vp: vp.width + "x" + vp.height, done, probs: [...new Set(probs)], errs });
    await ctx.close();
  }
  await b.close();
  const bad = results.filter((r) => !r.done || r.probs.length || r.errs.length);
  console.log(`${results.length} dispositivos, ${results.length - bad.length} sin problemas`);
  bad.forEach((r) => console.log("\n✗", r.name, r.vp, "\n  " + r.probs.concat(r.errs).join("\n  ")));
  console.log(`\nCapturas en ${OUT}. Mirá a ojo al menos: pantalla 320, un celular acostado, una tablet y un monitor grande.`);
  process.exit(bad.length ? 1 : 0);
})();

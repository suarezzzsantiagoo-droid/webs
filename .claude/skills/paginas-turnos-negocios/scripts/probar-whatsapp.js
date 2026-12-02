#!/usr/bin/env node
/*
 * Prueba la conexión con WhatsApp (modo sin calendario):
 * botones simples, validaciones, mensaje armado, sin emojis, pantalla final,
 * "Cambiar algo" y el caso en que el navegador bloquea ventanas nuevas.
 *
 * Uso:  node probar-whatsapp.js http://localhost:8765/
 */
const { chromium, devices } = require("playwright");
const BASE = process.argv[2] || "http://localhost:8765/";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗", m); } };

async function pagina(b, bloquear) {
  const ctx = await b.newContext({ ...devices["iPhone 13"], timezoneId: "America/Argentina/Buenos_Aires" });
  await ctx.route("https://wa.me/**", (r) => r.fulfill({ contentType: "text/html", body: "<title>wa</title>" }));
  if (bloquear) await ctx.addInitScript(() => { window.open = () => null; });
  const p = await ctx.newPage(); p.errs = []; p.on("pageerror", (e) => p.errs.push(e.message));
  await p.goto(BASE); return p;
}
const hastaDatos = async (p) => {
  await p.locator("[data-open-booking]:visible").first().click(); await p.waitForTimeout(300);
  await p.locator("[data-val]").first().click(); await p.click("#bk-next");
  await p.locator("[data-val]").first().click(); await p.click("#bk-next");
  await p.locator(".slot:not([disabled])").first().click(); await p.click("#bk-next");
  await p.locator(".opt:not([disabled])").first().click(); await p.click("#bk-next");
};

(async () => {
  const b = await chromium.launch();
  let p = await pagina(b);
  const NUM = await p.evaluate(() => window.NEGOCIO.whatsapp);

  console.log("1) Botones simples");
  for (const id of ["#wa-hero", "#wa-footer"]) {
    const a = await p.$eval(id, (e) => ({ href: e.href, t: e.target, rel: e.rel }));
    ok(a.href === "https://wa.me/" + NUM && a.t === "_blank" && a.rel === "noopener", `${id} → ${a.href}`);
  }

  console.log("2) Validaciones");
  let popups = 0; p.context().on("page", () => popups++);
  await hastaDatos(p);
  await p.fill("#in-nombre", ""); await p.fill("#in-tel", ""); await p.click("#bk-next");
  ok(popups === 0 && (await p.textContent("#bk-summary")).trim() === "Te falta completar tu nombre.", "sin nombre: no abre y avisa");
  ok((await p.evaluate(() => document.activeElement.id)) === "in-nombre", "cursor en Nombre");
  await p.fill("#in-nombre", "Ana Prueba"); await p.fill("#in-tel", "11 223"); await p.click("#bk-next");
  ok(popups === 0 && (await p.textContent("#bk-summary")).trim() === "Revisá tu número de WhatsApp.", "teléfono corto: no abre y avisa");

  console.log("3) Mensaje");
  await p.fill("#in-tel", "11 4444 5555");
  const [wa] = await Promise.all([p.context().waitForEvent("page"), p.click("#bk-next")]);
  const url = new URL(wa.url()), msg = url.searchParams.get("text");
  console.log("\n" + msg + "\n");
  ok(url.origin + url.pathname === "https://wa.me/" + NUM, "va al número del negocio");
  ok(![...msg].some((c) => c.codePointAt(0) > 0xffff), "sin emojis (WhatsApp los rompe en algunos equipos)");
  ok(msg.includes("*Nombre:* Ana Prueba") && msg.includes("*WhatsApp:* 11 4444 5555"), "incluye nombre y teléfono");
  ok(/\*Día:\* [A-ZÁÉÍÓÚ][a-záéíóú]+ \d{2}\/\d{2}/.test(msg) && /\*Hora:\* \d{2}:\d{2} h/.test(msg), "día y hora con formato");

  console.log("4) Pantalla final");
  ok((await p.textContent(".done h3")) === "Listo, Ana Prueba.", "Listo, {nombre}.");
  ok((await p.$$eval(".actions > *", (e) => e.map((x) => x.textContent.trim()))).join("|") === "Abrir WhatsApp de nuevo|Cambiar algo", "dos botones");
  await p.click("#cambiar"); ok((await p.locator("[data-val][aria-pressed='true']").count()) === 1, "Cambiar algo conserva lo elegido");
  ok(!p.errs.length, "sin errores de JavaScript");
  await p.context().close();

  console.log("5) Navegador que bloquea ventanas");
  p = await pagina(b, true); await hastaDatos(p);
  await p.fill("#in-nombre", "Ana"); await p.fill("#in-tel", "1144445555");
  await Promise.all([p.waitForURL("https://wa.me/**"), p.click("#bk-next")]);
  ok(p.url().startsWith("https://wa.me/" + NUM), "abre WhatsApp en la misma pestaña");

  await b.close();
  console.log(`\n${pass} OK, ${fail} fallas`); process.exit(fail ? 1 : 0);
})();

(function () {
  "use strict";
  const D = window.CUTMAN;
  if (!D || !Array.isArray(D.servicios) || !Array.isArray(D.profesionales) || !Array.isArray(D.sucursales)) {
    // data.js no cargó o tiene un error de escritura: mostramos un aviso en lugar de una página rota
    document.body.innerHTML = '<div style="padding:48px 20px;text-align:center;font-family:system-ui,sans-serif;color:#f1e9dc;background:#0c0a08;min-height:100vh">'
      + '<h1 style="font-weight:500">The Cutman Co.</h1><p>Estamos actualizando la página. Volvé a intentar en unos minutos.</p></div>';
    console.error("data.js no se pudo leer. Revisá que no falten comas, comillas o llaves.");
    return;
  }
  const API = (D.apiUrl || "").trim();
  const $ = (s, el = document) => el.querySelector(s);
  // formato propio (igual en todos los navegadores): 30000 → $30.000
  const money = (n) => "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const DIAS_LARGO = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  const waLink = (text) => "https://wa.me/" + D.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "");
  const avatar = (p, cls = "avatar") => p.foto
    ? `<span class="${cls}"><img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy"></span>`
    : `<span class="${cls}">${esc(p.nombre[0])}</span>`;

  /* ---------------- Landing ---------------- */
  $("#wa-hero").href = waLink("Hola! Quiero hacer una consulta.");
  if (D.rating) $("#hero-rating").innerHTML = `<span class="stars" aria-hidden="true">★★★★★</span> ${Number(D.rating.estrellas).toFixed(1)} · ${esc(D.rating.resenas)} reseñas`;
  else $("#hero-rating").remove();
  if (D.promo) $("#hero-promo").innerHTML = `<span class="tag">${esc(D.promo)}</span>`;
  else $("#hero-promo").remove();
  $("#sticky-label").textContent = "Reservá tu turno" + (D.promoCorto ? " · " + D.promoCorto : "");
  $("#branches-title").textContent = D.sucursales.length === 2 ? "Dos sucursales en Tigre." : D.sucursales.length === 1 ? "Nuestra sucursal." : "Nuestras sucursales.";

  // Horarios agrupados: "Lunes a viernes 10 a 20 hs", "Sábados 10 a 19 hs", "Domingos Cerrado"
  (function renderHours() {
    const nombres = ["Domingos", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábados"];
    const orden = [1, 2, 3, 4, 5, 6, 0], grupos = [];
    const txt = (h) => h ? `${h[0]} a ${h[1]} hs` : "Cerrado";
    orden.forEach((d) => {
      const t = txt(D.horarios[d]), g = grupos[grupos.length - 1];
      if (g && g.t === t) g.dias.push(d); else grupos.push({ t, dias: [d] });
    });
    $("#hours").innerHTML = grupos.map((g) => {
      const a = nombres[g.dias[0]], b = nombres[g.dias[g.dias.length - 1]];
      const label = g.dias.length === 1 ? a : g.dias.length === 2 ? `${a} y ${b.toLowerCase()}` : `${a} a ${b.toLowerCase()}`;
      return `<div><span>${label}</span><strong>${g.t}</strong></div>`;
    }).join("");
  })();
  $("#wa-footer").href = waLink();
  $("#ig-footer").href = D.instagram;

  $("#branches").innerHTML = D.sucursales.map((s) => `
    <article class="branch">
      <h3>${esc(s.nombre)}</h3>
      <p>${esc(s.direccion)}</p>
      <div class="branch-actions">
        <button class="btn btn-gold btn-sm" data-book-branch="${s.id}">Reservar acá</button>
        <a class="btn btn-ghost btn-sm" href="${s.mapa}" target="_blank" rel="noopener">Cómo llegar</a>
      </div>
    </article>`).join("");

  $("#team").innerHTML = D.profesionales.filter((p) => p.id !== "staff").map((p) => `
    <div class="member">${avatar(p, "avatar avatar-lg")}
      <strong>${esc(p.nombre)}</strong><span>${esc(p.rol)} · ${p.sucursales.map((id) => esc(D.sucursales.find((s) => s.id === id).nombre)).join(", ")}</span>
    </div>`).join("");

  const menuPrice = (s) => {
    const ps = [s.staff, s.senior].filter((x) => typeof x === "number");
    return (ps.length > 1 && Math.min(...ps) !== Math.max(...ps) ? "desde " : "") + money(Math.min(...ps));
  };
  const seniors = D.profesionales.filter((p) => p.tarifa === "senior").map((p) => p.nombre);
  $("#menu-note").textContent = seniors.length ? `Los precios con ${seniors.join(" y ")} (Master Barber) son un poco más altos. Al reservar ves el precio exacto.` : "";

  let menuCat = D.categorias[0].id;
  function renderMenu() {
    $("#menu-chips").innerHTML = D.categorias.map((c) =>
      `<button class="chip" role="tab" aria-selected="${c.id === menuCat}" data-cat="${c.id}">${esc(c.nombre)}</button>`).join("");
    $("#menu-list").innerHTML = D.servicios.filter((s) => s.cat === menuCat).map((s) => `
      <div class="menu-row">
        <span class="name">${esc(s.nombre)}</span>
        <span class="price">${menuPrice(s)}</span>
        <span class="meta">${s.min} min${s.desc ? " · " + esc(s.desc) : ""}</span>
      </div>`).join("");
  }
  $("#menu-chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (b) { menuCat = b.dataset.cat; renderMenu(); }
  });
  renderMenu();

  /* ---------------- Reserva ----------------
     Pasos: 0 sucursal → 1 servicio → 2 día y hora → 3 barbero → 4 datos → 5 listo */
  const STEPS = [
    { title: "¿En qué sucursal te atendemos?" },
    { title: "Elegí el servicio" },
    { title: "Elegí día y horario" },
    { title: "¿Con quién te querés cortar?" },
    { title: "Tus datos" },
    { title: "¡Turno reservado!" },
  ];
  const ANY = "any";
  const state = { step: 0, sucursal: null, servicio: null, fecha: null, hora: null, pro: null, asignado: null,
    nombre: "", tel: "", nota: "", sending: false, error: "" };
  // Agenda de la sucursal: { status, busy: { [barberoId]: [[ini, fin], ...] }, all: [[ini, fin], ...] }
  let agenda = null;

  try {
    const saved = JSON.parse(localStorage.getItem("cutman-cliente") || "{}");
    state.nombre = saved.nombre || ""; state.tel = saved.tel || "";
  } catch (e) { /* sin storage */ }

  const modal = $("#booking"), body = $("#bk-body"), next = $("#bk-next");

  const getSuc = () => D.sucursales.find((s) => s.id === state.sucursal);
  const getSrv = () => D.servicios.find((s) => s.id === state.servicio);
  const proById = (id) => D.profesionales.find((p) => p.id === id);
  const priceOf = (srv, pro) => srv[pro.tarifa];
  // barberos de la sucursal que hacen el servicio
  const prosFor = (srv, suc = state.sucursal) => D.profesionales.filter((p) => p.sucursales.includes(suc) && priceOf(srv, p) != null);
  const priceRange = (srv) => {
    const ps = prosFor(srv).map((p) => priceOf(srv, p));
    return { min: Math.min(...ps), max: Math.max(...ps) };
  };
  const priceLabel = (srv) => { const r = priceRange(srv); return (r.min !== r.max ? "desde " : "") + money(r.min); };
  // barbero final del turno (si eligió "el primero disponible", el asignado)
  const finalPro = () => proById(state.pro === ANY ? state.asignado : state.pro);

  function open(sucursalId) {
    if (state.step === 5) reset();
    if (sucursalId) { reset(); state.sucursal = sucursalId; state.step = 1; }
    else if (state.step === 0 && D.sucursales.length === 1) { state.sucursal = D.sucursales[0].id; state.step = 1; }
    modal.hidden = false; document.body.classList.add("no-scroll");
    render();
  }
  function close() { modal.hidden = true; document.body.classList.remove("no-scroll"); }
  function reset() {
    Object.assign(state, { step: 0, sucursal: null, servicio: null, fecha: null, hora: null, pro: null, asignado: null, nota: "", error: "" });
  }

  document.querySelectorAll("[data-open-booking]").forEach((b) => b.addEventListener("click", () => open()));
  $("#branches").addEventListener("click", (e) => {
    const b = e.target.closest("[data-book-branch]"); if (b) open(b.dataset.bookBranch);
  });
  $("#bk-close").addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
  $("#bk-back").addEventListener("click", () => { if (state.step > 0 && !state.sending) { state.step--; state.error = ""; render(); } });
  next.addEventListener("click", async () => {
    if (state.step === 4) { if (validate()) await confirmBooking(); return; }
    state.step++; state.error = ""; render();
  });

  function canContinue() {
    switch (state.step) {
      case 0: return !!state.sucursal;
      case 1: return !!state.servicio;
      case 2: return !!(state.fecha && state.hora);
      case 3: return !!state.pro;
      case 4: return !state.sending;
      default: return false;
    }
  }

  function render() {
    const s = state.step;
    $("#bk-title").textContent = STEPS[s].title;
    $("#bk-step-label").innerHTML = (s < 5 ? `Paso ${s + 1} de 5` : "Listo") + (API ? "" : ' <span class="demo-tag">Demo · no se guarda</span>');
    $("#bk-bar").style.width = ((Math.min(s, 5) + 1) / 6 * 100) + "%";
    $("#bk-back").disabled = s === 0 || s === 5;
    $("#bk-foot").hidden = s === 5;
    next.textContent = s === 4 ? (state.sending ? "Reservando…" : "Confirmar turno") : "Continuar";
    [renderSucursal, renderServicio, renderFecha, renderPro, renderDatos, renderDone][s]();
    next.disabled = !canContinue();
    renderSummary();
    body.scrollTop = 0;
  }

  function renderSummary() {
    const srv = getSrv(), pro = state.pro ? finalPro() : null;
    let html = "";
    if (state.sucursal) html = `<strong>${esc(getSuc().nombre)}</strong>`;
    if (srv) html = `<strong>${esc(srv.nombre)}</strong>${pro ? money(priceOf(srv, pro)) : priceLabel(srv)} · ${srv.min} min`;
    if (srv && state.fecha && state.hora) html = `<strong>${esc(srv.nombre)}</strong>${fmtFechaCorta(state.fecha)} · ${state.hora} hs${pro ? " · " + esc(pro.nombre) : ""}`;
    $("#bk-summary").innerHTML = html;
  }

  // Selección genérica: actualiza estado sin re-render completo
  function bindOpts(key, after) {
    body.querySelectorAll("[data-val]").forEach((b) => b.addEventListener("click", () => {
      state[key] = b.dataset.val;
      body.querySelectorAll("[data-val]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      if (after) after();
      next.disabled = !canContinue();
      renderSummary();
    }));
  }

  /* Paso 0: sucursal */
  function renderSucursal() {
    body.innerHTML = `<div class="opts">${D.sucursales.map((s) => `
      <div class="opt-wrap">
        <button class="opt" data-val="${s.id}" aria-pressed="${state.sucursal === s.id}">
          <span class="pin" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
          </span>
          <span class="opt-main"><span class="opt-title">${esc(s.nombre)}</span><span class="opt-sub">${esc(s.direccion)}</span>
            <span class="opt-desc">${esc(D.profesionales.filter((p) => p.sucursales.includes(s.id)).map((p) => p.nombre).join(" · "))}</span></span>
          <span class="opt-check">✓</span>
        </button>
        <a class="maps-link" href="${s.mapa}" target="_blank" rel="noopener">Ver en Google Maps ↗</a>
      </div>`).join("")}</div>`;
    bindOpts("sucursal", () => {
      agenda = null; state.hora = null; state.pro = null;
      const srv = getSrv();
      if (srv && !prosFor(srv).length) state.servicio = null;
    });
  }

  /* Paso 1: servicio */
  function renderServicio() {
    const disp = D.servicios.filter((s) => prosFor(s).length);
    const cats = D.categorias.filter((c) => disp.some((s) => s.cat === c.id));
    body.innerHTML = `
      <p class="opt-sub" style="margin:0 0 14px"><span class="tag">${esc(D.promo)}</span></p>
      ${cats.map((c) => `
        <p class="group-title">${esc(c.nombre)}</p>
        <div class="opts">${disp.filter((s) => s.cat === c.id).map((s) => `
          <button class="opt" data-val="${s.id}" aria-pressed="${state.servicio === s.id}">
            <span class="opt-main">
              <span class="opt-title">${esc(s.nombre)}${s.destacado ? '<span class="badge">Más pedido</span>' : ""}</span>
              <span class="opt-sub">${s.min} min</span>
              ${s.desc ? `<span class="opt-desc">${esc(s.desc)}</span>` : ""}
            </span>
            <span class="opt-price">${priceLabel(s)}</span>
          </button>`).join("")}</div>`).join("")}`;
    bindOpts("servicio", () => { state.hora = null; state.pro = null; });
  }

  /* --- Disponibilidad ---
     Un horario está libre si al menos un barbero de la sucursal que hace ese servicio
     trabaja a esa hora y no tiene nada en el calendario.
     Con apiUrl se lee el Google Calendar; sin apiUrl (demo) los ocupados se simulan. */
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }

  async function loadAgenda(force) {
    if (!API || (!force && agenda && agenda.status !== "error")) return;
    agenda = { status: "loading", busy: {}, all: [] };
    const from = new Date(); from.setHours(0, 0, 0, 0);
    const to = new Date(from); to.setDate(to.getDate() + D.diasVisibles + 1);
    try {
      const r = await fetch(`${API}?action=busy&from=${from.getTime()}&to=${to.getTime()}`);
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "error");
      agenda = { status: "ok", busy: j.busy || {}, all: j.all || [] };
    } catch (e) {
      agenda = { status: "error", busy: {}, all: [] };
    }
    if (state.step === 2 && !modal.hidden) render();
  }

  const isoDate = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const parseISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const fmtFechaCorta = (iso) => { const d = parseISO(iso); return `${DIAS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`; };
  const fmtFechaLarga = (iso) => { const d = parseISO(iso); return `${DIAS_LARGO[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const toMin = (hora) => { const [h, m] = hora.split(":").map(Number); return h * 60 + m; };
  const slotStart = (iso, hora) => { const d = parseISO(iso); d.setHours(0, toMin(hora), 0, 0); return d; };

  function trabaja(p, iso, hora, dur) {
    const h = (p.horarios || D.horarios)[parseISO(iso).getDay()];
    return !!h && toMin(hora) >= h[0] * 60 && toMin(hora) + dur <= h[1] * 60;
  }
  function ocupado(p, iso, hora, dur) {
    if (!API) return hash(iso + hora + p.id) < 0.42;
    const s = slotStart(iso, hora).getTime(), e = s + dur * 60000;
    const overlap = ([bs, be]) => s < be && e > bs;
    return (agenda.busy[p.id] || []).some(overlap) || agenda.all.some(overlap);
  }
  function libres(iso, hora) {
    const srv = getSrv();
    return prosFor(srv).filter((p) => trabaja(p, iso, hora, srv.min) && !ocupado(p, iso, hora, srv.min));
  }

  function slotsFor(iso) {
    const d = parseISO(iso), h = D.horarios[d.getDay()];
    if (!h) return [];
    const srv = getSrv(), out = [], limite = Date.now() + 30 * 60000;
    // los horarios del local, más los de barberos que tengan horario propio
    let apertura = h[0], cierre = h[1];
    prosFor(srv).forEach((p) => { const ph = p.horarios && p.horarios[d.getDay()]; if (ph) { apertura = Math.min(apertura, ph[0]); cierre = Math.max(cierre, ph[1]); } });
    for (let m = apertura * 60; m + srv.min <= cierre * 60; m += D.intervaloMin) {
      const hora = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
      out.push({ hora, libre: slotStart(iso, hora).getTime() > limite && libres(iso, hora).length > 0 });
    }
    return out;
  }

  /* Paso 2: día y hora */
  function renderFecha() {
    if (API) {
      if (!agenda || agenda.status === "loading") {
        body.innerHTML = `<p class="empty"><span class="spinner"></span>Buscando horarios disponibles…</p>`;
        if (!agenda) loadAgenda();
        return;
      }
      if (agenda.status === "error") {
        body.innerHTML = `<div class="empty">No pudimos cargar la agenda.<div class="actions">
          <button class="btn btn-gold" id="retry">Reintentar</button>
          <a class="btn btn-ghost" href="${waLink("Hola! Quiero sacar un turno.")}" target="_blank" rel="noopener">Pedir turno por WhatsApp</a></div></div>`;
        $("#retry").addEventListener("click", () => { loadAgenda(true); render(); });
        return;
      }
    }
    const days = [], today = new Date(); today.setHours(0, 0, 0, 0);
    for (let i = 0; i < D.diasVisibles; i++) { const d = new Date(today); d.setDate(today.getDate() + i); days.push(d); }
    const hasFree = (iso) => slotsFor(iso).some((s) => s.libre);
    if (!state.fecha || !hasFree(state.fecha)) {
      const first = days.find((d) => hasFree(isoDate(d)));
      state.fecha = first ? isoDate(first) : null; state.hora = null;
    } else if (state.hora && !slotsFor(state.fecha).some((s) => s.hora === state.hora && s.libre)) {
      state.hora = null;
    }
    body.innerHTML = `
      ${state.error ? `<p class="alert">${esc(state.error)}</p>` : ""}
      <div class="month" id="bk-month"></div>
      <div class="days">${days.map((d) => {
        const iso = isoDate(d), ok = hasFree(iso);
        return `<button class="day" data-day="${iso}" aria-pressed="${state.fecha === iso}" ${ok ? "" : "disabled"}>
          <small>${dayLabel(d, today)}</small><b>${d.getDate()}</b></button>`;
      }).join("")}</div>
      <div id="bk-slots"></div>`;
    body.querySelectorAll("[data-day]").forEach((b) => b.addEventListener("click", () => {
      state.fecha = b.dataset.day; state.hora = null; state.pro = null;
      body.querySelectorAll("[data-day]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      drawSlots(); next.disabled = !canContinue(); renderSummary();
    }));
    drawSlots();
  }
  function dayLabel(d, today) {
    const diff = Math.round((d - today) / 86400000);
    return diff === 0 ? "Hoy" : diff === 1 ? "Mañana" : DIAS[d.getDay()];
  }
  function drawSlots() {
    const wrap = $("#bk-slots");
    if (!state.fecha) { wrap.innerHTML = `<p class="empty">No hay turnos disponibles en los próximos días. Escribinos por WhatsApp.</p>`; return; }
    const fl = fmtFechaLarga(state.fecha); $("#bk-month").textContent = fl[0].toUpperCase() + fl.slice(1);
    const slots = slotsFor(state.fecha);
    const groups = [["Mañana", (h) => h < "13:00"], ["Tarde", (h) => h >= "13:00" && h < "17:00"], ["Noche", (h) => h >= "17:00"]];
    wrap.innerHTML = groups.map(([name, fn]) => {
      const g = slots.filter((s) => fn(s.hora));
      if (!g.length) return "";
      return `<p class="group-title">${name}</p><div class="slots">${g.map((s) =>
        `<button class="slot" data-hora="${s.hora}" aria-pressed="${state.hora === s.hora}" ${s.libre ? "" : "disabled aria-label='" + s.hora + " ocupado'"}>${s.hora}</button>`).join("")}</div>`;
    }).join("");
    wrap.querySelectorAll("[data-hora]").forEach((b) => b.addEventListener("click", () => {
      state.hora = b.dataset.hora; state.pro = null;
      wrap.querySelectorAll("[data-hora]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      next.disabled = !canContinue(); renderSummary();
    }));
  }

  /* Paso 3: barbero (según disponibilidad en ese día y hora) */
  function renderPro() {
    const srv = getSrv(), todos = prosFor(srv), free = libres(state.fecha, state.hora);
    // "el primero disponible" → el de menor precio entre los libres
    const mejor = free.slice().sort((a, b) => priceOf(srv, a) - priceOf(srv, b))[0];
    state.asignado = mejor ? mejor.id : null;
    if (state.pro && state.pro !== ANY && !free.some((p) => p.id === state.pro)) state.pro = null;
    if (state.pro === ANY && !mejor) state.pro = null;
    const fl = fmtFechaLarga(state.fecha);
    body.innerHTML = `
      <p class="opt-sub" style="margin:0 0 14px">${esc(fl[0].toUpperCase() + fl.slice(1))} · ${state.hora} hs</p>
      <div class="opts">
        ${free.length > 1 ? `
        <button class="opt" data-val="${ANY}" aria-pressed="${state.pro === ANY}">
          <span class="avatar">✂</span>
          <span class="opt-main"><span class="opt-title">El primero disponible</span>
          <span class="opt-sub">Te asignamos un barbero libre</span></span>
          <span class="opt-price">${money(priceOf(srv, mejor))}</span>
        </button>` : ""}
        ${todos.map((p) => {
          const ok = free.includes(p);
          return `<button class="opt" data-val="${p.id}" aria-pressed="${state.pro === p.id}" ${ok ? "" : "disabled"}>
            ${avatar(p)}
            <span class="opt-main"><span class="opt-title">${esc(p.nombre)}${p.tarifa === "senior" ? '<span class="badge">Senior</span>' : ""}</span>
            <span class="opt-sub">${ok ? esc(p.rol) : "No disponible a esa hora"}</span></span>
            <span class="opt-price">${ok ? money(priceOf(srv, p)) : ""}</span>
          </button>`;
        }).join("")}
      </div>
      ${free.length < todos.length ? `<p class="note">¿Querés atenderte con alguien en particular que no está libre? Volvé y probá otro horario.</p>` : ""}`;
    bindOpts("pro");
  }

  /* Paso 4: datos */
  function renderDatos() {
    body.innerHTML = `
      ${state.error ? `<p class="alert">${esc(state.error)}</p>` : ""}
      <label class="field" id="f-nombre"><span>Nombre y apellido</span>
        <input id="in-nombre" autocomplete="name" maxlength="80" value="${esc(state.nombre)}" placeholder="Ej: Juan Pérez">
        <div class="err">Ingresá tu nombre.</div></label>
      <label class="field" id="f-tel"><span>WhatsApp</span>
        <input id="in-tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="25" value="${esc(state.tel)}" placeholder="Ej: 11 6225 8491">
        <div class="err">Ingresá un número válido (mínimo 8 dígitos).</div></label>
      <label class="field"><span>Comentario (opcional)</span>
        <textarea id="in-nota" rows="2" maxlength="300" placeholder="Algo que debamos saber">${esc(state.nota)}</textarea></label>
      <p class="policy">Si no podés venir, avisanos con anticipación así liberamos el turno.</p>`;
    ["nombre", "tel", "nota"].forEach((k) => $("#in-" + k).addEventListener("input", (e) => {
      state[k] = e.target.value; const f = $("#f-" + k); if (f) f.classList.remove("invalid");
    }));
  }
  function validate() {
    const okN = state.nombre.trim().length >= 2, okT = state.tel.replace(/\D/g, "").length >= 8;
    $("#f-nombre").classList.toggle("invalid", !okN);
    $("#f-tel").classList.toggle("invalid", !okT);
    if (!okN) $("#in-nombre").focus(); else if (!okT) $("#in-tel").focus();
    return okN && okT;
  }

  async function confirmBooking() {
    try { localStorage.setItem("cutman-cliente", JSON.stringify({ nombre: state.nombre.trim(), tel: state.tel.trim() })); } catch (e) { /* */ }
    state.error = "";
    if (API) {
      state.sending = true; render();
      const srv = getSrv(), pro = finalPro(), suc = getSuc(), start = slotStart(state.fecha, state.hora).getTime();
      try {
        // text/plain evita el "preflight" de CORS con Google Apps Script
        const r = await fetch(API, { method: "POST", body: JSON.stringify({
          pro: pro.id, start, min: srv.min,
          servicio: srv.nombre, precio: priceOf(srv, pro), sucursal: suc.nombre + " — " + suc.direccion,
          nombre: state.nombre.trim(), tel: state.tel.trim(), nota: state.nota.trim(),
        }) });
        const j = await r.json();
        state.sending = false;
        if (!j.ok) {
          if (j.error === "ocupado") {
            state.error = `${pro.nombre} se acaba de ocupar a las ${state.hora}. Elegí otro horario o barbero.`;
            state.pro = null; state.step = 2; loadAgenda(true);
          } else {
            state.error = "No pudimos reservar el turno (" + j.error + "). Probá de nuevo o escribinos por WhatsApp.";
          }
          render(); return;
        }
        // el turno nuevo ya cuenta como ocupado
        (agenda.busy[pro.id] = agenda.busy[pro.id] || []).push([start, start + srv.min * 60000]);
      } catch (e) {
        state.sending = false;
        state.error = "Sin conexión con la agenda. Probá de nuevo o escribinos por WhatsApp.";
        render(); return;
      }
    }
    state.step = 5; render();
  }

  function mensajeWA() {
    const srv = getSrv(), pro = finalPro(), suc = getSuc();
    return [
      API ? `Hola! Reservé un turno en ${D.nombre}:` : `Hola! Quiero confirmar mi turno en ${D.nombre}:`,
      `• Servicio: ${srv.nombre}`,
      `• Barbero: ${pro.nombre}`,
      `• Sucursal: ${suc.nombre}`,
      `• Día: ${fmtFechaLarga(state.fecha)} a las ${state.hora} hs`,
      `• Nombre: ${state.nombre.trim()}`,
      `• Tel: ${state.tel.trim()}`,
      state.nota.trim() ? `• Comentario: ${state.nota.trim()}` : "",
    ].filter(Boolean).join("\n");
  }

  function gcalLink() {
    const srv = getSrv(), suc = getSuc(), start = slotStart(state.fecha, state.hora), end = new Date(start.getTime() + srv.min * 60000);
    const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    return "https://calendar.google.com/calendar/render?action=TEMPLATE"
      + "&text=" + encodeURIComponent(D.nombre + " — " + srv.nombre)
      + "&dates=" + f(start) + "/" + f(end)
      + "&location=" + encodeURIComponent(suc.nombre + ", " + suc.direccion);
  }

  /* Paso 5: listo */
  function renderDone() {
    const srv = getSrv(), pro = finalPro(), suc = getSuc();
    body.innerHTML = `
      <div class="done">
        <div class="done-icon">✓</div>
        <h3>Te esperamos, ${esc(state.nombre.trim().split(" ")[0])}.</h3>
        <p>${API ? "Tu turno ya quedó agendado." : "Enviá el mensaje por WhatsApp para confirmar tu turno."}</p>
        <div class="ticket">
          <div class="ticket-head">${avatar(pro)}<div><p class="eyebrow" style="margin-bottom:6px">${esc(suc.nombre)}</p><h3>${esc(srv.nombre)}</h3></div></div>
          <div class="ticket-row"><span>Día</span><b>${fmtFechaLarga(state.fecha)}</b></div>
          <div class="ticket-row"><span>Hora</span><b>${state.hora} hs · ${srv.min} min</b></div>
          <div class="ticket-row"><span>Barbero</span><b>${esc(pro.nombre)}</b></div>
          <div class="ticket-row"><span>Dirección</span><b>${esc(suc.direccion)}</b></div>
          <div class="ticket-row ticket-total"><span>Total</span><b>${money(priceOf(srv, pro))}</b></div>
        </div>
        <div class="actions">
          <a class="btn btn-gold" href="${waLink(mensajeWA())}" target="_blank" rel="noopener">${API ? "Avisar por WhatsApp" : "Confirmar por WhatsApp"}</a>
          <a class="btn btn-ghost" href="${gcalLink()}" target="_blank" rel="noopener">Agregar a mi Google Calendar</a>
          <a class="btn btn-ghost" href="${suc.mapa}" target="_blank" rel="noopener">Cómo llegar</a>
        </div>
      </div>`;
  }
})();

// Homepage: intro, kinetic hook, 3D proof stage, ghost, error cards,
// find-the-errors game, per-trade previews, works peek, quiz.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Vibrate only after a real tap (browsers block it otherwise).
  const buzz = (p) => { if (navigator.userActivation?.hasBeenActive && navigator.vibrate) navigator.vibrate(p); };

  /* ---------- Opening intro (once per session, about one second) ---------- */
  const intro = $("[data-intro]");
  const introOn = document.documentElement.classList.contains("has-intro");
  let startHero = () => {};
  const heroReady = new Promise((resolve) => { startHero = resolve; });
  if (intro && introOn) {
    const type = $("[data-intro-type]", intro);
    const text = "techspectra";
    let k = 0, done = false;
    const finish = () => {
      if (done) return; done = true;
      sessionStorage.setItem("ts-intro", "1");
      intro.classList.add("out");
      document.documentElement.classList.remove("intro-lock");
      setTimeout(startHero, 200);
      setTimeout(() => intro.remove(), 1000);
    };
    setTimeout(function typeNext() {
      if (done) return;
      type.innerHTML = `<b>&gt;_</b> ${text.slice(0, ++k)}`;
      if (k < text.length) setTimeout(typeNext, 32); else setTimeout(finish, 260);
    }, 420);
    $("[data-intro-skip]", intro).addEventListener("click", finish);
    ["keydown", "wheel", "touchstart"].forEach((ev) => window.addEventListener(ev, finish, { once: true, passive: true }));
    intro.addEventListener("click", finish);
  } else {
    intro?.remove();
    startHero();
  }

  /* ---------- Big TechSpectra wordmark that flies into the navbar as you scroll ---------- */
  const heroBrand = $("[data-hero-brand]");
  const navBrand = $(".site-header .header-inner > .brand");
  if (heroBrand && navBrand) {
    document.documentElement.classList.add("hb-on");
    let start = null, raf = 0;
    const measure = () => {
      heroBrand.style.transform = ""; heroBrand.style.opacity = "";
      const hb = heroBrand.getBoundingClientRect(), nb = navBrand.getBoundingClientRect();
      start = {
        top: hb.top + window.scrollY, left: hb.left, h: hb.height,
        navTop: nb.top, navLeft: nb.left, navH: nb.height
      };
      start.end = Math.max(60, start.top - start.navTop);
      apply();
    };
    const apply = () => {
      raf = 0;
      if (!start) return;
      const y = window.scrollY;
      const p = Math.min(1, Math.max(0, y / start.end));
      const e = 1 - Math.pow(1 - p, 2);
      const scale = 1 - e * (1 - start.navH / start.h);
      const dx = (start.navLeft - start.left) * e;
      // Natural scroll moves it up; once p reaches 1 it sits exactly on the navbar logo.
      const extraY = p >= 1 ? y - start.end : 0;
      heroBrand.style.transform = `translate3d(${dx}px, ${extraY}px, 0) scale(${scale})`;
      const fade = Math.min(1, Math.max(0, (p - 0.82) / 0.18));
      heroBrand.style.opacity = String(1 - fade);
      document.documentElement.style.setProperty("--hb-nav", fade.toFixed(3));
    };
    if (reduce) { document.documentElement.classList.remove("hb-on"); }
    else {
      heroReady.then(() => requestAnimationFrame(measure));
      window.addEventListener("resize", () => requestAnimationFrame(measure));
      window.addEventListener("scroll", apply, { passive: true });
    }
  }

  /* ---------- Kinetic hook ---------- */
  const kinetic = $("[data-kinetic]");
  if (kinetic) {
    window.tsSplitWords(kinetic);
    heroReady.then(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => kinetic.classList.add("is-in")));
      if (!reduce) {
        $$(".w", kinetic).filter((w) => !w.closest("mark")).forEach((w, n) => {
          setTimeout(() => { w.classList.add("hot"); setTimeout(() => w.classList.remove("hot"), 260); }, 500 + n * 90);
        });
      }
    });
  }

  /* ---------- 3D proof stage follows the pointer ---------- */
  const stage = $("[data-tilt]");
  if (stage && finePointer && !reduce) {
    const inner = $(".stage3d-inner", stage);
    window.addEventListener("pointermove", (e) => {
      const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      inner.style.setProperty("--ry", `${(-14 + x * 16).toFixed(2)}deg`);
      inner.style.setProperty("--rx", `${(8 - y * 10).toFixed(2)}deg`);
    }, { passive: true });
  }

  /* ---------- Ghost ---------- */
  const ghost = $("[data-ghost]");
  const bubble = $("[data-bubble]");
  if (ghost && bubble) {
    const lines = [
      "Il 53% delle visite da telefono si perde se il sito ci mette più di 3 secondi. Dato di Google.",
      "Un sito vecchio fa pensare che tu sia chiuso. Anche se lavori ogni giorno.",
      "Lavoro dietro le quinte. Il protagonista è la tua attività.",
      ">_ fai il test qui sotto: in 30 secondi sai come sta il tuo sito.",
      "Non mordo. Scrivo solo codice.",
      "Questi due siti? Li ho fatti io. Scorri e guardali da vicino."
    ];
    let n = 0;
    ghost.addEventListener("click", () => {
      bubble.textContent = lines[n++ % lines.length];
      bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop");
      ghost.classList.remove("boo"); void ghost.offsetWidth; ghost.classList.add("boo");
    });
  }

  /* ---------- Error cards: drag either way, or use the button ---------- */
  const stack = $("[data-stack]");
  if (stack) {
    const cards = $$(".s-card", stack);
    const bars = $$(".stack-progress i");
    const order = cards.map((_, k) => k);
    const layout = () => {
      order.forEach((idx, depth) => {
        const c = cards[idx];
        c.style.setProperty("--depth", Math.min(depth, 3));
        c.style.zIndex = String(cards.length - depth);
        c.setAttribute("aria-hidden", depth === 0 ? "false" : "true");
        c.inert = depth !== 0;
      });
      bars.forEach((b, k) => b.classList.toggle("on", k <= order[0]));
    };
    const next = (dir = 1) => {
      const top = cards[order[0]];
      top.classList.add("fly");
      top.style.transform = reduce ? "" : `translate3d(${dir * 125}%, -4%, 0) rotate(${dir * 14}deg)`;
      top.style.opacity = "0";
      setTimeout(() => {
        top.classList.remove("fly");
        top.style.transform = ""; top.style.opacity = "";
        order.push(order.shift());
        layout();
      }, reduce ? 0 : 300);
    };
    const prev = () => { order.unshift(order.pop()); layout(); };
    let startX = 0, dx = 0, dragging = false, active = null;
    stack.addEventListener("pointerdown", (e) => {
      active = cards[order[0]];
      if (!active.contains(e.target)) return;
      dragging = true; startX = e.clientX; dx = 0;
      active.classList.add("dragging");
      active.setPointerCapture(e.pointerId);
    });
    stack.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      active.style.transform = `translate3d(${dx}px, 0, 0) rotate(${dx / 22}deg)`;
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      active.classList.remove("dragging");
      if (Math.abs(dx) > 80) next(Math.sign(dx)); else active.style.transform = "";
    };
    stack.addEventListener("pointerup", end);
    stack.addEventListener("pointercancel", end);
    stack.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); next(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    });
    $("[data-stack-next]")?.addEventListener("click", () => next(1));
    layout();
  }

  /* ---------- Find-the-errors game: start screen, then one error at a time ---------- */
  const phone = $("[data-phone]");
  if (phone) {
    const screen = $(".phone-screen", phone);
    const spots = $$(".hs", phone);
    const log = $("[data-fix-log]");
    const found = $("[data-found]");
    const timeEl = $("[data-time]");
    const win = $("[data-win]");
    const coach = $("[data-coach]", phone);
    const startBox = $("[data-start]", phone);
    const ORDER = ["speed", "read", "call", "hours"];
    const TIPS = {
      speed: ["Errore 1 di 4", "Il sito ci mette 6 secondi. Tocca il punto rosso."],
      read: ["Errore 2 di 4", "Il titolo non si legge e non dice niente. Tocca qui."],
      call: ["Errore 3 di 4", "Non c'è un modo veloce per chiamare. Tocca qui."],
      hours: ["Errore 4 di 4", "Gli orari sono in fondo, nascosti. Tocca qui."]
    };
    const messages = {
      speed: ">_ immagini compresse, codice alleggerito: ora si apre subito",
      hours: ">_ orari e stato di apertura portati in cima",
      call: ">_ aggiunti i pulsanti Chiama e WhatsApp",
      read: ">_ titolo chiaro, testo più grande, contrasto giusto"
    };
    let start = 0, timer = 0, count = 0, playing = false;
    const tick = () => { timeEl.textContent = String(Math.floor((performance.now() - start) / 1000)); };
    const startTimer = () => { if (!start) { start = performance.now(); timer = setInterval(tick, 250); } };
    const isFixed = (k) => phone.classList.contains(`fix-${k}`);
    const guide = () => {
      const next = ORDER.find((k) => !isFixed(k));
      spots.forEach((s) => { s.classList.toggle("next", s.dataset.fix === next); s.classList.toggle("dim", playing && s.dataset.fix !== next && !isFixed(s.dataset.fix)); });
      if (!next || !playing) { coach.classList.remove("show"); return; }
      const s = $(`.hs[data-fix="${next}"]`, phone);
      coach.innerHTML = `<b>${TIPS[next][0]}</b>${TIPS[next][1]}`;
      const sw = screen.clientWidth, cw = Math.min(190, sw - 24);
      const onRight = s.offsetLeft > sw / 2;
      const left = onRight ? Math.max(8, s.offsetLeft - cw - 6) : Math.min(sw - cw - 8, s.offsetLeft + s.offsetWidth + 6);
      const top = Math.min(screen.clientHeight - 80, Math.max(8, s.offsetTop - 4));
      coach.style.width = `${cw}px`; coach.style.left = `${left}px`; coach.style.top = `${top}px`;
      coach.classList.add("show");
    };
    const begin = () => {
      playing = true;
      phone.classList.add("playing");
      startBox.classList.add("gone");
      startTimer();
      log.textContent = ">_ trova il primo errore";
      guide();
    };
    $("[data-start-btn]", phone).addEventListener("click", begin);
    const fix = (key, silent) => {
      if (isFixed(key)) return;
      phone.classList.add(`fix-${key}`);
      $(`.hs[data-fix="${key}"]`, phone)?.classList.add("gone");
      const li = $(`[data-li="${key}"]`);
      li?.classList.add("done", "pop");
      count++; found.textContent = String(count);
      if (!silent) log.textContent = messages[key];
      setTimeout(guide, 350);
      if (count === 4) {
        clearInterval(timer); tick();
        const secs = Number(timeEl.textContent);
        $("[data-win-time]").textContent = secs === 1 ? "1 secondo" : `${secs} secondi`;
        win.hidden = false;
        log.textContent = ">_ sito sistemato";
        playing = false; guide();
      }
    };
    spots.forEach((s) => s.addEventListener("click", () => { if (!playing) begin(); buzz(25); fix(s.dataset.fix); }));
    window.addEventListener("resize", () => { if (playing) guide(); });
    const celebrate = () => {
      if (reduce) return;
      for (let i = 0; i < 24; i++) {
        const c = document.createElement("i");
        const a = Math.random() * Math.PI * 2, r = 80 + Math.random() * 120;
        c.style.cssText = `position:absolute;left:50%;top:45%;width:8px;height:8px;border-radius:2px;z-index:9;background:${["#7CC8FF", "#5BE39A", "#F2C94C", "#FF7A90"][i % 4]};transition:transform .9s cubic-bezier(.2,.7,.2,1),opacity .9s;`;
        screen.append(c);
        requestAnimationFrame(() => { c.style.transform = `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${r * 3}deg)`; c.style.opacity = "0"; });
        setTimeout(() => c.remove(), 1000);
      }
      buzz([30, 40, 30]);
    };
    new MutationObserver(() => { if (!win.hidden) { celebrate(); if (window.matchMedia("(max-width: 960px)").matches) win.scrollIntoView({ behavior: "smooth", block: "center" }); } }).observe(win, { attributes: true, attributeFilter: ["hidden"] });
    let timers = [];
    $("[data-fix-all]")?.addEventListener("click", () => {
      if (!playing) begin();
      timers.forEach(clearTimeout); timers = [];
      ORDER.filter((k) => !isFixed(k)).forEach((k, i) => timers.push(setTimeout(() => fix(k), reduce ? 0 : i * 650)));
    });
    $("[data-fix-reset]")?.addEventListener("click", () => {
      timers.forEach(clearTimeout); timers = [];
      ORDER.forEach((k) => phone.classList.remove(`fix-${k}`));
      spots.forEach((s) => s.classList.remove("gone"));
      $$(".found-list li").forEach((li) => li.classList.remove("done", "pop"));
      count = 0; found.textContent = "0"; win.hidden = true;
      clearInterval(timer); start = 0; timeEl.textContent = "0";
      playing = false; phone.classList.remove("playing"); startBox.classList.remove("gone"); guide();
      log.textContent = ">_ premi Inizia";
    });
  }

  /* ---------- Per-trade previews: each trade gets its own layout ---------- */
  const pz = $("[data-pz-site]");
  if (pz) {
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const T = {
      "Parrucchiere": {
        icon: "scissors", ph: "Salone Elena", bg: "#FDF2F6", acc: "#9D174D", font: "var(--font)", rad: "99px",
        nav: ["Servizi", "Galleria", "Prenota"],
        hero: (n) => `<span class="t-k"><i class="ph ph-sparkle"></i> ${n}</span><p class="t-h">Scegli l'orario. Al resto pensiamo noi.</p>`,
        body: () => `<div class="t-days"><span>Lun<b>12</b></span><span class="on">Mar<b>13</b></span><span>Mer<b>14</b></span><span>Gio<b>15</b></span><span>Ven<b>16</b></span></div>
          <div class="t-slots" data-slots><button type="button" aria-pressed="false">9:00</button><button type="button" aria-pressed="true">10:30</button><button type="button" aria-pressed="false">11:15</button><button type="button" aria-pressed="false">15:00</button><button type="button" aria-pressed="false">17:45</button></div>
          <button class="t-btn" type="button" style="width:100%;justify-content:center"><i class="ph ph-calendar-check"></i> Prenota alle <span data-slot>10:30</span></button>`
      },
      "Bar e caffè": {
        icon: "coffee", ph: "Bar Centrale", bg: "#FFF6E8", acc: "#B45309", font: "var(--font)", rad: "12px",
        nav: ["Menu", "Orari", "Dove siamo"],
        hero: (n) => `<span class="t-k"><i class="ph ph-sun-horizon"></i> Aperti dalle 6:30</span><p class="t-h">La colazione che ti aspetta, da ${n}.</p><button class="t-btn" type="button"><i class="ph ph-list"></i> Vedi il menu</button>`,
        body: () => `<div class="t-open"><span class="dot"></span><div><b>Aperto ora</b><br><small>Chiude alle 20:00</small></div><i class="ph ph-map-pin" style="margin-left:auto;font-size:22px;color:var(--acc)"></i></div>
          <div class="t-row" style="margin-top:10px"><div class="t-card"><i class="ph ph-coffee"></i><div><b>Espresso e cappuccino</b><small>La miscela della casa</small></div></div><div class="t-card"><i class="ph ph-cookie"></i><div><b>Brioche del giorno</b><small>Sfornate ogni mattina</small></div></div></div>`
      },
      "Ristorante": {
        icon: "fork-knife", ph: "Trattoria del Ponte", bg: "#FBF3EE", acc: "#991B1B", font: "Georgia, 'Times New Roman', serif", rad: "4px",
        nav: ["Menu", "Prenota", "Contatti"],
        hero: (n) => `<span class="t-k" style="font-family:var(--font)"><i class="ph ph-wine"></i> Cucina di casa</span><p class="t-h" style="font-weight:400;letter-spacing:-.01em">${n}</p>`,
        body: () => `<div class="t-menu"><div><span>Risotto allo zafferano</span><small>primo</small></div><div><span>Brasato con polenta</span><small>secondo</small></div><div><span>Torta di nonna Lina</span><small>dolce</small></div></div>
          <div class="t-counter" style="font-family:var(--font)"><span>Tavolo per</span><button type="button" data-cnt="-1" aria-label="Meno persone">−</button><b data-cnt-v>2</b><button type="button" data-cnt="1" aria-label="Più persone">+</button><button class="t-btn" type="button" style="margin:0 0 0 auto"><i class="ph ph-check"></i> Prenota</button></div>`
      },
      "Officina": {
        icon: "wrench", ph: "Officina Riva", bg: "#EEF2F6", acc: "#1D4ED8", font: "var(--font)", rad: "8px",
        nav: ["Servizi", "Chi siamo", "Contatti"],
        hero: (n) => `<span class="t-k"><i class="ph ph-car"></i> ${n}</span><p class="t-h">La tua auto in mani sicure.</p>`,
        body: () => `<div class="t-row"><div class="t-card"><i class="ph ph-wrench"></i><div><b>Tagliando</b><small>Con promemoria via email</small></div><i class="ph ph-caret-right" style="margin-left:auto;font-size:16px"></i></div><div class="t-card"><i class="ph ph-tire"></i><div><b>Gomme e cambio stagione</b><small>Deposito incluso</small></div><i class="ph ph-caret-right" style="margin-left:auto;font-size:16px"></i></div><div class="t-card"><i class="ph ph-engine"></i><div><b>Diagnosi</b><small>Ti spieghiamo cosa c'è da fare</small></div><i class="ph ph-caret-right" style="margin-left:auto;font-size:16px"></i></div></div>
          <button class="t-btn" type="button" style="width:100%;justify-content:center"><i class="ph ph-calendar-plus"></i> Chiedi un appuntamento</button>`
      },
      "Negozio": {
        icon: "storefront", ph: "Fiori di Marta", bg: "#EEFBF4", acc: "#047857", font: "var(--font)", rad: "99px",
        nav: ["Novità", "Negozio", "Orari"],
        hero: (n) => `<span class="t-k"><i class="ph ph-tag"></i> Nuovi arrivi</span><p class="t-h">${n}: passa a trovarci, o guarda prima qui.</p>`,
        body: () => `<div class="t-grid"><div class="t-prod" style="background:linear-gradient(135deg,#34D399,#047857)"><i class="ph ph-flower-tulip"></i><small>Primavera</small></div><div class="t-prod" style="background:linear-gradient(135deg,#FBBF24,#D97706)"><i class="ph ph-sun"></i><small>Girasoli</small></div><div class="t-prod" style="background:linear-gradient(135deg,#F472B6,#BE185D)"><i class="ph ph-heart"></i><small>Regali</small></div></div>
          <div class="t-card" style="margin-top:10px"><i class="ph ph-qr-code"></i><div><b>QR in vetrina</b><small>Dal negozio al sito in un attimo</small></div></div>`
      },
      "Studio professionale": {
        icon: "briefcase", ph: "Studio Ferri", bg: "#F3F5F8", acc: "#334155", font: "var(--font)", rad: "6px",
        nav: ["Servizi", "Lo studio", "Contatti"],
        hero: (n) => `<span class="t-k"><i class="ph ph-seal-check"></i> ${n}</span><p class="t-h">Competenza, spiegata con chiarezza.</p>`,
        body: () => `<div class="t-team"><div><i>LF</i><b>Laura</b><br><small>Titolare</small></div><div><i>MB</i><b>Marco</b><br><small>Consulente</small></div><div><i>SG</i><b>Sara</b><br><small>Segreteria</small></div></div>
          <button class="t-btn" type="button" style="width:100%;justify-content:center"><i class="ph ph-handshake"></i> Fissa un primo incontro</button>`
      },
      "Palestra": {
        icon: "barbell", ph: "Palestra Nord", bg: "#FFF4EC", acc: "#C2410C", font: "var(--font)", rad: "10px",
        nav: ["Corsi", "Orari", "Iscriviti"],
        hero: (n) => `<span class="t-k"><i class="ph ph-lightning"></i> ${n}</span><p class="t-h" style="text-transform:uppercase;letter-spacing:-.01em">Inizia oggi.</p>`,
        body: () => `<div class="t-sched"><span class="h"></span><span class="h">Lun</span><span class="h">Mar</span><span class="h">Mer</span><span class="h">Gio</span><span class="h">18:00</span><span class="c">Pilates</span><span>-</span><span class="c">Pilates</span><span>-</span><span class="h">19:00</span><span>-</span><span class="c">Boxe</span><span>-</span><span class="c">Boxe</span><span class="h">20:00</span><span class="c">Functional</span><span class="c">Yoga</span><span class="c">Functional</span><span class="c">Yoga</span></div>
          <button class="t-btn" type="button" style="width:100%;justify-content:center;margin-top:12px"><i class="ph ph-user-plus"></i> Iscriviti</button>`
      }
    };
    T["Parrucchiere"].done = ({ slot }) => `Prenotato martedì 13 alle ${slot || "10:30"}`;
    T["Bar e caffè"].done = () => "Ecco il menu del giorno";
    T["Ristorante"].done = ({ people }) => `Tavolo per ${people || 2} prenotato per stasera`;
    T["Officina"].done = () => "Richiesta inviata: ti richiamiamo entro oggi";
    T["Negozio"].done = () => "Ecco le novità della settimana";
    T["Studio professionale"].done = () => "Richiesta di incontro inviata";
    T["Palestra"].done = () => "Iscrizione avviata: benvenuto!";
    const chips = $("[data-pz-chips]");
    const nameInput = $("[data-pz-name]");
    let trade = "Parrucchiere";
    const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "") || "latuaattivita";
    const render = (animate) => {
      const d = T[trade];
      const raw = nameInput.value.trim() || d.ph;
      const name = esc(raw);
      pz.style.setProperty("--bgc", d.bg);
      pz.style.setProperty("--acc", d.acc);
      pz.style.setProperty("--rad", d.rad);
      pz.style.fontFamily = d.font;
      pz.innerHTML = `<div class="t-nav"><b><i class="ph ph-${d.icon}" style="color:var(--acc)"></i> ${name}</b><span>${d.nav.map((x) => `<i style="font-style:normal">${x}</i>`).join("")}</span></div>
        <div class="t-hero">${d.hero(name)}</div><div class="t-body">${d.body()}</div>`;
      $("[data-pz-url]").textContent = `${slug(raw)}.it`;
      $("[data-pz-send]").href = window.tsMailto(`Un sito per ${raw}`, `Ciao TechSpectra,\n\nho provato l'anteprima sul tuo sito: mi piacerebbe un sito così per ${raw} (${trade.toLowerCase()}).\n\nPossiamo parlarne?`);
      $$("[data-slots] button", pz).forEach((b) => b.addEventListener("click", () => {
        $$("[data-slots] button", pz).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        $("[data-slot]", pz).textContent = b.textContent;
      }));
      $$("[data-cnt]", pz).forEach((b) => b.addEventListener("click", () => {
        const v = $("[data-cnt-v]", pz);
        v.textContent = String(Math.min(12, Math.max(1, Number(v.textContent) + Number(b.dataset.cnt))));
      }));
      // Every button in the preview answers like the real site would.
      const toast = document.createElement("div");
      toast.className = "t-toast"; toast.setAttribute("role", "status");
      pz.append(toast);
      $$(".t-btn", pz).forEach((b) => b.addEventListener("click", () => {
        const slot = $("[data-slot]", pz)?.textContent;
        const people = $("[data-cnt-v]", pz)?.textContent;
        const msg = d.done({ slot, people, name: raw });
        toast.innerHTML = `<i class="ph ph-check-circle"></i>${esc(msg)}`;
        toast.classList.remove("show"); void toast.offsetWidth; toast.classList.add("show");
        clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove("show"), 2400);
      }));
      $$(".t-card", pz).forEach((c) => { c.style.cursor = "pointer"; c.addEventListener("click", () => { c.animate([{ transform: "scale(1)" }, { transform: "scale(.97)" }, { transform: "scale(1)" }], { duration: 250 }); }); });
      if (animate && !reduce) { pz.classList.remove("swap"); void pz.offsetWidth; pz.classList.add("swap"); }
    };
    Object.keys(T).forEach((t) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip";
      b.innerHTML = `<i class="ph ph-${T[t].icon}"></i>${t}`;
      b.setAttribute("aria-pressed", String(t === trade));
      b.addEventListener("click", () => {
        trade = t;
        $$(".chip", chips).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
        nameInput.placeholder = T[t].ph;
        render(true);
      });
      chips.append(b);
    });
    nameInput.placeholder = T[trade].ph;
    nameInput.addEventListener("input", () => render(false));
    render(false);
  }

  /* ---------- Before / after slider ---------- */
  const ba = $("[data-ba]");
  if (ba) {
    const handle = $(".ba-handle", ba);
    let touched = false;
    const set = (pct) => {
      const v = Math.max(0, Math.min(100, pct));
      ba.style.setProperty("--cut", `${v}%`);
      handle.setAttribute("aria-valuenow", String(Math.round(v)));
      handle.setAttribute("aria-valuetext", v > 60 ? "Più prima" : v < 40 ? "Più dopo" : "Metà e metà");
    };
    const fromEvent = (e) => { const r = ba.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    let dragging = false;
    // Mouse: drag anywhere. Touch: only a clear horizontal swipe moves the handle,
    // so scrolling the page with a finger on the phone never moves it by accident.
    let sx = 0, sy = 0, candidate = false;
    ba.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") { touched = true; dragging = true; ba.setPointerCapture(e.pointerId); fromEvent(e); return; }
      candidate = true; sx = e.clientX; sy = e.clientY;
    });
    ba.addEventListener("pointermove", (e) => {
      if (dragging) { fromEvent(e); return; }
      if (!candidate) return;
      const dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
      if (dy > 8 && dy >= dx) { candidate = false; return; }
      if (dx > 10 && dx > dy * 1.4) { candidate = false; touched = true; dragging = true; try { ba.setPointerCapture(e.pointerId); } catch {} fromEvent(e); }
    });
    ["pointerup", "pointercancel"].forEach((ev) => ba.addEventListener(ev, () => { dragging = false; candidate = false; }));
    handle.addEventListener("keydown", (e) => {
      const cur = Number(handle.getAttribute("aria-valuenow"));
      if (e.key === "ArrowLeft") { e.preventDefault(); touched = true; set(cur - 5); }
      if (e.key === "ArrowRight") { e.preventDefault(); touched = true; set(cur + 5); }
    });
    // First time it appears, it shows itself: sweep to "after", then "before", then back to the middle.
    if (!reduce) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const keys = [[0, 50], [700, 12], [1600, 88], [2400, 50]];
        const t0 = performance.now();
        const ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;
        const step = (now) => {
          if (touched) return;
          const t = now - t0;
          const i = keys.findIndex((k) => k[0] > t);
          if (i === -1) { set(50); return; }
          const [ta, va] = keys[i - 1], [tb, vb] = keys[i];
          set(va + (vb - va) * ease((t - ta) / (tb - ta)));
          requestAnimationFrame(step);
        };
        setTimeout(() => requestAnimationFrame(step), 300);
      }, { threshold: 0.55 });
      io.observe(ba);
    }
  }

  /* ---------- The challenge opens in its own window ---------- */
  const gameDlg = $("[data-game]");
  if (gameDlg) {
    const open = () => {
      if (typeof gameDlg.showModal === "function") gameDlg.showModal(); else gameDlg.setAttribute("open", "");
      document.documentElement.classList.add("modal-open");
      $("[data-start-btn]", gameDlg)?.focus();
    };
    const close = () => { gameDlg.open && gameDlg.close(); document.documentElement.classList.remove("modal-open"); };
    $$("[data-open-game]").forEach((b) => b.addEventListener("click", open));
    $("[data-close-game]", gameDlg).addEventListener("click", close);
    gameDlg.addEventListener("close", () => document.documentElement.classList.remove("modal-open"));
    gameDlg.addEventListener("click", (e) => {
      if (e.target !== gameDlg) return;
      const r = gameDlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    });
    $$("a[href^='#']", gameDlg).forEach((a) => a.addEventListener("click", close));
  }

  /* ---------- Quiz ---------- */
  const quiz = $("[data-quiz]");
  if (quiz) {
    const body = $("[data-quiz-body]", quiz);
    const bar = $("[data-quiz-bar]", quiz);
    const questions = [
      ["lightning", "Il tuo sito si apre in meno di 3 secondi sul telefono?"],
      ["eye", "Chi lo apre capisce in 5 secondi cosa fai e dove sei?"],
      ["cursor-click", "C'è un pulsante chiaro per prenotare, chiamare o scriverti?"],
      ["arrows-clockwise", "L'hai aggiornato negli ultimi 3 mesi?"],
      ["magnifying-glass", "Se cerchi il tuo mestiere e la tua città su Google, compari in prima pagina?"]
    ];
    const answers = [];
    const el = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; };
    const render = () => {
      bar.style.transform = `scaleX(${answers.length / questions.length})`;
      body.innerHTML = "";
      if (answers.length < questions.length) {
        const k = answers.length;
        const step = el(`<div class="quiz-step">
          <p class="quiz-n">Domanda ${k + 1} di ${questions.length}</p>
          <p class="quiz-q"><i class="ph ph-${questions[k][0]}" style="color:var(--ice);margin-right:8px"></i>${questions[k][1]}</p>
          <div class="quiz-a">
            <button class="btn btn-ghost" type="button" data-a="Sì"><i class="ph ph-thumbs-up"></i> Sì</button>
            <button class="btn btn-ghost" type="button" data-a="No"><i class="ph ph-thumbs-down"></i> No</button>
            <button class="btn btn-ghost" type="button" data-a="Non lo so"><i class="ph ph-question"></i> Non lo so</button>
          </div></div>`);
        $$("[data-a]", step).forEach((b) => b.addEventListener("click", () => { answers.push(b.dataset.a); render(); $("button", body)?.focus({ preventScroll: true }); }));
        body.append(step);
        return;
      }
      const yes = answers.filter((a) => a === "Sì").length;
      const verdict = yes === 5
        ? ["Il tuo sito lavora bene.", "Complimenti, sei tra i pochi. Se vuoi, possiamo comunque guardare insieme cosa migliorare."]
        : yes >= 3
          ? ["Ci sei quasi.", "Ci sono un paio di punti che ti fanno perdere contatti. Si sistemano in fretta: scrivimi e ti dico quali."]
          : ["Nessuno te lo dice, ma il tuo sito ti sta costando clienti.", "La buona notizia: sono problemi che si risolvono. Mandami il risultato e ne parliamo in privato."];
      const summary = questions.map(([, q], k) => `${k + 1}. ${q} ${answers[k]}`).join("\n");
      const mail = window.tsMailto(`Risultato del test: ${yes}/5`, `Ciao TechSpectra,\n\nho fatto il test sul tuo sito: ${yes}/5.\n\n${summary}\n\nMi dici cosa cambieresti?`);
      const result = el(`<div class="quiz-step quiz-result">
        <p class="quiz-score" data-score>0/5</p>
        <h3>${verdict[0]}</h3>
        <p>${verdict[1]}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${mail}"><i class="ph ph-paper-plane-tilt"></i> Mandami il risultato</a>
          <button class="btn btn-ghost" type="button" data-restart><i class="ph ph-arrow-counter-clockwise"></i> Rifai il test</button>
        </div></div>`);
      $("[data-restart]", result).addEventListener("click", () => { answers.length = 0; render(); });
      body.append(result);
      let v = 0;
      const score = $("[data-score]", result);
      const tick = () => { score.textContent = `${v}/5`; if (v++ < yes) setTimeout(tick, reduce ? 0 : 160); };
      tick();
    };
    render();
  }
})();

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
  // On phones the logo stays put in the bar: a flying wordmark there hid the logo under the solid header.
  if (heroBrand && navBrand && window.innerWidth > 960) {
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
      ">_ scorri giù: correggi un sito con un tocco, poi metti alla prova il tuo.",
      "Non mordo. Scrivo solo codice.",
      "Questi due siti? Li ho fatti io. Scorri e guardali da vicino."
    ];
    let n = 0;
    ghost.addEventListener("click", () => {
      bubble.textContent = lines[n++ % lines.length];
      bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop");
      clearTimeout(bubble._t); bubble._t = setTimeout(() => bubble.classList.remove("pop"), 4500);
      ghost.classList.remove("boo"); void ghost.offsetWidth; ghost.classList.add("boo");
    });
  }

  /* ---------- The ghost as a real 3D solid: stacked slices you can spin with a finger ---------- */
  const g3 = $(".ghost3d");
  if (g3 && !reduce) {
    const svg = $("svg", g3);
    const solid = document.createElement("span");
    solid.className = "g3d"; solid.setAttribute("aria-hidden", "true");
    const N = 14, DEPTH = 1.6;
    for (let i = N - 1; i >= 0; i--) {
      const s = svg.cloneNode(true);
      s.classList.add("g3d-l");
      if (i > 0) s.classList.add("g3d-side");
      s.style.transform = `translateZ(${((N - 1) / 2 - i) * DEPTH}px)`;
      solid.append(s);
    }
    svg.replaceWith(solid);
    let spin = 0, vel = 0, drag = null, raf = 0, inView = true, t0 = performance.now();
    const frame = (now) => {
      raf = 0;
      if (!inView) return;
      if (!drag) { vel *= 0.92; spin += vel; spin *= 0.96; } // springs back to face you
      spin = Math.max(-70, Math.min(70, spin));
      const idle = Math.sin((now - t0) / 1600) * 22; // gentle sway when nobody touches it
      const tilt = Number(document.documentElement.style.getPropertyValue("--tiltx")) || 0;
      solid.style.setProperty("--spin", `${(spin + idle + tilt * 40).toFixed(1)}deg`);
      raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && inView) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; kick(); }).observe(g3);
    // Horizontal drag spins it (vertical still scrolls the page); a simple tap still makes it talk.
    g3.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, last: e.clientX, moved: false }; });
    window.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.last; drag.last = e.clientX;
      if (Math.abs(e.clientX - drag.x) > 6) drag.moved = true;
      spin += dx * 0.9; vel = dx * 0.9;
    }, { passive: true });
    window.addEventListener("pointerup", () => { if (drag?.moved) g3.dataset.dragged = "1"; drag = null; });
    window.addEventListener("pointercancel", () => { drag = null; });
    g3.addEventListener("click", (e) => { if (g3.dataset.dragged) { delete g3.dataset.dragged; e.stopImmediatePropagation(); } }, true);
    kick();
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

  /* ---------- Benefit cards flip to show "how" ---------- */
  /* ---------- Benefits: a grid on computers, a real 3D carousel you spin on phones ---------- */
  const ben = $(".benefits");
  if (ben) {
    const cards = $$(".bcard", ben);
    const n = cards.length, step = 360 / n;
    const ringEl = document.createElement("div");
    ringEl.className = "ben-ring";
    cards.forEach((c) => ringEl.append(c));
    ben.append(ringEl);
    const hint = document.createElement("p");
    hint.className = "ben-hint"; hint.innerHTML = '<i class="ph ph-hand-swipe-left"></i> Gira la giostra, tocca la carta davanti';
    ben.append(hint);
    const mq = window.matchMedia("(max-width: 640px)");
    let ring = 0, target = 0, raf = 0, drag = null, touched = false;
    const front = () => (((Math.round(-ring / step)) % n) + n) % n;
    const render = () => {
      ringEl.style.setProperty("--ring", `${ring.toFixed(2)}deg`);
      const f = front();
      cards.forEach((c, i) => c.classList.toggle("is-front", i === f));
    };
    const animate = () => {
      raf = 0;
      ring += (target - ring) * 0.14;
      if (Math.abs(target - ring) < 0.05) ring = target;
      render();
      if (ring !== target) raf = requestAnimationFrame(animate);
    };
    const goTo = (t) => { target = t; if (!raf) raf = requestAnimationFrame(animate); };
    const layout = () => {
      const on = mq.matches && !reduce;
      ben.classList.toggle("ring3d", on);
      if (!on) { cards.forEach((c) => { c.style.transform = ""; }); return; }
      const w = cards[0].offsetWidth || 250;
      const r = Math.round(w / 2 / Math.tan(Math.PI / n)) + 14;
      ringEl.style.setProperty("--r", `${r}px`);
      cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${r}px)`; });
      render();
    };
    layout(); mq.addEventListener("change", layout); window.addEventListener("resize", layout);
    // Swipe sideways to spin; vertical moves still scroll the page.
    ben.addEventListener("pointerdown", (e) => { if (ben.classList.contains("ring3d")) { touched = true; drag = { x: e.clientX, y: e.clientY, start: ring, moved: false, h: null }; } });
    window.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (drag.h === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) drag.h = Math.abs(dx) > Math.abs(dy);
      if (!drag.h) return;
      drag.moved = true; touched = true;
      ring = drag.start + dx * 0.45; target = ring; render();
    }, { passive: true });
    const release = () => { if (!drag) return; if (drag.moved) { goTo(Math.round(ring / step) * step); ben.dataset.dragged = "1"; setTimeout(() => delete ben.dataset.dragged, 350); } drag = null; };
    window.addEventListener("pointerup", release); window.addEventListener("pointercancel", release);
    cards.forEach((c, i) => c.addEventListener("click", () => {
      if (ben.dataset.dragged) { delete ben.dataset.dragged; return; }
      const aimed = (((Math.round(-target / step)) % n) + n) % n; // the card the ring is turning to
      if (ben.classList.contains("ring3d") && i !== aimed) {
        touched = true;
        let d = (-i * step) - target;
        d = ((d % 360) + 540) % 360 - 180; // shortest way round
        goTo(target + d);
        return;
      }
      c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true"));
    }));
    // Turns by itself until someone touches it, only while visible.
    let seen = false;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(ben);
    setInterval(() => {
      if (seen && !touched && ben.classList.contains("ring3d") && !document.hidden && !cards.some((c) => c.getAttribute("aria-pressed") === "true")) goTo(target - step);
    }, 3200);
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

  /* ---------- The 5 errors: tap one and the example site fixes itself ---------- */
  const fx = $("[data-fx]");
  if (fx) {
    const items = $$(".fx-item", fx);
    const phoneFx = $("[data-fx-phone]", fx);
    const note = $("[data-fx-note]", fx);
    const nEl = $("[data-fx-n]", fx);
    const fixed = new Set();
    let timers = [];
    // On phones the example phone sits beside the buttons: scale the 300 px phone to its column.
    const fitPhone = () => {
      const col = $(".fx-stage", fx).clientWidth;
      phoneFx.style.zoom = innerWidth <= 640 ? String(Math.min(1, col / 300)) : "";
    };
    fitPhone(); window.addEventListener("resize", fitPhone);
    const stopAuto = () => { timers.forEach(clearTimeout); timers = []; };
    const set = (k, on, quiet) => {
      const b = items.find((i) => i.dataset.fxK === k);
      if (on) fixed.add(k); else fixed.delete(k);
      fx.classList.toggle(`fix-${k}`, on);
      b.setAttribute("aria-pressed", String(on));
      nEl.textContent = String(fixed.size);
      fx.classList.toggle("all-fixed", fixed.size === items.length);
      const doneEl = $("[data-fx-done]", fx); if (doneEl) doneEl.hidden = fixed.size !== items.length;
      // All fixed: a slow tour down the finished homepage, then back to the top.
      const siteEl = $("[data-fxp-site]", fx);
      if (fixed.size === items.length && siteEl && !reduce && !quiet) {
        setTimeout(() => siteEl.scrollTo({ top: siteEl.scrollHeight, behavior: "smooth" }), 900);
        setTimeout(() => siteEl.scrollTo({ top: 0, behavior: "smooth" }), 4200);
      }
      if (quiet) return;
      note.innerHTML = on
        ? `<i class="ph ph-check-circle"></i> ${$(".fx-fix", b).textContent}`
        : `<i class="ph ph-warning"></i> ${$(".fx-why", b).textContent}`;
      buzz(12);
      if (!reduce) { phoneFx.classList.remove("pulse"); void phoneFx.offsetWidth; phoneFx.classList.add("pulse"); }
    };
    items.forEach((b) => b.addEventListener("click", () => { stopAuto(); set(b.dataset.fxK, !fixed.has(b.dataset.fxK)); }));
    $("[data-fx-all]", fx)?.addEventListener("click", () => {
      stopAuto();
      items.filter((b) => !fixed.has(b.dataset.fxK)).forEach((b, i) => timers.push(setTimeout(() => set(b.dataset.fxK, true), reduce ? 0 : i * 700)));
    });
    $("[data-fx-reset]", fx).addEventListener("click", () => {
      stopAuto();
      items.forEach((b) => set(b.dataset.fxK, false, true));
      note.innerHTML = '<i class="ph ph-hand-tap"></i> Tocca un errore per correggerlo';
    });

  }

  /* ---------- "Guardalo come un cliente": the visitor's real site, live in a phone ----------
     No third parties: the site loads straight from its own server in a phone frame,
     we time the server from the visitor's device, then the visitor looks at it for
     5 seconds and answers 4 honest questions. */
  const anForm = $("[data-an-form]");
  if (anForm) {
    const out = $("[data-an-out]");
    const urlIn = $("[data-an-url]");
    const escH = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const sec2 = (ms) => (ms < 1000 ? (ms / 1000).toFixed(2) : (ms / 1000).toFixed(1)).replace(".", ",");
    const timeout = (ms) => (AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined);

    const selfEl = $("[data-self-time]");
    const showSelf = () => {
      const nav = performance.getEntriesByType("navigation")[0];
      const ms = nav && nav.loadEventEnd > 0 ? nav.loadEventEnd : performance.now();
      if (selfEl) selfEl.textContent = `${sec2(ms)} s`;
    };
    if (document.readyState === "complete") setTimeout(showSelf, 0); else window.addEventListener("load", () => setTimeout(showSelf, 0));

    const normalize = (raw) => {
      let v = raw.trim().replace(/\s+/g, "");
      if (!v) return null;
      if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
      try { const u = new URL(v); return u.hostname.includes(".") ? u.href : null; } catch { return null; }
    };
    const serverTime = async (url) => {
      const fresh = `${url}${url.includes("?") ? "&" : "?"}ts=${Date.now()}`;
      const t0 = performance.now();
      await fetch(fresh, { mode: "no-cors", cache: "no-store", signal: timeout(20000) });
      return performance.now() - t0;
    };
    const livePhone = (url, box) => {
      const f = document.createElement("iframe");
      f.title = "Il sito, dal vivo";
      f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");
      f.setAttribute("referrerpolicy", "no-referrer");
      f.addEventListener("load", () => box.classList.add("loaded"));
      f.src = url;
      box.append(f);
      const k = box.clientWidth / 390;
      f.style.transform = `scale(${k})`;
      f.style.height = `${Math.round(box.clientHeight / k)}px`;
    };

    const LABEL = { ok: "Buono", mid: "Da migliorare", bad: "Da sistemare" };
    const QUESTIONS = [
      { icon: "eye", q: "In 5 secondi hai capito cosa fa e dove si trova?", yes: "Si capisce subito cosa fa e dove", no: "In 5 secondi non si capisce cosa fa", fix: "la frase della prima schermata: cosa fai, dove, per chi" },
      { icon: "cursor-click", q: "Hai visto un pulsante per chiamare, scrivere o prenotare?", yes: "Il pulsante per contattare si vede", no: "Manca un pulsante chiaro per contattare", fix: "un pulsante Chiama o WhatsApp sempre in vista" },
      { icon: "text-aa", q: "Si legge bene sul telefono, senza ingrandire?", yes: "Si legge bene sul telefono", no: "Sul telefono si legge male", fix: "testi e impaginazione pensati per il telefono" },
      { icon: "calendar", q: "Sembra aggiornato? Foto, date e novità recenti.", yes: "Sembra aggiornato", no: "Sembra fermo da tempo", fix: "foto vere e novità aggiornate" }
    ];
    const row = (k, icon, b, s) => `<li class="${k}"><i class="ph ph-${icon}"></i><div><b>${b}</b>${s ? `<span>${s}</span>` : ""}</div><em>${LABEL[k]}</em></li>`;

    let busy = false, run = 0;
    const analyze = async (raw) => {
      if (busy) return;
      const url = normalize(raw);
      if (!url) { urlIn.focus(); urlIn.classList.add("bad"); window.tsToast?.("Scrivi un indirizzo, per esempio iltuosito.it"); return; }
      urlIn.classList.remove("bad");
      const host = new URL(url).hostname.replace(/^www\./, "");
      const me = ++run;
      busy = true; anForm.classList.add("busy");
      out.innerHTML = `<div class="an-res">
        <div class="an-live">
          <div class="an-live-phone" data-live-phone><div class="an-live-screen" data-live><span class="an-live-wait"><i class="ph ph-spinner-gap"></i> Apro ${escH(host)}…</span></div><div class="an-count" data-count hidden><b>5</b></div></div>
          <p class="an-live-cap">Non si vede? Alcuni siti bloccano l'anteprima: <a class="link" href="${escH(url)}" target="_blank" rel="noopener">aprilo qui ↗</a></p>
        </div>
        <div class="an-data" data-an-data>
          <p class="an-host"><i class="ph ph-globe-simple"></i> ${escH(host)}</p>
          <ul class="an-rows" data-rows><li class="wait"><i class="ph ph-hourglass-medium"></i><div><b>Misuro dal tuo dispositivo…</b><span>Quanto ci mette il server del sito a rispondere.</span></div></li></ul>
          <div class="an-step" data-step></div>
        </div>
      </div>`;
      out.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
      livePhone(url, $("[data-live]", out));
      const srv = await serverTime(url).catch(() => null);
      if (me !== run) return;
      if (srv === null) {
        const mail = window.tsMailto(`Controllo del sito ${host}`, `Ciao TechSpectra,\n\nmi controlli il sito ${url}?\n\nGrazie`);
        out.innerHTML = `<div class="an-empty an-err"><i class="ph ph-cloud-warning"></i><b>Non riesco ad aprire ${escH(host)}.</b><span>Controlla che l'indirizzo sia giusto e riprova. Se il problema resta, mandamelo: lo controllo io.</span><div class="hero-actions"><button class="btn btn-primary" type="button" data-an-retry><i class="ph ph-arrow-clockwise"></i> Riprova</button><a class="btn btn-ghost" href="${mail}"><i class="ph ph-paper-plane-tilt"></i> Controllalo tu per me</a></div></div>`;
        $("[data-an-retry]", out).addEventListener("click", () => analyze(url));
        busy = false; anForm.classList.remove("busy");
        return;
      }
      const https = url.startsWith("https:");
      const auto = [
        { k: srv <= 800 ? "ok" : srv <= 1800 ? "mid" : "bad", icon: "hard-drives", b: `Il server risponde in ${sec2(srv)} s`, s: "Misurato adesso dal tuo dispositivo.", fix: "un hosting più veloce" },
        { k: https ? "ok" : "bad", icon: https ? "lock-simple" : "lock-simple-open", b: https ? "Connessione sicura" : "Connessione non sicura", s: https ? "C'è il lucchetto nel browser." : "Il browser avvisa i clienti che non è sicuro.", fix: "il certificato di sicurezza" }
      ];
      $("[data-rows]", out).innerHTML = auto.map((r) => row(r.k, r.icon, r.b, r.s)).join("");
      busy = false; anForm.classList.remove("busy");

      // Step 2: the 5-second look, then 4 questions.
      const step = $("[data-step]", out);
      const answers = [];
      step.innerHTML = `<div class="an-look"><b>Ora guardalo come un cliente.</b><span>Hai 5 secondi per guardare il telefono, poi 4 domande veloci.</span><button class="btn btn-primary" type="button" data-look><i class="ph ph-timer"></i> Via, 5 secondi</button></div>`;
      $("[data-look]", step).addEventListener("click", () => {
        const count = $("[data-count]", out), phone = $("[data-live-phone]", out);
        step.innerHTML = `<div class="an-look"><b>Guarda il telefono…</b><span>Cosa fa? Dove si trova? Come lo contatti?</span></div>`;
        phone.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
        count.hidden = false; phone.classList.add("looking");
        let n = 5;
        const tick = () => {
          if (me !== run) return;
          $("b", count).textContent = String(n);
          if (n-- > 0) { setTimeout(tick, 1000); return; }
          count.hidden = true; phone.classList.remove("looking"); buzz(20);
          ask();
        };
        tick();
      });
      const ask = () => {
        const k = answers.length;
        if (k === QUESTIONS.length) return finish();
        const q = QUESTIONS[k];
        step.innerHTML = `<div class="an-q"><small>Domanda ${k + 1} di ${QUESTIONS.length}</small><p><i class="ph ph-${q.icon}"></i> ${q.q}</p><div class="an-q-a"><button class="btn btn-ghost" type="button" data-a="si"><i class="ph ph-thumbs-up"></i> Sì</button><button class="btn btn-ghost" type="button" data-a="no"><i class="ph ph-thumbs-down"></i> No</button></div></div>`;
        if (k === 0) step.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
        $$("[data-a]", step).forEach((b) => b.addEventListener("click", () => { answers.push(b.dataset.a === "si"); ask(); }));
      };
      const finish = () => {
        const rows = [...auto, ...QUESTIONS.map((q, i) => ({ k: answers[i] ? "ok" : "bad", icon: q.icon, b: answers[i] ? q.yes : q.no, s: "", fix: q.fix }))];
        const good = rows.filter((r) => r.k === "ok").length;
        const order = { bad: 0, mid: 1, ok: 2 };
        const worst = rows.slice().sort((x, y) => order[x.k] - order[y.k])[0];
        const verdict = good === rows.length ? "Il tuo sito supera il test. Se vuoi, ti dico come farlo rendere ancora di più."
          : `<b>Da sistemare per primo:</b> ${worst.fix}.`;
        const summary = rows.map((r) => `- ${r.b} (${LABEL[r.k]})`).join("\n");
        try { sessionStorage.setItem("ts-analysis", JSON.stringify({ host, url, good, total: rows.length, summary })); } catch {}
        const mail = window.tsMailto(`Il mio sito: ${good} su ${rows.length}`, `Ciao TechSpectra,\n\nho fatto il test sul mio sito ${url}: ${good} su ${rows.length}.\n\n${summary}\n\nMi dici cosa cambieresti?`);
        const pct = Math.max(4, Math.round((good / rows.length) * 100));
        const lvl = good === rows.length ? "ok" : good >= rows.length - 2 ? "mid" : "bad";
        $("[data-rows]", out).innerHTML = rows.map((r) => row(r.k, r.icon, r.b, r.s)).join("");
        $("[data-rows]", out).insertAdjacentHTML("beforebegin", `<div class="an-big ${lvl}"><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 64a50 50 0 0 1 100 0" fill="none" stroke="rgba(124,200,255,.14)" stroke-width="10" stroke-linecap="round"/><path class="an-arc" d="M10 64a50 50 0 0 1 100 0" fill="none" stroke-width="10" stroke-linecap="round" pathLength="100" style="stroke-dasharray:${pct} 100"/></svg><div><b>${good}<small>/${rows.length}</small></b><span>controlli superati</span></div></div>`);
        step.innerHTML = `<p class="an-first">${verdict}</p><div class="hero-actions"><a class="btn btn-primary" href="${mail}"><i class="ph ph-paper-plane-tilt"></i> Mandami il risultato</a><button class="btn btn-ghost" type="button" data-an-again><i class="ph ph-arrow-counter-clockwise"></i> Un altro sito</button></div>`;
        $("[data-an-again]", step).addEventListener("click", () => { urlIn.value = ""; urlIn.focus({ preventScroll: true }); urlIn.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); });
        $(".an-big", out).scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
      };
    };
    anForm.addEventListener("submit", (e) => { e.preventDefault(); analyze(urlIn.value); });
    $("[data-an-try]")?.addEventListener("click", (e) => { urlIn.value = e.currentTarget.dataset.anTry; analyze(urlIn.value); });
  }
  /* ---------- "Nessun vincolo": the maintenance switch really switches ---------- */
  const wmT = $("[data-wm-toggle]");
  if (wmT) wmT.addEventListener("click", () => {
    const on = wmT.getAttribute("aria-pressed") !== "true";
    wmT.setAttribute("aria-pressed", String(on));
    $("[data-wm-label]", wmT).textContent = on ? "Manutenzione: sì, ci penso io" : "Manutenzione: no, grazie";
  });
})();
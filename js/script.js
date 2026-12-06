// Shared behaviour for every page.
const EMAIL = "techspectrapc@gmail.com";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

// mailto link with subject and body, used by forms, quiz and configurator.
window.tsMailto = (subject, body) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

// Header: solid background once the page leaves the top (no scroll listener).
const header = document.querySelector(".site-header");
if (header && "IntersectionObserver" in window) {
  const sentinel = document.createElement("div");
  sentinel.setAttribute("aria-hidden", "true");
  sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none";
  document.body.prepend(sentinel);
  new IntersectionObserver(([entry]) => header.classList.toggle("is-scrolled", !entry.isIntersecting)).observe(sentinel);
}

// Mobile menu.
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
if (navToggle && siteNav) {
  if (!siteNav.querySelector(".nav-mail")) {
    const mail = document.createElement("a");
    mail.className = "nav-mail"; mail.href = `mailto:${EMAIL}`; mail.textContent = EMAIL;
    siteNav.append(mail);
  }
  const setOpen = (open) => {
    siteNav.classList.toggle("open", open);
    document.documentElement.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.querySelector(".sr-only").textContent = open ? "Chiudi il menu" : "Apri il menu";
  };
  navToggle.addEventListener("click", () => setOpen(!siteNav.classList.contains("open")));
  siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") setOpen(false); });
  window.matchMedia("(min-width: 721px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
}

// Mobile: a small sticky bar with the two main actions, shown after the first screen.
if (!document.querySelector("[data-convo]")) {
  const onHome = !!document.querySelector("#analisi");
  const bar = document.createElement("div");
  bar.className = "mobile-cta";
  bar.innerHTML = `<a class="btn btn-ghost" href="${onHome ? "#analisi" : "index.html#analisi"}"><i class="ph ph-timer"></i> Testa il tuo sito</a><a class="btn btn-primary" href="contatti.html">Parliamone</a>`;
  document.body.append(bar);
  const firstScreen = document.querySelector(".h-hero, .page-hero");
  const finalCta = document.querySelector(".cta");
  let pastHero = false, atEnd = false;
  const busy = new Set();
  const sync = () => bar.classList.toggle("show", pastHero && !atEnd && busy.size === 0);
  if (firstScreen) new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; sync(); }).observe(firstScreen);
  if (finalCta) new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; sync(); }).observe(finalCta);
  // Hide over interactive sections so it never covers buttons or the demo phone.
  const nio = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? busy.add(e.target) : busy.delete(e.target))); sync(); }, { rootMargin: "-10% 0px -10% 0px" });
  document.querySelectorAll("[data-nocta]").forEach((s) => nio.observe(s));
}

// Reveal on scroll, staggered among siblings.
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  revealEls.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.setProperty("--d", `${Math.min(siblings.indexOf(el), 5) * 80}ms`);
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-revealed"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-revealed"));
}

// Cards: soft light following the pointer.
if (finePointer) {
  document.querySelectorAll(".card, .mod, .deliver").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - r.left}px`);
      card.style.setProperty("--my", `${event.clientY - r.top}px`);
    });
  });
}

// Global pointer position for the site-wide 3D (one listener, CSS does the rest).
if (finePointer && !reduceMotion) {
  let raf = 0, mx = 0, my = 0;
  window.addEventListener("pointermove", (e) => {
    mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5;
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      document.documentElement.style.setProperty("--mx", mx.toFixed(3));
      document.documentElement.style.setProperty("--my", my.toFixed(3));
    });
  }, { passive: true });
}
// Phones: tilt the device and the 3D pieces follow. We never ask for permission:
// where the browser requires it (iPhone), no events arrive and this simply stays off.
if (!finePointer && !reduceMotion && "DeviceOrientationEvent" in window) {
  let base = null, gx = 0, gy = 0, tx = 0, ty = 0, raf = 0;
  const root = document.documentElement;
  const step = () => {
    raf = 0;
    gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
    root.style.setProperty("--tiltx", gx.toFixed(3));
    root.style.setProperty("--tilty", gy.toFixed(3));
    if (Math.abs(tx - gx) > 0.002 || Math.abs(ty - gy) > 0.002) raf = requestAnimationFrame(step);
  };
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null || e.beta == null) return;
    if (!base) base = { b: e.beta, g: e.gamma };
    base.b += (e.beta - base.b) * 0.01; base.g += (e.gamma - base.g) * 0.01; // slowly re-centres on how you hold it
    tx = Math.max(-1, Math.min(1, (e.gamma - base.g) / 18));
    ty = Math.max(-1, Math.min(1, (e.beta - base.b) / 18));
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });
}
// Touch: a 3D block straightens while you're using it.
document.querySelectorAll("[data-rise]").forEach((el) => {
  el.addEventListener("touchstart", () => el.classList.add("engaged"), { passive: true });
  el.addEventListener("focusin", () => el.classList.add("engaged"));
});

// 3D tilt toward the pointer on the main interactive surfaces.
if (finePointer && !reduceMotion) {
  document.querySelectorAll(".tile, .unseen > div, .browser, .convo, .quiz-step, .game-score, .t-card").forEach((el) => {
    el.classList.add("tilt3d");
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      const k = r.width > 500 ? 3 : 7;
      el.style.setProperty("--ty", `${(x * k).toFixed(2)}deg`);
      el.style.setProperty("--tx", `${(-y * k).toFixed(2)}deg`);
    });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--ty", "0deg"); el.style.setProperty("--tx", "0deg"); });
  });
}

// Primary buttons lean slightly toward the pointer.
if (finePointer && !reduceMotion) {
  document.querySelectorAll(".btn-primary").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 8}px, ${((e.clientY - r.top) / r.height - 0.5) * 6}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
}

// Dot texture at the top of every page (fades out below the first screen).
(() => {
  let canvas = document.querySelector("[data-field]");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.className = "dots-bg"; canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
  }
  const ctx = canvas.getContext("2d");
  const GAP = 28;
  let w = 0, h = 0, dots = [], px = -9999, py = -9999, raf = 0, visible = !document.hidden, inView = true;
  const t0 = performance.now();
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = document.documentElement.clientWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) dots.push([x, y]);
    if (reduceMotion) draw(0);
  };
  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    for (const [x, y] of dots) {
      const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
      const near = Math.max(0, 1 - d / 180);
      const wave = reduceMotion ? 0.5 : (Math.sin(x * 0.011 + y * 0.007 - t * 1.2) + 1) / 2;
      const push = near * 9, ox = d ? (dx / d) * push : 0, oy = d ? (dy / d) * push : 0;
      const a = 0.05 + wave * 0.06 + near * 0.7;
      ctx.fillStyle = near > 0.05 ? `rgba(124,200,255,${a.toFixed(3)})` : `rgba(234,244,251,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x + ox, y + oy, 1 + near * 1.5, 0, 6.283); ctx.fill();
    }
  };
  const frame = (now) => { raf = 0; if (!visible || !inView) return; draw((now - t0) / 1000); raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf && visible && inView && !reduceMotion) raf = requestAnimationFrame(frame); };
  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; kick(); });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; kick(); }).observe(canvas);
  const move = (e) => { const r = canvas.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; if (reduceMotion) draw(0); };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", move, { passive: true });
  kick();
})();

// Headings compose word by word when they enter the screen.
const splitWords = (el) => {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement("span");
          w.className = "w"; w.setAttribute("aria-hidden", "true");
          w.style.setProperty("--i", i++); w.textContent = part;
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) walk(child);
    });
  };
  el.setAttribute("aria-label", el.textContent.trim());
  walk(el);
};
window.tsSplitWords = splitWords;
const splitTitles = [...document.querySelectorAll("main h2:not(.no-split), .page-hero h1")];
if (splitTitles.length && "IntersectionObserver" in window && !reduceMotion) {
  splitTitles.forEach((h) => { splitWords(h); h.classList.add("wsplit"); });
  const tio = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); tio.unobserve(e.target); } });
  }, { threshold: 0.3 });
  splitTitles.forEach((h) => tio.observe(h));
}

// Floating 3D fragments of a website that sit across two sections and drift with the scroll.
(() => {
  const chips = [
    ["lightning", "Si apre in un attimo", "ok"],
    ["star", "Nuova recensione", "star"],
    ["calendar-check", "Prenotazione confermata", "ok"],
    ["map-pin", "Aperto ora <small>· chiude alle 19</small>", "ok"],
    ["device-mobile", "Perfetto sul telefono", ""],
    ["magnifying-glass", "Trovato su Google", ""],
    ["chat-circle-dots", "Nuovo messaggio", ""],
    ["qr-code", "Dal negozio al sito", ""]
  ];
  const sections = [...document.querySelectorAll("main > section")].slice(1);
  let n = 0;
  sections.forEach((sec, i) => {
    return; // floating chips between sections removed: they got cut at the edges
    const b = document.createElement("div");
    b.className = "bridge"; b.setAttribute("aria-hidden", "true");
    b.dataset.scrub = "view";
    const count = window.innerWidth > 720 ? 2 : 1;
    for (let k = 0; k < count; k++) {
      const [icon, label, cls] = chips[n++ % chips.length];
      const c = document.createElement("span");
      c.className = `bchip ${cls}`;
      c.innerHTML = `<i class="ph ph-${icon}"></i>${label}`;
      const right = (i + k) % 2 === 0;
      c.style.cssText = `${right ? "right" : "left"}:${4 + ((i * 7 + k * 13) % 9)}%;top:${-34 + k * 26}px;--ry:${right ? -20 : 20}deg;--rz:${right ? -4 : 4}deg`;
      b.append(c);
    }
    sec.prepend(b);
  });
})();

// Text blocks and headings build themselves on scroll too (soft 3D rise).
document.querySelectorAll(".section-head, .errors-copy, .live-head, .pz-controls, .work-copy, .cta .wrap, .game-side, .story-steps, .tabs, .steps-title").forEach((el) => {
  if (el.closest("[data-rise]") || el.querySelector("[data-rise]")) return;
  el.classList.remove("reveal");
  el.dataset.scrub = "enter";
  el.dataset.rise = "soft";
});

// Scroll engine: [data-scrub] gets --p (0..1). Pinned sections (data-scrub="pin")
// measure progress through their own height; data-steps adds cumulative classes s0..sN.
const scrubs = [...document.querySelectorAll("[data-scrub]")];
if (scrubs.length) {
  const active = new Set();
  const sio = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? active.add(e.target) : active.delete(e.target)));
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { rootMargin: "200px 0px" });
  scrubs.forEach((s) => sio.observe(s));
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    active.forEach((el) => {
      const r = el.getBoundingClientRect();
      const mode = el.dataset.scrub;
      let p = mode === "pin" ? -r.top / Math.max(1, r.height - vh)
        : mode === "enter" ? (vh - r.top) / (vh * 0.5)
        : (vh - r.top) / (vh + r.height);
      p = Math.min(1, Math.max(0, p));
      el.style.setProperty("--p", p.toFixed(4));
      const steps = Number(el.dataset.steps) || 0;
      if (steps) {
        const s = Math.min(steps - 1, Math.floor(p * steps));
        if (el.dataset.step !== String(s)) {
          el.dataset.step = String(s);
          for (let k = 0; k < steps; k++) el.classList.toggle(`s${k}`, k <= s);
          el.dispatchEvent(new CustomEvent("step", { detail: s }));
        }
      }
    });
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  update();
  setTimeout(update, 50);
}

// Footer year.
document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

// Toast + copy email.
const toast = (text) => {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.setAttribute("aria-live", "polite");
    document.body.append(t);
  }
  t.textContent = text;
  t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
};
window.tsToast = toast;
document.querySelectorAll("[data-copy-email]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast("Indirizzo copiato: " + EMAIL); }
    catch { toast(EMAIL); }
  });
});

// Contact form → prefilled email with live preview. Nothing is sent to a server.
const form = document.querySelector("#contact-form");
if (form) {
  const required = [...form.querySelectorAll("[required]")];
  const messages = { name: "Scrivi il tuo nome", request: "Scegli una voce", message: "Aggiungi qualche dettaglio" };
  const preview = document.querySelector("[data-mail-preview]");
  const value = (key) => String(new FormData(form).get(key) || "").trim();
  const compose = () => {
    const subject = `Nuovo progetto${value("request") ? ": " + value("request").toLowerCase() : ""}`;
    const body = [
      "Ciao TechSpectra,",
      "",
      value("message") || "…",
      "",
      `${value("name") || "Il tuo nome"}${value("business") ? ", " + value("business") : ""}`
    ].join("\n");
    return { subject, body };
  };
  const renderPreview = () => {
    if (!preview) return;
    const { subject, body } = compose();
    preview.querySelector("[data-subj]").textContent = subject;
    preview.querySelector("[data-body]").textContent = body;
  };
  const setError = (field, text) => {
    const slot = field.closest(".field")?.querySelector(".error");
    if (slot) slot.textContent = text;
    field.setAttribute("aria-invalid", text ? "true" : "false");
  };
  form.addEventListener("input", (e) => {
    renderPreview();
    if (e.target.matches("[required]") && e.target.value.trim()) setError(e.target, "");
  });
  form.addEventListener("change", renderPreview);
  renderPreview();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalid = required.filter((field) => !field.value.trim());
    required.forEach((field) => setError(field, invalid.includes(field) ? messages[field.name] : ""));
    if (invalid.length) { invalid[0].focus(); return; }
    const { subject, body } = compose();
    window.location.href = window.tsMailto(subject, body);
    toast("Si apre il tuo programma di posta…");
  });
}

// 3D solids, on every page.
{
  /* ---------- 3D solids: icons built from stacked layers, they turn as you scroll or tilt ---------- */
  const solids = [...document.querySelectorAll("[data-solid]")];
  if (solids.length && !reduceMotion) {
    const N = 11;
    solids.forEach((s) => {
      const src = s.innerHTML;
      s.innerHTML = Array.from({ length: N }, (_, i) => `<span class="sl${i === N - 1 ? " front" : ""}" style="transform:translateZ(${((i - (N - 1) / 2) * 1.7).toFixed(1)}px)">${src}</span>`).join("");
    });
    const live = new Set();
    const sio = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))));
    solids.forEach((s) => sio.observe(s));
    let sraf = 0;
    const spin = () => {
      sraf = 0;
      const vh = window.innerHeight, tx = Number(document.documentElement.style.getPropertyValue("--tiltx")) || 0;
      live.forEach((s) => {
        const r = s.getBoundingClientRect();
        const p = (r.top + r.height / 2) / vh - 0.5;
        s.style.setProperty("--sy", `${(p * -150 + tx * 40).toFixed(1)}deg`);
        s.style.setProperty("--sx", `${(10 + p * 26).toFixed(1)}deg`);
      });
    };
    const ask = () => { if (!sraf) sraf = requestAnimationFrame(spin); };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("deviceorientation", ask, { passive: true });
    ask();
  }
}

// Privacy notice. The site uses only technical browser storage, so no consent is needed
// (Garante Privacy, cookie guidelines 10 June 2021): we simply inform, at most once every 6 months.
{
  const KEY = "ts-info", SIX_MONTHS = 182 * 864e5;
  let seen = 0;
  try { seen = Number(localStorage.getItem(KEY)) || 0; } catch {}
  const show = () => {
    if (document.querySelector(".info-bar")) return;
    const bar = document.createElement("div");
    bar.className = "info-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Avviso privacy e cookie");
    bar.innerHTML = '<i class="ph ph-cookie" aria-hidden="true"></i><p><b>Niente cookie di profilazione.</b> Uso solo memoria tecnica del browser e i servizi che servono a mostrarti le pagine. <a href="privacy.html">Privacy e cookie</a></p><button class="btn btn-primary" type="button" data-info-ok>Ho capito</button><button class="info-x" type="button" aria-label="Chiudi l\'avviso" data-info-ok><i class="ph ph-x"></i></button>';
    document.body.append(bar);
    requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add("in")));
    bar.querySelectorAll("[data-info-ok]").forEach((b) => b.addEventListener("click", () => {
      try { localStorage.setItem(KEY, String(Date.now())); } catch {}
      bar.classList.remove("in");
      setTimeout(() => bar.remove(), 400);
    }));
  };
  if (Date.now() - seen > SIX_MONTHS) setTimeout(show, 1200);
  document.querySelectorAll("[data-info-open]").forEach((b) => b.addEventListener("click", show));
  document.querySelectorAll("[data-to-top]").forEach((b) => b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })));
}

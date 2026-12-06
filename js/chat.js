// Contatti: a chat with the ghost that understands the visitor's business,
// designs a live preview of their site while they answer, and writes the email.
// Everything runs in the browser: no data leaves the page until the visitor sends the email.
(() => {
  const root = document.querySelector("[data-convo]");
  if (!root) return;
  const log = root.querySelector("[data-log]");
  const input = root.querySelector("[data-input]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const titleCase = (s) => s.trim().toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

  /* ---------- What the ghost knows about each kind of business ---------- */
  const TRADES = [
    { key: "estetica", re: /estetist|estetic|beauty|unghie|nail|manicure|pedicure|ciglia|lash|spa\b|massagg|benessere/, label: "centro estetico", art: "un centro estetico", query: "centro estetico", icon: "sparkle", c: "#B83280", c2: "#F472B6", bg: "#FDF2F8",
      services: [["flower-lotus", "Trattamenti viso"], ["hand", "Manicure e nail art"], ["drop", "Corpo e benessere"]],
      remark: "Un centro estetico: qui la gente sceglie con gli occhi. Metterei le foto dei trattamenti e la prenotazione online in primo piano.",
      names: ["Lumière", "Aura Beauty", "Velluto", "Petalo Beauty Lab", "Bellezza Pura"],
      wishes: ["foto prima e dopo dei trattamenti", "prenotazioni online anche la sera", "una pagina che trasmetta relax appena si apre"] },
    { key: "parrucchiere", re: /parrucch|barbier|barber|hair|acconciat|salone/, label: "salone", art: "un salone", query: "parrucchiere", icon: "scissors", c: "#9D174D", c2: "#EC4899", bg: "#FDF2F6",
      services: [["scissors", "Taglio e piega"], ["paint-brush", "Colore"], ["user", "Barba e rasatura"]],
      remark: "Un salone: il classico \"hai un buco giovedì?\" si risolve con le prenotazioni online, anche di notte.",
      names: ["Forbici d'Oro", "Studio Ciocca", "Taglio Netto", "Barber 1987", "Salone Riflessi"],
      wishes: ["la galleria dei tagli fatti", "prenotazione con un tocco", "il team con le foto vere"] },
    { key: "bar", re: /\bbar\b|caff|colazion|aperitiv|\bpub\b|birreria|enoteca/, label: "bar", art: "un bar", query: "bar", icon: "coffee", c: "#B45309", c2: "#F59E0B", bg: "#FFF6E8",
      services: [["coffee", "Colazioni"], ["wine", "Aperitivi"], ["map-pin", "Dove siamo"]],
      remark: "Un bar: chi ti cerca vuole sapere solo due cose, se sei aperto e cosa trova. Orari e menu in prima pagina.",
      names: ["Caffè Centrale", "Il Bancone", "Bar della Piazza", "Tazzina", "Sottosopra"],
      wishes: ["orari sempre aggiornati", "il menu della colazione con le foto", "le serate e gli aperitivi in evidenza"] },
    { key: "ristorante", re: /ristor|pizz|trattor|osteria|sushi|cucina|braceri|agritur|locanda/, label: "ristorante", art: "un ristorante", query: "ristorante", icon: "fork-knife", c: "#B91C1C", c2: "#F97316", bg: "#FBF3EE",
      services: [["book-open", "Menu del giorno"], ["calendar-check", "Prenota un tavolo"], ["confetti", "Eventi e serate"]],
      remark: "Un ristorante: il menu deve far venire fame e il tavolo si deve prenotare senza telefonare.",
      names: ["Trattoria del Ponte", "Osteria Lume", "Il Grano", "Brace & Vino", "Da Nonna Lina"],
      wishes: ["il menu che aggiorno io ogni giorno", "prenotazione del tavolo online", "foto dei piatti che fanno venire fame"] },
    { key: "forno", re: /panific|panett|forno|pasticc|gelat|dolci|cioccolat/, label: "forno", art: "un forno", query: "panetteria", icon: "cookie", c: "#A16207", c2: "#FACC15", bg: "#FEF9EC",
      services: [["bread", "Prodotti del giorno"], ["cake", "Torte su ordinazione"], ["clock", "Orari"]],
      remark: "Un forno o una pasticceria: le foto del bancone vendono da sole, e le torte su ordinazione si possono chiedere online.",
      names: ["Il Forno di Marta", "Lievito", "Dolce Sosta", "Crosta & Mollica", "Pasticceria Aurora"],
      wishes: ["le torte su ordinazione online", "le foto dei prodotti del giorno", "gli orari sempre in vista"] },
    { key: "officina", re: /officin|meccan|carrozz|gommist|\bauto\b|moto\b|elettrauto/, label: "officina", art: "un'officina", query: "officina", icon: "wrench", c: "#1D4ED8", c2: "#38BDF8", bg: "#EEF2F8",
      services: [["wrench", "Tagliando"], ["tire", "Gomme"], ["engine", "Diagnosi"]],
      remark: "Un'officina: la gente vuole fiducia e tempi chiari. Servizi spiegati semplice e appuntamento online.",
      names: ["Officina Riva", "Motore Pulito", "Garage 22", "Officina Lario", "Pit Stop"],
      wishes: ["l'appuntamento online per il tagliando", "i servizi spiegati in modo semplice", "le recensioni dei clienti in vista"] },
    { key: "palestra", re: /palestr|fitness|gym|yoga|pilates|crossfit|personal trainer|danza|arti marziali|box/, label: "palestra", art: "una palestra", query: "palestra", icon: "barbell", c: "#C2410C", c2: "#FB923C", bg: "#FFF4EC",
      services: [["barbell", "Sala pesi"], ["users-three", "Corsi"], ["calendar", "Orari"]],
      remark: "Una palestra: orari dei corsi chiari e iscrizione senza fare la fila al bancone.",
      names: ["Palestra Nord", "Spinta", "Core Studio", "Tempo Fitness", "Forma"],
      wishes: ["il calendario dei corsi", "l'iscrizione online", "foto della sala e degli istruttori"] },
    { key: "salute", re: /dentist|medic|fisioterap|psicolog|nutrizion|veterinar|farmaci|osteopat|ambulator|logoped/, label: "studio", art: "uno studio", query: "studio", icon: "first-aid", c: "#0F766E", c2: "#2DD4BF", bg: "#EEFBF8",
      services: [["stethoscope", "Visite"], ["calendar-check", "Prenota online"], ["shield-check", "Lo studio"]],
      remark: "Uno studio: qui conta la fiducia. Volti veri, spiegazioni chiare e prenotazione semplice.",
      names: ["Studio Sorriso", "Centro Equilibrio", "Studio Ferri", "Clinica Lario", "Respiro"],
      wishes: ["la prenotazione online delle visite", "le persone dello studio con le foto", "risposte chiare alle domande frequenti"] },
    { key: "professionista", re: /avvoc|legal|commercialist|contabil|notai|consulen|architett|geometr|ingegner|agenzia|assicuraz|immobiliar/, label: "studio", art: "uno studio", query: "studio", icon: "briefcase", c: "#334155", c2: "#64748B", bg: "#F3F5F8",
      services: [["briefcase", "Servizi"], ["users", "Lo studio"], ["calendar-check", "Appuntamenti"]],
      remark: "Uno studio professionale: competenza spiegata in parole semplici e un primo contatto facilissimo.",
      names: ["Studio Ferri", "Lario Consulting", "Studio Associato Riva", "Punto Fermo", "Bussola"],
      wishes: ["i servizi spiegati in modo chiaro", "un modulo di contatto semplice", "lo studio e le persone che ci lavorano"] },
    { key: "fiori", re: /fior|vivaio|piante|giardin/, label: "fioreria", art: "una fioreria", query: "fiorista", icon: "flower-tulip", c: "#047857", c2: "#34D399", bg: "#EEFBF4",
      services: [["flower-tulip", "Bouquet"], ["gift", "Regali"], ["truck", "Consegne"]],
      remark: "Fiori e piante: è tutto colore. Metterei una galleria che cambia con le stagioni.",
      names: ["Fiori di Marta", "Petali", "Verde Vivo", "La Serra", "Bocciolo"],
      wishes: ["una galleria dei bouquet", "ordini per le consegne", "le novità di stagione"] },
    { key: "ferramenta", re: /ferrament|utensil|bricolage|colorific|vernici/, label: "ferramenta", art: "una ferramenta", query: "ferramenta", icon: "wrench", c: "#B45309", c2: "#F59E0B", bg: "#FFF7ED",
      services: [["wrench", "Utensili e minuteria"], ["key", "Duplicato chiavi"], ["paint-roller", "Colori e vernici"]],
      remark: "Una ferramenta: chi ti cerca ha un problema da risolvere subito. \"Ce l'avete?\", orari e un WhatsApp per mandarti la foto del pezzo.",
      names: ["Ferramenta Centrale", "Bulloni & Co.", "Tutto Casa", "Ferramenta del Borgo", "Il Cacciavite"],
      wishes: ["un WhatsApp per mandare la foto del pezzo che serve", "i reparti spiegati semplici", "orari e parcheggio sempre in vista"] },
    { key: "moda", re: /abbigl|boutique|scarpe|calzatur|moda|vestit|intimo|sartori/, label: "boutique", art: "una boutique", query: "abbigliamento", icon: "t-shirt", c: "#9F1239", c2: "#FB7185", bg: "#FFF1F2",
      services: [["t-shirt", "Nuovi arrivi"], ["tag", "Saldi e offerte"], ["storefront", "Il negozio"]],
      remark: "Una boutique: si compra con gli occhi. I nuovi arrivi devono essere la prima cosa che si vede.",
      names: ["Atelier Nove", "Filo Rosso", "Boutique Lario", "Cotone", "Vetrina 21"],
      wishes: ["i nuovi arrivi della settimana con le foto", "un WhatsApp per chiedere taglie e colori", "i saldi in evidenza"] },
    { key: "ottica", re: /ottic|occhial|lenti|optometr/, label: "ottica", art: "un'ottica", query: "ottica", icon: "eyeglasses", c: "#1E40AF", c2: "#60A5FA", bg: "#EFF6FF",
      services: [["eyeglasses", "Occhiali e montature"], ["eye", "Controllo della vista"], ["sun", "Occhiali da sole"]],
      remark: "Un'ottica: la gente vuole provare e farsi controllare la vista. Montature in vista e appuntamento facile.",
      names: ["Ottica Lario", "Sguardo", "Ottica Centrale", "Lente Chiara", "Vista Più"],
      wishes: ["l'appuntamento per il controllo della vista", "le montature nuove con le foto", "i marchi che tratto"] },
    { key: "gioielli", re: /gioiell|orafo|orologi|bijou/, label: "gioielleria", art: "una gioielleria", query: "gioielleria", icon: "diamond", c: "#78350F", c2: "#D4A017", bg: "#FFFBEB",
      services: [["diamond", "Collezioni"], ["heart", "Fedi e anelli"], ["wrench", "Riparazioni"]],
      remark: "Una gioielleria: fiducia ed eleganza. Foto curate delle collezioni e un contatto riservato.",
      names: ["Gioielleria Aurea", "Carato", "Il Gioiello", "Oro di Lario", "Maison Riva"],
      wishes: ["le collezioni con foto eleganti", "le fedi su appuntamento", "le riparazioni spiegate"] },
    { key: "alimentari", re: /macell|salumer|alimentar|gastronom|frutta|verdur|pescher|caseific|formagg|enotec|drogheri|bottega/, label: "bottega", art: "una bottega", query: "alimentari", icon: "basket", c: "#15803D", c2: "#84CC16", bg: "#F3FBEA",
      services: [["basket", "Prodotti freschi"], ["phone", "Ordina e ritira"], ["clock", "Orari"]],
      remark: "Una bottega di alimentari: freschezza e fiducia. Le offerte della settimana e l'ordine da ritirare.",
      names: ["La Bottega del Borgo", "Sapori di Casa", "Bottega Lario", "Il Banco", "Buono & Fresco"],
      wishes: ["le offerte della settimana", "ordina su WhatsApp e ritira", "i prodotti del territorio"] },
    { key: "libri", re: /librer|cartoler|edicol|giocattol/, label: "libreria", art: "una libreria", query: "libreria", icon: "books", c: "#6D28D9", c2: "#A78BFA", bg: "#F5F3FF",
      services: [["books", "Novità"], ["calendar", "Eventi"], ["package", "Ordini"]],
      remark: "Una libreria o cartoleria: novità, consigli e ordini dei pezzi che mancano. Il sito diventa la vetrina.",
      names: ["Pagina 21", "Il Segnalibro", "Carta & Matita", "Libreria del Borgo", "Inchiostro"],
      wishes: ["le novità con i consigli", "ordina un libro che non c'è", "gli eventi in negozio"] },
    { key: "negozio", re: /negoz|profum|shop|emporio|merceria|articoli|vendita/, label: "negozio", art: "un negozio", query: "negozio", icon: "storefront", c: "#047857", c2: "#10B981", bg: "#EEFBF4",
      services: [["tag", "Novità"], ["storefront", "Il negozio"], ["clock", "Orari"]],
      remark: "Un negozio: il sito deve farti venire voglia di passare. Novità in vetrina e orari chiari.",
      names: ["Vetrina", "Emporio Lario", "La Bottega", "Spazio 9", "Punto Casa"],
      wishes: ["le novità della settimana", "un QR in vetrina che porta al sito", "orari e indicazioni sempre in vista"] },
    { key: "artigiano", re: /idraul|elettric|edil|imbianc|falegn|serramen|impres|pulizi|caldai|termoidraul|muratore/, label: "impresa", art: "un'impresa", query: "impresa", icon: "hammer", c: "#0E7490", c2: "#22D3EE", bg: "#ECFAFD",
      services: [["hammer", "Lavori"], ["images", "Prima e dopo"], ["map-trifold", "Zona servita"]],
      remark: "Un'impresa: i lavori fatti convincono più di mille parole. Foto prima e dopo e una richiesta di sopralluogo facile.",
      names: ["Riva Impianti", "Casa Facile", "Lario Lavori", "Mani d'Oro", "Cantiere Pulito"],
      wishes: ["foto prima e dopo dei lavori", "una richiesta di sopralluogo semplice", "la zona in cui lavoro ben chiara"] },
    { key: "creativo", re: /fotograf|video|tatu|tattoo|grafic|wedding|matrimon|musica|artista/, label: "studio creativo", art: "uno studio creativo", query: "fotografo", icon: "camera", c: "#1F2937", c2: "#F59E0B", bg: "#F7F7F5",
      services: [["images", "Portfolio"], ["sparkle", "Servizi"], ["chat-circle-dots", "Contatti"]],
      remark: "Un lavoro creativo: il portfolio è tutto. Grande, pulito, e un modo semplice per chiederti un lavoro.",
      names: ["Studio Lume", "Fotogramma", "Inchiostro", "Luce Naturale", "Frame 21"],
      wishes: ["un portfolio a tutto schermo", "le storie dietro i lavori", "un contatto veloce per i preventivi"] },
    { key: "ospitalita", re: /hotel|b&b|bnb|bed and|affittacam|casa vacanz|ostello|camere/, label: "struttura", art: "una struttura", query: "b&b", icon: "bed", c: "#0369A1", c2: "#38BDF8", bg: "#EEF6FC",
      services: [["bed", "Camere"], ["calendar-check", "Disponibilità"], ["map-pin", "Come arrivare"]],
      remark: "Ospitalità: le camere si scelgono dalle foto, e la richiesta di disponibilità deve essere immediata.",
      names: ["Casa sul Lago", "B&B Il Glicine", "Dimora Lario", "Ca' Serena", "Le Due Corti"],
      wishes: ["foto grandi delle camere", "la richiesta di disponibilità diretta", "più lingue per i turisti"] }
  ];
  const GENERIC = { key: "generico", label: "attività", art: "un'attività", query: "", icon: "sparkle", c: "#0E7AC4", c2: "#7CC8FF", bg: "#F4F7FA",
    services: [["images", "Chi siamo"], ["list-bullets", "Servizi"], ["chat-circle-dots", "Contatti"]],
    remark: "Bello. Ogni attività ha la sua storia: il sito deve raccontarla in cinque secondi.",
    names: ["Punto Fermo", "Officina delle Idee", "Lume", "Bottega 21", "Nord Est"],
    wishes: ["una pagina chiara su cosa faccio", "un contatto veloce", "foto vere del mio lavoro"] };

  // Features the ghost recognises while the visitor writes.
  const FEATURES = [
    [/prenot|appuntament|agenda|disponibil/, "calendar-check", "Prenotazioni online"],
    [/google|trov|cerca|seo|visibil|clienti nuovi|nuovi clienti/, "google-logo", "Visibili su Google"],
    [/foto|immagin|galler|lavori fatti|portfolio|instagram|video/, "images", "Galleria"],
    [/recension|stelle|opinion|feedback/, "star", "Recensioni"],
    [/telefono|cellular|smartphone|mobile/, "device-mobile", "Perfetto da telefono"],
    [/whatsapp|chiam|contatt|scriv/, "chat-circle-dots", "Contatto rapido"],
    [/velocit|\blent[oia]\b|caric|si apr/, "lightning", "Velocissimo"],
    [/vecchi|rinnov|modern|rifar|nuovo look|design/, "sparkle", "Design nuovo"],
    [/menu|listino|servizi offerti|lista dei servizi/, "list-bullets", "Menu e servizi"],
    [/novit|offert|promo|event|serat|news/, "megaphone", "Novità ed eventi"],
    [/qr|vetrina/, "qr-code", "QR in vetrina"],
    [/lingu|ingles|turist|stranier/, "translate", "Più lingue"],
    [/orari|apert|chius/, "clock", "Orari in vista"],
    [/mappa|dove|indicazion|parchegg/, "map-pin", "Mappa"],
    [/wow|stupi|bell|elegant|unico|diverso/, "magic-wand", "Effetto wow"]
  ];
  const readFeatures = (text) => { const t = norm(text); return FEATURES.filter(([re]) => re.test(t)); };

  const NEEDS = {
    "Un sito nuovo": { h: (b) => `${b.city ? `${b.query ? titleCase(b.query) : "Il tuo posto"} a ${b.city}` : "Il tuo posto"}, finalmente online.`, cta: "Contattaci", feat: [["sparkle", "Sito su misura"]],
      remark: () => "Partiamo da zero: niente template, una pagina costruita sul tuo lavoro." },
    "Rifare il mio sito": { h: () => "Lo stesso lavoro. Un sito tutto nuovo.", cta: "Scopri di più", feat: [["sparkle", "Design nuovo"], ["lightning", "Velocissimo"]],
      remark: () => "Ottimo: tengo quello che funziona e rifaccio il resto, più veloce e più chiaro." },
    "Prenotazioni online": { h: () => "Prenota in due tocchi, anche di notte.", cta: "Prenota ora", feat: [["calendar-check", "Prenotazioni online"]],
      remark: (t) => `Perfetto per ${t.art}: meno telefonate, agenda più piena.` },
    "Farmi trovare su Google": { h: (b) => `Cerchi ${b.query || "noi"}${b.city ? ` a ${b.city}` : ""}? Eccoci.`, cta: "Vieni a trovarci", feat: [["google-logo", "Visibili su Google"]],
      remark: (t, b) => `Allora la parola magica è "${(b.query || t.query || "il tuo mestiere")}${b.city ? " " + b.city : ""}". È lì che ti devono trovare, e ci arriviamo.` },
    "Non lo so ancora": { h: () => "Qui ci sarà la frase giusta. La troviamo insieme.", cta: "Parliamone", feat: [["lightbulb", "Idee su misura"]],
      remark: (t) => `Nessun problema, te lo propongo io. Intanto ho messo le cose che servono a ogni ${t.label}.` }
  };

  /* ---------- Understanding "estetista, a lecco" and friends ---------- */
  const parseBusiness = (raw) => {
    let s = raw.trim().replace(/\s+/g, " ").replace(/[.!]+$/, "");
    let city = "";
    // Greedy prefix: the LAST separator wins ("ristorante in centro a Como" -> Como).
    const m = s.match(/^(.*\S)\s*(?:,|\s[-–]\s|\s(?:a|ad|in|zona|vicino a|provincia di)\s)\s*([^,]+)$/i);
    const NOT_CITY = /^(centro|citta|paese|zona|periferia|provincia|domicilio|piazza|casa|negozio|strada|via|pieno centro|campagna|montagna|collina)\b/;
    if (m) {
      const c = m[2].trim().replace(/^(a|ad|in|di|da|zona|vicino a)\s+/i, "");
      if (c && !NOT_CITY.test(norm(c)) && c.length <= 40) { city = c; s = m[1].trim().replace(/,$/, ""); }
    }
    s = s.replace(/^(ho|sono|faccio|gestisco|lavoro (?:in|come))\s+/i, "").replace(/^(un|una|uno|il|la|lo|l'|un')\s*/i, "").trim();
    const trade = TRADES.find((t) => t.re.test(norm(raw))) || GENERIC;
    // Use the visitor's own word ("pizzeria", "estetista") unless it looks like a proper name or a long sentence.
    const own = s && s.split(" ").length <= 3 && !/[A-ZÀ-Ü]/.test(s.slice(1)) ? s.toLowerCase() : "";
    return { type: s, city: city ? titleCase(city) : "", trade, query: own || trade.query || s.toLowerCase() };
  };

  /* ---------- Live preview ---------- */
  const lp = document.querySelector("[data-lp]");
  // On phones the preview lives inside the chat, pinned on top, so you see both at once.
  if (lp) {
    const home = lp.parentElement;
    const mq = window.matchMedia("(max-width: 960px)");
    const place = () => {
      if (mq.matches) { root.querySelector(".convo-head").after(lp); lp.classList.add("in-chat"); }
      else { home.append(lp); lp.classList.remove("in-chat"); }
    };
    place();
    mq.addEventListener("change", place);
  }
  const L = (sel) => lp?.querySelector(sel);
  const flash = (el) => { if (!el || reduce) return; el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); };
  const state = { name: "", biz: null, brand: "", need: "", message: "", feats: [] };
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "") || "iltuosito";
  const theme = () => state.biz?.trade || GENERIC;
  const renderPreview = () => {
    if (!lp) return;
    const t = theme();
    lp.style.setProperty("--lc", t.c); lp.style.setProperty("--lc2", t.c2); lp.style.setProperty("--lbg", t.bg);
    if (state.brand) {
      L("[data-lp-brand]").innerHTML = `<i class="ph ph-${t.icon}"></i>${esc(state.brand)}`;
      L("[data-lp-url]").textContent = `${slug(state.brand)}.it`;
    }
    if (state.biz) {
      L("[data-lp-place]").innerHTML = `<i class="ph ph-map-pin"></i>${esc(state.biz.city || "Vicino a te")}`;
      L("[data-lp-visual]").innerHTML = `<i class="ph ph-${t.icon}"></i><span class="lp-stars">★★★★★</span>`;
      L("[data-lp-blocks]").innerHTML = t.services.map(([i, b]) => `<div><i class="ph ph-${i}"></i>${esc(b)}</div>`).join("");
      if (!state.need) L("[data-lp-h]").textContent = state.biz.city ? `${titleCase(state.biz.query || t.query || "La tua attività")} a ${state.biz.city}.` : `${titleCase(state.biz.type || "La tua attività")}.`;
    }
    if (state.need) {
      const n = NEEDS[state.need];
      L("[data-lp-h]").textContent = n.h({ ...state.biz, query: state.biz?.query });
      L("[data-lp-cta]").textContent = n.cta;
    }
    const all = [...(state.need ? NEEDS[state.need].feat : []), ...state.feats.map(([, i, l]) => [i, l])];
    const seen = new Set();
    L("[data-lp-feats]").innerHTML = all.filter(([, l]) => !seen.has(l) && seen.add(l)).slice(0, 6).map(([i, l]) => `<span><i class="ph ph-${i}"></i>${esc(l)}</span>`).join("");
  };
  const lpReset = () => {
    if (!lp) return;
    ["--lc", "--lc2", "--lbg"].forEach((v) => lp.style.removeProperty(v));
    L("[data-lp-brand]").innerHTML = '<span class="sk" style="width:90px"></span>';
    L("[data-lp-place]").innerHTML = '<span class="sk" style="width:70px;height:8px"></span>';
    L("[data-lp-h]").innerHTML = '<span class="sk" style="width:85%"></span><span class="sk" style="width:60%"></span>';
    L("[data-lp-blocks]").innerHTML = '<span class="sk-card"></span><span class="sk-card"></span><span class="sk-card"></span>';
    L("[data-lp-visual]").innerHTML = "";
    L("[data-lp-feats]").innerHTML = "";
    L("[data-lp-tag]").textContent = ""; L("[data-lp-url]").textContent = "iltuosito.it"; L("[data-lp-cta]").textContent = "Contattaci";
    const s = L("[data-lp-state]"); s.textContent = "in costruzione"; s.classList.remove("ready");
  };
  const celebrate = () => {
    if (!lp || reduce) return;
    const box = L(".lp-site");
    for (let i = 0; i < 26; i++) {
      const c = document.createElement("i");
      const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 140;
      c.className = "lp-confetti";
      c.style.cssText = `background:${[theme().c, theme().c2, "#7CC8FF", "#F2C94C"][i % 4]}`;
      box.append(c);
      requestAnimationFrame(() => { c.style.transform = `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${r * 3}deg)`; c.style.opacity = "0"; });
      setTimeout(() => c.remove(), 1100);
    }
  };
  const where = () => (window.matchMedia("(max-width: 960px)").matches ? "qui sopra" : "qui accanto");
  const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const listIt = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ${/^[eè]/i.test(a[a.length - 1]) ? "ed" : "e"} ${a[a.length - 1]}`);

  /* ---------- Chat mechanics ---------- */
  // Always keep the newest message in view, also when the input area grows or shrinks.
  const scroll = () => { log.scrollTop = log.scrollHeight; requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; }); };
  if ("ResizeObserver" in window) new ResizeObserver(() => { log.scrollTop = log.scrollHeight; }).observe(log);
  const add = (cls, text) => {
    const m = document.createElement("div");
    m.className = `msg ${cls}`;
    m.textContent = text;
    log.append(m); scroll();
    return m;
  };
  const bot = (text, think = 0) => new Promise((resolve) => {
    const t = document.createElement("div");
    t.className = "typing"; t.setAttribute("aria-label", "Sta scrivendo");
    t.innerHTML = "<i></i><i></i><i></i>";
    log.append(t); scroll();
    setTimeout(() => { t.remove(); add("bot", text); resolve(); }, reduce ? 0 : 450 + think + Math.min(1000, text.length * 11));
  });
  const thinking = (text) => new Promise((resolve) => {
    const t = document.createElement("div");
    t.className = "thinking"; t.innerHTML = `<i class="ph ph-sparkle"></i><span>${esc(text)}</span>`;
    log.append(t); scroll();
    setTimeout(() => { t.remove(); resolve(); }, reduce ? 0 : 1100);
  });
  const quickRow = (items, onPick, { keep = false } = {}) => {
    const q = document.createElement("div");
    q.className = "log-quick";
    items.forEach(([icon, label, cls]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = `chip ${cls || ""}`;
      b.innerHTML = `${icon ? `<i class="ph ph-${icon}"></i>` : ""}${esc(label)}`;
      b.addEventListener("click", () => { if (!keep) q.remove(); onPick(label, b); });
      q.append(b);
    });
    log.append(q); scroll();
    return q;
  };
  const ask = ({ placeholder, multiline, optional, skipLabel = "Salta", onInput, chips, extras }) => new Promise((resolve) => {
    input.innerHTML = "";
    let field;
    let row = null;
    const done = (v, shown) => { row?.remove(); input.innerHTML = ""; add("user", shown ?? v); resolve(v); };
    if (chips) {
      row = quickRow(chips, (label) => done(label));
      const tip = document.createElement("p");
      tip.className = "convo-tip"; tip.innerHTML = '<i class="ph ph-hand-pointing"></i> Scegli una risposta qui sopra';
      input.append(tip);
      row.querySelector("button")?.focus({ preventScroll: true });
      return;
    }
    if (extras) row = quickRow(extras.items, (label, b) => extras.onPick(label, b, field, (v) => done(v)), { keep: true });
    const f = document.createElement("form");
    field = document.createElement(multiline ? "textarea" : "input");
    field.placeholder = placeholder; field.setAttribute("aria-label", placeholder);
    field.autocomplete = "off";
    if (multiline) field.rows = 2; else field.type = "text";
    const send = document.createElement("button");
    send.className = "btn btn-primary"; send.type = "submit"; send.setAttribute("aria-label", "Invia");
    send.innerHTML = '<i class="ph ph-paper-plane-right"></i>';
    f.append(field, send);
    if (optional) {
      const skip = document.createElement("button");
      skip.className = "btn btn-ghost"; skip.type = "button"; skip.textContent = skipLabel;
      skip.addEventListener("click", () => done("", skipLabel));
      f.append(skip);
    }
    const live = document.createElement("p");
    live.className = "convo-live";
    if (onInput) {
      field.addEventListener("input", () => onInput(field.value, live));
      input.append(f, live);
    } else input.append(f);
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (field.dataset.full) { field.value = field.dataset.full; delete field.dataset.full; }
      const v = field.value.trim();
      if (!v) { field.focus(); field.style.borderColor = "#FF9C8A"; return; }
      done(v);
    });
    if (multiline) field.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
    scroll();
    if (finePointer) field.focus({ preventScroll: true });
  });
  const typeInto = (field, text) => {
    field.dataset.full = text;
    field.value = "";
    let i = 0;
    const step = () => {
      if (field.dataset.full !== text) return;
      field.value = text.slice(0, i += 3);
      field.dispatchEvent(new Event("input"));
      if (i < text.length) setTimeout(step, reduce ? 0 : 16); else { delete field.dataset.full; if (finePointer) field.focus({ preventScroll: true }); }
    };
    step();
  };

  /* ---------- The conversation ---------- */
  const run = async () => {
    log.innerHTML = ""; input.innerHTML = ""; lpReset();
    Object.assign(state, { name: "", biz: null, brand: "", need: "", message: "", feats: [] });

    await bot("Ciao! Sono il fantasma di TechSpectra. Niente moduli noiosi: facciamo due chiacchiere.");
    await bot(`Mentre parliamo disegno una bozza del tuo sito ${where()}. Come ti chiami?`);
    state.name = titleCase(await ask({ placeholder: "Il tuo nome" }));
    const first = state.name.split(" ")[0];

    await bot(`Piacere, ${first}! Che lavoro fai, e dove? Scrivilo come lo diresti a un amico, per esempio "parrucchiere a Lecco".`);
    const bizRaw = await ask({ placeholder: "Estetista a Lecco", optional: true, skipLabel: "Preferisco non dirlo" });
    if (bizRaw) {
      state.biz = parseBusiness(bizRaw);
      state.brand = state.biz.city ? `${titleCase(state.biz.type)} ${state.biz.city}` : titleCase(state.biz.type);
      await thinking("Scelgo colori, icone e sezioni per te…");
      renderPreview(); flash(L(".lp-site"));
      const t = theme();
      await bot(t.remark + (state.biz.city ? ` E a ${state.biz.city} ti faremo trovare da chi cerca "${state.biz.query || t.query} ${state.biz.city}".` : ""), 200);
      await bot(`Guarda ${where()}: colori, intestazione e sezioni sono già pensati per ${t.art}.`);
    } else {
      state.biz = { type: "", city: "", trade: GENERIC, query: "" };
      await bot("Nessun problema, resto sul generico. Puoi sempre dirmelo nell'email.");
    }

    // Business name, with invented proposals.
    const t = theme();
    // First idea built from their own trade and town ("Ferramenta Costa Masnaga"), then one from the list.
    const NAMEABLE = ["ferramenta", "ottica", "gioielli", "moda", "alimentari", "libri", "forno", "bar", "officina", "palestra", "parrucchiere", "fiori"];
    const own = state.biz.city && NAMEABLE.includes(t.key) ? `${titleCase(t.label)} ${state.biz.city}` : "";
    const ideas = [own, ...[...t.names].sort(() => Math.random() - 0.5)].filter(Boolean).slice(0, 2);
    await bot("Come si chiama la tua attività? Se non ha ancora un nome, te ne propongo io.");
    const nameAns = await ask({
      placeholder: "Il nome dell'attività",
      extras: {
        items: [...ideas.map((n) => ["lightbulb", n]), ["magic-wand", "Inventane uno", "chip-magic"]],
        onPick: (label, b, field, finish) => {
          if (label === "Inventane uno") {
            const fresh = pick(t.names.filter((n) => !ideas.includes(n))) || pick(t.names);
            typeInto(field, fresh);
            return;
          }
          finish(label);
        }
      },
      onInput: (v) => { if (v.trim()) { state.brand = v.trim(); renderPreview(); } }
    });
    state.brand = nameAns.trim() || state.brand || "La tua attività";
    renderPreview(); flash(L(".lp-nav"));
    await bot(pick([`"${state.brand}". Suona bene, l'ho già messo in alto.`, `Mi piace "${state.brand}". Guarda come sta nell'intestazione.`, `"${state.brand}": fatto, è sul tuo sito.`]));

    await bot("Di cosa avresti bisogno, soprattutto?");
    state.need = await ask({ chips: [["browser", "Un sito nuovo"], ["arrows-clockwise", "Rifare il mio sito"], ["calendar-check", "Prenotazioni online"], ["magnifying-glass", "Farmi trovare su Google"], ["question", "Non lo so ancora"]] });
    renderPreview(); flash(L("[data-lp-h]"));
    await bot(NEEDS[state.need].remark(t, state.biz), 150);

    // Free text, read live while typing.
    const suggestions = {
      "Un sito nuovo": [`Voglio un sito che porti nuovi clienti a ${state.brand}`, "Mi serve un sito semplice con orari, foto e contatti"],
      "Rifare il mio sito": ["Il mio sito è vecchio e lento, voglio rinnovarlo", "Voglio che funzioni bene da telefono"],
      "Prenotazioni online": ["Voglio che i clienti prenotino da soli, anche di sera", "Vorrei meno telefonate e più prenotazioni"],
      "Farmi trovare su Google": ["Voglio comparire quando cercano il mio mestiere in zona", "Voglio più recensioni e più visibilità"],
      "Non lo so ancora": ["Non so da dove partire: consigliami tu", "Voglio capire cosa può fare un sito per me"]
    }[state.need];
    const surprise = () => {
      const w = [...t.wishes].sort(() => Math.random() - 0.5);
      return `${state.brand}${state.biz.city ? `, ${t.label} a ${state.biz.city}` : ""}. Vorrei un sito che faccia dire "wow" appena si apre, con ${w[0]} e ${w[1]}. Sorprendimi tu con le idee.`;
    };
    await bot(`Ultima cosa: cosa sogni per ${state.brand}? Scrivi due righe e io le leggo mentre scrivi. Oppure scegli un'idea o premi Stupiscimi.`);
    state.message = await ask({
      placeholder: "Vorrei che i clienti prenotassero dal telefono…",
      multiline: true,
      extras: {
        items: [...suggestions.map((s) => ["", s]), ["magic-wand", "Stupiscimi", "chip-magic"]],
        onPick: (label, b, field, finish) => { if (label === "Stupiscimi") typeInto(field, surprise()); else finish(label); }
      },
      onInput: (v, liveEl) => {
        state.feats = readFeatures(v);
        renderPreview();
        liveEl.innerHTML = state.feats.length
          ? `<i class="ph ph-sparkle"></i> Sto capendo: ${state.feats.map(([, , l]) => `<b>${esc(l)}</b>`).join(", ")}`
          : v.trim().length > 8 ? '<i class="ph ph-sparkle"></i> Continua, ti sto leggendo…' : "";
      }
    });
    state.feats = readFeatures(state.message);
    renderPreview();
    const short = state.message.length > 90 ? state.message.slice(0, 88).trim() + "…" : state.message;
    L("[data-lp-tag]").textContent = `"${short}"`; flash(L("[data-lp-tag]"));

    await thinking("Metto insieme tutto…");
    const featNames = state.feats.map(([, , l]) => lowerFirst(l));
    await bot(featNames.length
      ? `Ho capito: ${listIt(featNames.slice(0, 4))}. ${featNames.length > 1 ? "Li ho già aggiunti" : "L'ho già aggiunto"} alla bozza.`
      : "Mi piace. L'ho trasformato nello slogan della tua pagina iniziale.");
    const s = L("[data-lp-state]"); if (s) { s.textContent = "pronto a nascere"; s.classList.add("ready"); }
    celebrate();
    await bot(`Riassumo: un sito per ${state.brand}${state.biz.city ? `, ${t.label} a ${state.biz.city}` : ""}, con ${listIt([...new Set([...NEEDS[state.need].feat.map(([, l]) => lowerFirst(l)), ...featNames])].slice(0, 3)) || "tutto quello che serve"}. La bozza è ${where()}, l'email è pronta qui sotto.`);

    const subject = `Nuovo progetto: ${state.brand}`;
    const plan = [...new Set([...NEEDS[state.need].feat.map(([, l]) => l), ...state.feats.map(([, , l]) => l)])];
    const body = [
      "Ciao TechSpectra,", "", state.message, "",
      `La mia attività: ${state.brand}${state.biz.type ? ` (${state.biz.type}${state.biz.city ? ", " + state.biz.city : ""})` : ""}`,
      `Mi serve: ${state.need}`,
      plan.length ? `Nella bozza: ${plan.join(", ")}` : null,
      "", state.name
    ].filter((x) => x !== null).join("\n");
    const card = document.createElement("div");
    card.className = "mail-ready";
    card.innerHTML = `<div class="mail-preview" style="margin:0"><dl><dt>A</dt><dd>techspectrapc@gmail.com</dd><dt>Oggetto</dt><dd></dd></dl><pre></pre></div>
      <div class="hero-actions"><a class="btn btn-primary" href="${window.tsMailto(subject, body)}"><i class="ph ph-paper-plane-tilt"></i> Apri e invia</a><button class="btn btn-ghost" type="button" data-copy-text><i class="ph ph-copy"></i> Copia testo</button><button class="btn btn-ghost" type="button" data-restart aria-label="Ricomincia"><i class="ph ph-arrow-counter-clockwise"></i></button></div>`;
    card.querySelector("dd:last-of-type").textContent = subject;
    card.querySelector("pre").textContent = body;
    card.querySelector("[data-copy-text]").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(`A: techspectrapc@gmail.com\nOggetto: ${subject}\n\n${body}`); window.tsToast?.("Testo copiato"); } catch { window.tsToast?.("Copia non riuscita"); }
    });
    card.querySelector("[data-restart]").addEventListener("click", run);
    log.append(card); scroll();
  };

  // Expose the parser for testing, then start when the chat is visible.
  window.__tsParse = parseBusiness;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.3 });
  io.observe(root);
})();

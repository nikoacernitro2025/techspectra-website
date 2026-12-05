# TechSpectra — regole di design

Questo file evita che pagine future tornino a default generici. Ogni pagina nuova usa solo questi token.

## Direzione
Stile "software premium", palette **Artico** (B2). Nero bluastro, luce fredda dall'alto, bordi sottili, un solo accento azzurro ghiaccio. Il contenuto reale (lavori, screenshot) fa da protagonista, non decorazioni finte.

## Colori (`css/styles.css` → `:root`)
| Token | HEX | Uso |
|---|---|---|
| `--bg` | `#04080D` | fondo pagina |
| `--bg-glow` | `#123049` | luce radiale in alto, solo hero e CTA finale |
| `--surface` | `#08111A` | card e pannelli |
| `--line` | `#152330` | bordi 1px |
| `--line-strong` | `#22384B` | bordi hover |
| `--text` | `#EAF4FB` | testo principale |
| `--muted` | `#7C93A6` | testo secondario |
| `--ice` | `#7CC8FF` | unico accento: pulsante principale, link, riga Hα del logo |
| `--ice-ink` | `#02121F` | testo sopra `--ice` |

Niente altri colori. Niente viola, niente gradienti multicolore, niente neon.

## Tipografia
- **Geist** 400/500/600 per tutto; **Geist Mono** solo per etichette piccole (≤ 13px).
- Scala modulare 1.25: 13 · 16 · 20 · 25 · 31 · 39 · 49 · 61 px (fluida con `clamp`).
- Titoli: 600, `letter-spacing: -0.04em`, interlinea 1.05. Nessuna parola in corsivo "di effetto".

## Logo
Uno **spettro** (fantasma) disegnato a contorno, con il prompt del terminale `>_` al posto degli occhi: il nome e lo sviluppo in un solo segno. File in `assets/logo/`.
- Su scuro: contorno `--ice`, prompt `--text`, scritta `--text` (`techspectra-logo-primary.svg`).
- Su chiaro: contorno e scritta `--bg`, prompt `#2E8FD6` (`techspectra-logo-positive.svg`).
- Sotto i 32 px si usa la versione **piena** (`techspectra-icon-solid.svg`, `favicon.svg`): il contorno diventa troppo sottile.
- Area di rispetto: 30% dell'altezza del fantasma su ogni lato. Non ruotare, non aggiungere ombre o gradienti, non cambiare i colori.

## Da evitare (segnali da "sito fatto con l'AI")
- numerazioni /01 /02 su contenuti che non sono una sequenza
- finte finestre di codice, terminali finti, puntini di stato lampeggianti
- glassmorphism / `backdrop-filter`, glow neon, emoji come icone
- testo con parole evidenziate a caso, frasi da brochure ("soluzioni innovative", "a 360°")

## Contenuti commerciali
Il sito **non mostra prezzi, pacchetti, piani o offerte**. Descrive cosa viene realizzato e invita a scrivere in privato per email (`techspectrapc@gmail.com`, costante `EMAIL` in `js/script.js`). Nessun "acquista", "scegli il piano", "preventivo". Il sito non cita strumenti di intelligenza artificiale.

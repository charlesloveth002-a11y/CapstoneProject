# Qurio — Software & Design Assessments (Project WD-001)

A structured, responsive quiz web application built with **HTML5**, **CSS3**, and **vanilla JavaScript (ES6)**. Focused on one cohesive software-engineering and design curriculum ordered cleanly from frontend foundations to backend languages, full-stack tooling, UI/UX, and core programming concepts.

---

## Ordered Curriculum (10 Modules · 100 Verified Questions)

- **Track I — Frontend Development**
  - `01 · FE-101` — HTML5 & Web Semantics
  - `02 · FE-102` — CSS3 & Modern Layout
  - `03 · FE-103` — JavaScript (ES6+)
- **Track II — Backend Engineering**
  - `04 · BE-201` — Python Programming
  - `05 · BE-202` — PHP & Server-Side Web
  - `06 · BE-203` — SQL & Relational Databases
- **Track III — Full-Stack & Web Architecture**
  - `07 · FS-301` — TypeScript & Modern Tooling
  - `08 · FS-302` — Git, REST APIs & Web Security
- **Track IV — UI/UX Design & Core Languages**
  - `09 · UX-401` — UI/UX Design & Accessibility
  - `10 · CS-402` — Java, C & Core CS

---

## Features

- **Examination Mode & Practice Mode**: Choose between full timed exam conditions (free navigation, flagging, submit-to-grade) or immediate feedback with technical explanations after each item.
- **Sitting Configuration**: Optional candidate name, selectable session length (`5`, `8`, or `10` questions), difficulty filter (`All`, `Foundational`, `Standard`, `Advanced`), and timer mode (`Full module`, `Per-question`, `Untimed`).
- **Drift-Corrected Timer & Privacy Pause**: Wall-clock delta timer (`Date.now()`) resists tab-throttle drift, transitions smoothly into warning/critical states, and conceals content behind an opaque veil when paused.
- **Session Recovery & History**: Auto-saves unfinished assessments and completed transcripts in `localStorage`. Filter past attempts, reopen full results, export CSV reports, or print cleanly (`@media print`).
- **Sequential Progression**: Each Statement of Results recommends the next ordered module (`Next: FE-102`, `Next: BE-201`, etc.).
- **Keyboard Accessibility**: `A`–`D` / `1`–`4` select options, `←` / `→` navigate, `F` flags, `P` pauses, `?` opens shortcuts, `Esc` closes dialogs.

---

## Project Structure

```text
qurio/
├── index.html          # Semantic HTML5 shell, Qurio wordmark, navigation, modal mount
├── css/
│   ├── tokens.css      # Editorial palette, typography, track accents, spacing tokens
│   ├── base.css        # Textured cotton-grid background, grain overlay, buttons, forms
│   └── components.css  # Forest hero panel, track grids, quiz sheet, certificates, print styles
├── js/
│   ├── questions.js    # 4 tracks, 10 ordered modules, 100 verified technical questions
│   ├── utils.js        # HTML escaping, Fisher-Yates shuffle, formatting, CSV export
│   ├── storage.js      # Safe localStorage wrapper (qurio_wd001_*)
│   ├── timer.js        # Drift-corrected countdown and stopwatch module
│   ├── certificate.js  # Track eligibility, honours tiers, 2400x1700 Canvas PNG export
│   └── app.js          # Hash router, view renderers, grading engine, keyboard controls
└── README.md
```

---

## Running & Deploying

- **Locally**: Open `index.html` directly in any modern browser, or run `python -m http.server 8000` inside this folder and visit `http://localhost:8000`.
- **GitHub Pages**: Push to GitHub, open **Settings → Pages**, choose `main` and `/ (root)`.
- **Netlify**: Drag and drop this folder into Netlify Drop, or connect the repository with no build command and publish directory `.`.

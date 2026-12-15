# ChromaType Studio — HCI Design Sheet & Website Mockup Builder

A 100% client-side, GitHub Pages-ready Human-Computer Interaction (HCI) studio where students design their color system, typography scale, WCAG contrast audit, and tokens—and then assemble, drag/reorder, customize, and export full-page website mockups as **SVG**, **2× PNG**, or portable **.JSON** project files without needing Figma.

## 7-Step HCI Classroom Workflow

1. **Color Palette** — Build a 60/30/10 palette or start from curated presets (including **BISCAST Academic**).
2. **Typography Scale** — Pair Google Fonts with a modular scale ratio and fluid `clamp()` tokens.
3. **WCAG Contrast** — Verify AA/AAA readability across semantic pairs and one-click Auto-Fix failing colors.
4. **Tokens & Spacing** — Configure corner radius, elevation shadows, and the 4px spacing grid.
5. **UI Kit Preview** — Test components and simulate color vision deficiencies.
6. **Website Mockup Builder** — Pick a starter template (Academic Landing, SaaS Product, Portfolio, or Minimal Starter), add/drag/reorder 10 modular page sections, toggle **Wireframe** vs **High-Fi**, and edit copy or upload images in the inspector.
7. **Export SVG & PNG** — Download editable `.svg` artboards, crisp `2× .png` renders, CSS/Tailwind/JSON tokens, or a full `.json` student project backup.

## Run Locally

**Prerequisites:** Node.js 20+

```bash
npm install
npm run dev
```

Run checks and production build:

```bash
npm run lint
npm test
npm run build
```

## Deploy to GitHub Pages

This repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and uses `base: './'` in `vite.config.ts` so it deploys automatically on any `https://<user>.github.io/<repo>/` URL:

1. Push the repository to GitHub on the `main` branch.
2. Open **Settings → Pages** in your GitHub repository and set **Source** to **GitHub Actions**.
3. The **Deploy ChromaType Studio to GitHub Pages** workflow runs `npm ci`, `npm run lint`, `npm test`, `npm run build`, and publishes `./dist`.

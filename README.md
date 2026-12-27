# ColorMixLab — CSS `color-mix()`, Relative Color Syntax & `light-dark()` Studio

![ColorMixLab Studio Overview](docs/screenshots/01-studio-overview.png)

**ColorMixLab** is a **pure JavaScript** (`Next.js 15`, `React 19`, `Tailwind CSS`) studio for designing, comparing, and exporting native **CSS `color-mix(in oklch/srgb/hsl, ...)`**, **Relative Color Syntax (`oklch(from ...)`)**, and **`light-dark()`** dual-theme tokens, paired with a lightweight **FastAPI** preset persistence backend.

Built as **Build #39** (JavaScript edition) with a Prism Pearl-Violet UI (`#F8F7FA` canvas, Apple SF Pro typography, bespoke `ColorMixLogo`, Light/Dark toggle, and an animated `COLORMIXLAB` footer wordmark), reusable **RenderJet** dual `light-dark()` stage, and **RenderJoy** Web Audio haptics.

---

## Full Workbench & Footer

![ColorMixLab Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Why ColorMixLab?

Modern CSS replaces Sass color functions and hardcoded shade maps with three native primitives:
- **`color-mix(in oklch, ...)`** — perceptual interpolation that avoids muddy sRGB gray midpoints.
- **Relative Color Syntax (`oklch(from var(--brand-mix) ...)`)** — derive `:hover` lightness and translucent tints natively from a single base token.
- **`light-dark()`** — declare Light & Dark surface tokens cleanly in one property alongside `color-scheme: light dark`.

---

## Architecture & Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, Pure JavaScript (`.js`/`.jsx`), Tailwind CSS |
| **Spatial & Audio** | `components/renderjet/SpatialMixStage.jsx` (RenderJet), `lib/renderjoy/sound-engine.js` (RenderJoy) |
| **Core Engine** | `lib/colorMixEngine.js` (`interpolateColor`, `buildMixComparisonRamps`, `generateColorMixCode`) |
| **Backend API** | Python FastAPI (`backend/main.py`, port `8112`) |
| **Testing** | Node.js built-in test runner (`tests/colormix.test.mjs`) + Python `unittest` (`backend/test_api.py`) |

---

## Getting Started

```bash
npm install
npm run dev
```

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8112 --reload
```

### Run Tests & Build
```bash
npm test
npm run build
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## License

MIT © 2026 Jatin Sharma

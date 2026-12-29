# PLANT 'EM — Monsoon Hillside Rescue

An anime-styled interactive soil bio-engineering game built for **CrackleHacks** (Plants & Sustainability theme).

## How to Run Locally (with Python Simulation Backend)
1. Ensure Python 3 is installed (`python --version`).
2. Run the server from the project folder:
   ```bash
   python server.py
   ```
3. Open `http://127.0.0.1:8000` in your browser.

*(Static fallback: opening `index.html` directly or hosting on GitHub Pages also works via the built-in JS simulation fallback in `js/data.js`.)*

## How the Code Works
- `simulation.py`: Models root anchoring, canopy rainfall interception, slope zone weighting (upper terraces carry `1.15×` shear importance), and a `+12%` biodiversity synergy bonus when all 3 species are combined.
- `server.py`: Zero-dependency Python `ThreadingHTTPServer` serving static files and `POST /api/simulate`.
- `js/canvas.js`: HTML5 Canvas renderer drawing the terraced hillside, freehand planting zone, 3-stage plant growth, underground X-ray root systems, watering splashes, monsoon rain, and mudslides.
- `js/data.js` & `js/app.js`: Botanical science cards, educational video interludes, screen navigation, and results comparison against the bare-hill baseline.

## Data Sources & Credits
- **Botanical Data:** The Vetiver Network International (TVNI) & FAO Vegetative Slope Stabilization Guides.
- **Built by:** Solo student developer with AI-assisted planning, code scaffolding, and anime-style asset generation.

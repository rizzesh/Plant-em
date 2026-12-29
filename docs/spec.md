# Technical Specification — PLANT 'EM

## Architecture
- **Backend / Simulation (`server.py`, `simulation.py`):**
  - Pure Python 3 standard library (`http.server`, `json`, `urllib`). Zero external `pip` dependencies.
  - Serves static game files (`index.html`, `styles.css`, `js/*`, `assets/*`).
  - Exposes `POST /api/simulate` which accepts the player's placed plants (species, growth stage, coordinates on the slope) and returns soil retention %, runoff %, root stability, canopy cover, biodiversity bonus, star rating, and village safety outcome.
- **Frontend (`index.html`, `styles.css`, `js/data.js`, `js/canvas.js`, `js/app.js`):**
  - Responsive anime/storybook UI with 5 screens: Title, Region Select, Planting & Growth, Learning/Video Interlude, and Results & Baseline Comparison.
  - HTML5 Canvas for freehand hillside planting, auto-growth + watering boost, underground root X-ray cutaway, monsoon rain/runoff particles, and mudslide vs. rainbow outcome.
  - Includes a deterministic JS fallback of the simulation model so the game also works if hosted statically (e.g., GitHub Pages).

## File Structure
```
plant-em/
├── docs/
│   ├── profile.md
│   ├── scope.md
│   ├── prd.md
│   ├── spec.md
│   └── testing.md
├── assets/
│   └── ... (anime-style backgrounds, character sprites, plant stages, icons)
├── js/
│   ├── data.js       # Plant definitions, learning cards, video embeds, regions
│   ├── canvas.js     # Hillside, roots, rain, mudslide & rainbow Canvas engine
│   └── app.js        # Screen state, freehand planting, API call + fallback
├── simulation.py     # Python soil-erosion & landslide simulation model
├── server.py         # Python HTTP server + /api/simulate endpoint
├── index.html        # Main game shell & modals
└── styles.css        # Warm anime/storybook UI styling
```

## Plant Data & Soil/Hazard Rules
- **Max Plant Budget:** 12 plants per run.
- **Growth Stage Multipliers:** Stage 1 (Seedling) = `0.35`, Stage 2 (Growing) = `0.70`, Stage 3 (Mature) = `1.00`.
- **Slope Zone Weighting:** Upper/Mid terrace (`y` in upper 65% of planting zone) = `1.15x` root impact; Lower slope = `0.90x`.
- **Species Stats (per mature plant, scaled to 12-plant budget):**
  1. **Vetiver Grass (`vetiver`)**
     - Root Anchor: `6.0` | Canopy Cover: `2.0` | Water Need: Low (`1.0x` auto-grow speed)
     - Real-world role: Deep fibrous roots (3–4m) act like living rebar, anchoring steep slopes against shear failure.
  2. **Flowering Native Shrub (`shrub`)**
     - Root Anchor: `3.6` | Canopy Cover: `5.0` | Water Need: Medium (`0.85x` auto-grow speed)
     - Real-world role: Branching mid-layer roots + dense foliage intercept heavy raindrops before they dislodge topsoil.
  3. **Banana Plant (`banana`)**
     - Root Anchor: `1.8` | Canopy Cover: `4.2` | Water Need: High (`0.70x` auto-grow speed)
     - Real-world role: Broad leaves provide shade/food, but shallow corm roots alone cannot anchor deep hillside soil during severe monsoons.
- **Monsoon Simulation Formula:**
  - `bare_baseline_retention = 15.0` (%)
  - `root_score = sum(plant.root_anchor * stage_mult * zone_weight)`
  - `canopy_score = sum(plant.canopy_cover * stage_mult)`
  - `biodiversity_bonus = 12.0` if all 3 species are present (or `5.0` if 2 species are present, `0.0` otherwise).
  - `soil_retention = min(96.0, 15.0 + root_score * 0.72 + canopy_score * 0.48 + biodiversity_bonus)`
  - `runoff = max(4.0, 100.0 - soil_retention)`
  - **Outcome Thresholds:**
    - **Win (Village Saved!):** `soil_retention >= 70.0` (3 stars if `>= 85%`, 2 stars if `70–84%`)
    - **Partial (Minor Erosion):** `45.0 <= soil_retention < 70.0` (1 star)
    - **Lose (Landslide!):** `soil_retention < 45.0` (0 stars)

## Data Sources
- **The Vetiver Network International (TVNI):** Vetiver grass root tensile strength (~75 MPa) and 3–4m vertical root depth for bio-engineering slope stabilization.
- **FAO (Food and Agriculture Organization):** Vegetative slope stabilization, canopy rainfall interception reducing splash erosion, and multi-strata root systems.

## Attribution & Credits
- **Design & Engineering:** Student developer (solo), with AI-assisted planning, code scaffolding, and art asset generation.
- **Art Style:** Inspired by the student's uploaded anime/storybook watercolor-and-ink reference pack.
- **Educational Videos:** Embedded public educational clips (credited in-game) with offline-safe built-in visual fallback.

## Limitations & Risks
- Simplified 2D terrace model: does not simulate multi-week soil saturation, groundwater table rise, or geological fault lines.
- Offline risk: embedded YouTube videos require internet access; mitigated by providing an interactive offline-safe visual explainer fallback inside the modal.

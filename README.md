# PLANT 'EM

> **Plant by hand. Harness nature. Protect every community.**

An anime-styled interactive ecology & soil bio-engineering game built for **CrackleHacks** (Plants & Sustainability theme).

---

## 3 Playable Biomes

1. **Monsoon Hillside Village (Landslide)**
   - **Challenge:** Heavy seasonal monsoons threaten a valley village below bare red-laterite terraces.
   - **Plants:** *Vetiver Grass* (3.5m living-rebar roots), *Flowering Native Shrub* (raindrop-breaking canopy), and *Banana Plant* (broad shade & food).
2. **Riverbank Stilt Village (River Flood)**
   - **Challenge:** Rising monsoon river currents undercut bare clay banks beneath bamboo stilt homes.
   - **Plants:** *River Bamboo* (interlocking rhizome mats), *River Reed Grass* (waterline current buffer), and *Banyan Prop-Root Tree* (aerial pillars).
3. **Urban Heat Street (Urban Heatwave)**
   - **Challenge:** Bare asphalt and concrete trap 44°C+ afternoon heat with zero shade.
   - **Plants:** *Neem Shade Tree* (broad evapotranspiration canopy), *Groundcover Turf* (cool verge & stormwater absorption), and *Street Palm*.

---

## Key Features

- **12-Second Animated Intro:** Clicking **PRESS START** launches a skippable animated intro setting up your mission to save the villages by planting.
- **Freehand Planting & Water-Can Growth:** Click anywhere inside each biome's planting zone to place seedlings. Seedlings auto-grow to Stage 1; use the animated **Water Can** to grow them to Stage 2 and Stage 3.
- **Root X-Ray Cutaway:** Toggle underground X-ray vision to inspect how fibrous, rhizome, and prop roots anchor soil in real time.
- **Interactive Animated Lessons & Videos:** Built-in 3-scene animated science explainers + curated educational videos before and after each hazard.
- **Baseline Comparison:** Test an unprotected bare slope/bank/street against your planted mix with star ratings and science takeaways.
- **Custom Audio & Settings:** Background music per game state (intro, gameplay, pass, fail), synthesized SFX, volume controls, and customizable Planter Name.
- **Python + Static Fallback:** Powered by a zero-dependency Python simulation backend (`server.py` + `simulation.py`) with a deterministic JavaScript fallback (`js/data.js`) for **GitHub Pages**.

---

## How to Run Locally

1. Ensure Python 3 is installed (`python --version`).
2. Start the server from the project folder:
   ```bash
   python server.py
   ```
3. Open `http://127.0.0.1:8000` in your browser.

*(Or play directly via GitHub Pages using the built-in JavaScript simulation fallback.)*

---

## Data Sources & Credits

- **Botanical & Bio-Engineering Data:** The Vetiver Network International (TVNI), FAO Vegetative Slope Stabilization & Riparian Guides, INBAR Bamboo Bio-Engineering, and UNEP Cooling Cities.
- **Educational Videos:** Dr. Binocs Show / Peekaboo Kidz & UCAR Center for Science Education.
- **Music:** Kevin MacLeod ([incompetech.com](https://incompetech.com/)).
- **Built by:** Solo student developer with AI-assisted planning, code scaffolding, and art asset generation.

# Product Requirements Document (PRD) — PLANT 'EM

## Playthrough Screen Flow
1. **Title Screen (`PLANT 'EM`)**
   - Warm anime/storybook hillside hero scene with **Press Start** button.
   - **Done test:** Clicking **Press Start** transitions smoothly to the Region Select screen.
2. **Region Select Screen**
   - Shows **Monsoon Hillside Village** (playable) and 2 locked preview cards (**Coastal Mangrove**, **Dryland Oasis** — "Coming Soon").
   - **Done test:** Clicking **Monsoon Hillside Village** loads the Planting & Growth screen.
3. **Planting & Growth Screen (Freehand + Auto-Grow)**
   - Player selects **Vetiver Grass**, **Flowering Native Shrub**, or **Banana Plant** from the seed bar and clicks anywhere in the terraced hillside planting zone to place plants by hand (up to a plant budget, e.g., 12 plants).
   - Plants auto-grow through **Stage 1 → Stage 2 → Stage 3** over a few seconds, and clicking the **Watering Can** tool (or clicking a planted spot with water) boosts growth faster while revealing underground **root depth** in an X-ray soil cutaway.
   - Includes an anime guide character portrait with dynamic expressions (worried, determined, happy) and a **"Learn More"** drawer per plant.
   - Includes **"Test Bare Hill (Baseline)"** and **"Trigger Monsoon"** buttons.
   - **Done test:** Player can place all 3 plant types freehand on the slope, see them grow through 3 stages with visible root systems, water them to speed up growth, and launch either the Baseline or Monsoon test.
4. **Learning Material & Video Interlude**
   - Appears between Planting and Monsoon Storm (and optionally accessible from plant cards / results).
   - Displays concise soil-bioengineering science + an embedded educational video (with an offline-safe interactive fallback animation/diagram if video is unavailable).
   - **Done test:** Interlude modal opens cleanly, plays/displays the learning material and video, and clicking **Start Monsoon Storm** proceeds to the hazard simulation.
5. **Monsoon Storm & Landslide Simulation**
   - Animated dark storm clouds, falling rain, and hillside water runoff on HTML5 Canvas.
   - Evaluates soil retention, canopy interception, and root anchoring (computed by Python simulation endpoint with JS fallback).
   - Plays either a **Landslide / Mudslide** outcome (soil washing downhill) or **Slope Held Firm** outcome.
   - **Done test:** Storm animation runs for ~5–6 seconds and transitions to Results with accurate retention/runoff numbers.
6. **Results & Baseline Comparison Screen**
   - Side-by-side comparison: **Your Hillside** vs. **Bare Hill Baseline**.
   - Shows **Soil Retained (%)**, **Runoff (%)**, **Village Safety Status** (Win ≥70%, Partial 45–69%, Lose <45%), **Star Rating (0–3 stars)**, and a post-storm takeaway + video link.
   - **Done test:** Results match the planted mix (Bare Hill <45% Lose; Banana-only <70% Partial/Lose; Vetiver + Shrub mix ≥70% Win) and **Plant Again** resets cleanly.

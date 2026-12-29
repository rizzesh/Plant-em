# Testing Results — Baseline vs. Plant Choices

Tests run via `python test_simulation.py` and `server.py` (`POST /api/simulate` and `GET /`).

## Simulation Matrix (12-Plant Budget, Mature Stage 3)

| Scenario | Soil Retained | Runoff | Stars | Outcome |
|---|---:|---:|---:|---|
| Bare Hill Baseline (0 plants) | 15.0% | 85.0% | 0 | `lose` (Landslide) |
| 12× Banana Only | 55.8% | 44.2% | 1 | `partial` (Minor Erosion) |
| 12× Flowering Native Shrub Only | 77.0% | 23.0% | 2 | `win` (Village Safe) |
| 12× Vetiver Grass Only | 81.8% | 18.2% | 2 | `win` (Village Safe) |
| Balanced 3-Species Mix (6 Vetiver upper/mid + 4 Shrub mid + 2 Banana lower) | 89.8% | 10.2% | 3 | `win` (Village Saved!) |

## Server & API Verification
- `GET http://127.0.0.1:8000/` → `200 OK`
- `POST http://127.0.0.1:8000/api/simulate` with 1 mature Vetiver (`yRatio: 0.3`) → `200 OK`, `soilRetention: 20.9%`, `engine: "python"`.

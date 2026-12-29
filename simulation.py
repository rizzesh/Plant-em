"""Multi-biome environmental hazard simulation model for PLANT 'EM.

Supports three real-world ecological challenges:
1. monsoon-hillside: Terraced laterite slope vs. monsoon landslide
2. riverbank-flood: Eroding riverbend below bamboo stilt homes vs. flash flood
3. urban-heat: Sun-baked concrete town street vs. urban heatwave
"""

from typing import Any, Dict, List

PLANT_SPECS: Dict[str, Dict[str, Any]] = {
    # Level 1: Monsoon Hillside
    "vetiver": {"name": "Vetiver Grass", "root_anchor": 6.0, "canopy_cover": 2.0},
    "shrub": {"name": "Flowering Native Shrub", "root_anchor": 3.6, "canopy_cover": 5.0},
    "banana": {"name": "Banana Plant", "root_anchor": 1.8, "canopy_cover": 4.2},
    # Level 2: Riverbank Stilt Village
    "bamboo": {"name": "River Bamboo", "root_anchor": 5.8, "canopy_cover": 3.2},
    "reed": {"name": "River Reed Grass", "root_anchor": 4.8, "canopy_cover": 3.4},
    "banyan": {"name": "Banyan Prop-Root Tree", "root_anchor": 5.2, "canopy_cover": 4.8},
    # Level 3: Urban Heat Street
    "neem": {"name": "Neem Shade Tree", "root_anchor": 3.8, "canopy_cover": 6.6},
    "turf": {"name": "Groundcover Turf", "root_anchor": 4.2, "canopy_cover": 3.6},
    "palm": {"name": "Street Palm", "root_anchor": 2.2, "canopy_cover": 2.6},
}

REGION_CONFIG: Dict[str, Dict[str, Any]] = {
    "monsoon-hillside": {
        "baseline": 15.0,
        "species": ("vetiver", "shrub", "banana"),
        "win_msg": "Village Saved! Deep roots & multi-layer canopy held the slope firm.",
        "safe_msg": "Village Safe! Strong root network stopped the mudslide.",
        "partial_msg": "Minor Erosion! Add deeper-rooted Vetiver on the upper terraces.",
        "lose_msg": "Landslide! Shallow or bare soil washed down toward the village.",
    },
    "riverbank-flood": {
        "baseline": 18.0,
        "species": ("bamboo", "reed", "banyan"),
        "win_msg": "Stilt Homes Saved! Interlocking bamboo & reed rhizomes armored the riverbank.",
        "safe_msg": "Bank Held Firm! Vegetated roots slowed the floodwater and prevented collapse.",
        "partial_msg": "Bank Undercut! Plant more River Bamboo and Reeds right along the water edge.",
        "lose_msg": "Bank Collapse! Raging floodwater eroded the bare clay beneath the stilt houses.",
    },
    "urban-heat": {
        "baseline": 12.0,
        "species": ("neem", "turf", "palm"),
        "win_msg": "Street Cooled! Broad Neem canopies & turf dropped street heat by 7°C!",
        "safe_msg": "Comfortable Avenue! Shade & evapotranspiration relieved the heatwave.",
        "partial_msg": "Still Warm! Replace tall Palms with broad-canopy Neem trees for real shade.",
        "lose_msg": "Heatwave Alert! Unshaded asphalt trapped heat (44°C+) across the market street.",
    },
}

STAGE_MULTIPLIERS: Dict[int, float] = {1: 0.35, 2: 0.70, 3: 1.00}


def simulate_monsoon(
    plants: List[Dict[str, Any]], region_id: str = "monsoon-hillside"
) -> Dict[str, Any]:
    """Simulate the biome's environmental hazard against placed vegetation."""
    cfg = REGION_CONFIG.get(region_id, REGION_CONFIG["monsoon-hillside"])
    allowed = cfg["species"]
    baseline = cfg["baseline"]

    root_score = 0.0
    canopy_score = 0.0
    species_counts: Dict[str, int] = {sp: 0 for sp in allowed}

    for plant in plants[:12]:
        species = plant.get("species", "")
        if species not in species_counts:
            continue
        spec = PLANT_SPECS[species]
        stage = int(plant.get("stage", 1))
        stage_mult = STAGE_MULTIPLIERS.get(stage, 0.35)
        y_ratio = float(plant.get("yRatio", 0.5))
        zone_weight = 1.15 if y_ratio <= 0.65 else 0.90

        root_score += spec["root_anchor"] * stage_mult * zone_weight
        canopy_score += spec["canopy_cover"] * stage_mult
        species_counts[species] += 1

    unique_species = sum(1 for count in species_counts.values() if count > 0)
    biodiversity_bonus = 12.0 if unique_species == 3 else (5.0 if unique_species == 2 else 0.0)

    # Urban heat weights canopy shade & cooling slightly higher; erosion weights roots higher
    if region_id == "urban-heat":
        retention = min(
            96.0,
            baseline + root_score * 0.42 + canopy_score * 0.88 + biodiversity_bonus,
        )
    else:
        retention = min(
            96.0,
            baseline + root_score * 0.72 + canopy_score * 0.48 + biodiversityBonus_val(biodiversity_bonus),
        )

    runoff = max(4.0, 100.0 - retention)

    if retention >= 85.0:
        outcome, stars, verdict = "win", 3, cfg["win_msg"]
    elif retention >= 70.0:
        outcome, stars, verdict = "win", 2, cfg["safe_msg"]
    elif retention >= 45.0:
        outcome, stars, verdict = "partial", 1, cfg["partial_msg"]
    else:
        outcome, stars, verdict = "lose", 0, cfg["lose_msg"]

    return {
        "regionId": region_id,
        "soilRetention": round(retention, 1),
        "runoff": round(runoff, 1),
        "rootScore": round(root_score, 1),
        "canopyScore": round(canopy_score, 1),
        "biodiversityBonus": round(biodiversity_bonus, 1),
        "baselineRetention": baseline,
        "speciesCounts": species_counts,
        "plantCount": sum(species_counts.values()),
        "stars": stars,
        "outcome": outcome,
        "verdict": verdict,
        "engine": "python",
    }


def biodiversityBonus_val(val: float) -> float:
    return val

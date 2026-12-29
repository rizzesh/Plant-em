"""Baseline vs. plant choice verification tests for PLANT 'EM."""

from simulation import simulate_monsoon


def run_tests() -> None:
    cases = {
        "Bare Hill Baseline (0 plants)": [],
        "12x Banana Only (mature)": [
            {"species": "banana", "stage": 3, "yRatio": i / 11} for i in range(12)
        ],
        "12x Shrub Only (mature)": [
            {"species": "shrub", "stage": 3, "yRatio": i / 11} for i in range(12)
        ],
        "12x Vetiver Only (mature)": [
            {"species": "vetiver", "stage": 3, "yRatio": i / 11} for i in range(12)
        ],
        "Balanced 3-Species Mix (6 Vetiver + 4 Shrub + 2 Banana)": (
            [{"species": "vetiver", "stage": 3, "yRatio": 0.15 + 0.08 * i} for i in range(6)]
            + [{"species": "shrub", "stage": 3, "yRatio": 0.4 + 0.1 * i} for i in range(4)]
            + [{"species": "banana", "stage": 3, "yRatio": 0.75 + 0.1 * i} for i in range(2)]
        ),
    }

    for label, plants in cases.items():
        res = simulate_monsoon(plants)
        print(
            f"{label}: retention={res['soilRetention']}%, "
            f"runoff={res['runoff']}%, stars={res['stars']}, outcome={res['outcome']}"
        )

    assert simulate_monsoon([])["outcome"] == "lose"
    assert simulate_monsoon(cases["12x Vetiver Only (mature)"])["outcome"] == "win"
    assert simulate_monsoon(cases["Balanced 3-Species Mix (6 Vetiver + 4 Shrub + 2 Banana)"])["stars"] == 3
    print("ALL SIMULATION ASSERTIONS PASSED")


if __name__ == "__main__":
    run_tests()

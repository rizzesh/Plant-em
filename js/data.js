/**
 * Multi-biome game data, botanical science facts, educational videos,
 * and context-aware fallback simulation for PLANT 'EM.
 */

window.PLANT_EM_DATA = {
  maxPlants: 12,

  regions: [
    {
      id: "monsoon-hillside",
      name: "Monsoon Hillside Village",
      subtitle: "Terraced Laterite Slope • Landslide Risk",
      description:
        "Heavy seasonal monsoons threaten a valley village below bare red-soil terraces. Anchor the slope before the storm hits!",
      unlocked: true,
      badge: "Landslide",
      missionBadge: "The Coming Monsoon",
      missionTitle: "Save the Hillside Village!",
      missionStory1:
        "Heavy monsoon clouds are gathering above our valley. Years of clearing left the red-soil terraces bare and fragile—without deep plant roots to anchor the slope, tonight's storm will trigger a devastating mudslide into the village below.",
      missionStory2:
        "Place Vetiver Grass, Native Shrubs, and Banana Plants along the terraces, water them so their roots grow deep, and hold the hillside!",
      missionAction: "Start Hillside Mission →",
      missionBg: "assets/hillside-bare.jpg",
      enterButton: "Enter Hillside",
      headerSubtitle: "Click on the terraced slope to plant • Water sprouts to grow deep roots",
      clearButton: "Clear Hillside",
      welcomeMsg: "click on the red terraces to plant! Water sprouts to grow deep roots.",
      stormMsg: "Monsoon storm hitting! Let's see if the roots hold the slope...",
      image: "assets/hillside-green.jpg",
      baselineRetention: 15.0,
      hazardButton: "Trigger Monsoon Storm!",
      baselineButton: "Test Bare Hill (Baseline)",
      postHazardButton: "Post-Storm Video",
      modalContinueButton: "Start Monsoon Storm!",
      score1Label: "Root Score",
      score2Label: "Canopy",
      winVerdict: "Village Saved! Deep roots & multi-layer canopy held the slope firm.",
      safeVerdict: "Village Safe! Strong root network stopped the mudslide.",
      partialVerdict: "Minor Erosion! Add deeper-rooted Vetiver on the upper terraces.",
      loseVerdict: "Landslide! Shallow or bare soil washed down toward the village.",
      plantKeys: ["vetiver", "shrub", "banana"],
      zoneHint: "PLANTING ZONE (Terraced Slope)",
      hudMetricLabel: "Est. Retention",
      yourCardTitle: "Your Planted Hillside",
      primaryMetricLabel: "Soil Retained",
      secondaryMetricLabel: "Runoff",
      baselineCardTitle: "Bare Hill Baseline (No Plants)",
      baselineDesc: "Unprotected red laterite washes straight into the village!",
      winTakeaway:
        "Deep Vetiver roots anchored the terrace while shrub foliage softened heavy monsoon raindrops.",
      loseTakeaway:
        "Goal is 70%+. Place Vetiver Grass on the upper terraces and mix in Native Shrubs & Banana for the +12% Biodiversity Bonus.",
    },
    {
      id: "riverbank-flood",
      name: "Riverbank Stilt Village",
      subtitle: "Eroding Riverbend • Flash Flood Risk",
      description:
        "Rising monsoon river currents are undercutting the bare clay bank beneath bamboo stilt homes. Armor the bank with river roots!",
      unlocked: true,
      badge: "River Flood",
      missionBadge: "Rising River Currents",
      missionTitle: "Protect the Riverbank Stilt Village!",
      missionStory1:
        "Upstream monsoon rains are swelling the river. Without vegetation along the water's edge, fast currents are undercutting the bare clay bank right beneath our bamboo stilt homes.",
      missionStory2:
        "Plant River Bamboo, Reed Grass, and Banyan Trees along the eroding bank, water them to deepen their rhizomes, and stop the flood scour!",
      missionAction: "Start Riverbank Mission →",
      missionBg: "assets/riverbank-bare.jpg",
      enterButton: "Enter Riverbank",
      headerSubtitle: "Click along the eroding riverbank to plant • Water sprouts to armor the bank",
      clearButton: "Clear Riverbank",
      welcomeMsg: "click along the eroding clay bank to plant Bamboo, Reeds & Banyan!",
      stormMsg: "Flash flood surging! Let's see if the riverbank roots hold...",
      image: "assets/riverbank-green.jpg",
      baselineRetention: 18.0,
      hazardButton: "Trigger River Flood!",
      baselineButton: "Test Bare Bank (Baseline)",
      postHazardButton: "Post-Flood Video",
      modalContinueButton: "Start River Flood!",
      score1Label: "Bank Root Armor",
      score2Label: "Buffer Cover",
      winVerdict: "Stilt Homes Saved! Interlocking bamboo & reed rhizomes armored the riverbank.",
      safeVerdict: "Bank Held Firm! Vegetated roots slowed the floodwater and prevented collapse.",
      partialVerdict: "Bank Undercut! Plant more River Bamboo and Reeds right along the water edge.",
      loseVerdict: "Bank Collapse! Raging floodwater eroded the bare clay beneath the stilt houses.",
      plantKeys: ["bamboo", "reed", "banyan"],
      zoneHint: "PLANTING ZONE (Riverbank Edge)",
      hudMetricLabel: "Bank Stability",
      yourCardTitle: "Your Armored Riverbank",
      primaryMetricLabel: "Bank Stability",
      secondaryMetricLabel: "Bank Erosion",
      baselineCardTitle: "Bare Clay Bank (No Plants)",
      baselineDesc: "Raging floodwater scours away the unprotected bank beneath the stilt homes!",
      winTakeaway:
        "Clumping Bamboo rhizomes, Reed mats, and Banyan prop roots wove a living retaining wall against flood currents.",
      loseTakeaway:
        "Goal is 70%+. Combine River Bamboo, Reed Grass, and Banyan Trees along the eroding bank to resist flood scour.",
    },
    {
      id: "urban-heat",
      name: "Urban Heat Street",
      subtitle: "Concrete Town Avenue • Heatwave Risk",
      description:
        "Bare asphalt and concrete trap scorching afternoon heat (44°C+) with zero shade. Cool the street for shoppers and kids!",
      unlocked: true,
      badge: "Urban Heat",
      missionBadge: "Scorching Heatwave",
      missionTitle: "Cool the Urban Heat Street!",
      missionStory1:
        "Afternoon temperatures on our town's concrete market street have soared past 44°C! Without trees or green verges, bare asphalt traps heat and leaves shoppers and children with no shade.",
      missionStory2:
        "Plant Neem Shade Trees, Groundcover Turf, and Street Palms along the sidewalks, water them to grow full canopies, and cool the street!",
      missionAction: "Start Street Mission →",
      missionBg: "assets/urban-hot.jpg",
      enterButton: "Enter Street",
      headerSubtitle: "Click along the town sidewalks to plant • Water saplings to grow cool shade",
      clearButton: "Clear Street",
      welcomeMsg: "click along the hot sidewalks & curbs to plant Neem trees and Turf!",
      stormMsg: "Afternoon heatwave peaking (44°C)! Let's measure the cooling effect...",
      image: "assets/urban-cool.jpg",
      baselineRetention: 12.0,
      hazardButton: "Trigger Heatwave!",
      baselineButton: "Test Bare Street (Baseline)",
      postHazardButton: "Heatwave Video",
      modalContinueButton: "Start Heatwave!",
      score1Label: "Ground Cooling",
      score2Label: "Shade Canopy",
      winVerdict: "Street Cooled! Broad Neem canopies & turf dropped street heat by 7°C!",
      safeVerdict: "Comfortable Avenue! Shade & evapotranspiration relieved the heatwave.",
      partialVerdict: "Still Warm! Replace tall Palms with broad-canopy Neem trees for real shade.",
      loseVerdict: "Heatwave Alert! Unshaded asphalt trapped heat (44°C+) across the market street.",
      plantKeys: ["neem", "turf", "palm"],
      zoneHint: "PLANTING ZONE (Sidewalk & Curb)",
      hudMetricLabel: "Cooling Score",
      yourCardTitle: "Your Green Shaded Street",
      primaryMetricLabel: "Heat Cooling",
      secondaryMetricLabel: "Heat Stress",
      baselineCardTitle: "Bare Asphalt Street (No Trees)",
      baselineDesc: "Unshaded concrete radiates intense heat (44°C+) with nowhere to cool down!",
      winTakeaway:
        "Broad Neem canopies blocked solar radiation and cooled the air via evapotranspiration, while turf cooled the curb.",
      loseTakeaway:
        "Goal is 70%+. Prioritize broad-canopy Neem Shade Trees and Groundcover Turf—tall Palms alone give little shade!",
    },
  ],

  plants: {
    // Level 1: Monsoon Hillside
    vetiver: {
      id: "vetiver",
      name: "Vetiver Grass",
      botanical: "Chrysopogon zizanioides",
      tag: "Deep Anchor",
      rootAnchor: 6.0,
      canopyCover: 2.0,
      rootDepthM: 3.5,
      growRate: 0.24,
      shortTip: "Grows 3.5m deep roots like living rebar to lock steep soil.",
      scienceSummary:
        "Vetiver's dense vertical fibrous roots penetrate 3–4m deep with tensile strength (~75 MPa), binding soil against shear landslides.",
      source: "The Vetiver Network International (TVNI)",
    },
    shrub: {
      id: "shrub",
      name: "Flowering Native Shrub",
      botanical: "Lantana / Melastoma mix",
      tag: "Canopy Shield",
      rootAnchor: 3.6,
      canopyCover: 5.0,
      rootDepthM: 1.6,
      growRate: 0.20,
      shortTip: "Dense foliage softens raindrop impact & stabilizes mid-soil.",
      scienceSummary:
        "Woody shrubs intercept heavy raindrops before they dislodge bare soil particles, while branching roots weave a mid-depth mesh.",
      source: "FAO Vegetative Slope Stabilization Guide",
    },
    banana: {
      id: "banana",
      name: "Banana Plant",
      botanical: "Musa acuminata",
      tag: "Broad Shade",
      rootAnchor: 1.8,
      canopyCover: 4.2,
      rootDepthM: 0.7,
      growRate: 0.16,
      shortTip: "Broad leaves shade soil & feed villagers, but roots stay shallow.",
      scienceSummary:
        "Banana plants provide food and wide leaf cover, but shallow corm roots (<1m) cannot anchor steep hillsides alone. Pair with Vetiver!",
      source: "FAO Agroforestry & Root Layering",
    },

    // Level 2: Riverbank Stilt Village
    bamboo: {
      id: "bamboo",
      name: "River Bamboo",
      botanical: "Bambusa vulgaris",
      tag: "Bank Armor",
      rootAnchor: 5.8,
      canopyCover: 3.2,
      rootDepthM: 2.4,
      growRate: 0.23,
      shortTip: "Interlocking rhizome mats lock crumbling riverbanks in place.",
      scienceSummary:
        "Clumping bamboo forms a dense underground rhizome network that resists fast-moving flood currents and prevents bank slumping.",
      source: "INBAR Bamboo Bio-Engineering Guide",
    },
    reed: {
      id: "reed",
      name: "River Reed Grass",
      botanical: "Saccharum spontaneum",
      tag: "Edge Buffer",
      rootAnchor: 4.8,
      canopyCover: 3.4,
      rootDepthM: 1.8,
      growRate: 0.25,
      shortTip: "Flexible stems bend with floodwater, slowing scour at the waterline.",
      scienceSummary:
        "Tall river reeds absorb wave energy along the water's edge while creeping roots trap silt and rebuild eroded banks.",
      source: "FAO Riparian Buffer Stabilization",
    },
    banyan: {
      id: "banyan",
      name: "Banyan Prop-Root Tree",
      botanical: "Ficus benghalensis",
      tag: "Deep Pillars",
      rootAnchor: 5.2,
      canopyCover: 4.8,
      rootDepthM: 3.2,
      growRate: 0.17,
      shortTip: "Aerial prop roots + wide underground roots anchor upper banks.",
      scienceSummary:
        "Banyan trees drop aerial prop roots that turn into living pillars, reinforcing the upper riverbank beneath stilt villages.",
      source: "Tropical Riparian Forestry",
    },

    // Level 3: Urban Heat Street
    neem: {
      id: "neem",
      name: "Neem Shade Tree",
      botanical: "Azadirachta indica",
      tag: "Heat Cooler",
      rootAnchor: 3.8,
      canopyCover: 6.6,
      rootDepthM: 3.0,
      growRate: 0.18,
      shortTip: "Broad evergreen canopy drops street temperature by 4–8°C.",
      scienceSummary:
        "Broadleaf street trees block solar radiation from heating asphalt and cool the air naturally through leaf evapotranspiration.",
      source: "UNEP Cooling Cities & Urban Forestry",
    },
    turf: {
      id: "turf",
      name: "Groundcover Turf",
      botanical: "Cynodon dactylon",
      tag: "Cool Verge",
      rootAnchor: 4.2,
      canopyCover: 3.6,
      rootDepthM: 0.9,
      growRate: 0.26,
      shortTip: "Replaces hot dust/concrete edges and absorbs stormwater runoff.",
      scienceSummary:
        "Vegetated road verges stay up to 15°C cooler than bare asphalt and let rainwater soak into the soil instead of flooding drains.",
      source: "WRI Urban Heat & Sponge Cities",
    },
    palm: {
      id: "palm",
      name: "Street Palm",
      botanical: "Roystonea regia",
      tag: "Light Accent",
      rootAnchor: 2.2,
      canopyCover: 2.6,
      rootDepthM: 1.4,
      growRate: 0.20,
      shortTip: "Tall street accent, but narrow fronds cast minimal cooling shade.",
      scienceSummary:
        "Ornamental palms look tidy along roads, but their small high crowns provide far less cooling than broad-canopy Neem trees.",
      source: "Urban Tree Canopy Cooling Studies",
    },
  },

  videosByRegion: {
    "monsoon-hillside": {
      preStorm: {
        title: "What Is Soil Erosion & Conservation? (Animated)",
        duration: "4 min animated lesson",
        videoUrl: "https://www.youtube.com/watch?v=krJLnXpemtQ",
        linkLabel: "Watch Dr. Binocs on YouTube ↗",
        credit: "Dr. Binocs Show / Peekaboo Kidz + Interactive Hillside Lesson",
        sceneLabels: ["1. Bare Soil", "2. Canopy", "3. Deep Roots"],
        keyTakeaways: [
          "Bare red soil has ~15% retention: heavy rain turns it into fast-moving mudslides.",
          "Shrub canopy leaves break raindrop impact (splash erosion).",
          "Vetiver's 3.5m fibrous roots act like living rebar, stitching topsoil to bedrock.",
          "Combining all 3 native species unlocks a +12% Biodiversity Synergy Bonus!",
        ],
      },
      postStorm: {
        title: "How Vetiver & Roots Prevent Landslides",
        duration: "4 min animated lesson",
        videoUrl: "https://www.youtube.com/watch?v=krJLnXpemtQ",
        linkLabel: "Watch Landslides & Soil Conservation on YouTube ↗",
        credit: "Dr. Binocs Show / Peekaboo Kidz — Slope Stabilization",
        sceneLabels: ["1. Bare Soil", "2. Canopy", "3. Deep Roots"],
        keyTakeaways: [
          "Deep root networks bind loose soil and rocks together on steep terraces.",
          "Vetiver grass protects highways, farms, and hillside villages in 100+ countries.",
          "Multi-layer planting costs less than concrete walls while restoring ecosystems.",
        ],
      },
    },
    "riverbank-flood": {
      preStorm: {
        title: "Floods & Riverbank Protection (Animated)",
        duration: "4 min animated lesson",
        videoUrl: "https://www.youtube.com/watch?v=9hQZCiZ21fk",
        linkLabel: "Watch Dr. Binocs Floods on YouTube ↗",
        credit: "Dr. Binocs Show / Peekaboo Kidz + Interactive Riverbank Lesson",
        sceneLabels: ["1. Bare Bank", "2. River Reeds", "3. Bamboo & Banyan"],
        keyTakeaways: [
          "Unprotected clay riverbanks lose stability fast when swollen monsoon rivers surge.",
          "Flexible River Reeds bend with currents, slowing water scour along the edge.",
          "Bamboo rhizome mats & Banyan prop roots weave a living retaining wall beneath stilt homes.",
          "Combining all 3 riparian species unlocks a +12% Biodiversity Synergy Bonus!",
        ],
      },
      postStorm: {
        title: "Riparian Buffers: How Plants Stop Flood Erosion",
        duration: "4 min animated lesson",
        videoUrl: "https://www.youtube.com/watch?v=9hQZCiZ21fk",
        linkLabel: "Watch Dr. Binocs Floods on YouTube ↗",
        credit: "Dr. Binocs Show / Peekaboo Kidz — Flood & Riverbank Science",
        sceneLabels: ["1. Bare Bank", "2. River Reeds", "3. Bamboo & Banyan"],
        keyTakeaways: [
          "Riparian bamboo and reeds trap silt and rebuild eroded riverbanks naturally.",
          "Living root walls absorb wave energy without washing concrete debris into rivers.",
          "Healthy riverbanks protect stilt villages and aquatic habitats together.",
        ],
      },
    },
    "urban-heat": {
      preStorm: {
        title: "What Makes Cities So Hot? — Urban Heat Island (Animated)",
        duration: "3 min animated lesson",
        videoUrl: "https://scied.ucar.edu/kids/video/what-makes-cities-so-hot",
        linkLabel: "Watch UCAR SciEd Animation ↗",
        credit: "UCAR Center for Science Education + Interactive Cooling Lesson",
        sceneLabels: ["1. Hot Asphalt", "2. Cool Turf", "3. Neem Shade"],
        keyTakeaways: [
          "Bare asphalt & concrete absorb sunlight and radiate intense 44°C+ heat.",
          "Groundcover turf cools street verges and lets rainwater soak in instead of pooling.",
          "Broadleaf Neem canopies block solar heat and cool air via evapotranspiration (4–8°C cooler!).",
          "Combining all 3 urban plants unlocks a +12% Biodiversity Synergy Bonus!",
        ],
      },
      postStorm: {
        title: "Cooling Cities with Shade Trees & Green Streets",
        duration: "3 min animated lesson",
        videoUrl: "https://scied.ucar.edu/kids/video/what-makes-cities-so-hot",
        linkLabel: "Watch UCAR SciEd Animation ↗",
        credit: "UCAR Center for Science Education — Urban Heat Mitigation",
        sceneLabels: ["1. Hot Asphalt", "2. Cool Turf", "3. Neem Shade"],
        keyTakeaways: [
          "Broad-canopy trees like Neem cast far more cooling shade than narrow street palms.",
          "Evapotranspiration from leaves acts like natural air conditioning for neighborhoods.",
          "Shaded streets keep shoppers, kids, and local markets safe during heatwaves.",
        ],
      },
    },
  },

  simulateFallback(plants, regionId = "monsoon-hillside") {
    const region = this.regions.find((r) => r.id === regionId) || this.regions[0];
    const baseline = region.baselineRetention;
    const allowed = region.plantKeys;
    const stageMult = { 1: 0.35, 2: 0.7, 3: 1.0 };

    let rootScore = 0;
    let canopyScore = 0;
    const speciesCounts = {};
    allowed.forEach((k) => (speciesCounts[k] = 0));

    for (const p of plants.slice(0, 12)) {
      if (!(p.species in speciesCounts)) continue;
      const spec = this.plants[p.species];
      const mult = stageMult[p.stage] || 0.35;
      const zoneWeight = p.yRatio <= 0.65 ? 1.15 : 0.9;
      rootScore += spec.rootAnchor * mult * zoneWeight;
      canopyScore += spec.canopyCover * mult;
      speciesCounts[p.species] += 1;
    }

    const uniqueSpecies = Object.values(speciesCounts).filter((c) => c > 0).length;
    const biodiversityBonus =
      uniqueSpecies === 3 ? 12.0 : uniqueSpecies === 2 ? 5.0 : 0.0;

    const retention =
      regionId === "urban-heat"
        ? Math.min(96.0, baseline + rootScore * 0.42 + canopyScore * 0.88 + biodiversityBonus)
        : Math.min(96.0, baseline + rootScore * 0.72 + canopyScore * 0.48 + biodiversityBonus);
    const runoff = Math.max(4.0, 100.0 - retention);

    let outcome = "lose";
    let stars = 0;
    let verdict = region.loseVerdict;

    if (retention >= 85.0) {
      outcome = "win";
      stars = 3;
      verdict = region.winVerdict;
    } else if (retention >= 70.0) {
      outcome = "win";
      stars = 2;
      verdict = region.safeVerdict;
    } else if (retention >= 45.0) {
      outcome = "partial";
      stars = 1;
      verdict = region.partialVerdict;
    }

    return {
      regionId,
      soilRetention: Math.round(retention * 10) / 10,
      runoff: Math.round(runoff * 10) / 10,
      rootScore: Math.round(rootScore * 10) / 10,
      canopyScore: Math.round(canopyScore * 10) / 10,
      biodiversityBonus,
      baselineRetention: baseline,
      speciesCounts,
      plantCount: Object.values(speciesCounts).reduce((a, b) => a + b, 0),
      stars,
      outcome,
      verdict,
      engine: "js-fallback",
    };
  },
};

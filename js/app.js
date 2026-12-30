/**
 * Main application controller for PLANT 'EM.
 * Manages screens, freehand planting, auto-growth, watering, Python /api/simulate
 * calls (with JS fallback), learning/video modals, and results comparison.
 */

(function () {
  const DATA = window.PLANT_EM_DATA;
  const audio = new window.GameAudio();

  const state = {
    playerName: "Aarav",
    authToken: localStorage.getItem("plant_em_auth_token") || "",
    user: null,
    levelProgress: {},
    currentRegionId: "monsoon-hillside",
    zoneHint: "PLANTING ZONE (Terraced Slope)",
    selectedSpecies: "vetiver",
    activeTool: "plant", // 'plant' | 'water'
    plants: [],
    showXray: true,
    autoVideoBeforeStorm: true,
    isStorming: false,
    stormOutcomePreview: false,
    stormResult: null,
    pendingActionAfterModal: null,
    lessonPlaying: true,
    lessonScene: 0,
    lessonTime: 0,
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem("plant_em_settings") || "{}");
      if (typeof saved.playerName === "string" && saved.playerName.trim()) {
        state.playerName = saved.playerName.trim();
      }
      if (typeof saved.musicEnabled === "boolean") audio.musicEnabled = saved.musicEnabled;
      if (typeof saved.sfxEnabled === "boolean") audio.sfxEnabled = saved.sfxEnabled;
      if (typeof saved.musicVolume === "number") audio.musicVolume = saved.musicVolume;
      if (typeof saved.sfxVolume === "number") audio.sfxVolume = saved.sfxVolume;
      if (typeof saved.autoVideo === "boolean") state.autoVideoBeforeStorm = saved.autoVideo;
    } catch { }
    $("player-name-input").value = state.playerName;
    $("set-player-name").value = state.playerName;
    $("set-music-enabled").checked = audio.musicEnabled;
    $("set-sfx-enabled").checked = audio.sfxEnabled;
    $("set-music-vol").value = Math.round(audio.musicVolume * 100);
    $("set-sfx-vol").value = Math.round(audio.sfxVolume * 100);
    $("set-auto-video").checked = state.autoVideoBeforeStorm;
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        "plant_em_settings",
        JSON.stringify({
          playerName: state.playerName,
          musicEnabled: audio.musicEnabled,
          sfxEnabled: audio.sfxEnabled,
          musicVolume: audio.musicVolume,
          sfxVolume: audio.sfxVolume,
          autoVideo: state.autoVideoBeforeStorm,
        })
      );
    } catch { }
  }

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const screens = {
    title: $("screen-title"),
    trailer: $("screen-trailer"),
    intro: $("screen-intro"),
    regions: $("screen-regions"),
    game: $("screen-game"),
    results: $("screen-results"),
  };

  function showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.remove("active"));
    screens[name].classList.add("active");
    if (name === "trailer" || name === "regions" || name === "intro") {
      audio.playTrack("intro");
    } else if (name === "game") {
      audio.playTrack("play");
    }
  }

  // Initialize Regions
  function renderRegions() {
    const grid = $("region-grid");
    grid.innerHTML = "";
    DATA.regions.forEach((region) => {
      const card = document.createElement("div");
      card.className = `region-card ${region.unlocked ? "" : "locked"}`;
      card.innerHTML = `
        <img class="region-thumb" src="${region.image}" alt="${region.name}" />
        <div class="region-card-body">
          <div>
            <span class="region-pill">${region.badge}</span>
            <h3 style="margin-top: 10px;">${region.name}</h3>
            <p style="font-size: 0.84rem; color: var(--ink-soft); margin-top: 4px;">${region.subtitle}</p>
            <p style="font-size: 0.9rem; margin-top: 10px; line-height: 1.4;">${region.description}</p>
          </div>
          <button class="btn ${region.unlocked ? "btn-primary" : "btn-secondary"}" ${region.unlocked ? "" : "disabled"
        }>
            ${region.unlocked ? (region.enterButton || "Enter Level") : "Locked"}
          </button>
        </div>
      `;
      if (region.unlocked) {
        card.querySelector("button").addEventListener("click", () => {
          audio.playClick();
          selectRegion(region.id);
          openMissionScreen(region);
        });
      }
      grid.appendChild(card);
    });
  }

  function openMissionScreen(region) {
    $("mission-header-title").textContent = `${region.name} — Mission Briefing`;
    $("mission-badge").textContent = region.missionBadge;
    $("mission-title").textContent = `${state.playerName}, your mission is to ${region.missionTitle}`;
    $("mission-story-1").textContent = `"${region.missionStory1}"`;
    $("mission-story-2").textContent = region.missionStory2;
    $("btn-intro-continue").textContent = region.missionAction;
    $("intro-body-bg").style.background = `linear-gradient(180deg, rgba(253, 246, 227, 0.88), rgba(245, 233, 201, 0.94)), url("${region.missionBg}") center/cover no-repeat`;
    showScreen("intro");
  }

  function getCurrentRegion() {
    return DATA.regions.find((r) => r.id === state.currentRegionId) || DATA.regions[0];
  }

  function selectRegion(regionId) {
    state.currentRegionId = regionId;
    syncPlayerProfile({ currentRegionId: regionId });
    const region = getCurrentRegion();
    state.zoneHint = region.zoneHint;
    state.selectedSpecies = region.plantKeys[0];
    document.querySelector("#screen-game .header-bar h2").textContent = region.name;
    $("game-header-subtitle").textContent = region.headerSubtitle;
    $("hud-metric-label").textContent = region.hudMetricLabel;
    $("btn-clear-hill").textContent = region.clearButton;
    $("btn-test-baseline").textContent = region.baselineButton;
    $("btn-trigger-monsoon").textContent = region.hazardButton;
    renderPlantPalette();
    resetHillside();
  }

  // Initialize Plant Palette
  function renderPlantPalette() {
    const wrap = $("plant-palette");
    wrap.innerHTML = "";
    const region = getCurrentRegion();
    region.plantKeys.forEach((key) => {
      const plant = DATA.plants[key];
      const btn = document.createElement("button");
      btn.className = `plant-btn ${state.selectedSpecies === plant.id ? "selected" : ""}`;
      btn.dataset.species = plant.id;
      btn.innerHTML = `
        <div class="plant-btn-top">
          <span>${plant.name}</span>
          <span class="plant-tag">${plant.tag}</span>
        </div>
        <div class="plant-btn-sub">Root: ${plant.rootDepthM}m • ${plant.shortTip}</div>
      `;
      btn.addEventListener("click", () => {
        state.selectedSpecies = plant.id;
        state.activeTool = "plant";
        updateToolUI();
        updateScienceCard(plant);
        setGuideMessage(`Selected ${plant.name}! Click on the terraced slope to plant it.`);
      });
      wrap.appendChild(btn);
    });
    updateScienceCard(DATA.plants[state.selectedSpecies]);
  }

  function updateScienceCard(plant) {
    $("science-title").textContent = `${plant.name} (${plant.botanical})`;
    $("science-body").textContent = plant.scienceSummary;
    $("science-source").textContent = `Source: ${plant.source}`;
  }

  function updateToolUI() {
    document.querySelectorAll(".plant-btn").forEach((b) => {
      b.classList.toggle(
        "selected",
        state.activeTool === "plant" && b.dataset.species === state.selectedSpecies
      );
    });
    const waterBtn = $("tool-water");
    waterBtn.classList.toggle("btn-primary", state.activeTool === "water");
    waterBtn.classList.toggle("btn-secondary", state.activeTool !== "water");
  }

  function setGuideMessage(msg) {
    $("guide-message").textContent = msg;
  }

  function updateHUD() {
    $("hud-plant-count").textContent = `${state.plants.length} / ${DATA.maxPlants}`;
    const payload = state.plants.map((p) => ({
      species: p.species,
      stage: Math.floor(p.progress),
      yRatio: p.yRatio,
    }));
    const est = DATA.simulateFallback(payload, state.currentRegionId);
    $("hud-est-retention").textContent = `${est.soilRetention}%`;
  }

  function resetHillside() {
    const region = getCurrentRegion();
    state.plants = [];
    state.isStorming = false;
    state.stormResult = null;
    state.activeTool = "plant";
    updateToolUI();
    updateHUD();
    setGuideMessage(`${state.playerName}, ${region.welcomeMsg}`);
  }

  // Canvas & Animation Loop
  const canvasEl = $("gameCanvas");
  const hillside = new HillsideCanvas(canvasEl);

  canvasEl.addEventListener("click", (e) => {
    if (state.isStorming || state.stormResult) return;

    const rect = canvasEl.getBoundingClientRect();
    const scaleX = canvasEl.width / rect.width;
    const scaleY = canvasEl.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    if (state.activeTool === "water") {
      // Watering grows plants beyond Stage 1 -> Stage 2 -> Stage 3
      let boosted = false;
      for (const p of state.plants) {
        if (Math.hypot(p.x - x, p.y - y) < 54) {
          p.progress = Math.min(3.99, p.progress + 1.0);
          boosted = true;
        }
      }
      hillside.spawnWaterSplash(x, y);
      audio.playWater();
      if (boosted) {
        setGuideMessage("Watered! Roots grew deeper (Stage 2 & 3 unlock with water).");
        updateHUD();
      } else {
        setGuideMessage("Click directly on a planted sprout with the Water Can to grow it!");
      }
      return;
    }

    if (!hillside.isInsidePlantZone(x, y, state.currentRegionId)) {
      setGuideMessage("Click inside the dashed planting zone!");
      return;
    }

    if (state.plants.length >= DATA.maxPlants) {
      setGuideMessage(`Budget full (${DATA.maxPlants}/${DATA.maxPlants} plants)! Trigger the hazard test when ready.`);
      return;
    }

    const yRatio = (y - hillside.zone.minY) / (hillside.zone.maxY - hillside.zone.minY);
    state.plants.push({
      species: state.selectedSpecies,
      x,
      y,
      yRatio: Math.max(0, Math.min(1, yRatio)),
      progress: 0.2, // Auto-grows up to Stage 1 (1.0); needs Water Can for Stage 2 & 3
    });
    audio.playPlant();
    updateHUD();

    if (state.plants.length === 1) {
      setGuideMessage("Seedling planted! It grows to Stage 1 on its own — use Water Can for Stage 2 & 3.");
    }
  });

  // Learning & Animated Lesson Modal
  const lessonCanvas = $("lessonCanvas");
  const lessonCtx = lessonCanvas.getContext("2d");

  function drawLessonFrame(dt) {
    if (!$("video-modal").classList.contains("open")) return;
    if (state.lessonPlaying) {
      state.lessonTime += dt;
      if (state.lessonTime > 5.5) {
        state.lessonTime = 0;
        state.lessonScene = (state.lessonScene + 1) % 3;
      }
    }

    const w = lessonCanvas.width;
    const h = lessonCanvas.height;
    const ctx = lessonCtx;
    const t = state.lessonTime;
    const regionId = state.currentRegionId;

    if (regionId === "riverbank-flood") {
      // Riverbank Flood Lesson Animation
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, state.lessonScene === 0 ? "#4a5d6e" : "#87ceeb");
      sky.addColorStop(1, "#dbeafe");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Clay bank on left + river on right
      ctx.fillStyle = "#9c6644";
      ctx.beginPath();
      ctx.moveTo(0, 155);
      ctx.lineTo(340, 165);
      ctx.lineTo(410, 270);
      ctx.lineTo(410, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Surging river water
      ctx.fillStyle = state.lessonScene === 0 ? "#7f5539" : "#2a9d8f";
      ctx.beginPath();
      ctx.moveTo(330, 215);
      for (let x = 330; x <= w; x += 20) {
        ctx.lineTo(x, 215 + Math.sin(x * 0.04 + t * 5) * 7);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(330, h);
      ctx.closePath();
      ctx.fill();

      if (state.lessonScene === 0) {
        for (let i = 0; i < 10; i++) {
          const cx = 310 + ((i * 19 + t * 65) % 90);
          const cy = 190 + ((i * 23 + t * 50) % 110);
          ctx.fillStyle = "#7c2d12";
          ctx.beginPath();
          ctx.arc(cx, cy, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (state.lessonScene === 1) {
        [270, 305, 335].forEach((px) => {
          ctx.strokeStyle = "#558b2f";
          ctx.lineWidth = 3;
          for (let b = -2; b <= 2; b++) {
            ctx.beginPath();
            ctx.moveTo(px, 175);
            ctx.quadraticCurveTo(px + b * 6 + Math.sin(t * 4) * 5, 135, px + b * 9 + 8, 110);
            ctx.stroke();
          }
        });
      } else {
        [150, 240, 315].forEach((px) => {
          ctx.strokeStyle = "#2e7d32";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(px, 162);
          ctx.lineTo(px, 95);
          ctx.stroke();
          ctx.fillStyle = "#388e3c";
          ctx.beginPath();
          ctx.arc(px, 92, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fde68a";
          ctx.lineWidth = 2;
          for (let r = -2; r <= 2; r++) {
            ctx.beginPath();
            ctx.moveTo(px, 162);
            ctx.lineTo(px + r * 16, 255);
            ctx.stroke();
          }
        });
      }
    } else if (regionId === "urban-heat") {
      // Urban Heat Street Lesson Animation
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, state.lessonScene === 0 ? "#f59e0b" : "#60a5fa");
      sky.addColorStop(1, state.lessonScene === 0 ? "#fef3c7" : "#e0f2fe");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Sun
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(585, 78, 34, 0, Math.PI * 2);
      ctx.fill();

      // Asphalt street
      ctx.fillStyle = state.lessonScene === 0 ? "#4b5563" : "#6b7280";
      ctx.fillRect(0, 235, w, h - 235);

      if (state.lessonScene === 0) {
        // Rising heat shimmer
        ctx.strokeStyle = "rgba(239, 68, 68, 0.75)";
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 8; i++) {
          const hx = 80 + i * 75;
          ctx.beginPath();
          for (let y = 230; y > 130; y -= 12) {
            const ox = Math.sin(y * 0.08 + t * 5 + i) * 7;
            if (y === 230) ctx.moveTo(hx + ox, y);
            else ctx.lineTo(hx + ox, y);
          }
          ctx.stroke();
        }
      } else if (state.lessonScene === 1) {
        ctx.fillStyle = "#43a047";
        ctx.fillRect(0, 228, w, 16);
      } else {
        [150, 335, 510].forEach((tx) => {
          ctx.strokeStyle = "#5d4037";
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(tx, 235);
          ctx.lineTo(tx, 155);
          ctx.stroke();
          ctx.fillStyle = "#2e7d32";
          ctx.beginPath();
          ctx.arc(tx, 138, 46, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(30, 58, 138, 0.25)";
          ctx.beginPath();
          ctx.ellipse(tx, 248, 56, 12, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    } else {
      // Monsoon Hillside Lesson Animation
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, state.lessonScene === 0 ? "#4a5d6e" : "#87ceeb");
      sky.addColorStop(1, "#dbeafe");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "#a85432";
      ctx.beginPath();
      ctx.moveTo(0, 140);
      ctx.lineTo(w, 235);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#5c4033";
      ctx.beginPath();
      ctx.moveTo(0, 275);
      ctx.lineTo(w, 315);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(186, 230, 253, 0.85)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 34; i++) {
        const rx = ((i * 47 + t * 90) % (w + 40)) - 20;
        const ry = ((i * 63 + t * 240) % 210);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 14);
        ctx.stroke();
      }

      if (state.lessonScene === 0) {
        for (let i = 0; i < 14; i++) {
          const mx = (120 + i * 38 + t * 85) % w;
          const my = 155 + (mx / w) * 90 + Math.sin(t * 4 + i) * 6;
          ctx.fillStyle = "#7c2d12";
          ctx.beginPath();
          ctx.arc(mx, my, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (state.lessonScene === 1) {
        [180, 340, 500].forEach((px) => {
          const py = 165 + (px / w) * 85;
          ctx.fillStyle = "#388e3c";
          ctx.beginPath();
          ctx.arc(px, py - 24, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#d9c29c";
          ctx.lineWidth = 2;
          for (let r = -1; r <= 1; r++) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + r * 24, py + 42);
            ctx.stroke();
          }
        });
      } else {
        [140, 260, 380, 500].forEach((px) => {
          const py = 160 + (px / w) * 88;
          ctx.strokeStyle = "#2e7d32";
          ctx.lineWidth = 3;
          for (let b = -3; b <= 3; b++) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + b * 9, py - 46 + Math.abs(b) * 5);
            ctx.stroke();
          }
          ctx.strokeStyle = "#fde68a";
          ctx.lineWidth = 2;
          for (let r = -3; r <= 3; r++) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.quadraticCurveTo(px + r * 8, py + 55, px + r * 14, py + 115);
            ctx.stroke();
          }
        });
      }
    }

    // Caption banner per biome
    const captionSets = {
      "monsoon-hillside": [
        "1/3 Bare Soil: Heavy rain dislodges topsoil and triggers mudslides (15% retention).",
        "2/3 Canopy Shield: Shrubs & leaves soften raindrop impact before water hits the ground.",
        "3/3 Deep Vetiver Roots: Fibrous roots act like living rebar, locking soil down to bedrock!",
      ],
      "riverbank-flood": [
        "1/3 Bare Clay Bank: Raging flood currents undercut unprotected riverbanks (18% stability).",
        "2/3 River Reeds: Flexible reed stems slow water scour along the waterline.",
        "3/3 Bamboo & Banyan: Interlocking rhizomes & prop roots armor the bank beneath stilt homes!",
      ],
      "urban-heat": [
        "1/3 Bare Asphalt Street: Concrete traps afternoon solar heat (44°C+ urban heat island).",
        "2/3 Turf & Verges: Vegetated curbs absorb stormwater and cool ground surfaces.",
        "3/3 Neem Shade Canopy: Broadleaf trees block sun & cool street air by 4–8°C!",
      ],
    };
    const captions = captionSets[state.currentRegionId] || captionSets["monsoon-hillside"];
    ctx.fillStyle = "rgba(24, 20, 14, 0.78)";
    ctx.fillRect(14, 12, w - 28, 34);
    ctx.fillStyle = "#fdf6e3";
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.fillText(captions[state.lessonScene], 24, 34);
  }

  function openVideoModal(videoKey, continueLabel, onContinue) {
    const regionVideos =
      DATA.videosByRegion[state.currentRegionId] ||
      DATA.videosByRegion["monsoon-hillside"];
    const vid = regionVideos[videoKey];
    $("modal-video-title").textContent = vid.title;
    $("modal-video-duration").textContent = vid.duration;
    $("modal-video-credit").textContent = vid.credit;
    $("modal-youtube-link").textContent = vid.linkLabel;
    $("modal-youtube-link").href = vid.videoUrl;
    document.querySelectorAll(".lesson-scene-btn").forEach((btn, idx) => {
      if (vid.sceneLabels && vid.sceneLabels[idx]) {
        btn.textContent = vid.sceneLabels[idx];
      }
    });
    state.lessonPlaying = true;
    state.lessonScene = 0;
    state.lessonTime = 0;
    $("btn-lesson-play").textContent = "Pause";

    const ul = $("modal-takeaways");
    ul.innerHTML = "";
    vid.keyTakeaways.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    });

    const contBtn = $("btn-modal-continue");
    contBtn.textContent = continueLabel;
    contBtn.style.display = onContinue ? "inline-flex" : "none";
    state.pendingActionAfterModal = onContinue || null;

    $("video-modal").classList.add("open");
  }

  function closeVideoModal() {
    $("video-modal").classList.remove("open");
    state.lessonPlaying = false;
  }

  // Monsoon Simulation (calls Python /api/simulate with JS fallback)
  async function runMonsoonSimulation(isBaseline) {
    const plantsPayload = isBaseline
      ? []
      : state.plants.map((p) => ({
        species: p.species,
        stage: Math.floor(p.progress),
        yRatio: p.yRatio,
      }));

    let result;
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plants: plantsPayload,
          regionId: state.currentRegionId,
        }),
      });
      if (!res.ok) throw new Error("API error");
      result = await res.json();
    } catch {
      result = DATA.simulateFallback(plantsPayload, state.currentRegionId);
    }

    state.isStorming = true;
    state.stormOutcomePreview = result.soilRetention < 70;
    if (state.stormOutcomePreview) {
      hillside.spawnMudslide();
    }
    audio.playStormStart();
    setGuideMessage(getCurrentRegion().stormMsg);

    setTimeout(() => {
      state.isStorming = false;
      state.stormResult = result;
      if (result.outcome === "win") {
        audio.playTrack("pass");
        audio.playWin();
      } else {
        audio.playTrack("fail");
        audio.playLose();
      }
      showResults(result, isBaseline);
    }, 4500);
  }

  function showResults(result, isBaseline) {
    const region = getCurrentRegion();
    const baseRet = region.baselineRetention;
    const baseSec = (100 - baseRet).toFixed(1);

    $("results-title").textContent = isBaseline
      ? `${region.name} — Baseline Test (${state.playerName})`
      : `${region.name} — ${state.playerName}'s Results`;

    $("results-stars").textContent =
      "★".repeat(result.stars) + "☆".repeat(3 - result.stars);
    $("results-verdict").textContent = result.verdict;
    $("results-engine").textContent = result.engine;

    $("res-your-title").textContent = region.yourCardTitle;
    $("res-primary-label").textContent = region.primaryMetricLabel;
    $("res-secondary-label").textContent = region.secondaryMetricLabel;
    $("res-score1-label").textContent = region.score1Label;
    $("res-score2-label").textContent = region.score2Label;
    $("btn-post-video").textContent = region.postHazardButton;
    $("res-your-retention").textContent = `${result.soilRetention}%`;
    $("res-your-bar").style.width = `${result.soilRetention}%`;
    $("res-your-bar").style.background =
      result.soilRetention >= 70
        ? "var(--forest)"
        : result.soilRetention >= 45
          ? "var(--gold)"
          : "var(--terracotta)";

    $("res-your-runoff").textContent = `${result.runoff}%`;
    $("res-root-score").textContent = result.rootScore;
    $("res-canopy-score").textContent = result.canopyScore;
    $("res-biodiversity").textContent =
      result.biodiversityBonus > 0
        ? `Biodiversity Synergy Bonus: +${result.biodiversityBonus}%!`
        : "Tip: Combine all 3 native species for a +12% Biodiversity Synergy Bonus!";

    $("res-baseline-title").textContent = region.baselineCardTitle;
    $("res-baseline-primary-label").textContent = region.primaryMetricLabel;
    $("res-baseline-retention").textContent = `${baseRet.toFixed(1)}%`;
    $("res-baseline-bar").style.width = `${baseRet}%`;
    $("res-baseline-secondary").innerHTML = `${region.secondaryMetricLabel}: <strong>${baseSec}%</strong> • ${region.score1Label}: <strong>0</strong> • ${region.score2Label}: <strong>0</strong>`;
    $("res-baseline-desc").textContent = region.baselineDesc;

    if (isBaseline) {
      $("res-takeaway").textContent = `With zero plants, ${region.baselineDesc} Now try planting a 3-species mix!`;
    } else if (result.outcome === "win") {
      $("res-takeaway").textContent = `${region.primaryMetricLabel} reached ${result.soilRetention}% (vs. ${baseRet}% baseline). ${region.winTakeaway}`;
    } else {
      $("res-takeaway").textContent = `${region.primaryMetricLabel} reached ${result.soilRetention}%. ${region.loseTakeaway}`;
    }

    showScreen("results");
  }

  // 12-Second Animated Intro Trailer (DOM-based, rock-solid)
  const trailerSlides = [
    { src: "assets/title-hero.jpg", title: "YOU ARE THE SAVIOUR", sub: "Save these villages from climate disasters — by planting." },
    { src: "assets/hillside-green.jpg", title: "SAVE THE HILLSIDE", sub: "Plant deep Vetiver roots to stop deadly landslides" },
    { src: "assets/riverbank-green.jpg", title: "SAVE THE RIVERBANK", sub: "Plant Bamboo & Reeds to stop raging flash floods" },
    { src: "assets/urban-cool.jpg", title: "PLANT 'EM!", sub: "Cool scorching streets. Protect every community." },
  ];
  let trailerTimers = [];
  let trailerRunning = false;

  function finishTrailer() {
    if (!trailerRunning) return;
    trailerRunning = false;
    trailerTimers.forEach((t) => clearTimeout(t));
    trailerTimers = [];
    showScreen("regions");
  }

  function showTrailerSlide(idx) {
    const slide = trailerSlides[idx];
    const img = $("trailer-img");
    img.style.transition = "none";
    img.style.transform = "scale(1)";
    img.src = slide.src;
    $("trailer-title").textContent = slide.title;
    $("trailer-sub").textContent = slide.sub;
    requestAnimationFrame(() => {
      img.style.transition = "transform 3s ease-out";
      img.style.transform = "scale(1.07)";
    });
  }

  function startTrailer() {
    trailerTimers.forEach((t) => clearTimeout(t));
    trailerTimers = [];
    trailerRunning = true;
    showScreen("trailer");
    showTrailerSlide(0);
    trailerTimers.push(setTimeout(() => showTrailerSlide(1), 3000));
    trailerTimers.push(setTimeout(() => showTrailerSlide(2), 6000));
    trailerTimers.push(setTimeout(() => showTrailerSlide(3), 9000));
    trailerTimers.push(setTimeout(() => finishTrailer(), 12000));
  }

  // Event Wiring
  $("btn-start").addEventListener("click", () => {
    const typed = $("player-name-input").value.trim();
    state.playerName = typed || "Ranger";
    $("set-player-name").value = state.playerName;
    saveSettings();
    audio.playClick();
    startTrailer();
  });
  $("btn-skip-trailer").addEventListener("click", () => {
    audio.playClick();
    finishTrailer();
  });
  $("btn-intro-back").addEventListener("click", () => {
    audio.playClick();
    showScreen("regions");
  });
  $("btn-intro-continue").addEventListener("click", () => {
    audio.playClick();
    showScreen("game");
  });
  $("btn-back-title").addEventListener("click", () => {
    audio.playClick();
    showScreen("title");
  });
  $("btn-regions-back").addEventListener("click", () => {
    audio.playClick();
    showScreen("regions");
  });

  $("btn-lesson-play").addEventListener("click", () => {
    state.lessonPlaying = !state.lessonPlaying;
    $("btn-lesson-play").textContent = state.lessonPlaying ? "Pause" : "Play";
  });
  document.querySelectorAll(".lesson-scene-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lessonScene = Number(btn.dataset.scene);
      state.lessonTime = 0;
    });
  });

  // Settings Modal Wiring
  function openSettings() {
    audio.playClick();
    $("set-player-name").value = state.playerName;
    $("settings-modal").classList.add("open");
  }
  $("btn-open-settings-title").addEventListener("click", openSettings);
  $("btn-open-settings-game").addEventListener("click", openSettings);
  $("btn-settings-close").addEventListener("click", () => {
    audio.playClick();
    $("settings-modal").classList.remove("open");
  });
  $("set-player-name").addEventListener("input", (e) => {
    const prevName = state.playerName;
    state.playerName = e.target.value.trim() || "Ranger";
    $("player-name-input").value = state.playerName;

    // Immediately reflect the new name in visible text
    const guideEl = $("guide-message");
    if (guideEl.textContent.includes(prevName)) {
      guideEl.textContent = guideEl.textContent.replace(prevName, state.playerName);
    } else if (state.plants.length === 0) {
      guideEl.textContent = `${state.playerName}, ${getCurrentRegion().welcomeMsg}`;
    }
    const region = getCurrentRegion();
    $("mission-title").textContent = `${state.playerName}, your mission is to ${region.missionTitle}`;
    if ($("results-title").textContent.includes(prevName)) {
      $("results-title").textContent = $("results-title").textContent.replace(prevName, state.playerName);
    }
    saveSettings();
  });
  $("set-music-enabled").addEventListener("change", (e) => {
    audio.setMusicEnabled(e.target.checked);
    saveSettings();
  });
  $("set-music-vol").addEventListener("input", (e) => {
    audio.setMusicVolume(Number(e.target.value) / 100);
    saveSettings();
  });
  $("set-sfx-enabled").addEventListener("change", (e) => {
    audio.sfxEnabled = e.target.checked;
    saveSettings();
  });
  $("set-sfx-vol").addEventListener("input", (e) => {
    audio.sfxVolume = Number(e.target.value) / 100;
    saveSettings();
  });
  $("set-auto-video").addEventListener("change", (e) => {
    state.autoVideoBeforeStorm = e.target.checked;
    saveSettings();
  });

  $("toggle-xray").addEventListener("change", (e) => {
    state.showXray = e.target.checked;
  });

  $("tool-water").addEventListener("click", () => {
    state.activeTool = state.activeTool === "water" ? "plant" : "water";
    updateToolUI();
    if (state.activeTool === "water") {
      setGuideMessage("Water Can active! Click any plant on the slope to speed up its root growth.");
    }
  });

  $("btn-clear-hill").addEventListener("click", resetHillside);

  $("btn-learn-modal").addEventListener("click", () => {
    openVideoModal("preStorm", "Back to Planting", closeVideoModal);
  });

  $("btn-test-baseline").addEventListener("click", () => {
    runMonsoonSimulation(true);
  });

  $("btn-trigger-monsoon").addEventListener("click", () => {
    audio.playClick();
    if (state.autoVideoBeforeStorm) {
      openVideoModal("preStorm", getCurrentRegion().modalContinueButton, () => {
        closeVideoModal();
        runMonsoonSimulation(false);
      });
    } else {
      runMonsoonSimulation(false);
    }
  });

  $("btn-post-video").addEventListener("click", () => {
    openVideoModal("postStorm", "Back to Results", closeVideoModal);
  });

  $("btn-play-again").addEventListener("click", () => {
    resetHillside();
    showScreen("game");
  });

  $("btn-modal-close").addEventListener("click", closeVideoModal);
  $("btn-modal-continue").addEventListener("click", () => {
    if (state.pendingActionAfterModal) {
      const fn = state.pendingActionAfterModal;
      state.pendingActionAfterModal = null;
      fn();
    } else {
      closeVideoModal();
    }
  });

  // Main Animation Loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    // Plants auto-grow on their own only up to Stage 1 (1.0); watering grows them to 2 & 3
    let grew = false;
    for (const p of state.plants) {
      if (p.progress < 1.0 && !state.isStorming) {
        const prevStage = Math.floor(p.progress);
        const rate = DATA.plants[p.species].growRate * 2.2;
        p.progress = Math.min(1.0, p.progress + rate * dt);
        if (Math.floor(p.progress) !== prevStage) grew = true;
      }
    }
    if (grew) updateHUD();

    hillside.render(state, dt);
    drawLessonFrame(dt);
    requestAnimationFrame(loop);
  }

  // =========================================================
  // GMAIL AUTHENTICATION & PLAYER PROGRESS SYNC
  // =========================================================
  async function syncPlayerProfile(patch) {
    if (!state.authToken) return;
    if (state.authToken.startsWith("local:")) {
      const email = state.authToken.slice(6);
      const players = JSON.parse(localStorage.getItem("plant_em_players") || "{}");
      if (players[email]) {
        players[email] = { ...players[email], ...patch };
        localStorage.setItem("plant_em_players", JSON.stringify(players));
        state.user = players[email];
      }
      return;
    }
    try {
      const resp = await fetch("/api/player/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.authToken}`,
        },
        body: JSON.stringify(patch),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.player) {
          state.user = data.player;
        }
      }
    } catch { }
  }

  function applyPlayerProfile(player) {
    state.user = player;
    state.playerName = player.playerName || state.playerName;
    state.currentRegionId = player.currentRegionId || "monsoon-hillside";
    state.levelProgress = player.levelProgress || {};

    $("player-name-input").value = state.playerName;
    $("set-player-name").value = state.playerName;
    saveSettings();
  }

  async function initAuth() {
    if (!state.authToken) {
      window.location.replace("login.html");
      return;
    }
    if (state.authToken.startsWith("local:")) {
      const email = state.authToken.slice(6);
      const players = JSON.parse(localStorage.getItem("plant_em_players") || "{}");
      if (players[email]) {
        applyPlayerProfile(players[email]);
      } else {
        state.authToken = "";
        localStorage.removeItem("plant_em_auth_token");
        window.location.replace("login.html");
      }
      return;
    }
    try {
      const resp = await fetch("/api/player", {
        headers: { Authorization: `Bearer ${state.authToken}` },
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.player) applyPlayerProfile(data.player);
      } else {
        state.authToken = "";
        localStorage.removeItem("plant_em_auth_token");
        window.location.replace("login.html");
      }
    } catch { }
  }

  $("player-name-input").addEventListener("change", (e) => {
    const val = e.target.value.trim();
    if (val) {
      state.playerName = val;
      $("set-player-name").value = val;
      saveSettings();
      syncPlayerProfile({ playerName: val });
    }
  });

  loadSettings();
  initAuth();
  renderRegions();
  renderPlantPalette();
  updateHUD();
  requestAnimationFrame(loop);
})();

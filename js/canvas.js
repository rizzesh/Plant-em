/**
 * HTML5 Canvas rendering engine for PLANT 'EM.
 * Draws the terraced hillside background, freehand planting zone, 3-stage plants
 * with underground X-ray root systems, watering sparkles, monsoon rain, and mudslides.
 */

class HillsideCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;

    // Planting zone polygon/bounds on the left/center terraced slope
    this.zone = {
      minX: 46,
      maxX: 505,
      minY: 215,
      maxY: 535,
    };

    this.bgBare = new Image();
    this.bgBare.src = "assets/hillside-bare.jpg";
    this.bgGreen = new Image();
    this.bgGreen.src = "assets/hillside-green.jpg";
    this.bgRiverBare = new Image();
    this.bgRiverBare.src = "assets/riverbank-bare.jpg?v=6";
    this.bgRiverStorm = new Image();
    this.bgRiverStorm.src = "assets/riverbank-storm.jpg?v=6";
    this.bgRiverGreen = new Image();
    this.bgRiverGreen.src = "assets/riverbank-green.jpg?v=6";
    this.bgUrbanHot = new Image();
    this.bgUrbanHot.src = "assets/urban-hot.jpg?v=6";
    this.bgUrbanCool = new Image();
    this.bgUrbanCool.src = "assets/urban-cool.jpg?v=6";

    this.raindrops = Array.from({ length: 110 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      speed: 7 + Math.random() * 6,
      len: 12 + Math.random() * 14,
    }));

    this.waterSplashes = [];
    this.wateringCans = [];
    this.mudParticles = [];
  }

  /**
   * Check if a canvas (x, y) click falls inside the active biome's planting zone.
   */
  isInsidePlantZone(x, y, regionId = "monsoon-hillside") {
    if (regionId === "urban-heat") {
      return x >= 35 && x <= 745 && y >= 245 && y <= 545;
    }
    if (regionId === "riverbank-flood") {
      return x >= 35 && x <= 540 && y >= 240 && y <= 545;
    }
    if (x < this.zone.minX || x > this.zone.maxX) return false;
    if (y < this.zone.minY || y > this.zone.maxY) return false;
    const slopeTopY = 205 + (x / this.zone.maxX) * 75;
    return y >= slopeTopY;
  }

  spawnWaterSplash(x, y) {
    this.wateringCans.push({
      x: x + 28,
      y: y - 48,
      targetX: x,
      targetY: y - 10,
      life: 1.0,
    });
    for (let i = 0; i < 12; i++) {
      this.waterSplashes.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y - 22 + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 0.8 + Math.random() * 2.2,
        life: 1.0,
      });
    }
  }

  spawnMudslide() {
    this.mudParticles = Array.from({ length: 65 }, () => ({
      x: 60 + Math.random() * 380,
      y: 240 + Math.random() * 220,
      vx: 2.4 + Math.random() * 2.8,
      vy: 1.2 + Math.random() * 1.8,
      r: 5 + Math.random() * 11,
    }));
  }

  render(state, dt) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Background per region & state
    const showGreen =
      state.stormResult && state.stormResult.outcome === "win" && !state.isStorming;
    let bgImg = showGreen ? this.bgGreen : this.bgBare;
    if (state.currentRegionId === "riverbank-flood") {
      bgImg = state.isStorming
        ? this.bgRiverStorm
        : showGreen
        ? this.bgRiverGreen
        : this.bgRiverBare;
    } else if (state.currentRegionId === "urban-heat") {
      bgImg = showGreen ? this.bgUrbanCool : this.bgUrbanHot;
    }

    if (bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, this.width, this.height);
    } else {
      // Fallback painted gradient
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, "#a7d7e8");
      grad.addColorStop(0.45, "#dfeed8");
      grad.addColorStop(0.46, "#b96745");
      grad.addColorStop(1, "#8f4528");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Subtle planting zone outline during planting phase
    if (!state.isStorming && !state.stormResult) {
      ctx.save();
      ctx.strokeStyle = "rgba(253, 246, 227, 0.78)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      let labelX = this.zone.minX + 6;
      let labelY = this.zone.minY - 22;

      ctx.beginPath();
      if (state.currentRegionId === "urban-heat") {
        ctx.rect(35, 245, 710, 300);
        labelX = 42;
        labelY = 223;
      } else if (state.currentRegionId === "riverbank-flood") {
        ctx.rect(35, 240, 505, 305);
        labelX = 42;
        labelY = 218;
      } else {
        ctx.moveTo(this.zone.minX, 212);
        ctx.lineTo(this.zone.maxX, 282);
        ctx.lineTo(this.zone.maxX, this.zone.maxY);
        ctx.lineTo(this.zone.minX, this.zone.maxY);
        ctx.closePath();
      }
      ctx.stroke();

      const hintText = state.zoneHint || "PLANTING ZONE (Click to Place)";
      ctx.fillStyle = "rgba(44, 36, 27, 0.68)";
      ctx.fillRect(labelX, labelY, 270, 22);
      ctx.fillStyle = "#fdf6e3";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.fillText(hintText, labelX + 10, labelY + 15);
      ctx.restore();
    }

    // 3. Draw placed plants (sorted by Y for natural depth)
    const sorted = [...state.plants].sort((a, b) => a.y - b.y);
    for (const p of sorted) {
      if (state.showXray) {
        this.drawRoots(ctx, p);
      }
      this.drawPlant(ctx, p);
    }

    // 4. Watering splashes & animated watering can
    for (let i = this.waterSplashes.length - 1; i >= 0; i--) {
      const s = this.waterSplashes[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.14;
      s.life -= dt * 1.6;
      if (s.life <= 0) {
        this.waterSplashes.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(56, 189, 248, ${s.life})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = this.wateringCans.length - 1; i >= 0; i--) {
      const can = this.wateringCans[i];
      can.life -= dt * 1.35;
      if (can.life <= 0) {
        this.wateringCans.splice(i, 1);
        continue;
      }
      this.drawWateringCan(ctx, can);
    }

    // 5. Biome hazard overlay
    if (state.isStorming) {
      this.drawStorm(ctx, state.stormOutcomePreview, state.currentRegionId);
    }
  }

  drawWateringCan(ctx, can) {
    const tilt = -0.45 * Math.sin((1 - can.life) * Math.PI);
    ctx.save();
    ctx.globalAlpha = Math.min(1, can.life * 2);
    ctx.translate(can.x, can.y);
    ctx.rotate(tilt);

    // Can body
    ctx.fillStyle = "#529955";
    ctx.strokeStyle = "#2b4d2d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -12, 26, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Handle
    ctx.beginPath();
    ctx.arc(10, -2, 10, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // Spout pointing left-down
    ctx.beginPath();
    ctx.moveTo(-14, 4);
    ctx.lineTo(-28, -8);
    ctx.lineTo(-25, -13);
    ctx.lineTo(-14, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pouring stream lines
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    for (let j = 0; j < 3; j++) {
      ctx.beginPath();
      ctx.moveTo(-27 - j * 2, -9 + j * 2);
      ctx.lineTo(-36 - j * 3, 14 + j * 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRoots(ctx, plant) {
    const stage = Math.floor(plant.progress);
    const depthScale = stage === 3 ? 1.0 : stage === 2 ? 0.68 : 0.36;
    let maxDepth = 30;
    let spread = 16;

    if (plant.species === "vetiver" || plant.species === "reed") {
      maxDepth = (plant.species === "vetiver" ? 76 : 56) * depthScale;
      spread = (plant.species === "vetiver" ? 22 : 36) * depthScale;
    } else if (plant.species === "bamboo" || plant.species === "banyan") {
      maxDepth = 68 * depthScale;
      spread = 38 * depthScale;
    } else if (plant.species === "shrub" || plant.species === "neem") {
      maxDepth = 52 * depthScale;
      spread = 34 * depthScale;
    } else {
      maxDepth = 26 * depthScale;
      spread = 24 * depthScale;
    }

    ctx.save();
    // Translucent soil cutaway halo
    ctx.fillStyle = "rgba(62, 34, 20, 0.42)";
    ctx.beginPath();
    ctx.ellipse(plant.x, plant.y + maxDepth * 0.45, spread + 10, maxDepth * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f2d399";
    ctx.lineWidth = plant.species === "vetiver" ? 1.6 : 2.1;
    const strands = plant.species === "vetiver" ? 9 : 6;
    for (let i = 0; i < strands; i++) {
      const t = (i / (strands - 1)) - 0.5;
      ctx.beginPath();
      ctx.moveTo(plant.x, plant.y + 2);
      ctx.quadraticCurveTo(
        plant.x + t * spread * 0.8,
        plant.y + maxDepth * 0.5,
        plant.x + t * spread * 1.4,
        plant.y + maxDepth
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  drawPlant(ctx, plant) {
    const stage = Math.floor(plant.progress);
    const scale = stage === 3 ? 1.0 : stage === 2 ? 0.72 : 0.45;
    const x = plant.x;
    const y = plant.y;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (plant.species === "vetiver" || plant.species === "reed" || plant.species === "turf") {
      const blades = plant.species === "turf" ? 13 : 11;
      for (let i = 0; i < blades; i++) {
        const angle = -0.75 + (i / (blades - 1)) * 1.5;
        ctx.strokeStyle =
          plant.species === "turf"
            ? i % 2 === 0 ? "#43a047" : "#66bb6a"
            : i % 2 === 0 ? "#2e7d32" : "#558b2f";
        ctx.lineWidth = 3;
        const hLen = plant.species === "turf" ? 24 : 58;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(Math.sin(angle) * 18, -hLen * 0.5, Math.sin(angle) * 34, -hLen + Math.abs(angle) * 10);
        ctx.stroke();
      }
      if (plant.species === "reed" && stage === 3) {
        ctx.fillStyle = "#e6d3a7";
        [-10, 0, 10].forEach((rx) => {
          ctx.beginPath();
          ctx.ellipse(rx, -56, 3, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    } else if (plant.species === "bamboo") {
      ctx.strokeStyle = "#4caf50";
      ctx.lineWidth = 4;
      [-10, -3, 4, 11].forEach((bx, idx) => {
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx * 1.2, -56 - (idx % 2) * 10);
        ctx.stroke();
      });
      ctx.fillStyle = "#2e7d32";
      [[-12, -52, 14], [10, -56, 15], [0, -64, 16]].forEach(([px, py, r]) => {
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (plant.species === "banyan" || plant.species === "neem") {
      ctx.strokeStyle = "#5d4037";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -40);
      ctx.stroke();
      if (plant.species === "banyan" && stage >= 2) {
        ctx.lineWidth = 2;
        [-16, 16].forEach((ax) => {
          ctx.beginPath();
          ctx.moveTo(ax, -32);
          ctx.lineTo(ax * 1.1, 2);
          ctx.stroke();
        });
      }
      ctx.fillStyle = plant.species === "neem" ? "#388e3c" : "#2e7d32";
      [[-18, -46, 18], [18, -46, 18], [0, -56, 24]].forEach(([px, py, r]) => {
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (plant.species === "shrub") {
      // Woody stem + lush leafy bush + orange/purple flowers at stage 3
      ctx.strokeStyle = "#5d4037";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -18);
      ctx.stroke();

      ctx.fillStyle = "#388e3c";
      const puffs = [
        [0, -32, 20],
        [-16, -24, 15],
        [16, -24, 15],
        [-10, -42, 14],
        [10, -42, 14],
      ];
      for (const [px, py, r] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (stage >= 2) {
        const flowers = [
          [-12, -36, "#f39c12"],
          [12, -34, "#9b59b6"],
          [0, -46, "#f39c12"],
          [-4, -24, "#9b59b6"],
        ];
        for (const [fx, fy, col] of flowers) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(fx, fy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (plant.species === "banana" || plant.species === "palm") {
      // Pseudo-stem + broad banana leaves + banana bunch at stage 3
      ctx.fillStyle = "#7cb342";
      ctx.fillRect(-5, -42, 10, 42);

      const leafAngles = [-2.4, -1.8, -0.9, -0.3, 0.4];
      for (const a of leafAngles) {
        ctx.save();
        ctx.translate(0, -40);
        ctx.rotate(a);
        ctx.fillStyle = "#558b2f";
        ctx.beginPath();
        ctx.ellipse(22, 0, 24, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (stage === 3) {
        ctx.fillStyle = "#fbc02d";
        ctx.beginPath();
        ctx.arc(8, -28, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Small stage badge dot if still growing
    if (stage < 3) {
      ctx.fillStyle = "rgba(253, 246, 227, 0.88)";
      ctx.beginPath();
      ctx.arc(x, y + 8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2e6b34";
      ctx.font = "bold 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(stage), x, y + 11);
    }
  }

  drawStorm(ctx, isSevere, regionId) {
    if (regionId === "urban-heat") {
      // Heatwave shimmer vs cool breeze
      ctx.fillStyle = isSevere ? "rgba(234, 88, 12, 0.28)" : "rgba(56, 189, 248, 0.16)";
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.strokeStyle = isSevere ? "rgba(251, 146, 60, 0.72)" : "rgba(186, 230, 253, 0.75)";
      ctx.lineWidth = 2.2;
      const now = performance.now() * 0.005;
      for (let i = 0; i < 16; i++) {
        const y = 90 + i * 30;
        ctx.beginPath();
        for (let x = 30; x < this.width - 30; x += 25) {
          const offset = Math.sin(x * 0.03 + now + i) * 6;
          if (x === 30) ctx.moveTo(x, y + offset);
          else ctx.lineTo(x, y + offset);
        }
        ctx.stroke();
      }
      return;
    }

    // Dark storm sky tint (Monsoon & River Flood)
    ctx.fillStyle = "rgba(22, 34, 48, 0.36)";
    ctx.fillRect(0, 0, this.width, this.height);

    // Rain streaks
    ctx.strokeStyle = "rgba(210, 235, 255, 0.72)";
    ctx.lineWidth = 1.6;
    for (const r of this.raindrops) {
      r.x -= 2.2;
      r.y += r.speed;
      if (r.y > this.height) {
        r.y = -20;
        r.x = Math.random() * (this.width + 80);
      }
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - 4, r.y + r.len);
      ctx.stroke();
    }

    if (regionId === "riverbank-flood") {
      // Surging river wave foam along lower right bank
      ctx.fillStyle = isSevere ? "rgba(146, 64, 14, 0.45)" : "rgba(56, 189, 248, 0.25)";
      const waveY = isSevere ? 360 : 445;
      ctx.beginPath();
      ctx.moveTo(280, this.height);
      for (let x = 280; x <= this.width; x += 25) {
        ctx.lineTo(x, waveY + Math.sin(x * 0.03 + performance.now() * 0.007) * 12);
      }
      ctx.lineTo(this.width, this.height);
      ctx.closePath();
      ctx.fill();
      return;
    }

    // Mudslide flow if retention < 70% on hillside
    if (isSevere) {
      for (const m of this.mudParticles) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x > this.width - 40 || m.y > this.height) {
          m.x = 60 + Math.random() * 260;
          m.y = 220 + Math.random() * 140;
        }
        ctx.fillStyle = "rgba(138, 63, 32, 0.78)";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

window.HillsideCanvas = HillsideCanvas;

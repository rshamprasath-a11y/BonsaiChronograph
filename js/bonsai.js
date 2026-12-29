// Procedural Bonsai Tree & Seasonal Renderer

const SEASON_PALETTES = {
  Spring: {
    skyTop: "#2b2d42",
    skyBottom: "#f4acb7",
    foliage: ["#f7b2c4", "#f284a2", "#ffd6e0"],
    particle: "#ffd6e0",
    moss: "#6a994e",
  },
  Summer: {
    skyTop: "#1d3557",
    skyBottom: "#a8dadc",
    foliage: ["#4f9d69", "#3b7a57", "#68b684"],
    particle: "#8fd694",
    moss: "#52b788",
  },
  Autumn: {
    skyTop: "#2b192e",
    skyBottom: "#e07a5f",
    foliage: ["#e07a5f", "#d4a373", "#c1121f"],
    particle: "#e07a5f",
    moss: "#8a817c",
  },
  Winter: {
    skyTop: "#0f172a",
    skyBottom: "#64748b",
    foliage: ["#cfd8dc", "#eceff1", "#b0bec5"],
    particle: "#ffffff",
    moss: "#94a3b8",
  },
};

export class BonsaiTree {
  constructor() {
    this.reset();
  }

  reset() {
    this.ageDays = 1;
    this.branches = [
      {
        id: 1,
        parentId: null,
        angle: -Math.PI / 2,
        length: 48,
        maxLength: 75,
        thickness: 14,
        depth: 0,
        childrenSpawned: false,
        leaves: 0,
        pruned: false,
      },
    ];
    this.nextId = 2;
    this.particles = [];
    this.relays = {
      A: { active: true, locked: false },
      B: { active: true, locked: false },
    };
    this.selectedRelay = null;
    this.crystalsEnabled = false;
    this.knotsEnabled = false;
    this.tightTiming = false;
    this.empFlash = 0;
  }

  grow(deltaDays, hydration, nutrients, season) {
    if (hydration <= 5) return;

    const vigor = (hydration / 100) * (0.5 + nutrients / 200);
    const seasonMult = season === "Winter" ? 0.2 : season === "Spring" ? 1.35 : 1.0;
    const rate = deltaDays * vigor * seasonMult;

    this.ageDays += deltaDays;

    for (const b of this.branches) {
      if (b.pruned) continue;

      if (b.length < b.maxLength) {
        b.length = Math.min(b.maxLength, b.length + rate * 1.8);
      }

      if (b.depth >= 2 && b.leaves < 12) {
        b.leaves = Math.min(12, b.leaves + rate * 0.6);
      }

      if (!b.childrenSpawned && b.length >= b.maxLength * 0.72 && b.depth < 4 && this.branches.length < 95) {
        b.childrenSpawned = true;
        const count = b.depth === 0 ? 2 : Math.random() < 0.75 ? 2 : 3;
        for (let i = 0; i < count; i++) {
          const spread = (i - (count - 1) / 2) * (0.45 + Math.random() * 0.25);
          this.branches.push({
            id: this.nextId++,
            parentId: b.id,
            angle: b.angle + spread + (Math.random() - 0.5) * 0.15,
            length: 6,
            maxLength: b.maxLength * (0.68 + Math.random() * 0.14),
            thickness: Math.max(2, b.thickness * 0.66),
            depth: b.depth + 1,
            childrenSpawned: false,
            leaves: 0,
            pruned: false,
          });
        }
      }
    }
  }

  computePositions(originX, originY, timeSec) {
    const map = new Map();
    const positions = [];

    for (const b of this.branches) {
      if (b.pruned) continue;
      let startX = originX;
      let startY = originY;

      if (b.parentId !== null) {
        const parentPos = map.get(b.parentId);
        if (!parentPos) continue;
        startX = parentPos.endX;
        startY = parentPos.endY;
      }

      const windGust = Math.sin(timeSec * 0.7) * 0.015;
      const sway = (Math.sin(timeSec * 1.6 + b.depth * 0.8 + b.id) * 0.028 + windGust) * b.depth;
      const angle = b.angle + sway;
      const endX = startX + Math.cos(angle) * b.length;
      const endY = startY + Math.sin(angle) * b.length;

      const pos = { branch: b, startX, startY, endX, endY };
      map.set(b.id, pos);
      positions.push(pos);
    }

    return positions;
  }

  pruneAt(x, y, originX, originY, timeSec) {
    const positions = this.computePositions(originX, originY, timeSec);
    let best = null;
    let bestDist = 26;

    for (const p of positions) {
      if (p.branch.depth === 0) continue; // protect main trunk
      const midX = (p.startX + p.endX) / 2;
      const midY = (p.startY + p.endY) / 2;
      const dist = Math.hypot(x - midX, y - midY);
      if (dist < bestDist) {
        bestDist = dist;
        best = p.branch;
      }
    }

    if (!best) return false;

    const toPrune = new Set([best.id]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const b of this.branches) {
        if (!toPrune.has(b.id) && toPrune.has(b.parentId)) {
          toPrune.add(b.id);
          changed = true;
        }
      }
    }

    for (const b of this.branches) {
      if (toPrune.has(b.id)) {
        b.pruned = true;
      }
    }
    return true;
  }

  updateParticles(width, height, season) {
    if (Math.random() < 0.14 && this.particles.length < 48) {
      this.particles.push({
        x: width * (0.2 + Math.random() * 0.6),
        y: height * (0.12 + Math.random() * 0.35),
        vx: -0.35 + Math.random() * 0.7,
        vy: 0.45 + Math.random() * 0.75,
        size: 3 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.08,
        alpha: 0.9,
      });
    }

    const palette = SEASON_PALETTES[season];
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx + Math.sin(p.y * 0.035) * 0.45;
      p.y += p.vy;
      p.rot += p.vRot;
      p.alpha -= 0.0025;
      p.color = palette.particle;

      if (p.y > height - 30 || p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  renderGardenScenery(ctx, width, height, season, timeSec) {
    const palette = SEASON_PALETTES[season];

    // 1. Magical Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.78);
    skyGrad.addColorStop(0, palette.skyTop);
    skyGrad.addColorStop(1, palette.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Glowing Sun / Moon
    const celX = width * 0.78;
    const celY = height * 0.2;
    ctx.fillStyle = season === "Winter" ? "rgba(241, 245, 249, 0.9)" : "rgba(255, 236, 179, 0.9)";
    ctx.beginPath();
    ctx.arc(celX, celY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 236, 179, 0.18)";
    ctx.beginPath();
    ctx.arc(celX, celY, 54 + Math.sin(timeSec * 1.5) * 4, 0, Math.PI * 2);
    ctx.fill();

    // Distant Cartoon Mountains
    ctx.fillStyle = "rgba(24, 30, 44, 0.45)";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.68);
    ctx.quadraticCurveTo(width * 0.22, height * 0.46, width * 0.45, height * 0.66);
    ctx.quadraticCurveTo(width * 0.7, height * 0.42, width, height * 0.65);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // 2. Miniature Terraces (2D Cartoon Style with dark outlines)
    const drawTerrace = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = "#1b1f24";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 18);
      ctx.fill();
      ctx.stroke();

      // Moss cap
      ctx.fillStyle = palette.moss;
      ctx.beginPath();
      ctx.roundRect(x + 4, y, w - 8, 12, 8);
      ctx.fill();
    };

    // Back-left & Back-right terraces
    drawTerrace(width * 0.06, height * 0.72, width * 0.28, height * 0.28, "#3e4652");
    drawTerrace(width * 0.66, height * 0.7, width * 0.28, height * 0.3, "#3e4652");

    // Miniature Torii Gate on right terrace
    const tx = width * 0.8;
    const ty = height * 0.7;
    ctx.fillStyle = "#c1121f";
    ctx.strokeStyle = "#1b1f24";
    ctx.lineWidth = 2;
    ctx.fillRect(tx - 18, ty - 42, 6, 42);
    ctx.strokeRect(tx - 18, ty - 42, 6, 42);
    ctx.fillRect(tx + 12, ty - 42, 6, 42);
    ctx.strokeRect(tx + 12, ty - 42, 6, 42);
    ctx.fillRect(tx - 26, ty - 46, 52, 7);
    ctx.strokeRect(tx - 26, ty - 46, 52, 7);
    ctx.fillRect(tx - 20, ty - 34, 40, 5);

    // Miniature Stone Lantern (Toro) on left terrace
    const lx = width * 0.16;
    const ly = height * 0.72;
    ctx.fillStyle = "#7d8597";
    ctx.strokeStyle = "#1b1f24";
    ctx.lineWidth = 2;
    ctx.fillRect(lx - 6, ly - 24, 12, 24);
    ctx.strokeRect(lx - 6, ly - 24, 12, 24);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(lx - 5, ly - 32, 10, 8);
    ctx.strokeRect(lx - 5, ly - 32, 10, 8);
    // Lantern warm radial glow
    const lanternGlow = ctx.createRadialGradient(lx, ly - 28, 2, lx, ly - 28, 36 + Math.sin(timeSec * 3) * 4);
    lanternGlow.addColorStop(0, "rgba(255, 209, 102, 0.45)");
    lanternGlow.addColorStop(1, "rgba(255, 209, 102, 0)");
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(lx, ly - 28, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5c677d";
    ctx.beginPath();
    ctx.moveTo(lx - 13, ly - 32);
    ctx.lineTo(lx, ly - 44);
    ctx.lineTo(lx + 13, ly - 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central Foreground Terrace
    drawTerrace(width * 0.18, height * 0.78, width * 0.64, height * 0.25, "#4a525d");

    // Decorative Zen Rocks
    const drawRock = (rx, ry, rw, rh) => {
      ctx.fillStyle = "#6c757d";
      ctx.strokeStyle = "#1b1f24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw, rh, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawRock(width * 0.25, height * 0.78, 22, 14);
    drawRock(width * 0.74, height * 0.78, 18, 11);

    // Magical Floating Fireflies / Spirit Orbs with Halo Glow
    for (let i = 0; i < 10; i++) {
      const fx = width * (0.12 + ((i * 0.09 + Math.sin(timeSec * 0.45 + i) * 0.04) % 0.76));
      const fy = height * (0.3 + ((i * 0.07 + Math.cos(timeSec * 0.6 + i) * 0.05) % 0.45));
      const glow = 0.45 + 0.45 * Math.sin(timeSec * 2.5 + i * 1.7);

      ctx.fillStyle = `rgba(255, 230, 128, ${glow * 0.25})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 240, 160, ${glow})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  getRelayPositions(width, height) {
    return {
      A: { key: "A", x: width * 0.22, y: height * 0.42, label: "Relay A" },
      B: { key: "B", x: width * 0.78, y: height * 0.42, label: "Relay B" },
    };
  }

  getRelayAt(x, y, width, height) {
    const pos = this.getRelayPositions(width, height);
    for (const key of ["A", "B"]) {
      const r = pos[key];
      if (Math.hypot(x - r.x, y - r.y) <= 28) {
        return key;
      }
    }
    return null;
  }

  toggleRelay(key) {
    if (!this.relays[key]) return null;
    if (this.relays[key].locked) return "locked";
    this.selectedRelay = key;
    this.relays[key].active = !this.relays[key].active;
    return this.relays[key].active;
  }

  isBeatInWindow(gameTime) {
    const speed = this.tightTiming ? 1.35 : 0.95;
    const windowSize = this.tightTiming ? 0.18 : 0.24;
    const phase = (gameTime * speed) % 1;
    return phase < windowSize || phase > 1 - windowSize;
  }

  renderEnergyNetwork(ctx, width, height, timeSec, gameTime = timeSec) {
    const master = { x: width * 0.5, y: height * 0.16, label: "Master Beat" };
    const relaysPos = this.getRelayPositions(width, height);
    const relayA = relaysPos.A;
    const relayB = relaysPos.B;

    const beatPhase = (gameTime * 0.95) % 1;
    const inWindow = this.isBeatInWindow(gameTime);
    const beat = 0.5 + 0.5 * Math.sin(gameTime * 6.0);

    const drawEnergyPath = (from, to, phaseOffset, isActive, speed = 0.55, curveLift = 28, pulseColor = "rgba(180, 255, 255, 0.95)") => {
      const ctrlX = (from.x + to.x) / 2;
      const ctrlY = Math.min(from.y, to.y) - curveLift;

      ctx.save();
      ctx.strokeStyle = isActive ? "rgba(100, 223, 223, 0.38)" : "rgba(120, 130, 145, 0.2)";
      ctx.lineWidth = isActive ? 3 : 2;
      if (!isActive) ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, to.x, to.y);
      ctx.stroke();

      if (isActive) {
        const t = (gameTime * speed + phaseOffset) % 1;
        const inv = 1 - t;
        const px = inv * inv * from.x + 2 * inv * t * ctrlX + t * t * to.x;
        const py = inv * inv * from.y + 2 * inv * t * ctrlY + t * t * to.y;

        const pulseGlow = ctx.createRadialGradient(px, py, 1, px, py, 12);
        pulseGlow.addColorStop(0, pulseColor);
        pulseGlow.addColorStop(1, "rgba(100, 223, 223, 0)");
        ctx.fillStyle = pulseGlow;
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Primary paths: Master Beat -> Relay A & Relay B
    drawEnergyPath(master, relayA, 0, this.relays.A.active, 0.55, 28);
    drawEnergyPath(master, relayB, 0.5, this.relays.B.active, 0.55, 28);

    // Hidden Resonance Path (reveals only when BOTH Relay A & Relay B are active)
    if (this.relays.A.active && this.relays.B.active) {
      drawEnergyPath(relayA, relayB, 0.33, true, 0.85, -32, "rgba(255, 110, 199, 0.95)");
    }

    // EMP Shockwave Flash
    if (this.empFlash > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(199, 125, 255, ${this.empFlash})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(master.x, master.y, (1 - this.empFlash) * width * 0.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      this.empFlash = Math.max(0, this.empFlash - 0.02);
    }

    // Signal Splitting at Relay A (staggered timing & distinct branching paths)
    const splitA1 = { x: width * 0.16, y: height * 0.68 }; // Stone Lantern
    const splitA2 = { x: width * 0.45, y: height * 0.58 }; // Bonsai Canopy Left
    const a1Blocked = this.crystalsEnabled;
    drawEnergyPath(
      relayA,
      splitA1,
      0.15,
      this.relays.A.active && !a1Blocked,
      0.72,
      16,
      "rgba(255, 209, 102, 0.95)"
    );
    drawEnergyPath(relayA, splitA2, 0.48, this.relays.A.active, 0.62, -18, "rgba(168, 255, 214, 0.95)");

    // Signal Splitting at Relay B (staggered timing & distinct branching paths)
    const splitB1 = { x: width * 0.80, y: height * 0.66 }; // Torii Gate
    const splitB2 = { x: width * 0.55, y: height * 0.58 }; // Bonsai Canopy Right
    const b1Blocked = this.crystalsEnabled;
    drawEnergyPath(
      relayB,
      splitB1,
      0.25,
      this.relays.B.active && !b1Blocked,
      0.72,
      16,
      "rgba(255, 160, 180, 0.95)"
    );
    drawEnergyPath(relayB, splitB2, 0.62, this.relays.B.active, 0.62, -18, "rgba(168, 255, 214, 0.95)");

    // Crystal Obstacles (Moderate Difficulty)
    if (this.crystalsEnabled) {
      const drawCrystal = (cx, cy) => {
        ctx.save();
        ctx.fillStyle = "#9d4edd";
        ctx.strokeStyle = "#1b1f24";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#c77dff";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 18);
        ctx.lineTo(cx + 12, cy);
        ctx.lineTo(cx, cy + 16);
        ctx.lineTo(cx - 12, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawCrystal(width * 0.19, height * 0.55);
      drawCrystal(width * 0.79, height * 0.54);
    }

    // Branch Knot Obstacles (Expert Difficulty)
    if (this.knotsEnabled) {
      const drawKnot = (kx, ky) => {
        ctx.save();
        ctx.strokeStyle = "#d4a373";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(kx, ky, 12, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(kx + 4, ky + 4, 8, Math.PI * 0.4, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      };
      drawKnot(width * 0.36, height * 0.52);
      drawKnot(width * 0.64, height * 0.52);
    }

    const drawNode = (node, radius, coreColor, glowColor, isSelected = false, isActive = true) => {
      const r = radius + (isActive ? beat * 3 : 0);
      if (isActive) {
        const grad = ctx.createRadialGradient(node.x, node.y, 2, node.x, node.y, r * 2.4);
        grad.addColorStop(0, glowColor);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isSelected) {
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isActive ? coreColor : "#4a525d";
      ctx.strokeStyle = "#1b1f24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isActive ? "#ece7dc" : "#9da3ae";
      ctx.font = "600 12px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(node.label, node.x, node.y + r + 16);

      if (node.key) {
        ctx.save();
        ctx.font = "700 10px 'Consolas', monospace";
        if (this.relays[node.key].locked) {
          ctx.fillStyle = "#e07a5f";
          ctx.fillText("🔒 LOCKED", node.x, node.y + r + 30);
        } else if (isActive) {
          ctx.fillStyle = "#64dfdf";
          ctx.shadowColor = "#64dfdf";
          ctx.shadowBlur = 8;
          ctx.fillText("ACTIVE", node.x, node.y + r + 30);
        } else {
          ctx.fillStyle = "#7d8597";
          ctx.fillText("INACTIVE", node.x, node.y + r + 30);
        }
        ctx.restore();
      }
    };

    drawNode(master, 14, "#ffd166", "rgba(255, 209, 102, 0.55)", false, true);

    // Master Beat Timing Window Ring
    const ringRadius = 18 + (1 - beatPhase) * 22;
    ctx.save();
    ctx.strokeStyle = inWindow ? "rgba(116, 198, 157, 0.95)" : "rgba(255, 209, 102, 0.35)";
    ctx.lineWidth = inWindow ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(master.x, master.y, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawNode(relayA, 10, "#64dfdf", "rgba(100, 223, 223, 0.5)", this.selectedRelay === "A", this.relays.A.active);
    drawNode(relayB, 10, "#64dfdf", "rgba(100, 223, 223, 0.5)", this.selectedRelay === "B", this.relays.B.active);
  }

  render(ctx, width, height, season, timeSec, gameTime = timeSec) {
    ctx.clearRect(0, 0, width, height);
    this.renderGardenScenery(ctx, width, height, season, timeSec);
    this.renderEnergyNetwork(ctx, width, height, timeSec, gameTime);

    const potX = width / 2;
    const potY = height * 0.78;

    // Subtle ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(potX, potY + 42, 115, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ceramic Bonsai Pot
    ctx.fillStyle = "#2b303a";
    ctx.strokeStyle = "#4b5263";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(potX - 95, potY);
    ctx.lineTo(potX + 95, potY);
    ctx.lineTo(potX + 75, potY + 38);
    ctx.lineTo(potX - 75, potY + 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soil mound
    ctx.fillStyle = "#3d2f24";
    ctx.beginPath();
    ctx.ellipse(potX, potY, 82, 10, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Branches
    const positions = this.computePositions(potX, potY - 2, timeSec);
    ctx.lineCap = "round";

    for (const p of positions) {
      ctx.strokeStyle = "#5c4738";
      ctx.lineWidth = p.branch.thickness;
      ctx.beginPath();
      ctx.moveTo(p.startX, p.startY);
      ctx.lineTo(p.endX, p.endY);
      ctx.stroke();
    }

    // Foliage
    const palette = SEASON_PALETTES[season].foliage;
    for (const p of positions) {
      if (p.branch.leaves <= 0) continue;
      const clusterCount = Math.floor(p.branch.leaves);
      for (let i = 0; i < clusterCount; i++) {
        const offsetAngle = (i * 2.1 + p.branch.id) % (Math.PI * 2);
        const radius = 6 + (i % 3) * 5;
        const lx = p.endX + Math.cos(offsetAngle) * radius;
        const ly = p.endY + Math.sin(offsetAngle) * radius;

        ctx.fillStyle = palette[(p.branch.id + i) % palette.length];
        ctx.globalAlpha = season === "Winter" ? 0.55 : 0.88;
        ctx.beginPath();
        ctx.arc(lx, ly, season === "Winter" ? 3.5 : 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Falling seasonal leaves / petals
    this.updateParticles(width, height, season);
    for (const pt of this.particles) {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot || 0);
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color || "#fff";
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * 1.3, pt.size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

// Procedural Bonsai Tree & Seasonal Renderer

const SEASON_PALETTES = {
  Spring: {
    foliage: ["#f7b2c4", "#f284a2", "#ffd6e0"],
    particle: "#ffd6e0",
  },
  Summer: {
    foliage: ["#4f9d69", "#3b7a57", "#68b684"],
    particle: "#8fd694",
  },
  Autumn: {
    foliage: ["#e07a5f", "#d4a373", "#c1121f"],
    particle: "#e07a5f",
  },
  Winter: {
    foliage: ["#cfd8dc", "#eceff1", "#b0bec5"],
    particle: "#ffffff",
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

      const sway = Math.sin(timeSec * 1.4 + b.depth * 0.8 + b.id) * 0.025 * b.depth;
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
    if (Math.random() < 0.08 && this.particles.length < 35) {
      this.particles.push({
        x: width * (0.25 + Math.random() * 0.5),
        y: height * (0.15 + Math.random() * 0.35),
        vx: -0.3 + Math.random() * 0.6,
        vy: 0.4 + Math.random() * 0.7,
        size: 2.5 + Math.random() * 2.5,
        alpha: 0.85,
      });
    }

    const palette = SEASON_PALETTES[season];
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx + Math.sin(p.y * 0.03) * 0.3;
      p.y += p.vy;
      p.alpha -= 0.003;
      p.color = palette.particle;

      if (p.y > height - 40 || p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx, width, height, season, timeSec) {
    ctx.clearRect(0, 0, width, height);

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

    // Falling seasonal particles
    this.updateParticles(width, height, season);
    for (const pt of this.particles) {
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color || "#fff";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

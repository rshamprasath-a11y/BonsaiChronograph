// Bonsai Chronograph - main game logic
// Handles levels, pathfinding, rhythm timing, sound and canvas drawing.
(function () {
  "use strict";
  (function () {
    "use strict";

    // =========================================================================
    // Constants & Canvas Setup
    // =========================================================================
    var LOGICAL_W = 1120;
    var LOGICAL_H = 620;

    var PHASES = {
      ANY: {
        id: "ANY",
        label: "ANY",
        shortLabel: "1·2·3·4",
        beats: [1, 2, 3, 4],
        color: "#59d39c",
        glow: "rgba(89, 211, 156, 0.55)"
      },
      ODD: {
        id: "ODD",
        label: "ODD",
        shortLabel: "1 · 3",
        beats: [1, 3],
        color: "#f3a847",
        glow: "rgba(243, 168, 71, 0.55)"
      },
      EVEN: {
        id: "EVEN",
        label: "EVEN",
        shortLabel: "2 · 4",
        beats: [2, 4],
        color: "#57d7df",
        glow: "rgba(87, 215, 223, 0.55)"
      }
    };

    // =========================================================================
    // Level Definitions (10 Progressive Stages)
    // =========================================================================
    var LEVELS = [
      {
        id: 1,
        name: "Morning Sap Calibration",
        subtitle: "Level 1 / 10 · Morning Sap Calibration",
        difficulty: "Tutorial",
        diffTier: "easy",
        objective: "Activate all 4 single-charge relay switches in time with the master beat to calibrate the root chronograph.",
        hazardNote: "",
        bpm: 74,
        beatBudget: 36,
        maxStability: 5,
        requiredCharges: 1,
        empPeriod: 0,
        empLockBeats: 0,
        perfectMs: 100,
        goodMs: 200,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 392, phase: "ANY" },
          { id: 1, name: "West Bough", x: 330, y: 298, phase: "ODD" },
          { id: 2, name: "East Bough", x: 790, y: 298, phase: "EVEN" },
          { id: 3, name: "Crown Terrace", x: 560, y: 168, phase: "ODD" }
        ],
        edges: [
          { a: 0, b: 1, cx: 435, cy: 382, blocked: false },
          { a: 0, b: 2, cx: 685, cy: 382, blocked: false },
          { a: 1, b: 2, cx: 560, cy: 318, blocked: false },
          { a: 1, b: 3, cx: 405, cy: 205, blocked: false },
          { a: 2, b: 3, cx: 715, cy: 205, blocked: false }
        ],
        foliage: [
          { x: 325, y: 278, rx: 112, ry: 52 },
          { x: 795, y: 278, rx: 112, ry: 52 },
          { x: 560, y: 148, rx: 146, ry: 60 },
          { x: 455, y: 190, rx: 78, ry: 40 },
          { x: 665, y: 190, rx: 78, ry: 40 }
        ]
      },
      {
        id: 2,
        name: "Sunlit Boughs",
        subtitle: "Level 2 / 10 · Sunlit Boughs",
        difficulty: "Novice",
        diffTier: "easy",
        objective: "Synchronize 5 staggered relay nodes across the twin boughs before the 38-beat mainspring winds down.",
        hazardNote: "",
        bpm: 78,
        beatBudget: 38,
        maxStability: 5,
        requiredCharges: 1,
        empPeriod: 0,
        empLockBeats: 0,
        perfectMs: 95,
        goodMs: 185,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 394, phase: "ANY" },
          { id: 1, name: "West Bough", x: 310, y: 310, phase: "ODD" },
          { id: 2, name: "East Bough", x: 810, y: 310, phase: "EVEN" },
          { id: 3, name: "Cloud Ledge", x: 385, y: 175, phase: "EVEN" },
          { id: 4, name: "Canopy Spire", x: 735, y: 175, phase: "ODD" }
        ],
        edges: [
          { a: 0, b: 1, cx: 425, cy: 384, blocked: false },
          { a: 0, b: 2, cx: 695, cy: 384, blocked: false },
          { a: 1, b: 3, cx: 315, cy: 235, blocked: false },
          { a: 2, b: 4, cx: 805, cy: 235, blocked: false },
          { a: 3, b: 4, cx: 560, cy: 142, blocked: false }
        ],
        foliage: [
          { x: 305, y: 290, rx: 112, ry: 50 },
          { x: 815, y: 290, rx: 112, ry: 50 },
          { x: 385, y: 155, rx: 118, ry: 50 },
          { x: 735, y: 155, rx: 118, ry: 50 },
          { x: 560, y: 145, rx: 100, ry: 42 }
        ]
      },
      {
        id: 3,
        name: "Gnarled Detour",
        subtitle: "Level 3 / 10 · Gnarled Detour",
        difficulty: "Apprentice",
        diffTier: "easy",
        objective: "Navigate around 2 branch-knot obstacles to synchronize all 5 staggered relays.",
        hazardNote: "Branch-Knot Advisory: Overgrown wood knots choke off 2 direct branches. Route around them via the west bridge.",
        bpm: 82,
        beatBudget: 40,
        maxStability: 5,
        requiredCharges: 1,
        empPeriod: 0,
        empLockBeats: 0,
        perfectMs: 90,
        goodMs: 175,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 394, phase: "ODD" },
          { id: 1, name: "West Bough", x: 295, y: 312, phase: "EVEN" },
          { id: 2, name: "East Bough", x: 825, y: 312, phase: "ODD" },
          { id: 3, name: "Cloud Ledge", x: 390, y: 174, phase: "ODD" },
          { id: 4, name: "Canopy Spire", x: 730, y: 174, phase: "EVEN" }
        ],
        edges: [
          { a: 0, b: 1, cx: 412, cy: 384, blocked: false },
          { a: 0, b: 2, cx: 708, cy: 384, blocked: true },
          { a: 1, b: 2, cx: 560, cy: 332, blocked: false },
          { a: 1, b: 3, cx: 302, cy: 230, blocked: false },
          { a: 3, b: 4, cx: 560, cy: 140, blocked: false },
          { a: 2, b: 4, cx: 815, cy: 230, blocked: true }
        ],
        foliage: [
          { x: 290, y: 294, rx: 112, ry: 52 },
          { x: 830, y: 294, rx: 112, ry: 52 },
          { x: 388, y: 156, rx: 118, ry: 50 },
          { x: 732, y: 156, rx: 118, ry: 50 },
          { x: 560, y: 144, rx: 102, ry: 44 }
        ]
      },
      {
        id: 4,
        name: "Briar Lattice",
        subtitle: "Level 4 / 10 · Briar Lattice",
        difficulty: "Apprentice+",
        diffTier: "medium",
        objective: "Traverse a 6-terrace knotted canopy and activate all 6 staggered relays within 44 beats.",
        hazardNote: "Branch-Knot Advisory: 3 interior limbs are sealed by briar knots. Plan your outer path before striking.",
        bpm: 85,
        beatBudget: 44,
        maxStability: 4,
        requiredCharges: 1,
        empPeriod: 0,
        empLockBeats: 0,
        perfectMs: 85,
        goodMs: 168,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 394, phase: "ODD" },
          { id: 1, name: "Lower West", x: 275, y: 318, phase: "EVEN" },
          { id: 2, name: "Lower East", x: 845, y: 318, phase: "EVEN" },
          { id: 3, name: "Upper West", x: 325, y: 185, phase: "ODD" },
          { id: 4, name: "Heartwood Fork", x: 560, y: 238, phase: "EVEN" },
          { id: 5, name: "Upper East", x: 795, y: 185, phase: "ODD" }
        ],
        edges: [
          { a: 0, b: 1, cx: 405, cy: 386, blocked: false },
          { a: 0, b: 4, cx: 560, cy: 318, blocked: true },
          { a: 0, b: 2, cx: 715, cy: 386, blocked: false },
          { a: 1, b: 3, cx: 265, cy: 245, blocked: false },
          { a: 3, b: 4, cx: 440, cy: 192, blocked: false },
          { a: 4, b: 5, cx: 680, cy: 192, blocked: false },
          { a: 2, b: 5, cx: 855, cy: 245, blocked: true },
          { a: 1, b: 4, cx: 410, cy: 294, blocked: true }
        ],
        foliage: [
          { x: 272, y: 300, rx: 108, ry: 48 },
          { x: 848, y: 300, rx: 108, ry: 48 },
          { x: 325, y: 166, rx: 112, ry: 48 },
          { x: 795, y: 166, rx: 112, ry: 48 },
          { x: 560, y: 218, rx: 112, ry: 46 }
        ]
      },
      {
        id: 5,
        name: "First Static Surge",
        subtitle: "Level 5 / 10 · First Static Surge",
        difficulty: "Adept",
        diffTier: "medium",
        objective: "Charge all 5 dual-stage relays twice (10 strikes total) while rotating away from 6-beat EMP pulses.",
        hazardNote: "EMP & Dual-Charge Advisory: Switches now require 2 strikes. Every 6 beats, an EMP pulse locks your most recently used switch for 3 beats.",
        bpm: 84,
        beatBudget: 48,
        maxStability: 4,
        requiredCharges: 2,
        empPeriod: 6,
        empLockBeats: 3,
        perfectMs: 84,
        goodMs: 165,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 394, phase: "ODD" },
          { id: 1, name: "West Bough", x: 295, y: 308, phase: "EVEN" },
          { id: 2, name: "East Bough", x: 825, y: 308, phase: "EVEN" },
          { id: 3, name: "Sunlit Fork", x: 400, y: 170, phase: "ODD" },
          { id: 4, name: "Mist Apex", x: 720, y: 170, phase: "ODD" }
        ],
        edges: [
          { a: 0, b: 1, cx: 418, cy: 382, blocked: false },
          { a: 0, b: 2, cx: 702, cy: 382, blocked: false },
          { a: 1, b: 2, cx: 560, cy: 328, blocked: false },
          { a: 1, b: 3, cx: 312, cy: 226, blocked: false },
          { a: 2, b: 4, cx: 808, cy: 226, blocked: false },
          { a: 3, b: 4, cx: 560, cy: 138, blocked: false }
        ],
        foliage: [
          { x: 290, y: 290, rx: 112, ry: 50 },
          { x: 830, y: 290, rx: 112, ry: 50 },
          { x: 398, y: 152, rx: 116, ry: 48 },
          { x: 722, y: 152, rx: 116, ry: 48 },
          { x: 560, y: 140, rx: 102, ry: 42 }
        ]
      },
      {
        id: 6,
        name: "Tempest Over the Canopy",
        subtitle: "Level 6 / 10 · Tempest Over the Canopy",
        difficulty: "Tactician",
        diffTier: "medium",
        objective: "Charge 5 dual-stage relays while navigating around 3 branch-knots and dodging 5-beat EMP locks.",
        hazardNote: "Combined Hazard: 5-beat EMP pulses lock your last switch for 4 beats while 3 branch-knots block direct shortcuts.",
        bpm: 86,
        beatBudget: 48,
        maxStability: 4,
        requiredCharges: 2,
        empPeriod: 5,
        empLockBeats: 4,
        perfectMs: 82,
        goodMs: 160,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 396, phase: "ODD" },
          { id: 1, name: "West Bough", x: 292, y: 316, phase: "EVEN" },
          { id: 2, name: "East Bough", x: 828, y: 316, phase: "ODD" },
          { id: 3, name: "Cloud Ledge", x: 390, y: 176, phase: "ODD" },
          { id: 4, name: "Canopy Spire", x: 730, y: 176, phase: "EVEN" }
        ],
        edges: [
          { a: 0, b: 1, cx: 410, cy: 386, blocked: false },
          { a: 0, b: 2, cx: 710, cy: 386, blocked: true },
          { a: 1, b: 2, cx: 560, cy: 334, blocked: false },
          { a: 1, b: 3, cx: 300, cy: 232, blocked: false },
          { a: 0, b: 3, cx: 458, cy: 294, blocked: true },
          { a: 3, b: 4, cx: 560, cy: 142, blocked: false },
          { a: 2, b: 4, cx: 816, cy: 234, blocked: true }
        ],
        foliage: [
          { x: 286, y: 298, rx: 112, ry: 52 },
          { x: 834, y: 298, rx: 112, ry: 52 },
          { x: 388, y: 158, rx: 120, ry: 52 },
          { x: 732, y: 158, rx: 120, ry: 52 },
          { x: 560, y: 144, rx: 105, ry: 46 }
        ]
      },
      {
        id: 7,
        name: "Copper Meridian",
        subtitle: "Level 7 / 10 · Copper Meridian",
        difficulty: "Artisan",
        diffTier: "hard",
        objective: "Synchronize 6 dual-charge terraces (12 strikes) across a knotted meridian at 90 BPM.",
        hazardNote: "Tempo & Canopy Pressure: 6 nodes with 3 branch-knots, 5-beat EMP locks (4 beats), and tighter ±150ms timing.",
        bpm: 90,
        beatBudget: 54,
        maxStability: 4,
        requiredCharges: 2,
        empPeriod: 5,
        empLockBeats: 4,
        perfectMs: 76,
        goodMs: 150,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 394, phase: "ODD" },
          { id: 1, name: "West Terrace", x: 270, y: 322, phase: "EVEN" },
          { id: 2, name: "East Terrace", x: 850, y: 322, phase: "EVEN" },
          { id: 3, name: "High West", x: 355, y: 190, phase: "ODD" },
          { id: 4, name: "Crown Jewel", x: 560, y: 134, phase: "EVEN" },
          { id: 5, name: "High East", x: 765, y: 190, phase: "ODD" }
        ],
        edges: [
          { a: 0, b: 1, cx: 400, cy: 386, blocked: false },
          { a: 0, b: 2, cx: 720, cy: 386, blocked: true },
          { a: 1, b: 2, cx: 560, cy: 338, blocked: false },
          { a: 1, b: 3, cx: 280, cy: 244, blocked: false },
          { a: 3, b: 4, cx: 445, cy: 145, blocked: false },
          { a: 4, b: 5, cx: 675, cy: 145, blocked: true },
          { a: 2, b: 5, cx: 840, cy: 244, blocked: false },
          { a: 3, b: 5, cx: 560, cy: 204, blocked: true }
        ],
        foliage: [
          { x: 268, y: 304, rx: 108, ry: 48 },
          { x: 852, y: 304, rx: 108, ry: 48 },
          { x: 352, y: 172, rx: 110, ry: 48 },
          { x: 768, y: 172, rx: 110, ry: 48 },
          { x: 560, y: 124, rx: 122, ry: 48 }
        ]
      },
      {
        id: 8,
        name: "Escapement Labyrinth",
        subtitle: "Level 8 / 10 · Escapement Labyrinth",
        difficulty: "Veteran",
        diffTier: "hard",
        objective: "Harmonize 7 dual-charge terraces (14 strikes) through 4 branch-knots under rapid 4-beat EMP pulses.",
        hazardNote: "Rapid EMP Cycle: EMP now discharges every 4 beats (locking for 3 beats) alongside 4 branch-knot obstacles at 94 BPM.",
        bpm: 94,
        beatBudget: 60,
        maxStability: 4,
        requiredCharges: 2,
        empPeriod: 4,
        empLockBeats: 3,
        perfectMs: 72,
        goodMs: 142,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 396, phase: "ODD" },
          { id: 1, name: "West Root", x: 255, y: 330, phase: "EVEN" },
          { id: 2, name: "East Root", x: 865, y: 330, phase: "ODD" },
          { id: 3, name: "Mist Ledge", x: 310, y: 198, phase: "ODD" },
          { id: 4, name: "Heartwood Hub", x: 560, y: 248, phase: "EVEN" },
          { id: 5, name: "Wind Ledge", x: 810, y: 198, phase: "EVEN" },
          { id: 6, name: "Celestial Crown", x: 560, y: 122, phase: "ODD" }
        ],
        edges: [
          { a: 0, b: 1, cx: 395, cy: 388, blocked: false },
          { a: 0, b: 2, cx: 725, cy: 388, blocked: true },
          { a: 0, b: 4, cx: 560, cy: 322, blocked: false },
          { a: 1, b: 3, cx: 248, cy: 256, blocked: false },
          { a: 1, b: 4, cx: 398, cy: 298, blocked: true },
          { a: 4, b: 2, cx: 722, cy: 298, blocked: false },
          { a: 2, b: 5, cx: 872, cy: 256, blocked: true },
          { a: 4, b: 5, cx: 690, cy: 208, blocked: false },
          { a: 3, b: 6, cx: 418, cy: 138, blocked: false },
          { a: 5, b: 6, cx: 702, cy: 138, blocked: true },
          { a: 4, b: 6, cx: 560, cy: 185, blocked: false }
        ],
        foliage: [
          { x: 254, y: 312, rx: 105, ry: 46 },
          { x: 866, y: 312, rx: 105, ry: 46 },
          { x: 308, y: 180, rx: 108, ry: 46 },
          { x: 812, y: 180, rx: 108, ry: 46 },
          { x: 560, y: 114, rx: 124, ry: 46 },
          { x: 560, y: 234, rx: 102, ry: 42 }
        ]
      },
      {
        id: 9,
        name: "Ironwood Crucible",
        subtitle: "Level 9 / 10 · Ironwood Crucible",
        difficulty: "Master",
        diffTier: "master",
        objective: "Endure 98 BPM precision across 7 dual-charge nodes and 4 knots with only 3 Stability pips.",
        hazardNote: "Master Precision: Only 3 Stability pips, ±132ms timing window, and 4-beat EMP pulses that lock for 4 full beats.",
        bpm: 98,
        beatBudget: 58,
        maxStability: 3,
        requiredCharges: 2,
        empPeriod: 4,
        empLockBeats: 4,
        perfectMs: 66,
        goodMs: 132,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 396, phase: "EVEN" },
          { id: 1, name: "Iron West", x: 250, y: 326, phase: "ODD" },
          { id: 2, name: "Iron East", x: 870, y: 326, phase: "ODD" },
          { id: 3, name: "Storm Bough", x: 305, y: 190, phase: "EVEN" },
          { id: 4, name: "Crucible Core", x: 560, y: 246, phase: "ODD" },
          { id: 5, name: "Gale Bough", x: 815, y: 190, phase: "EVEN" },
          { id: 6, name: "Zenith Terrace", x: 560, y: 122, phase: "ODD" }
        ],
        edges: [
          { a: 0, b: 1, cx: 392, cy: 386, blocked: false },
          { a: 0, b: 2, cx: 728, cy: 386, blocked: true },
          { a: 0, b: 4, cx: 560, cy: 320, blocked: true },
          { a: 1, b: 3, cx: 246, cy: 252, blocked: false },
          { a: 3, b: 4, cx: 432, cy: 204, blocked: false },
          { a: 4, b: 2, cx: 720, cy: 294, blocked: false },
          { a: 2, b: 5, cx: 874, cy: 252, blocked: false },
          { a: 4, b: 6, cx: 560, cy: 184, blocked: true },
          { a: 3, b: 6, cx: 416, cy: 136, blocked: false },
          { a: 5, b: 6, cx: 704, cy: 136, blocked: true }
        ],
        foliage: [
          { x: 250, y: 308, rx: 105, ry: 46 },
          { x: 870, y: 308, rx: 105, ry: 46 },
          { x: 305, y: 172, rx: 108, ry: 46 },
          { x: 815, y: 172, rx: 108, ry: 46 },
          { x: 560, y: 114, rx: 124, ry: 46 },
          { x: 560, y: 230, rx: 100, ry: 42 }
        ]
      },
      {
        id: 10,
        name: "Grand Chronograph Crown",
        subtitle: "Level 10 / 10 · Grand Chronograph Crown",
        difficulty: "Grandmaster",
        diffTier: "master",
        objective: "Master the 8-terrace Imperial Bonsai (16 strikes) through 5 branch-knots at 102 BPM before 68 beats expire.",
        hazardNote: "Final Trial: 8 dual-charge terraces, 5 branch-knots, 4-beat EMP locks (4 beats), 3 Stability, and razor-sharp ±124ms timing.",
        bpm: 102,
        beatBudget: 68,
        maxStability: 3,
        requiredCharges: 2,
        empPeriod: 4,
        empLockBeats: 4,
        perfectMs: 62,
        goodMs: 124,
        startNode: 0,
        nodes: [
          { id: 0, name: "Root Hearth", x: 560, y: 396, phase: "ODD" },
          { id: 1, name: "Outer West", x: 240, y: 336, phase: "EVEN" },
          { id: 2, name: "Outer East", x: 880, y: 336, phase: "ODD" },
          { id: 3, name: "Inner West", x: 400, y: 286, phase: "ODD" },
          { id: 4, name: "Inner East", x: 720, y: 286, phase: "EVEN" },
          { id: 5, name: "Cloud West", x: 290, y: 174, phase: "ODD" },
          { id: 6, name: "Cloud East", x: 830, y: 174, phase: "EVEN" },
          { id: 7, name: "Imperial Crown", x: 560, y: 122, phase: "ODD" }
        ],
        edges: [
          { a: 0, b: 1, cx: 386, cy: 388, blocked: false },
          { a: 0, b: 3, cx: 486, cy: 356, blocked: true },
          { a: 0, b: 4, cx: 634, cy: 356, blocked: true },
          { a: 0, b: 2, cx: 734, cy: 388, blocked: false },
          { a: 1, b: 3, cx: 315, cy: 318, blocked: false },
          { a: 1, b: 5, cx: 236, cy: 250, blocked: true },
          { a: 3, b: 5, cx: 332, cy: 222, blocked: false },
          { a: 3, b: 4, cx: 560, cy: 266, blocked: false },
          { a: 4, b: 2, cx: 805, cy: 318, blocked: true },
          { a: 2, b: 6, cx: 884, cy: 250, blocked: false },
          { a: 4, b: 6, cx: 788, cy: 222, blocked: false },
          { a: 5, b: 7, cx: 412, cy: 132, blocked: false },
          { a: 6, b: 7, cx: 708, cy: 132, blocked: true }
        ],
        foliage: [
          { x: 240, y: 318, rx: 102, ry: 44 },
          { x: 880, y: 318, rx: 102, ry: 44 },
          { x: 400, y: 268, rx: 98, ry: 42 },
          { x: 720, y: 268, rx: 98, ry: 42 },
          { x: 290, y: 156, rx: 106, ry: 44 },
          { x: 830, y: 156, rx: 106, ry: 44 },
          { x: 560, y: 114, rx: 130, ry: 46 }
        ]
      }
    ];

    // =========================================================================
    // Procedural Web Audio Clockwork Synth (Zero external assets)
    // =========================================================================
    var SoundEngine = {
      ctx: null,
      muted: false,

      ensureContext: function () {
        if (this.muted) return null;
        if (!this.ctx) {
          var AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            try {
              this.ctx = new AudioCtx();
            } catch (e) {
              return null;
            }
          }
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(function () { });
        }
        return this.ctx;
      },

      playTick: function (measureBeat, isEmpWarn) {
        var ctx = this.ensureContext();
        if (!ctx) return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = measureBeat === 1 ? "triangle" : "sine";
        var freq = measureBeat === 1 ? 880 : 560;
        if (isEmpWarn) freq = 720;

        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.48, now + 0.055);

        gain.gain.setValueAtTime(measureBeat === 1 ? 0.12 : 0.065, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.065);
      },

      playHop: function () {
        var ctx = this.ensureContext();
        if (!ctx) return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.07);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
      },

      playStrike: function (quality, completedNode) {
        var ctx = this.ensureContext();
        if (!ctx) return;
        var now = ctx.currentTime;
        var notes = quality === "PERFECT" ? [587.33, 880, 1174.66] : [523.25, 783.99];
        if (completedNode) notes.push(1567.98);

        for (var i = 0; i < notes.length; i++) {
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = "triangle";
          var t0 = now + i * 0.025;
          osc.frequency.setValueAtTime(notes[i], t0);
          gain.gain.setValueAtTime(0.11 / (i * 0.4 + 1), t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.3);
        }
      },

      playMiss: function () {
        var ctx = this.ensureContext();
        if (!ctx) return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.linearRampToValueAtTime(115, now + 0.16);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      },

      playEmp: function () {
        var ctx = this.ensureContext();
        if (!ctx) return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.34);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      },

      playWin: function () {
        var ctx = this.ensureContext();
        if (!ctx) return;
        var now = ctx.currentTime;
        var chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        for (var i = 0; i < chord.length; i++) {
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = "triangle";
          var t0 = now + i * 0.07;
          osc.frequency.setValueAtTime(chord[i], t0);
          gain.gain.setValueAtTime(0.1, t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.56);
        }
      }
    };

    // =========================================================================
    // DOM References
    // =========================================================================
    var canvas = document.getElementById("game-canvas");
    var ctx = canvas.getContext("2d");

    var elSubtitle = document.getElementById("level-subtitle");
    var elRelays = document.getElementById("hud-relays");
    var elBeats = document.getElementById("hud-beats");
    var elStability = document.getElementById("hud-stability");
    var elEmpPill = document.getElementById("hud-emp-pill");
    var elEmp = document.getElementById("hud-emp");
    var elScore = document.getElementById("hud-score");

    var btnLevels = document.getElementById("btn-levels");
    var btnRestart = document.getElementById("btn-restart");
    var btnHelp = document.getElementById("btn-help");
    var btnMute = document.getElementById("btn-mute");

    var overlayLevels = document.getElementById("overlay-levels");
    var levelsProgressText = document.getElementById("levels-progress-text");
    var levelGrid = document.getElementById("level-grid");
    var levelsFeedback = document.getElementById("levels-feedback");
    var btnLevelsClose = document.getElementById("btn-levels-close");

    var overlayBriefing = document.getElementById("overlay-briefing");
    var briefingStageBadge = document.getElementById("briefing-stage-badge");
    var briefingDifficulty = document.getElementById("briefing-difficulty");
    var briefingTitle = document.getElementById("briefing-title");
    var briefingDesc = document.getElementById("briefing-desc");
    var briefingSpecs = document.getElementById("briefing-specs");
    var briefingHazardNote = document.getElementById("briefing-hazard-note");
    var btnStart = document.getElementById("btn-start");
    var btnResume = document.getElementById("btn-resume");
    var btnOpenLevelsFromBriefing = document.getElementById("btn-open-levels-from-briefing");

    var overlayResult = document.getElementById("overlay-result");
    var resultBadge = document.getElementById("result-badge");
    var resultTitle = document.getElementById("result-title");
    var resultDesc = document.getElementById("result-desc");
    var resScore = document.getElementById("res-score");
    var resBeats = document.getElementById("res-beats");
    var resPerfects = document.getElementById("res-perfects");
    var resAccuracy = document.getElementById("res-accuracy");
    var btnNextLevel = document.getElementById("btn-next-level");
    var btnRetry = document.getElementById("btn-retry");
    var btnOpenLevelsFromResult = document.getElementById("btn-open-levels-from-result");

    // =========================================================================
    // Progression Persistence (Unlock next level upon completion)
    // =========================================================================
    var STORAGE_KEY = "g1428_bonsai_progress_v1";
    var progress = {
      unlockedUpTo: 0, // 0-based highest unlocked level index
      bestScores: {}   // { levelId: score }
    };

    function loadProgress() {
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed.unlockedUpTo === "number") {
            progress.unlockedUpTo = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(parsed.unlockedUpTo)));
          }
          if (parsed && parsed.bestScores && typeof parsed.bestScores === "object") {
            progress.bestScores = parsed.bestScores;
          }
        }
      } catch (e) {
        // Fallback to in-memory progression if storage is unavailable
      }
    }

    function saveProgress() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch (e) {
        // Ignore storage write restriction
      }
    }

    function isLevelUnlocked(index) {
      return index >= 0 && index < LEVELS.length && index <= progress.unlockedUpTo;
    }

    function recordLevelCompletion(index, score) {
      var lvl = LEVELS[index];
      var prevBest = progress.bestScores[lvl.id] || 0;
      if (score > prevBest) {
        progress.bestScores[lvl.id] = score;
      }
      var newlyUnlocked = false;
      if (index + 1 < LEVELS.length && progress.unlockedUpTo < index + 1) {
        progress.unlockedUpTo = index + 1;
        newlyUnlocked = true;
      }
      saveProgress();
      return newlyUnlocked;
    }

    // =========================================================================
    // Game State
    // =========================================================================
    var state = {
      levelIndex: 0,
      mode: "briefing", // 'briefing' | 'playing' | 'won' | 'lost'
      paused: false,
      elapsed: 0,
      ambientTime: 0,
      beatPos: 0.15,
      lastBeatInt: 0,
      beatsLeft: 36,
      beatsUsed: 0,
      stability: 5,
      score: 0,
      combo: 0,
      perfectCount: 0,
      goodCount: 0,
      missCount: 0,
      beatPulse: 0,
      empWave: 0,
      empBeatsUntil: 0,
      lastUsedSwitchId: null,
      screenShake: 0,
      hoverNodeId: null,
      hoverEdgeIdx: null,
      hoverStrikeLens: false,
      lastTimingDelta: null, // normalized -1..1 for strike lens tick
      lastTimingLabel: "",
      lastTimingColor: "#ffd984",
      lastTimingTimer: 0,
      nodes: [],
      edges: [],
      foliage: [],
      player: {
        nodeId: 0,
        fromId: 0,
        toId: 0,
        moving: false,
        moveProgress: 0,
        moveDuration: 0.135,
        x: 560,
        y: 392,
        queue: [],
        keyAngle: 0
      },
      particles: [],
      floatTexts: [],
      pulseBolts: [],
      motes: []
    };

    function initMotes() {
      state.motes = [];
      for (var i = 0; i < 28; i++) {
        state.motes.push({
          x: Math.random() * LOGICAL_W,
          y: Math.random() * (LOGICAL_H - 110),
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 10,
          vy: -4 - Math.random() * 10,
          alpha: 0.15 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function loadLevel(index, showBriefing) {
      state.levelIndex = index;
      var lvl = LEVELS[index];

      state.mode = showBriefing ? "briefing" : "playing";
      state.paused = false;
      state.elapsed = 0;
      state.beatPos = 0.15;
      state.lastBeatInt = 0;
      state.beatsLeft = lvl.beatBudget;
      state.beatsUsed = 0;
      state.stability = lvl.maxStability;
      state.score = 0;
      state.combo = 0;
      state.perfectCount = 0;
      state.goodCount = 0;
      state.missCount = 0;
      state.beatPulse = 0;
      state.empWave = 0;
      state.empBeatsUntil = lvl.empPeriod > 0 ? lvl.empPeriod : 0;
      state.lastUsedSwitchId = null;
      state.screenShake = 0;
      state.lastTimingDelta = null;
      state.lastTimingLabel = "";
      state.lastTimingTimer = 0;
      state.particles = [];
      state.floatTexts = [];
      state.pulseBolts = [];

      state.nodes = lvl.nodes.map(function (n) {
        return {
          id: n.id,
          name: n.name,
          x: n.x,
          y: n.y,
          phase: n.phase,
          charges: 0,
          required: lvl.requiredCharges,
          empLockBeats: 0,
          glow: 0,
          shake: 0
        };
      });

      state.edges = lvl.edges.map(function (e) {
        return {
          a: e.a,
          b: e.b,
          cx: e.cx,
          cy: e.cy,
          blocked: e.blocked,
          flash: 0
        };
      });

      state.foliage = lvl.foliage.map(function (f, idx) {
        return {
          x: f.x,
          y: f.y,
          rx: f.rx,
          ry: f.ry,
          phase: idx * 1.15
        };
      });

      var start = state.nodes[lvl.startNode];
      state.player = {
        nodeId: start.id,
        fromId: start.id,
        toId: start.id,
        moving: false,
        moveProgress: 0,
        moveDuration: 0.13,
        x: start.x,
        y: start.y,
        queue: [],
        keyAngle: 0
      };

      // Update UI
      btnLevels.textContent = "☰ Levels (" + lvl.id + "/" + LEVELS.length + ")";
      elSubtitle.textContent = lvl.subtitle;
      elEmpPill.classList.toggle("hidden", lvl.empPeriod === 0);

      overlayResult.classList.remove("visible");
      overlayLevels.classList.remove("visible");
      if (showBriefing) {
        openBriefing(false);
      } else {
        overlayBriefing.classList.remove("visible");
      }

      syncHud();
    }

    function renderLevelGrid() {
      var clearedCount = Object.keys(progress.bestScores).length;
      levelsProgressText.textContent =
        "Unlocked " + (progress.unlockedUpTo + 1) + " of " + LEVELS.length +
        " stages · Cleared " + clearedCount + " of " + LEVELS.length +
        ". Complete each level to unlock the next.";
      levelsFeedback.textContent = "";
      levelGrid.innerHTML = "";

      for (var i = 0; i < LEVELS.length; i++) {
        (function (idx) {
          var lvl = LEVELS[idx];
          var unlocked = isLevelUnlocked(idx);
          var best = progress.bestScores[lvl.id];
          var isCleared = typeof best === "number";
          var knotCount = 0;
          for (var e = 0; e < lvl.edges.length; e++) {
            if (lvl.edges[e].blocked) knotCount++;
          }

          var tile = document.createElement("button");
          tile.type = "button";
          tile.setAttribute("role", "listitem");
          tile.className = "level-tile" +
            (unlocked ? "" : " locked") +
            (isCleared ? " cleared" : "") +
            (idx === state.levelIndex ? " current" : "");
          tile.dataset.levelIndex = String(idx);

          var statusClass = isCleared ? "is-cleared" : unlocked ? "is-open" : "is-locked";
          var statusLabel = isCleared ? "✓ CLEARED" : unlocked ? "UNLOCKED" : "🔒 LOCKED";

          var hazardHtml = '<span class="tile-tag">' + lvl.nodes.length + "N · " + lvl.requiredCharges + "×</span>" +
            '<span class="tile-tag">' + lvl.bpm + " BPM</span>";
          if (lvl.empPeriod > 0) hazardHtml += '<span class="tile-tag tag-emp">EMP</span>';
          if (knotCount > 0) hazardHtml += '<span class="tile-tag tag-knot">' + knotCount + " Knot" + (knotCount > 1 ? "s" : "") + "</span>";

          tile.innerHTML =
            '<div class="tile-top">' +
            '<span class="tile-num">LV ' + (lvl.id < 10 ? "0" + lvl.id : lvl.id) + "</span>" +
            '<span class="tile-status ' + statusClass + '">' + statusLabel + "</span>" +
            "</div>" +
            '<div class="tile-name">' + lvl.name + "</div>" +
            '<div class="tile-meta">' + hazardHtml + "</div>" +
            '<div class="tile-bottom">' +
            '<span class="tile-diff diff-' + lvl.diffTier + '">' + lvl.difficulty + "</span>" +
            '<span class="tile-score">' + (isCleared ? "Best " + best : lvl.beatBudget + " beats") + "</span>" +
            "</div>";

          tile.addEventListener("click", function () {
            if (!isLevelUnlocked(idx)) {
              SoundEngine.playMiss();
              levelsFeedback.textContent = "Level " + lvl.id + " is locked — complete Level " + idx + " to unlock it.";
              return;
            }
            closeLevelSelect(false);
            loadLevel(idx, true);
          });

          levelGrid.appendChild(tile);
        })(i);
      }
    }

    function openLevelSelect() {
      if (state.mode === "playing") {
        state.paused = true;
      }
      renderLevelGrid();
      overlayBriefing.classList.remove("visible");
      overlayResult.classList.remove("visible");
      overlayLevels.classList.add("visible");
    }

    function closeLevelSelect(resumeIfPlaying) {
      overlayLevels.classList.remove("visible");
      if (resumeIfPlaying && state.mode === "playing") {
        state.paused = false;
      } else if (state.mode === "briefing") {
        overlayBriefing.classList.add("visible");
      } else if (state.mode === "won" || state.mode === "lost") {
        overlayResult.classList.add("visible");
      }
    }

    function openBriefing(isPause) {
      var lvl = LEVELS[state.levelIndex];
      var knotCount = 0;
      for (var e = 0; e < lvl.edges.length; e++) {
        if (lvl.edges[e].blocked) knotCount++;
      }

      state.paused = isPause;
      overlayLevels.classList.remove("visible");

      briefingStageBadge.textContent = "LEVEL " + lvl.id + " OF " + LEVELS.length;
      briefingDifficulty.textContent = lvl.difficulty;
      briefingDifficulty.className = "diff-pill diff-" + lvl.diffTier;
      briefingTitle.textContent = lvl.name;
      briefingDesc.textContent = lvl.objective;

      briefingSpecs.innerHTML =
        '<span class="spec-chip">Relays: <strong>' + lvl.nodes.length + "</strong></span>" +
        '<span class="spec-chip">Strikes/Node: <strong>' + lvl.requiredCharges + "</strong></span>" +
        '<span class="spec-chip">Tempo: <strong>' + lvl.bpm + " BPM</strong></span>" +
        '<span class="spec-chip">Window: <strong>±' + lvl.goodMs + "ms</strong></span>" +
        '<span class="spec-chip">Beat Budget: <strong>' + lvl.beatBudget + "</strong></span>" +
        '<span class="spec-chip">EMP: <strong>' + (lvl.empPeriod > 0 ? "Every " + lvl.empPeriod + "b" : "None") + "</strong></span>" +
        '<span class="spec-chip">Knots: <strong>' + knotCount + "</strong></span>";

      if (lvl.hazardNote) {
        briefingHazardNote.textContent = lvl.hazardNote;
        briefingHazardNote.classList.remove("hidden");
      } else {
        briefingHazardNote.classList.add("hidden");
      }

      if (isPause && state.mode === "playing") {
        btnStart.classList.add("hidden");
        btnResume.classList.remove("hidden");
      } else {
        btnStart.classList.remove("hidden");
        btnResume.classList.add("hidden");
        btnStart.textContent = "Begin Level " + lvl.id + " (Space)";
      }
      overlayBriefing.classList.add("visible");
    }

    function closeBriefingAndPlay() {
      SoundEngine.ensureContext();
      overlayBriefing.classList.remove("visible");
      state.paused = false;
      if (state.mode === "briefing") {
        state.mode = "playing";
      }
    }

    function syncHud() {
      var lvl = LEVELS[state.levelIndex];
      var doneCount = 0;
      for (var i = 0; i < state.nodes.length; i++) {
        if (state.nodes[i].charges >= state.nodes[i].required) doneCount++;
      }
      elRelays.textContent = doneCount + " / " + state.nodes.length;
      elBeats.textContent = String(Math.max(0, state.beatsLeft));
      elScore.textContent = String(state.score);

      // Stability pips
      var html = "";
      for (var s = 0; s < lvl.maxStability; s++) {
        html += '<span class="stability-pip' + (s >= state.stability ? " lost" : "") + '"></span>';
      }
      elStability.innerHTML = html;

      if (lvl.empPeriod > 0) {
        elEmp.textContent = state.empBeatsUntil <= 1 ? "NEXT!" : String(state.empBeatsUntil);
        elEmpPill.classList.toggle("emp-imminent", state.empBeatsUntil <= 1);
      }
    }

    // =========================================================================
    // Graph & Pathfinding Helpers
    // =========================================================================
    function getEdge(aId, bId) {
      for (var i = 0; i < state.edges.length; i++) {
        var e = state.edges[i];
        if ((e.a === aId && e.b === bId) || (e.a === bId && e.b === aId)) {
          return { edge: e, index: i };
        }
      }
      return null;
    }

    function getNeighbors(nodeId, includeBlocked) {
      var out = [];
      for (var i = 0; i < state.edges.length; i++) {
        var e = state.edges[i];
        if (!includeBlocked && e.blocked) continue;
        if (e.a === nodeId) out.push({ id: e.b, edge: e, edgeIndex: i });
        else if (e.b === nodeId) out.push({ id: e.a, edge: e, edgeIndex: i });
      }
      return out;
    }

    function findPath(startId, goalId) {
      if (startId === goalId) return [];
      var queue = [[startId]];
      var visited = {};
      visited[startId] = true;
      while (queue.length > 0) {
        var path = queue.shift();
        var curr = path[path.length - 1];
        var nbrs = getNeighbors(curr, false);
        for (var i = 0; i < nbrs.length; i++) {
          var nextId = nbrs[i].id;
          if (visited[nextId]) continue;
          visited[nextId] = true;
          var nextPath = path.concat([nextId]);
          if (nextId === goalId) {
            nextPath.shift(); // remove startId
            return nextPath;
          }
          queue.push(nextPath);
        }
      }
      return null;
    }

    function startHop(targetId) {
      var p = state.player;
      var currId = p.moving ? p.toId : p.nodeId;
      var info = getEdge(currId, targetId);
      if (!info || info.edge.blocked) return false;
      p.fromId = currId;
      p.toId = targetId;
      p.moving = true;
      p.moveProgress = 0;
      SoundEngine.playHop();
      return true;
    }

    function queueMoveTo(targetId) {
      if (state.mode !== "playing" || state.paused) return;
      var p = state.player;
      var originId = p.moving ? p.toId : p.nodeId;

      // Direct check if adjacent & blocked -> clear feedback
      var direct = getEdge(originId, targetId);
      if (direct && direct.edge.blocked) {
        direct.edge.flash = 1;
        SoundEngine.playMiss();
        spawnFloatText(
          (state.nodes[originId].x + state.nodes[targetId].x) * 0.5,
          (state.nodes[originId].y + state.nodes[targetId].y) * 0.5 - 12,
          "KNOT BLOCKED! Routing around...",
          "#f06a6a"
        );
      }

      var path = findPath(originId, targetId);
      if (!path || path.length === 0) return;

      if (p.moving) {
        p.queue = path;
      } else {
        p.queue = path.slice(1);
        startHop(path[0]);
      }
    }

    function moveByDirection(dx, dy) {
      if (state.mode !== "playing" || state.paused) return;
      var p = state.player;
      var originId = p.moving ? p.toId : p.nodeId;
      var origin = state.nodes[originId];

      // Check unblocked neighbors first
      var openNbrs = getNeighbors(originId, false);
      var bestOpen = null;
      var bestOpenDot = 0.22;
      for (var i = 0; i < openNbrs.length; i++) {
        var n = state.nodes[openNbrs[i].id];
        var vx = n.x - origin.x;
        var vy = n.y - origin.y;
        var len = Math.hypot(vx, vy) || 1;
        var dot = (vx / len) * dx + (vy / len) * dy;
        if (dot > bestOpenDot) {
          bestOpenDot = dot;
          bestOpen = openNbrs[i];
        }
      }

      // Also check if a blocked neighbor aligns strongly closer in that direction
      var allNbrs = getNeighbors(originId, true);
      var bestBlocked = null;
      var bestBlockedDot = 0.55;
      for (var j = 0; j < allNbrs.length; j++) {
        if (!allNbrs[j].edge.blocked) continue;
        var bn = state.nodes[allNbrs[j].id];
        var bvx = bn.x - origin.x;
        var bvy = bn.y - origin.y;
        var blen = Math.hypot(bvx, bvy) || 1;
        var bdot = (bvx / blen) * dx + (bvy / blen) * dy;
        if (bdot > bestBlockedDot) {
          bestBlockedDot = bdot;
          bestBlocked = allNbrs[j];
        }
      }

      if (bestBlocked && (!bestOpen || bestBlockedDot > bestOpenDot + 0.22)) {
        bestBlocked.edge.flash = 1;
        state.screenShake = 0.18;
        SoundEngine.playMiss();
        var targetNode = state.nodes[bestBlocked.id];
        spawnFloatText(
          (origin.x + targetNode.x) * 0.5,
          (origin.y + targetNode.y) * 0.5 - 10,
          "BRANCH KNOT BLOCKED",
          "#f06a6a"
        );
        return;
      }

      if (bestOpen) {
        if (p.moving) {
          p.queue = [bestOpen.id];
        } else {
          p.queue = [];
          startHop(bestOpen.id);
        }
      }
    }

    // =========================================================================
    // Timing & Relay Activation Logic
    // =========================================================================
    function getMeasureBeat(beatIndex) {
      if (beatIndex < 1) return 4;
      return ((beatIndex - 1) % 4) + 1;
    }

    function isPhaseValid(phaseId, measureBeat) {
      var list = PHASES[phaseId].beats;
      return list.indexOf(measureBeat) !== -1;
    }

    function attemptStrike() {
      if (state.mode !== "playing" || state.paused) return;
      SoundEngine.ensureContext();

      var lvl = LEVELS[state.levelIndex];
      var beatDuration = 60 / lvl.bpm;
      var p = state.player;
      var nodeId = p.moving ? p.toId : p.nodeId;
      var node = state.nodes[nodeId];

      // Complete final hop instantly if player is almost arriving so strike feels crisp
      if (p.moving && p.moveProgress > 0.45) {
        p.moving = false;
        p.nodeId = p.toId;
        p.x = node.x;
        p.y = node.y;
        p.queue = [];
      }

      // 1. Check EMP Lock
      if (node.empLockBeats > 0) {
        node.shake = 0.25;
        SoundEngine.playMiss();
        spawnFloatText(node.x, node.y - 34, "EMP LOCKED (" + node.empLockBeats + ")", "#c7a9ff");
        return;
      }

      // 2. Check already maxed
      if (node.charges >= node.required) {
        SoundEngine.playHop();
        spawnFloatText(node.x, node.y - 34, "ALREADY SYNCED", "#9eb0a2");
        return;
      }

      // 3. Evaluate timing relative to nearest beat center
      var nearestBeat = Math.round(state.beatPos);
      var deltaSec = (state.beatPos - nearestBeat) * beatDuration; // negative = early, positive = late
      var absMs = Math.abs(deltaSec) * 1000;
      var maxWindowMs = lvl.goodMs;

      state.lastTimingDelta = Math.max(-1, Math.min(1, (deltaSec * 1000) / maxWindowMs));
      state.lastTimingTimer = 0.95;

      if (nearestBeat < 1 || absMs > lvl.goodMs) {
        // Off-beat miss
        registerMiss(
          node,
          deltaSec < 0 ? "TOO EARLY!" : "TOO LATE!",
          "#f06a6a"
        );
        return;
      }

      // 4. Evaluate staggered phase
      var measureBeat = getMeasureBeat(nearestBeat);
      if (!isPhaseValid(node.phase, measureBeat)) {
        var expectText = PHASES[node.phase].shortLabel;
        registerMiss(node, "WAIT FOR BEAT " + expectText, PHASES[node.phase].color);
        return;
      }

      // 5. Successful Activation!
      var isPerfect = absMs <= lvl.perfectMs;
      var quality = isPerfect ? "PERFECT" : "GOOD";
      if (isPerfect) state.perfectCount++;
      else state.goodCount++;

      state.combo++;
      var pts = (isPerfect ? 150 : 100) + Math.min(state.combo - 1, 6) * 25;
      state.score += pts;

      node.charges++;
      node.glow = 1;
      state.lastUsedSwitchId = node.id;

      var fullySynced = node.charges >= node.required;
      SoundEngine.playStrike(quality, fullySynced);

      state.lastTimingLabel = quality + (isPerfect ? "!" : "");
      state.lastTimingColor = isPerfect ? "#ffd984" : "#59d39c";

      var msg = quality + " +" + pts;
      if (fullySynced && node.required > 1) msg = "LOCKED IN! +" + pts;
      else if (!fullySynced && node.required > 1) msg = "PRIMED 1/2 +" + pts;

      spawnFloatText(node.x, node.y - 38, msg, state.lastTimingColor);
      spawnBurst(node.x, node.y, isPerfect ? "#ffd984" : PHASES[node.phase].color, isPerfect ? 22 : 14);

      // Send glowing pulse bolt toward Root Hearth
      if (node.id !== 0) {
        state.pulseBolts.push({
          fromX: node.x,
          fromY: node.y,
          toX: state.nodes[0].x,
          toY: state.nodes[0].y,
          t: 0,
          color: PHASES[node.phase].color
        });
      }

      syncHud();
      checkWinCondition();
    }

    function registerMiss(node, label, color) {
      state.missCount++;
      state.combo = 0;
      state.stability = Math.max(0, state.stability - 1);
      state.screenShake = 0.25;
      node.shake = 0.28;
      SoundEngine.playMiss();

      state.lastTimingLabel = label;
      state.lastTimingColor = color;
      spawnFloatText(node.x, node.y - 36, label, color);
      spawnBurst(node.x, node.y, "#f06a6a", 10);
      syncHud();

      if (state.stability <= 0) {
        endGame(false, "Chronograph stability collapsed from desynchronized strikes.");
      }
    }

    function checkWinCondition() {
      for (var i = 0; i < state.nodes.length; i++) {
        if (state.nodes[i].charges < state.nodes[i].required) return;
      }
      // All relays synchronized!
      SoundEngine.playWin();
      // Bonus score for remaining beats and stability
      var bonus = state.beatsLeft * 15 + state.stability * 50;
      state.score += bonus;
      syncHud();
      endGame(true, "All bonsai relays synchronized in harmonic resonance (+ " + bonus + " efficiency bonus).");
    }

    function endGame(won, reason) {
      state.mode = won ? "won" : "lost";
      var lvl = LEVELS[state.levelIndex];
      var totalAttempts = state.perfectCount + state.goodCount + state.missCount;
      var accuracy = totalAttempts > 0
        ? Math.round(((state.perfectCount + state.goodCount) / totalAttempts) * 100)
        : 100;

      var hasNext = state.levelIndex < LEVELS.length - 1;
      var unlockedNext = false;
      if (won) {
        unlockedNext = recordLevelCompletion(state.levelIndex, state.score);
      }

      resultBadge.textContent = won ? "SYNCHRONIZATION COMPLETE" : "CHRONOGRAPH HALTED";
      resultBadge.className = "modal-badge " + (won ? "badge-win" : "badge-lose");
      if (won) {
        resultTitle.textContent = hasNext
          ? "Level " + lvl.id + " Complete!"
          : "Grand Chronograph Mastered!";
      } else {
        resultTitle.textContent = state.stability <= 0 ? "Chronograph Desynced" : "Mainspring Unwound";
      }
      resultDesc.textContent =
        won && unlockedNext
          ? reason + " Level " + (lvl.id + 1) + " is now unlocked!"
          : reason;

      resScore.textContent = String(state.score);
      resBeats.textContent = state.beatsUsed + " / " + lvl.beatBudget;
      resPerfects.textContent = String(state.perfectCount);
      resAccuracy.textContent = accuracy + "%";

      if (won && hasNext) {
        btnNextLevel.textContent = "Proceed to Level " + (lvl.id + 1) + " →";
        btnNextLevel.classList.remove("hidden");
      } else {
        btnNextLevel.classList.add("hidden");
      }
      overlayResult.classList.add("visible");
    }

    // =========================================================================
    // Particle & Text Helpers
    // =========================================================================
    function spawnBurst(x, y, color, count) {
      for (var i = 0; i < count; i++) {
        var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        var speed = 45 + Math.random() * 115;
        state.particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75,
          r: 2 + Math.random() * 2.8,
          color: color
        });
      }
    }

    function spawnFloatText(x, y, text, color) {
      state.floatTexts.push({
        x: x,
        y: y,
        text: text,
        color: color,
        life: 1.05,
        maxLife: 1.05
      });
    }

    // =========================================================================
    // Update Loop
    // =========================================================================
    function update(dt) {
      state.ambientTime += dt;

      // Ambient motes
      for (var m = 0; m < state.motes.length; m++) {
        var mote = state.motes[m];
        mote.x += mote.vx * dt + Math.sin(state.ambientTime * 0.8 + mote.phase) * 5 * dt;
        mote.y += mote.vy * dt;
        if (mote.y < -10) {
          mote.y = LOGICAL_H - 115;
          mote.x = Math.random() * LOGICAL_W;
        }
        if (mote.x < 0) mote.x = LOGICAL_W;
        if (mote.x > LOGICAL_W) mote.x = 0;
      }

      // Decay visual timers
      state.beatPulse = Math.max(0, state.beatPulse - dt * 2.8);
      state.empWave = Math.max(0, state.empWave - dt * 1.45);
      state.screenShake = Math.max(0, state.screenShake - dt * 1.8);
      if (state.lastTimingTimer > 0) state.lastTimingTimer = Math.max(0, state.lastTimingTimer - dt);

      for (var i = 0; i < state.nodes.length; i++) {
        state.nodes[i].glow = Math.max(0, state.nodes[i].glow - dt * 1.5);
        state.nodes[i].shake = Math.max(0, state.nodes[i].shake - dt * 2.2);
      }
      for (var e = 0; e < state.edges.length; e++) {
        state.edges[e].flash = Math.max(0, state.edges[e].flash - dt * 2.2);
      }

      // Particles
      for (var pIdx = state.particles.length - 1; pIdx >= 0; pIdx--) {
        var pt = state.particles[pIdx];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        pt.life -= dt;
        if (pt.life <= 0) state.particles.splice(pIdx, 1);
      }

      // Float texts
      for (var fIdx = state.floatTexts.length - 1; fIdx >= 0; fIdx--) {
        var ft = state.floatTexts[fIdx];
        ft.y -= 28 * dt;
        ft.life -= dt;
        if (ft.life <= 0) state.floatTexts.splice(fIdx, 1);
      }

      // Pulse bolts
      for (var bIdx = state.pulseBolts.length - 1; bIdx >= 0; bIdx--) {
        var pb = state.pulseBolts[bIdx];
        pb.t += dt * 3.1;
        if (pb.t >= 1) state.pulseBolts.splice(bIdx, 1);
      }

      // Active gameplay beat & movement updates
      if (state.mode !== "playing" || state.paused) {
        // Gentle preview pulse during briefing
        if (state.mode === "briefing") {
          var previewBpm = LEVELS[state.levelIndex].bpm;
          state.beatPos = (state.ambientTime * previewBpm) / 60;
        }
        return;
      }

      var lvl = LEVELS[state.levelIndex];
      var beatDuration = 60 / lvl.bpm;

      state.elapsed += dt;
      state.beatPos = 0.15 + state.elapsed / beatDuration;

      var currentBeatInt = Math.floor(state.beatPos);
      while (currentBeatInt > state.lastBeatInt) {
        state.lastBeatInt++;
        onMasterBeat(state.lastBeatInt);
        if (state.mode !== "playing") break;
      }

      // Check mainspring unwind just after final beat's late window closes
      if (state.mode === "playing" && state.beatPos >= lvl.beatBudget + 0.28) {
        endGame(false, "The chronograph mainspring unwound before all relays were synchronized.");
      }

      // Player movement along Bezier branch
      var pl = state.player;
      if (pl.moving) {
        pl.moveProgress += dt / pl.moveDuration;
        if (pl.moveProgress >= 1) {
          pl.moving = false;
          pl.nodeId = pl.toId;
          var dest = state.nodes[pl.nodeId];
          pl.x = dest.x;
          pl.y = dest.y;
          if (pl.queue.length > 0) {
            var nextHop = pl.queue.shift();
            startHop(nextHop);
          }
        } else {
          var a = state.nodes[pl.fromId];
          var b = state.nodes[pl.toId];
          var edgeInfo = getEdge(pl.fromId, pl.toId);
          var t = pl.moveProgress;
          var ease = 1 - Math.pow(1 - t, 2);
          if (edgeInfo) {
            var cx = edgeInfo.edge.cx;
            var cy = edgeInfo.edge.cy;
            var u = 1 - ease;
            pl.x = u * u * a.x + 2 * u * ease * cx + ease * ease * b.x;
            pl.y = u * u * a.y + 2 * u * ease * cy + ease * ease * b.y;
          } else {
            pl.x = a.x + (b.x - a.x) * ease;
            pl.y = a.y + (b.y - a.y) * ease;
          }
        }
      }
    }

    function onMasterBeat(beatNumber) {
      var lvl = LEVELS[state.levelIndex];
      var measureBeat = getMeasureBeat(beatNumber);

      state.beatPulse = 1;
      state.player.keyAngle += Math.PI * 0.5;
      state.beatsUsed = Math.min(lvl.beatBudget, beatNumber);
      state.beatsLeft = Math.max(0, lvl.beatBudget - beatNumber);

      // Tick down existing EMP locks
      for (var i = 0; i < state.nodes.length; i++) {
        if (state.nodes[i].empLockBeats > 0) {
          state.nodes[i].empLockBeats--;
          if (state.nodes[i].empLockBeats === 0) {
            spawnFloatText(state.nodes[i].x, state.nodes[i].y - 30, "UNLOCKED", "#59d39c");
          }
        }
      }

      // Periodic EMP Pulse (Level 2)
      var empWarn = false;
      if (lvl.empPeriod > 0) {
        state.empBeatsUntil--;
        if (state.empBeatsUntil <= 1) empWarn = true;
        if (state.empBeatsUntil <= 0) {
          state.empBeatsUntil = lvl.empPeriod;
          triggerEmpPulse(lvl.empLockBeats);
        }
      }

      SoundEngine.playTick(measureBeat, empWarn);
      syncHud();
    }

    function triggerEmpPulse(lockBeats) {
      state.empWave = 1;
      SoundEngine.playEmp();

      if (state.lastUsedSwitchId !== null) {
        var target = state.nodes[state.lastUsedSwitchId];
        target.empLockBeats = lockBeats;
        target.shake = 0.25;
        spawnBurst(target.x, target.y, "#9a7bff", 18);
        spawnFloatText(target.x, target.y - 38, "EMP LOCKED (" + lockBeats + " BEATS)", "#cbb8ff");
      } else {
        spawnFloatText(560, 290, "EMP PULSE · NO TARGET", "#9a7bff");
      }
    }

    // =========================================================================
    // Canvas 2D Procedural Rendering
    // =========================================================================
    function render() {
      // Handle crisp HiDPI scaling cleanly
      var dpr = window.devicePixelRatio || 1;
      var targetW = Math.round(LOGICAL_W * dpr);
      var targetH = Math.round(LOGICAL_H * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Screen shake offset
      if (state.screenShake > 0) {
        var mag = state.screenShake * 10;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      drawBackdrop();
      drawChronoAstrolabe();
      drawFoliagePads(true);
      drawBranches();
      drawBonsaiPot();
      drawFoliagePads(false);
      drawPulseBolts();
      drawTerracesAndSwitches();
      drawEmpWave();
      drawPlayerAutomaton();
      drawParticlesAndText();
      drawMasterBeatBar();

      ctx.restore();
    }

    function drawBackdrop() {
      var grad = ctx.createRadialGradient(560, 240, 30, 560, 290, 660);
      grad.addColorStop(0, "#1f2c25");
      grad.addColorStop(0.55, "#141c18");
      grad.addColorStop(1, "#0b100e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle shoji lattice behind bonsai
      ctx.strokeStyle = "rgba(212, 168, 87, 0.045)";
      ctx.lineWidth = 1;
      for (var x = 140; x < LOGICAL_W; x += 140) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 505);
        ctx.stroke();
      }
      for (var y = 85; y < 505; y += 85) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(LOGICAL_W, y);
        ctx.stroke();
      }

      // Floating warm pollen motes
      for (var i = 0; i < state.motes.length; i++) {
        var m = state.motes[i];
        ctx.fillStyle = "rgba(255, 217, 132, " + m.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawChronoAstrolabe() {
      var cx = 560;
      var cy = 265;
      var beatPulse = state.beatPulse;
      var rOuter = 228 + beatPulse * 4;

      ctx.save();
      ctx.translate(cx, cy);

      // Outer brass zodiac / horological ring
      ctx.strokeStyle = "rgba(224, 179, 94, " + (0.14 + beatPulse * 0.14) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating gear ticks
      ctx.save();
      ctx.rotate(state.ambientTime * 0.08);
      ctx.strokeStyle = "rgba(224, 179, 94, 0.18)";
      ctx.lineWidth = 1.5;
      for (var t = 0; t < 48; t++) {
        var ang = (Math.PI * 2 * t) / 48;
        var inner = t % 4 === 0 ? rOuter - 12 : rOuter - 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        ctx.lineTo(Math.cos(ang) * rOuter, Math.sin(ang) * rOuter);
        ctx.stroke();
      }
      ctx.restore();

      // Inner 4-beat sweep hand
      var measurePhase = ((state.beatPos - 1) % 4 + 4) % 4;
      var handAngle = -Math.PI / 2 + (measurePhase / 4) * Math.PI * 2;
      ctx.strokeStyle = "rgba(255, 217, 132, 0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 165, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 217, 132, 0.24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(handAngle) * 165, Math.sin(handAngle) * 165);
      ctx.stroke();

      ctx.restore();
    }

    function drawBonsaiPot() {
      // Table shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(560, 488, 175, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main trunk base from pot into Root Hearth
      ctx.strokeStyle = "#483022";
      ctx.lineCap = "round";
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(552, 446);
      ctx.quadraticCurveTo(542, 418, 560, 392);
      ctx.stroke();

      ctx.strokeStyle = "#6c4b36";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(548, 444);
      ctx.quadraticCurveTo(540, 418, 556, 395);
      ctx.stroke();

      // Moss mound
      ctx.fillStyle = "#265338";
      ctx.beginPath();
      ctx.ellipse(560, 443, 108, 22, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#36734d";
      ctx.beginPath();
      ctx.ellipse(552, 441, 86, 13, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Ceramic Pot Body
      var potGrad = ctx.createLinearGradient(420, 442, 700, 488);
      potGrad.addColorStop(0, "#243138");
      potGrad.addColorStop(0.45, "#364a52");
      potGrad.addColorStop(1, "#1c262b");

      ctx.fillStyle = potGrad;
      ctx.beginPath();
      ctx.moveTo(426, 443);
      ctx.lineTo(694, 443);
      ctx.lineTo(668, 484);
      ctx.lineTo(452, 484);
      ctx.closePath();
      ctx.fill();

      // Pot Rim
      ctx.fillStyle = "#465f68";
      ctx.strokeStyle = "#d4a857";
      ctx.lineWidth = 1.5;
      roundRect(ctx, 418, 437, 284, 11, 5);
      ctx.fill();
      ctx.stroke();

      // Brass plaque on pot
      ctx.fillStyle = "#c89643";
      roundRect(ctx, 526, 453, 68, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#161a17";
      ctx.font = "bold 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("G1428", 560, 463.5);
    }

    function drawFoliagePads(backLayer) {
      var pulse = state.beatPulse * 2.5;
      for (var i = 0; i < state.foliage.length; i++) {
        var f = state.foliage[i];
        var sway = Math.sin(state.ambientTime * 1.15 + f.phase) * 3;
        if (backLayer) {
          ctx.fillStyle = "rgba(22, 54, 37, 0.85)";
          ctx.beginPath();
          ctx.ellipse(f.x + sway, f.y + 6, f.rx + pulse, f.ry + pulse * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(42, 95, 63, 0.52)";
          ctx.beginPath();
          ctx.ellipse(f.x - 10 + sway, f.y - 6, f.rx * 0.72, f.ry * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(77, 143, 98, 0.25)";
          ctx.beginPath();
          ctx.ellipse(f.x + 14 + sway, f.y - 12, f.rx * 0.45, f.ry * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawBranches() {
      for (var i = 0; i < state.edges.length; i++) {
        var e = state.edges[i];
        var a = state.nodes[e.a];
        var b = state.nodes[e.b];
        var bothSynced = a.charges >= a.required && b.charges >= b.required;

        // Outer wood shadow
        ctx.lineCap = "round";
        ctx.strokeStyle = e.blocked ? "#2b1d1b" : "#3a271c";
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(e.cx, e.cy, b.x, b.y);
        ctx.stroke();

        // Inner bark
        ctx.strokeStyle = e.blocked ? "#492c29" : "#684834";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(e.cx, e.cy, b.x, b.y);
        ctx.stroke();

        // Glowing resonance filament along unblocked branches
        if (!e.blocked) {
          ctx.strokeStyle = bothSynced
            ? "rgba(89, 211, 156, 0.85)"
            : "rgba(224, 179, 94, 0.35)";
          ctx.lineWidth = bothSynced ? 3 : 1.6;
          if (!bothSynced) ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(e.cx, e.cy, b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          // Draw Branch-Knot Obstacle at midpoint of quadratic Bezier
          var kx = 0.25 * a.x + 0.5 * e.cx + 0.25 * b.x;
          var ky = 0.25 * a.y + 0.5 * e.cy + 0.25 * b.y;
          drawBranchKnot(kx, ky, e.flash, state.hoverEdgeIdx === i);
        }
      }
    }

    function drawBranchKnot(x, y, flash, hovered) {
      ctx.save();
      ctx.translate(x, y);
      var scale = 1 + flash * 0.25 + (hovered ? 0.08 : 0);
      ctx.scale(scale, scale);

      // Gnarled burl coils
      ctx.fillStyle = flash > 0.1 ? "#7a2c2c" : "#33201c";
      ctx.strokeStyle = flash > 0.1 || hovered ? "#ff8a8a" : "#c75858";
      ctx.lineWidth = 2.2;

      for (var k = 0; k < 6; k++) {
        var ang = (Math.PI * 2 * k) / 6 + 0.3;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 9, Math.sin(ang) * 7, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Center clasp & X barrier
      ctx.fillStyle = "#1c1312";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#ff7878";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-5, -5);
      ctx.lineTo(5, 5);
      ctx.moveTo(5, -5);
      ctx.lineTo(-5, 5);
      ctx.stroke();

      if (hovered) {
        ctx.fillStyle = "rgba(20, 14, 14, 0.9)";
        roundRect(ctx, -56, -34, 112, 18, 5);
        ctx.fill();
        ctx.fillStyle = "#ffb4b4";
        ctx.font = "bold 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("KNOT BLOCKED", 0, -25);
      }
      ctx.restore();
    }

    function drawTerracesAndSwitches() {
      var lvl = LEVELS[state.levelIndex];
      var currBeat = getMeasureBeat(Math.round(state.beatPos));
      var exactBeatFrac = ((state.beatPos % 1) + 1) % 1;
      var activeNodeId = state.player.moving ? state.player.toId : state.player.nodeId;

      for (var i = 0; i < state.nodes.length; i++) {
        var n = state.nodes[i];
        var phaseInfo = PHASES[n.phase];
        var isComplete = n.charges >= n.required;
        var isLocked = n.empLockBeats > 0;
        var isPlayerHere = activeNodeId === n.id;
        var isHovered = state.hoverNodeId === n.id;
        var isPhaseHot = isPhaseValid(n.phase, currBeat);

        var sx = n.x + (n.shake > 0 ? (Math.random() - 0.5) * 6 : 0);
        var sy = n.y + (n.shake > 0 ? (Math.random() - 0.5) * 4 : 0);

        ctx.save();
        ctx.translate(sx, sy);

        // Isometric bonsai wooden terrace pad
        ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
        ctx.beginPath();
        ctx.ellipse(0, 12, 42, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isPlayerHere ? "#4f3b2a" : "#3b2c20";
        ctx.strokeStyle = isComplete
          ? "#59d39c"
          : isHovered
            ? "#ffd984"
            : "rgba(212, 168, 87, 0.55)";
        ctx.lineWidth = isHovered || isPlayerHere ? 2.4 : 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 6, 40, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Receptive phase halo pulsing on valid beats
        if (!isComplete && !isLocked && isPhaseHot && state.beatPulse > 0.05) {
          ctx.strokeStyle = phaseInfo.color;
          ctx.globalAlpha = state.beatPulse * 0.7;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, -6, 26 + (1 - state.beatPulse) * 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // On-terrace shrinking beat guide ring for the player's current terrace
        if (isPlayerHere && state.mode === "playing" && !isComplete) {
          var distToBeat = 1 - exactBeatFrac; // shrinks from 1 -> 0 as beat approaches
          var ringRadius = 25 + distToBeat * 28;
          var inWindow = Math.abs(state.beatPos - Math.round(state.beatPos)) * (60 / lvl.bpm) * 1000 <= lvl.goodMs;
          ctx.strokeStyle = isLocked
            ? "#9a7bff"
            : inWindow && isPhaseHot
              ? "#ffd984"
              : isPhaseHot
                ? phaseInfo.color
                : "rgba(255, 255, 255, 0.25)";
          ctx.lineWidth = inWindow && isPhaseHot ? 3 : 1.6;
          ctx.beginPath();
          ctx.arc(0, -6, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Brass Relay Switch Dial
        var dialR = 22;
        ctx.fillStyle = isComplete ? "#1a3b2c" : isLocked ? "#22193c" : "#1a221f";
        ctx.strokeStyle = isComplete
          ? "#59d39c"
          : isLocked
            ? "#9a7bff"
            : phaseInfo.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -6, dialR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Charge arc (especially visible in Level 2 1/2 -> 2/2)
        if (n.charges > 0 && !isComplete) {
          ctx.strokeStyle = "#ffd984";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, -6, dialR + 4, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * n.charges) / n.required);
          ctx.stroke();
        }

        // 4 Beat-Phase Pips around the switch dial
        for (var p = 1; p <= 4; p++) {
          var ang = -Math.PI / 2 + ((p - 1) * Math.PI) / 2;
          var px = Math.cos(ang) * 13;
          var py = -6 + Math.sin(ang) * 13;
          var valid = isPhaseValid(n.phase, p);
          var activeNow = valid && p === currBeat && state.beatPulse > 0.1;

          ctx.fillStyle = isComplete
            ? "#59d39c"
            : valid
              ? (activeNow ? "#ffffff" : phaseInfo.color)
              : "rgba(255, 255, 255, 0.12)";
          ctx.beginPath();
          ctx.arc(px, py, activeNow ? 4 : 2.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Center jewel / icon
        ctx.fillStyle = isComplete
          ? "#7ff0bc"
          : isLocked
            ? "#cbb8ff"
            : phaseInfo.color;
        ctx.beginPath();
        ctx.arc(0, -6, isComplete ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();

        // EMP Lock Cage & Countdown
        if (isLocked) {
          ctx.strokeStyle = "#cbb8ff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-14, -20);
          ctx.lineTo(14, 8);
          ctx.moveTo(14, -20);
          ctx.lineTo(-14, 8);
          ctx.stroke();

          ctx.fillStyle = "rgba(31, 20, 58, 0.92)";
          ctx.strokeStyle = "#9a7bff";
          ctx.lineWidth = 1.4;
          roundRect(ctx, -34, -44, 68, 17, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#e4d7ff";
          ctx.font = "bold 10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("LOCKED " + n.empLockBeats, 0, -35.5);
        }

        // Terrace Label & Phase Badge below pad
        ctx.fillStyle = "rgba(13, 18, 16, 0.86)";
        roundRect(ctx, -50, 22, 100, 20, 6);
        ctx.fill();

        ctx.font = "600 10px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isComplete ? "#8bf2c1" : phaseInfo.color;
        var badgeStr = isComplete
          ? "✓ SYNCED"
          : phaseInfo.shortLabel + (n.required > 1 ? " · " + n.charges + "/" + n.required : "");
        ctx.fillText(badgeStr, 0, 32);

        ctx.restore();
      }
    }

    function drawEmpWave() {
      if (state.empWave <= 0) return;
      var r = (1 - state.empWave) * 460 + 30;
      ctx.save();
      ctx.strokeStyle = "rgba(154, 123, 255, " + state.empWave * 0.85 + ")";
      ctx.lineWidth = 5 * state.empWave + 1;
      ctx.beginPath();
      ctx.arc(560, 290, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function drawPlayerAutomaton() {
      var p = state.player;
      ctx.save();
      ctx.translate(p.x, p.y - 16);

      // Subtle hover bob
      var bob = Math.sin(state.ambientTime * 4) * 1.5;
      ctx.translate(0, bob);

      // Automaton shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 18, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brass legs
      ctx.strokeStyle = "#c89643";
      ctx.lineWidth = 2;
      for (var s = -1; s <= 1; s += 2) {
        for (var l = -1; l <= 1; l++) {
          ctx.beginPath();
          ctx.moveTo(s * 7, l * 4);
          ctx.lineTo(s * 14, l * 6 + 4);
          ctx.stroke();
        }
      }

      // Winding key on top
      ctx.save();
      ctx.translate(0, -13);
      ctx.rotate(p.keyAngle);
      ctx.strokeStyle = "#ffd984";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-6, 0, 2.5, 0, Math.PI * 2);
      ctx.arc(6, 0, 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Brass carapace body
      var bodyGrad = ctx.createRadialGradient(-3, -4, 2, 0, 0, 14);
      bodyGrad.addColorStop(0, "#ffe49e");
      bodyGrad.addColorStop(0.65, "#c9923b");
      bodyGrad.addColorStop(1, "#704d19");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#fff1c7";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing jade-amber core eye
      ctx.fillStyle = "#59d39c";
      ctx.beginPath();
      ctx.arc(0, -2, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawPulseBolts() {
      for (var i = 0; i < state.pulseBolts.length; i++) {
        var pb = state.pulseBolts[i];
        var x = pb.fromX + (pb.toX - pb.fromX) * pb.t;
        var y = pb.fromY + (pb.toY - pb.fromY) * pb.t;
        ctx.fillStyle = pb.color;
        ctx.beginPath();
        ctx.arc(x, y, 5 * (1 - pb.t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawParticlesAndText() {
      for (var i = 0; i < state.particles.length; i++) {
        var pt = state.particles[i];
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (var j = 0; j < state.floatTexts.length; j++) {
        var ft = state.floatTexts[j];
        ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
        ctx.font = "bold 13px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillStyle = "#0b100e";
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;
    }

    function drawMasterBeatBar() {
      var trayX = 120;
      var trayY = 516;
      var trayW = 880;
      var trayH = 88;
      var cx = 560;
      var cy = 562;

      // Tray card
      ctx.fillStyle = "rgba(15, 21, 18, 0.92)";
      ctx.strokeStyle = "rgba(212, 168, 87, 0.45)";
      ctx.lineWidth = 1.6;
      roundRect(ctx, trayX, trayY, trayW, trayH, 12);
      ctx.fill();
      ctx.stroke();

      // 4-Beat Measure Pips at top of tray
      var currMeasureBeat = getMeasureBeat(Math.round(state.beatPos));
      var pipStartX = cx - 90;
      for (var b = 1; b <= 4; b++) {
        var px = pipStartX + (b - 1) * 60;
        var py = trayY + 18;
        var active = b === currMeasureBeat;
        var isOdd = b === 1 || b === 3;
        ctx.fillStyle = active
          ? (isOdd ? "#f3a847" : "#57d7df")
          : "rgba(255, 255, 255, 0.12)";
        ctx.beginPath();
        ctx.arc(px, py, active ? 7.5 : 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = active ? "#121614" : "#8fa194";
        ctx.font = "bold 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(b), px, py + 0.5);
      }

      // Left/Right rail lines converging into Strike Lens
      var railLeft = trayX + 34;
      var railRight = trayX + trayW - 34;
      var halfSpan = cx - railLeft - 28;

      ctx.strokeStyle = "rgba(224, 179, 94, 0.24)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(railLeft, cy + 8);
      ctx.lineTo(railRight, cy + 8);
      ctx.stroke();

      // Incoming Beat Bars (3 upcoming beats gliding smoothly inward from both sides)
      var frac = ((state.beatPos % 1) + 1) % 1;
      for (var step = 0; step < 3; step++) {
        var distNorm = (step + (1 - frac)) / 3; // 0 = center, 1 = outer edge
        if (distNorm < 0 || distNorm > 1) continue;
        var offset = distNorm * halfSpan;
        var alpha = 1 - distNorm * 0.72;
        var upcomingBeat = getMeasureBeat(Math.floor(state.beatPos) + step + 1);
        var col = upcomingBeat % 2 === 1 ? "243, 168, 71" : "87, 215, 223";

        ctx.fillStyle = "rgba(" + col + ", " + alpha.toFixed(2) + ")";
        roundRect(ctx, cx - 28 - offset - 3, cy - 3, 6, 22, 3);
        ctx.fill();
        roundRect(ctx, cx + 28 + offset - 3, cy - 3, 6, 22, 3);
        ctx.fill();
      }

      // Center Strike Lens (also clickable!)
      var lensR = 23 + state.beatPulse * 4;
      ctx.fillStyle = state.hoverStrikeLens ? "rgba(224, 179, 94, 0.25)" : "rgba(24, 34, 29, 0.96)";
      ctx.strokeStyle = state.beatPulse > 0.35 ? "#ffd984" : "#d4a857";
      ctx.lineWidth = state.hoverStrikeLens ? 3 : 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy + 8, lensR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Timing Offset Calibration Marker inside Strike Lens
      if (state.lastTimingTimer > 0 && state.lastTimingDelta !== null) {
        var tickX = cx + state.lastTimingDelta * 16;
        ctx.strokeStyle = state.lastTimingColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tickX, cy - 4);
        ctx.lineTo(tickX, cy + 20);
        ctx.stroke();
      }

      ctx.fillStyle = "#eef3ea";
      ctx.font = "bold 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("STRIKE", cx, cy + 8);

      // Left readout: Current Node Phase & Prompt
      var activeId = state.player.moving ? state.player.toId : state.player.nodeId;
      var activeNode = state.nodes[activeId];
      var pInfo = PHASES[activeNode.phase];
      ctx.textAlign = "left";
      ctx.fillStyle = "#9eb0a2";
      ctx.font = "600 11px 'Segoe UI', sans-serif";
      ctx.fillText("CURRENT TERRACE:", trayX + 20, trayY + 24);
      ctx.fillStyle = pInfo.color;
      ctx.font = "bold 13px 'Segoe UI', sans-serif";
      ctx.fillText(
        activeNode.name + " (" + pInfo.label + " " + pInfo.shortLabel + ")",
        trayX + 20,
        trayY + 42
      );

      // Right readout: Last Timing Feedback & Combo
      ctx.textAlign = "right";
      if (state.lastTimingTimer > 0 && state.lastTimingLabel) {
        ctx.fillStyle = state.lastTimingColor;
        ctx.font = "bold 14px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillText(state.lastTimingLabel, trayX + trayW - 20, trayY + 28);
      } else {
        ctx.fillStyle = "#9eb0a2";
        ctx.font = "600 11px 'Segoe UI', sans-serif";
        ctx.fillText("SPACE / CLICK NODE ON BEAT", trayX + trayW - 20, trayY + 28);
      }
      ctx.fillStyle = state.combo > 1 ? "#ffd984" : "#9eb0a2";
      ctx.font = "bold 12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText("COMBO x" + state.combo, trayX + trayW - 20, trayY + 46);
    }

    function roundRect(context, x, y, w, h, r) {
      context.beginPath();
      context.moveTo(x + r, y);
      context.lineTo(x + w - r, y);
      context.quadraticCurveTo(x + w, y, x + w, y + r);
      context.lineTo(x + w, y + h - r);
      context.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      context.lineTo(x + r, y + h);
      context.quadraticCurveTo(x, y + h, x, y + h - r);
      context.lineTo(x, y + r);
      context.quadraticCurveTo(x, y, x + r, y);
      context.closePath();
    }

    // =========================================================================
    // Input Handling (Keyboard + Mouse)
    // =========================================================================
    function getCanvasCoords(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      // Account for object-fit: contain letterboxing
      var scale = Math.min(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
      var drawW = LOGICAL_W * scale;
      var drawH = LOGICAL_H * scale;
      var offsetX = (rect.width - drawW) * 0.5;
      var offsetY = (rect.height - drawH) * 0.5;
      return {
        x: (clientX - rect.left - offsetX) / scale,
        y: (clientY - rect.top - offsetY) / scale
      };
    }

    function hitTest(pos) {
      state.hoverNodeId = null;
      state.hoverEdgeIdx = null;
      state.hoverStrikeLens = false;

      // Strike lens at (560, 570)
      if (Math.hypot(pos.x - 560, pos.y - 570) <= 30) {
        state.hoverStrikeLens = true;
        return;
      }

      // Terraces
      for (var i = 0; i < state.nodes.length; i++) {
        var n = state.nodes[i];
        if (Math.hypot(pos.x - n.x, pos.y - n.y) <= 42) {
          state.hoverNodeId = n.id;
          return;
        }
      }

      // Branch-knot obstacles
      for (var e = 0; e < state.edges.length; e++) {
        var edge = state.edges[e];
        if (!edge.blocked) continue;
        var a = state.nodes[edge.a];
        var b = state.nodes[edge.b];
        var kx = 0.25 * a.x + 0.5 * edge.cx + 0.25 * b.x;
        var ky = 0.25 * a.y + 0.5 * edge.cy + 0.25 * b.y;
        if (Math.hypot(pos.x - kx, pos.y - ky) <= 24) {
          state.hoverEdgeIdx = e;
          return;
        }
      }
    }

    canvas.addEventListener("mousemove", function (evt) {
      var pos = getCanvasCoords(evt.clientX, evt.clientY);
      hitTest(pos);
    });

    canvas.addEventListener("mousedown", function (evt) {
      if (evt.button !== 0) return;
      SoundEngine.ensureContext();
      var pos = getCanvasCoords(evt.clientX, evt.clientY);
      hitTest(pos);

      if (state.mode !== "playing" || state.paused) return;

      if (state.hoverStrikeLens) {
        attemptStrike();
        return;
      }

      if (state.hoverEdgeIdx !== null) {
        var blockedEdge = state.edges[state.hoverEdgeIdx];
        blockedEdge.flash = 1;
        SoundEngine.playMiss();
        var a = state.nodes[blockedEdge.a];
        var b = state.nodes[blockedEdge.b];
        spawnFloatText(
          0.25 * a.x + 0.5 * blockedEdge.cx + 0.25 * b.x,
          0.25 * a.y + 0.5 * blockedEdge.cy + 0.25 * b.y - 14,
          "BRANCH KNOT · PATH BLOCKED",
          "#f06a6a"
        );
        return;
      }

      if (state.hoverNodeId !== null) {
        var activeId = state.player.moving ? state.player.toId : state.player.nodeId;
        if (state.hoverNodeId === activeId) {
          attemptStrike();
        } else {
          queueMoveTo(state.hoverNodeId);
        }
      }
    });

    window.addEventListener("keydown", function (evt) {
      var key = evt.key;
      var lower = key.toLowerCase();

      if (key === " " || key === "Enter") {
        if (overlayLevels.classList.contains("visible")) {
          return;
        }
        if (overlayBriefing.classList.contains("visible")) {
          evt.preventDefault();
          closeBriefingAndPlay();
          return;
        }
        if (state.mode === "playing" && !state.paused) {
          evt.preventDefault();
          attemptStrike();
          return;
        }
        if (state.mode === "won" && state.levelIndex < LEVELS.length - 1 && key === "Enter") {
          evt.preventDefault();
          loadLevel(state.levelIndex + 1, true);
          return;
        }
      }

      if (lower === "r") {
        evt.preventDefault();
        loadLevel(state.levelIndex, false);
        return;
      }

      if (lower === "l") {
        evt.preventDefault();
        if (overlayLevels.classList.contains("visible")) {
          closeLevelSelect(true);
        } else {
          openLevelSelect();
        }
        return;
      }

      if (lower === "m") {
        toggleMute();
        return;
      }

      if (key === "?" || key === "Escape") {
        if (overlayLevels.classList.contains("visible")) {
          closeLevelSelect(true);
          return;
        }
        if (overlayBriefing.classList.contains("visible")) {
          closeBriefingAndPlay();
        } else if (state.mode === "playing") {
          openBriefing(true);
        }
        return;
      }

      if (state.mode !== "playing" || state.paused) return;

      if (lower === "w" || key === "ArrowUp") {
        evt.preventDefault();
        moveByDirection(0, -1);
      } else if (lower === "s" || key === "ArrowDown") {
        evt.preventDefault();
        moveByDirection(0, 1);
      } else if (lower === "a" || key === "ArrowLeft") {
        evt.preventDefault();
        moveByDirection(-1, 0);
      } else if (lower === "d" || key === "ArrowRight") {
        evt.preventDefault();
        moveByDirection(1, 0);
      }
    });

    // HUD Button Wiring
    function toggleMute() {
      SoundEngine.muted = !SoundEngine.muted;
      btnMute.textContent = SoundEngine.muted ? "🔇" : "🔊";
    }

    btnLevels.addEventListener("click", function () {
      if (overlayLevels.classList.contains("visible")) {
        closeLevelSelect(true);
      } else {
        openLevelSelect();
      }
    });
    btnLevelsClose.addEventListener("click", function () {
      closeLevelSelect(true);
    });
    btnOpenLevelsFromBriefing.addEventListener("click", openLevelSelect);
    btnOpenLevelsFromResult.addEventListener("click", openLevelSelect);

    btnRestart.addEventListener("click", function () {
      loadLevel(state.levelIndex, false);
    });
    btnHelp.addEventListener("click", function () {
      if (overlayBriefing.classList.contains("visible")) {
        closeBriefingAndPlay();
      } else {
        openBriefing(state.mode === "playing");
      }
    });
    btnMute.addEventListener("click", toggleMute);
    btnStart.addEventListener("click", closeBriefingAndPlay);
    btnResume.addEventListener("click", closeBriefingAndPlay);
    btnNextLevel.addEventListener("click", function () {
      if (state.levelIndex < LEVELS.length - 1) {
        loadLevel(state.levelIndex + 1, true);
      }
    });
    btnRetry.addEventListener("click", function () {
      loadLevel(state.levelIndex, false);
    });

    // =========================================================================
    // Main Loop
    // =========================================================================
    var lastTime = performance.now();
    function frame(now) {
      var dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      update(dt);
      render();
      requestAnimationFrame(frame);
    }

    initMotes();
    loadProgress();
    loadLevel(0, true);
    requestAnimationFrame(frame);
  })();

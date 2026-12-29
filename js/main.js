import { BonsaiTree } from "./bonsai.js";
import { ChronographState } from "./chronograph.js";
import { sound } from "./audio.js";

const canvas = document.getElementById("bonsai-canvas");
const ctx = canvas.getContext("2d");

const tree = new BonsaiTree();
const state = new ChronographState();

// UI Elements
const elYear = document.getElementById("year-val");
const elDay = document.getElementById("day-val");
const elSeason = document.getElementById("season-badge");
const elDialHand = document.getElementById("dial-hand");
const elHydrationPct = document.getElementById("hydration-pct");
const elHydrationBar = document.getElementById("hydration-bar");
const elNutrientsPct = document.getElementById("nutrients-pct");
const elNutrientsBar = document.getElementById("nutrients-bar");
const elHarmonyVal = document.getElementById("harmony-val");
const elHarmonyBar = document.getElementById("harmony-bar");
const elSyncVal = document.getElementById("sync-val");
const elSyncBar = document.getElementById("sync-bar");
const elHudLevel = document.getElementById("hud-level");
const elHudScore = document.getElementById("hud-score");
const elHudTimer = document.getElementById("hud-timer");
const elToast = document.getElementById("toast");
const elTutorialBanner = document.getElementById("tutorial-banner");
const modalVictory = document.getElementById("modal-victory");
const btnVictoryNext = document.getElementById("btn-victory-next");
const btnVictoryReplay = document.getElementById("btn-victory-replay");
const btnVictoryMenu = document.getElementById("btn-victory-menu");
const modalPause = document.getElementById("modal-pause");
const btnPause = document.getElementById("btn-pause");
const btnPauseResume = document.getElementById("btn-pause-resume");
const btnPauseRestart = document.getElementById("btn-pause-restart");
const btnPauseMenu = document.getElementById("btn-pause-menu");
const modalGameover = document.getElementById("modal-gameover");
const btnGameoverRetry = document.getElementById("btn-gameover-retry");
const btnGameoverMenu = document.getElementById("btn-gameover-menu");

let isPaused = false;

let syncCount = 0;
let syncGoal = 5;
let score = 0;
let currentLevelName = "Free Play";
let isBeginnerMode = false;
let isModerateMode = false;
let isHardMode = false;
let isExpertMode = false;
let isFinalMode = false;
let tutorialStep = 0;
let challengeTimeLeft = 0;
let empCooldown = 0;

const btnWater = document.getElementById("btn-water");
const btnPrune = document.getElementById("btn-prune");
const btnFertilize = document.getElementById("btn-fertilize");
const btnSound = document.getElementById("btn-sound");
const btnReset = document.getElementById("btn-reset");
const btnMenu = document.getElementById("btn-menu");
const pillRelayA = document.getElementById("pill-relay-a");
const pillRelayB = document.getElementById("pill-relay-b");
const speedButtons = document.querySelectorAll(".speed-btn");

// Main Menu & Modals
const mainMenu = document.getElementById("main-menu");
const menuStart = document.getElementById("menu-start");
const menuLevels = document.getElementById("menu-levels");
const menuInstructions = document.getElementById("menu-instructions");
const menuSettings = document.getElementById("menu-settings");
const settingSound = document.getElementById("setting-sound");
const settingMusic = document.getElementById("setting-music");
const settingAmbience = document.getElementById("setting-ambience");
const settingSpeed = document.getElementById("setting-speed");
const levelCards = document.querySelectorAll(".level-card");
const modalCloses = document.querySelectorAll(".modal-close");

function openModal(id) {
  document.getElementById(id)?.classList.remove("hidden");
}

function closeAllModals() {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
}

function updateTutorialBanner() {
  if (!isBeginnerMode && !isModerateMode && !isHardMode && !isExpertMode && !isFinalMode) {
    elTutorialBanner.classList.add("hidden");
    return;
  }
  elTutorialBanner.classList.remove("hidden");
  if (isFinalMode) {
    const lockMsg = tree.relays.B.locked ? "Relay B LOCKED (3 syncs on A)" : "Relay B Unlocked!";
    elTutorialBanner.textContent = `FINAL CHALLENGE: ${Math.ceil(challengeTimeLeft)}s | ${syncCount}/${syncGoal} | ${lockMsg}`;
    return;
  }
  if (isExpertMode) {
    const lockMsg = tree.relays.B.locked ? "Relay B LOCKED (2 syncs on A to unlock)" : "Relay B Unlocked!";
    elTutorialBanner.textContent = `Ancient Knot: ${Math.ceil(challengeTimeLeft)}s | ${syncCount}/${syncGoal} | ${lockMsg}`;
    return;
  }
  if (isHardMode) {
    elTutorialBanner.textContent = `EMP Storm: ${Math.ceil(challengeTimeLeft)}s left | Syncs: ${syncCount}/${syncGoal} (Keep both relays active for Hidden Path!)`;
    return;
  }
  if (isModerateMode) {
    elTutorialBanner.textContent = `Crystal Canyon: Direct routes blocked! Sync alternate split paths (${syncCount}/${syncGoal}).`;
    return;
  }
  if (tutorialStep === 0) {
    elTutorialBanner.textContent = "Step 1: Click Relay A (or press 1 then Space) to toggle it.";
  } else if (tutorialStep === 1) {
    elTutorialBanner.textContent = "Step 2: Toggle Relay B when the Master Beat ring turns green!";
  } else {
    elTutorialBanner.textContent = `Step 3: Land ${syncGoal - syncCount} more Beat Sync(s) to win!`;
  }
}

function startGame(startDays = 0, mode = "normal") {
  tree.reset();
  state.reset();
  state.totalDays = startDays;
  isBeginnerMode = mode === "beginner";
  isModerateMode = mode === "moderate";
  isHardMode = mode === "hard";
  isExpertMode = mode === "expert";
  isFinalMode = mode === "final";
  tree.crystalsEnabled = isModerateMode || isHardMode || isExpertMode || isFinalMode;
  tree.knotsEnabled = isExpertMode || isFinalMode;
  tree.tightTiming = isExpertMode || isFinalMode;
  tree.relays.B.locked = isExpertMode || isFinalMode;
  if (isExpertMode || isFinalMode) tree.relays.B.active = false;
  tutorialStep = 0;
  syncCount = 0;
  score = 0;
  currentLevelName = isBeginnerMode
    ? "Beginner Tutorial"
    : isModerateMode
      ? "Crystal Canyon"
      : isHardMode
        ? "EMP Storm"
        : isExpertMode
          ? "Ancient Knot"
          : isFinalMode
            ? "Chrono Mastery"
            : "Free Play";
  syncGoal = isBeginnerMode ? 3 : isModerateMode ? 6 : isHardMode ? 8 : isExpertMode ? 10 : isFinalMode ? 12 : 5;
  challengeTimeLeft = isHardMode ? 45 : isExpertMode ? 60 : isFinalMode ? 75 : 0;
  empCooldown = isHardMode ? 12 : isFinalMode ? 9 : 0;
  const defaultSpeed = Number(settingSpeed.value) || 1;
  state.speed = defaultSpeed;
  speedButtons.forEach((b) => b.classList.toggle("active", Number(b.dataset.speed) === defaultSpeed));
  closeAllModals();
  isPaused = false;
  modalVictory.classList.add("hidden");
  modalPause.classList.add("hidden");
  modalGameover.classList.add("hidden");
  mainMenu.classList.add("hidden");
  updateTutorialBanner();
  updateHUD();
}

menuStart.addEventListener("click", () => startGame(0));
menuLevels.addEventListener("click", () => openModal("modal-levels"));
menuInstructions.addEventListener("click", () => openModal("modal-instructions"));
menuSettings.addEventListener("click", () => openModal("modal-settings"));

modalCloses.forEach((btn) => {
  btn.addEventListener("click", () => closeAllModals());
});

levelCards.forEach((card) => {
  card.addEventListener("click", () => {
    const days = Number(card.dataset.days) || 0;
    const mode = card.dataset.level || "normal";
    startGame(days, mode);
    showToast(`Started: ${card.querySelector("strong").textContent}`);
  });
});

const LEVEL_ORDER = [
  { mode: "beginner", days: 0 },
  { mode: "moderate", days: 30 },
  { mode: "hard", days: 60 },
  { mode: "expert", days: 90 },
  { mode: "final", days: 120 },
];

function getCurrentMode() {
  return isBeginnerMode ? "beginner" : isModerateMode ? "moderate" : isHardMode ? "hard" : isExpertMode ? "expert" : isFinalMode ? "final" : "normal";
}

function restartCurrentLevel() {
  const mode = getCurrentMode();
  const entry = LEVEL_ORDER.find((l) => l.mode === mode);
  startGame(entry ? entry.days : 0, mode);
}

btnVictoryNext.addEventListener("click", () => {
  const idx = LEVEL_ORDER.findIndex((l) => l.mode === getCurrentMode());
  if (idx >= 0 && idx + 1 < LEVEL_ORDER.length) {
    const next = LEVEL_ORDER[idx + 1];
    startGame(next.days, next.mode);
  }
});

btnVictoryReplay.addEventListener("click", restartCurrentLevel);
btnVictoryMenu.addEventListener("click", () => {
  modalVictory.classList.add("hidden");
  mainMenu.classList.remove("hidden");
});

btnPause.addEventListener("click", () => {
  isPaused = true;
  modalPause.classList.remove("hidden");
});
btnPauseResume.addEventListener("click", () => {
  isPaused = false;
  modalPause.classList.add("hidden");
});
btnPauseRestart.addEventListener("click", restartCurrentLevel);
btnPauseMenu.addEventListener("click", () => {
  isPaused = false;
  modalPause.classList.add("hidden");
  mainMenu.classList.remove("hidden");
});

btnGameoverRetry.addEventListener("click", restartCurrentLevel);
btnGameoverMenu.addEventListener("click", () => {
  modalGameover.classList.add("hidden");
  mainMenu.classList.remove("hidden");
});

settingSound.addEventListener("change", () => {
  if (sound.enabled !== settingSound.checked) {
    const enabled = sound.toggle();
    btnSound.textContent = enabled ? "🔊" : "🔇";
    btnSound.setAttribute("aria-pressed", String(enabled));
  }
});

settingMusic?.addEventListener("change", () => sound.setMusic(settingMusic.checked));
settingAmbience?.addEventListener("change", () => sound.setAmbience(settingAmbience.checked));

btnMenu.addEventListener("click", () => {
  mainMenu.classList.remove("hidden");
});

let toastTimer = null;
function showToast(msg) {
  elToast.textContent = msg;
  elToast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.remove("visible"), 2000);
}

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function updateHUD() {
  elYear.textContent = state.year;
  elDay.textContent = state.dayOfYear;
  elSeason.textContent = state.season;
  elDialHand.style.transform = `translateX(-50%) rotate(${state.dialAngleDeg}deg)`;

  const hyd = Math.round(state.hydration);
  const nut = Math.round(state.nutrients);
  const har = Math.round(state.harmony);

  elHydrationPct.textContent = `${hyd}%`;
  elHydrationBar.style.width = `${hyd}%`;

  elNutrientsPct.textContent = `${nut}%`;
  elNutrientsBar.style.width = `${nut}%`;

  elHarmonyVal.textContent = har;
  elHarmonyBar.style.width = `${Math.min(100, har)}%`;

  if (pillRelayA) {
    pillRelayA.classList.toggle("active", tree.relays.A.active);
    pillRelayA.querySelector(".relay-state").textContent = tree.relays.A.active ? "ACTIVE" : "INACTIVE";
  }
  if (pillRelayB) {
    pillRelayB.classList.toggle("active", tree.relays.B.active);
    pillRelayB.querySelector(".relay-state").textContent = tree.relays.B.active ? "ACTIVE" : "INACTIVE";
  }

  if (elSyncVal && elSyncBar) {
    elSyncVal.textContent = `${syncCount} / ${syncGoal}`;
    elSyncBar.style.width = `${Math.min(100, (syncCount / syncGoal) * 100)}%`;
  }
  if (elHudLevel) elHudLevel.textContent = currentLevelName;
  if (elHudScore) elHudScore.textContent = score;
  if (elHudTimer) {
    elHudTimer.textContent = isHardMode || isExpertMode || isFinalMode ? `${Math.max(0, Math.ceil(challengeTimeLeft))}s` : "∞";
  }
}

function handleRelaySync(relayKey) {
  const active = tree.toggleRelay(relayKey);
  if (active === "locked") {
    sound.playTone(200, 0.15, "sawtooth", 0.06);
    showToast("🔒 Relay B is locked! Land 2 Beat Syncs on Relay A first.");
    return;
  }
  const inWindow = tree.isBeatInWindow(state.totalDays);

  if (isBeginnerMode) {
    if (tutorialStep === 0 && relayKey === "A") tutorialStep = 1;
    else if (tutorialStep === 1 && relayKey === "B") tutorialStep = 2;
  }

  if (inWindow) {
    syncCount += 1;
    score += 100;
    const unlockReq = isFinalMode ? 3 : 2;
    if ((isExpertMode || isFinalMode) && tree.relays.B.locked && syncCount >= unlockReq) {
      tree.relays.B.locked = false;
      tree.relays.B.active = true;
      showToast("🔓 Relay B Unlocked!");
    }
    state.harmony = Math.min(100, state.harmony + 5);
    sound.playSyncSuccess();
    if (syncCount >= syncGoal) {
      if (isBeginnerMode || isModerateMode || isHardMode || isExpertMode || isFinalMode) {
        const vTitle = document.getElementById("victory-title");
        const vMsg = document.getElementById("victory-msg");
        if (isFinalMode) {
          vTitle.textContent = "🏆 CHRONO MASTER! 🏆";
          vMsg.textContent = `You conquered all EMPs, crystals, knots, and relays with ${Math.round(state.harmony)} Harmony!`;
          sound.playFertilize();
        } else {
          vTitle.textContent = "Resonance Achieved!";
          vMsg.textContent = "You harmonized the relays with the Master Beat.";
        }
        if (btnVictoryNext) {
          btnVictoryNext.style.display = isFinalMode ? "none" : "inline-flex";
        }
        modalVictory.classList.remove("hidden");
      } else {
        syncCount = 0;
        showToast(`Resonance Complete! Relay ${relayKey} ${active ? "Activated" : "Deactivated"} (+5 Harmony)`);
      }
    } else {
      showToast(`Perfect Beat Sync! (${syncCount}/${syncGoal})`);
    }
  } else {
    sound.playRelayToggle(active);
    showToast(`Relay ${relayKey} ${active ? "Activated" : "Deactivated"} (Off-beat)`);
  }
  updateTutorialBanner();
  updateHUD();
}

// Tool & Button Handlers
btnWater.addEventListener("click", () => {
  state.hydration = Math.min(100, state.hydration + 25);
  sound.playWater();
  showToast("Watered the bonsai");
  updateHUD();
});

btnFertilize.addEventListener("click", () => {
  state.nutrients = Math.min(100, state.nutrients + 30);
  sound.playFertilize();
  showToast("Added organic nutrients");
  updateHUD();
});

btnPrune.addEventListener("click", () => {
  const isPruning = state.activeTool === "prune";
  state.activeTool = isPruning ? null : "prune";
  btnPrune.classList.toggle("active", !isPruning);
  canvas.classList.toggle("prune-cursor", !isPruning);
  if (!isPruning) {
    showToast("Click a branch to prune");
  }
});

canvas.addEventListener("mousemove", (e) => {
  if (state.activeTool === "prune") return;
  const rect = canvas.getBoundingClientRect();
  const hit = tree.getRelayAt(e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
  canvas.style.cursor = hit ? "pointer" : "default";
});

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  // Check relay switch interaction first
  const relayKey = tree.getRelayAt(x, y, rect.width, rect.height);
  if (relayKey) {
    handleRelaySync(relayKey);
    return;
  }

  if (state.activeTool !== "prune") return;
  const potX = rect.width / 2;
  const potY = rect.height * 0.78 - 2;

  if (tree.pruneAt(x, y, potX, potY, performance.now() / 1000)) {
    state.harmony = Math.min(100, state.harmony + 4);
    sound.playPrune();
    showToast("Branch pruned (+4 Harmony)");
    updateHUD();
  }
});

// Keyboard Controls for Relay Switches
window.addEventListener("keydown", (e) => {
  if (!mainMenu.classList.contains("hidden")) return;

  const key = e.key.toLowerCase();
  if (key === "1" || key === "a") {
    tree.selectedRelay = "A";
    showToast("Selected Relay A (Press Space/Enter to toggle)");
  } else if (key === "2" || key === "b") {
    tree.selectedRelay = "B";
    showToast("Selected Relay B (Press Space/Enter to toggle)");
  } else if (e.key === "ArrowLeft") {
    tree.selectedRelay = "A";
  } else if (e.key === "ArrowRight") {
    tree.selectedRelay = "B";
  } else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    const target = tree.selectedRelay || "A";
    handleRelaySync(target);
  } else if (e.key === "Escape") {
    tree.selectedRelay = null;
  }
});

pillRelayA.addEventListener("click", () => handleRelaySync("A"));
pillRelayB.addEventListener("click", () => handleRelaySync("B"));

speedButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    speedButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.speed = Number(btn.dataset.speed);
  });
});

btnSound.addEventListener("click", () => {
  const enabled = sound.toggle();
  btnSound.textContent = enabled ? "🔊" : "🔇";
  btnSound.setAttribute("aria-pressed", String(enabled));
});

btnReset.addEventListener("click", () => {
  tree.reset();
  state.reset();
  speedButtons.forEach((b) => b.classList.toggle("active", b.dataset.speed === "1"));
  btnPrune.classList.remove("active");
  canvas.classList.remove("prune-cursor");
  showToast("Planted a new bonsai sapling");
  updateHUD();
});

// Main Loop
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  if (isPaused || !mainMenu.classList.contains("hidden") || !modalVictory.classList.contains("hidden") || !modalGameover.classList.contains("hidden")) {
    requestAnimationFrame(loop);
    return;
  }

  const deltaDays = state.tick(dt);
  if (deltaDays > 0) {
    tree.grow(deltaDays, state.hydration, state.nutrients, state.season);
    updateHUD();
  }

  // Timed Relay Challenge & EMP Events in Hard/Expert/Final Mode
  if ((isHardMode || isExpertMode || isFinalMode) && mainMenu.classList.contains("hidden") && modalVictory.classList.contains("hidden")) {
    challengeTimeLeft -= dt;
    if (isHardMode || isFinalMode) {
      empCooldown -= dt;
      if (empCooldown <= 0) {
        empCooldown = isFinalMode ? 9 : 12;
        tree.relays.A.active = false;
        tree.relays.B.active = false;
        tree.empFlash = 1;
        sound.playTone(180, 0.25, "sawtooth", 0.08);
        showToast("⚡ EMP Surge! Relays disrupted!");
        updateHUD();
      }
    }

    if (challengeTimeLeft <= 0) {
      sound.playTone(150, 0.3, "sawtooth", 0.08);
      modalGameover.classList.remove("hidden");
    } else {
      updateTutorialBanner();
      updateHUD();
    }
  }

  const rect = canvas.parentElement.getBoundingClientRect();
  tree.render(ctx, rect.width, rect.height, state.season, now / 1000, state.totalDays);

  requestAnimationFrame(loop);
}

// Initialize
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
updateHUD();
requestAnimationFrame(loop);

// TURBO TIMES — Main Game Controller, State, Persistence & Race Loop

(() => {
  const {
    CARS,
    FLAMES,
    TOPPERS,
    TRACKS,
    RIVALS,
    SPEED_PRESETS,
    generateRaceQuestions,
    generateChoices,
    generateHint
  } = window.TurboData;

  const AudioFX = window.TurboAudio;
  const Renderer = window.TurboRenderer;

  const STORAGE_KEY = "turbo_times_save_v1";
  const TOTAL_GATES = 12;

  // ==================== DEFAULT PROFILE ====================
  const defaultProfile = {
    stars: 0,
    unlockedCars: ["red-rocket"],
    unlockedFlames: ["classic-fire"],
    unlockedToppers: ["none"],
    unlockedTracks: ["sunny-speedway"],
    equippedCar: "red-rocket",
    equippedFlame: "classic-fire",
    equippedTopper: "none",
    equippedTrack: "sunny-speedway",
    tableStars: {}, // { "2": 3, "6": 2 }
    soundEnabled: true,
    selectMode: "single", // "single" | "mix"
    selectedTables: [2],
    answerMode: "mc", // "mc" | "pad"
    speed: "racer" // "cruiser" | "racer" | "pro"
  };

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultProfile };
      const parsed = JSON.parse(raw);
      return {
        ...defaultProfile,
        ...parsed,
        unlockedCars: Array.isArray(parsed.unlockedCars) && parsed.unlockedCars.length ? parsed.unlockedCars : ["red-rocket"],
        unlockedFlames: Array.isArray(parsed.unlockedFlames) && parsed.unlockedFlames.length ? parsed.unlockedFlames : ["classic-fire"],
        unlockedToppers: Array.isArray(parsed.unlockedToppers) && parsed.unlockedToppers.length ? parsed.unlockedToppers : ["none"],
        unlockedTracks: Array.isArray(parsed.unlockedTracks) && parsed.unlockedTracks.length ? parsed.unlockedTracks : ["sunny-speedway"],
        equippedTopper: typeof parsed.equippedTopper === "string" ? parsed.equippedTopper : "none",
        selectedTables: Array.isArray(parsed.selectedTables) && parsed.selectedTables.length ? parsed.selectedTables : [2],
        tableStars: parsed.tableStars && typeof parsed.tableStars === "object" ? parsed.tableStars : {}
      };
    } catch {
      return { ...defaultProfile };
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore private-mode storage errors
    }
  }

  const profile = loadProfile();
  AudioFX.setEnabled(profile.soundEnabled);

  // ==================== DOM REFS ====================
  const el = {
    totalStars: document.getElementById("total-stars"),
    btnHome: document.getElementById("btn-home"),
    btnGarage: document.getElementById("btn-garage"),
    garageBadge: document.getElementById("garage-badge"),
    btnSound: document.getElementById("btn-sound"),

    screenLobby: document.getElementById("screen-lobby"),
    screenRace: document.getElementById("screen-race"),
    screenResults: document.getElementById("screen-results"),

    lobbyCarCanvas: document.getElementById("lobby-car-canvas"),
    lobbyCarName: document.getElementById("lobby-car-name"),
    lobbyFlameName: document.getElementById("lobby-flame-name"),
    lobbyTopperChip: document.getElementById("lobby-topper-chip"),
    lobbyTopperName: document.getElementById("lobby-topper-name"),
    lobbyTrackName: document.getElementById("lobby-track-name"),
    btnCustomizeShortcut: document.getElementById("btn-customize-shortcut"),

    modeSingle: document.getElementById("mode-single"),
    modeMix: document.getElementById("mode-mix"),
    mixPresets: document.getElementById("mix-presets"),
    tablesGrid: document.getElementById("tables-grid"),
    tablesHelper: document.getElementById("tables-helper"),

    ansMc: document.getElementById("ans-mc"),
    ansPad: document.getElementById("ans-pad"),
    speedBtns: Array.from(document.querySelectorAll(".speed-btn")),
    btnStartRace: document.getElementById("btn-start-race"),

    // Race HUD & Stage
    btnQuitRace: document.getElementById("btn-quit-race"),
    hudPosition: document.getElementById("hud-position"),
    hudProgress: document.getElementById("hud-progress"),
    hudProgressFill: document.getElementById("hud-progress-fill"),
    hudProgressCar: document.getElementById("hud-progress-car"),
    hudStreakChip: document.getElementById("hud-streak-chip"),
    hudStreak: document.getElementById("hud-streak"),
    btnSwitchInput: document.getElementById("btn-switch-input"),

    raceCanvas: document.getElementById("race-canvas"),
    countdownOverlay: document.getElementById("countdown-overlay"),
    countdownText: document.getElementById("countdown-text"),
    pitBanner: document.getElementById("pit-banner"),
    pitBannerIcon: document.getElementById("pit-banner-icon"),
    pitBannerText: document.getElementById("pit-banner-text"),

    questionTableTag: document.getElementById("question-table-tag"),
    btnHint: document.getElementById("btn-hint"),
    eqA: document.getElementById("eq-a"),
    eqB: document.getElementById("eq-b"),
    eqAnswer: document.getElementById("eq-answer"),
    hintBox: document.getElementById("hint-box"),

    controlsMc: document.getElementById("controls-mc"),
    mcBtns: Array.from(document.querySelectorAll(".mc-btn")),
    controlsPad: document.getElementById("controls-pad"),
    padKeys: Array.from(document.querySelectorAll(".pad-key")),

    // Results
    resultsTrophy: document.getElementById("results-trophy"),
    resultsHeadline: document.getElementById("results-headline"),
    resultsSub: document.getElementById("results-sub"),
    resultsStarsRow: document.getElementById("results-stars-row"),
    resStarsEarned: document.getElementById("res-stars-earned"),
    resAccuracy: document.getElementById("res-accuracy"),
    resBestStreak: document.getElementById("res-best-streak"),
    resTime: document.getElementById("res-time"),
    resultsMissedBox: document.getElementById("results-missed-box"),
    resultsMissedList: document.getElementById("results-missed-list"),
    btnRaceAgain: document.getElementById("btn-race-again"),
    btnResultsGarage: document.getElementById("btn-results-garage"),
    btnResultsHome: document.getElementById("btn-results-home"),

    // Garage Modal
    modalGarage: document.getElementById("modal-garage"),
    garageProgress: document.getElementById("garage-progress"),
    garageStars: document.getElementById("garage-stars"),
    btnCloseGarage: document.getElementById("btn-close-garage"),
    garageTabs: Array.from(document.querySelectorAll(".garage-tab")),
    garageGrid: document.getElementById("garage-grid")
  };

  // ==================== HELPERS ====================
  function getCar(id) { return CARS.find(c => c.id === id) || CARS[0]; }
  function getFlame(id) { return FLAMES.find(f => f.id === id) || FLAMES[0]; }
  function getTopper(id) { return TOPPERS.find(t => t.id === id) || TOPPERS[0]; }
  function getTrack(id) { return TRACKS.find(t => t.id === id) || TRACKS[0]; }

  function ordinal(n) {
    if (n === 1) return "1st";
    if (n === 2) return "2nd";
    if (n === 3) return "3rd";
    return `${n}th`;
  }

  function hasAffordableUnlock() {
    const canCar = CARS.some(c => !profile.unlockedCars.includes(c.id) && profile.stars >= c.cost);
    const canFlame = FLAMES.some(f => !profile.unlockedFlames.includes(f.id) && profile.stars >= f.cost);
    const canTopper = TOPPERS.some(t => !profile.unlockedToppers.includes(t.id) && profile.stars >= t.cost);
    const canTrack = TRACKS.some(t => !profile.unlockedTracks.includes(t.id) && profile.stars >= t.cost);
    return canCar || canFlame || canTopper || canTrack;
  }

  function updateGlobalHUD() {
    el.totalStars.textContent = profile.stars;
    el.garageStars.textContent = profile.stars;
    el.btnSound.textContent = profile.soundEnabled ? "🔊" : "🔇";
    el.garageBadge.classList.toggle("hidden", !hasAffordableUnlock());

    el.lobbyCarName.textContent = getCar(profile.equippedCar).name;
    el.lobbyFlameName.textContent = getFlame(profile.equippedFlame).name;
    const topperObj = getTopper(profile.equippedTopper);
    if (el.lobbyTopperChip && el.lobbyTopperName) {
      el.lobbyTopperChip.classList.toggle("hidden", topperObj.id === "none");
      el.lobbyTopperName.textContent = topperObj.name;
    }
    el.lobbyTrackName.textContent = getTrack(profile.equippedTrack).name;
  }

  function showScreen(name) {
    el.screenLobby.classList.toggle("active", name === "lobby");
    el.screenRace.classList.toggle("active", name === "race");
    el.screenResults.classList.toggle("active", name === "results");
    activeScreen = name;
  }

  let activeScreen = "lobby";
  let activeGarageTab = "cars";

  // ==================== LOBBY UI ====================
  function renderTablesGrid() {
    el.tablesGrid.innerHTML = "";
    for (let n = 1; n <= 12; n++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "table-btn";
      if (profile.selectedTables.includes(n)) btn.classList.add("selected");

      const best = profile.tableStars[String(n)] || 0;
      const starsStr = best > 0 ? "⭐".repeat(best) + "☆".repeat(3 - best) : "☆☆☆";

      btn.innerHTML = `
        <span class="table-num">${n}×</span>
        <span class="table-stars" aria-label="${best} out of 3 stars">${starsStr}</span>
      `;

      btn.addEventListener("click", () => {
        AudioFX.click();
        if (profile.selectMode === "single") {
          profile.selectedTables = [n];
        } else {
          if (profile.selectedTables.includes(n)) {
            if (profile.selectedTables.length > 1) {
              profile.selectedTables = profile.selectedTables.filter(t => t !== n);
            }
          } else {
            profile.selectedTables = [...profile.selectedTables, n].sort((a, b) => a - b);
          }
        }
        saveProfile();
        renderTablesGrid();
      });

      el.tablesGrid.appendChild(btn);
    }

    // Update helper text
    const sorted = [...profile.selectedTables].sort((a, b) => a - b);
    if (sorted.length === 1) {
      const t = sorted[0];
      el.tablesHelper.innerHTML = `Racing the <strong>${t}×</strong> table (${t} × 1 up to ${t} × 12)`;
    } else if (sorted.length === 12) {
      el.tablesHelper.innerHTML = `Racing a <strong>Mega Mix</strong> of all tables (1× to 12×)!`;
    } else {
      const list = sorted.map(n => `${n}×`).join(", ");
      el.tablesHelper.innerHTML = `Racing a mix of: <strong>${list}</strong> (12 checkpoints)`;
    }

    el.modeSingle.classList.toggle("active", profile.selectMode === "single");
    el.modeMix.classList.toggle("active", profile.selectMode === "mix");
    el.mixPresets.classList.toggle("hidden", profile.selectMode !== "mix");
  }

  function syncOptionButtons() {
    el.ansMc.classList.toggle("active", profile.answerMode === "mc");
    el.ansPad.classList.toggle("active", profile.answerMode === "pad");
    el.speedBtns.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.speed === profile.speed);
    });
  }

  // Lobby & Garage Preview Animation Loop
  function animateLobbyPreview(time) {
    if (activeScreen === "lobby" && el.modalGarage.classList.contains("hidden")) {
      Renderer.drawPreviewCanvas(
        el.lobbyCarCanvas,
        getCar(profile.equippedCar),
        getFlame(profile.equippedFlame),
        getTrack(profile.equippedTrack),
        time,
        profile.equippedTopper
      );
    }
    requestAnimationFrame(animateLobbyPreview);
  }
  requestAnimationFrame(animateLobbyPreview);

  // ==================== GARAGE MODAL ====================
  function openGarage() {
    AudioFX.click();
    el.modalGarage.classList.remove("hidden");
    renderGarage();
  }

  function closeGarage() {
    AudioFX.click();
    el.modalGarage.classList.add("hidden");
    updateGlobalHUD();
  }

  function renderGarage() {
    el.garageStars.textContent = profile.stars;

    const totalUnlocked =
      profile.unlockedCars.length +
      profile.unlockedFlames.length +
      profile.unlockedToppers.length +
      profile.unlockedTracks.length;
    const totalItems = CARS.length + FLAMES.length + TOPPERS.length + TRACKS.length;
    if (el.garageProgress) {
      el.garageProgress.textContent = `Collection: ${totalUnlocked} / ${totalItems} unlocked — earn stars to collect them all!`;
    }

    const tabLabels = {
      cars: `🏎️ Cars (${profile.unlockedCars.length}/${CARS.length})`,
      flames: `🔥 Flames (${profile.unlockedFlames.length}/${FLAMES.length})`,
      toppers: `👑 Toppers (${profile.unlockedToppers.length}/${TOPPERS.length})`,
      tracks: `🛣️ Tracks (${profile.unlockedTracks.length}/${TRACKS.length})`
    };

    el.garageTabs.forEach(tab => {
      tab.classList.toggle("active", tab.dataset.tab === activeGarageTab);
      if (tabLabels[tab.dataset.tab]) {
        tab.textContent = tabLabels[tab.dataset.tab];
      }
    });

    el.garageGrid.innerHTML = "";

    if (activeGarageTab === "cars") {
      CARS.forEach(car => {
        const unlocked = profile.unlockedCars.includes(car.id);
        const equipped = profile.equippedCar === car.id;
        const canBuy = !unlocked && profile.stars >= car.cost;

        const card = document.createElement("div");
        card.className = `garage-card${equipped ? " equipped" : ""}`;

        const previewDiv = document.createElement("div");
        previewDiv.className = "garage-preview";
        const cvs = document.createElement("canvas");
        cvs.width = 210;
        cvs.height = 92;
        previewDiv.appendChild(cvs);

        card.appendChild(previewDiv);
        card.insertAdjacentHTML("beforeend", `
          <div class="garage-info">
            <h3>${car.name}</h3>
            <p>${car.tagline}</p>
          </div>
        `);

        const btn = buildGarageActionBtn({
          unlocked,
          equipped,
          canBuy,
          cost: car.cost,
          onEquip: () => {
            profile.equippedCar = car.id;
            AudioFX.click();
            saveProfile();
            updateGlobalHUD();
            renderGarage();
          },
          onBuy: () => {
            profile.stars -= car.cost;
            profile.unlockedCars.push(car.id);
            profile.equippedCar = car.id;
            AudioFX.unlockFanfare();
            saveProfile();
            updateGlobalHUD();
            renderGarage();
          }
        });
        card.appendChild(btn);
        el.garageGrid.appendChild(card);

        // Draw crisp preview onto the card's canvas
        Renderer.drawPreviewCanvas(
          cvs,
          car,
          getFlame(profile.equippedFlame),
          getTrack(profile.equippedTrack),
          600,
          profile.equippedTopper
        );
      });
    } else if (activeGarageTab === "toppers") {
      const currentCar = getCar(profile.equippedCar);
      const currentFlame = getFlame(profile.equippedFlame);
      const currentTrack = getTrack(profile.equippedTrack);

      TOPPERS.forEach(topper => {
        const unlocked = profile.unlockedToppers.includes(topper.id);
        const equipped = profile.equippedTopper === topper.id;
        const canBuy = !unlocked && profile.stars >= topper.cost;

        const card = document.createElement("div");
        card.className = `garage-card${equipped ? " equipped" : ""}`;

        const previewDiv = document.createElement("div");
        previewDiv.className = "garage-preview";
        const cvs = document.createElement("canvas");
        cvs.width = 210;
        cvs.height = 92;
        previewDiv.appendChild(cvs);

        card.appendChild(previewDiv);
        card.insertAdjacentHTML("beforeend", `
          <div class="garage-info">
            <h3>${topper.name}</h3>
            <p>${topper.tagline}</p>
          </div>
        `);

        const btn = buildGarageActionBtn({
          unlocked,
          equipped,
          canBuy,
          cost: topper.cost,
          onEquip: () => {
            profile.equippedTopper = topper.id;
            AudioFX.click();
            saveProfile();
            updateGlobalHUD();
            renderGarage();
          },
          onBuy: () => {
            profile.stars -= topper.cost;
            profile.unlockedToppers.push(topper.id);
            profile.equippedTopper = topper.id;
            AudioFX.unlockFanfare();
            saveProfile();
            updateGlobalHUD();
            renderGarage();
          }
        });
        card.appendChild(btn);
        el.garageGrid.appendChild(card);

        Renderer.drawPreviewCanvas(
          cvs,
          currentCar,
          currentFlame,
          currentTrack,
          600,
          topper.id
        );
      });
    } else if (activeGarageTab === "flames") {
      FLAMES.forEach(flame => {
        const unlocked = profile.unlockedFlames.includes(flame.id);
        const equipped = profile.equippedFlame === flame.id;
        const canBuy = !unlocked && profile.stars >= flame.cost;

        const card = document.createElement("div");
        card.className = `garage-card${equipped ? " equipped" : ""}`;
        const grad = `linear-gradient(90deg, ${flame.colors.join(", ")})`;

        card.innerHTML = `
          <div class="garage-preview">
            <div class="flame-swatch" style="background: ${grad};">🔥</div>
          </div>
          <div class="garage-info">
            <h3>${flame.name}</h3>
            <p>${flame.tagline}</p>
          </div>
        `;

        const btn = buildGarageActionBtn({
          unlocked,
          equipped,
          canBuy,
          cost: flame.cost,
          onEquip: () => {
            profile.equippedFlame = flame.id;
            AudioFX.click();
            saveProfile();
            updateGlobalHUD();
            renderGarage();
          },
          onBuy: () => {
            profile.stars -= flame.cost;
            profile.unlockedFlames.push(flame.id);
            profile.equippedFlame = flame.id;
            AudioFX.unlockFanfare();
            saveProfile();
            updateGlobalHUD();
            renderGarage();
          }
        });
        card.appendChild(btn);
        el.garageGrid.appendChild(card);
      });
    } else if (activeGarageTab === "tracks") {
      TRACKS.forEach(track => {
        const unlocked = profile.unlockedTracks.includes(track.id);
        const equipped = profile.equippedTrack === track.id;
        const canBuy = !unlocked && profile.stars >= track.cost;

        const card = document.createElement("div");
        card.className = `garage-card${equipped ? " equipped" : ""}`;

        card.innerHTML = `
          <div class="garage-preview" style="background: ${track.bg};">
            <div class="track-swatch">
              <div class="track-swatch-road" style="background: ${track.road}; border-color: ${track.curbA};">
                <span style="color: ${track.curbB}; font-weight: 900; letter-spacing: 6px;">- - - -</span>
              </div>
            </div>
          </div>
          <div class="garage-info">
            <h3>${track.name}</h3>
            <p>${track.tagline}</p>
          </div>
        `;

        const btn = buildGarageActionBtn({
          unlocked,
          equipped,
          canBuy,
          cost: track.cost,
          onEquip: () => {
            profile.equippedTrack = track.id;
            AudioFX.click();
            saveProfile();
            updateGlobalHUD();
            renderGarage();
          },
          onBuy: () => {
            profile.stars -= track.cost;
            profile.unlockedTracks.push(track.id);
            profile.equippedTrack = track.id;
            AudioFX.unlockFanfare();
            saveProfile();
            updateGlobalHUD();
            renderGarage();
          }
        });
        card.appendChild(btn);
        el.garageGrid.appendChild(card);
      });
    }
  }

  function buildGarageActionBtn({ unlocked, equipped, canBuy, cost, onEquip, onBuy }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "garage-action-btn";
    if (equipped) {
      btn.classList.add("is-equipped");
      btn.textContent = "✓ Equipped";
    } else if (unlocked) {
      btn.classList.add("can-equip");
      btn.textContent = "Equip";
      btn.addEventListener("click", onEquip);
    } else if (canBuy) {
      btn.classList.add("can-buy");
      btn.textContent = `Unlock — ${cost} ⭐`;
      btn.addEventListener("click", onBuy);
    } else {
      btn.classList.add("locked");
      btn.textContent = `🔒 Need ${cost} ⭐`;
      btn.disabled = true;
    }
    return btn;
  }

  // ==================== RACE ENGINE ====================
  const raceRenderer = new Renderer.RaceCanvasRenderer(el.raceCanvas);
  let race = null;
  let rafId = null;
  let lastFrameTime = 0;
  let bannerTimer = null;
  let countdownTimers = [];

  function clearRaceTimers() {
    countdownTimers.forEach(t => clearTimeout(t));
    countdownTimers = [];
    if (bannerTimer) {
      clearTimeout(bannerTimer);
      bannerTimer = null;
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function showPitBanner(icon, text, tone = "good", duration = 1200) {
    if (bannerTimer) clearTimeout(bannerTimer);
    el.pitBannerIcon.textContent = icon;
    el.pitBannerText.textContent = text;
    el.pitBanner.className = `pit-banner ${tone}`;
    bannerTimer = setTimeout(() => {
      el.pitBanner.classList.add("hidden");
    }, duration);
  }

  function startRace() {
    clearRaceTimers();
    AudioFX.click();

    const tables = [...profile.selectedTables].sort((a, b) => a - b);
    const questions = generateRaceQuestions(tables);
    const speedCfg = SPEED_PRESETS[profile.speed] || SPEED_PRESETS.racer;

    race = {
      tables,
      queue: questions,
      currentQuestion: null,
      currentChoices: [],
      typedInput: "",
      gatesCleared: 0,
      totalAttempts: 0,
      correctAttempts: 0,
      streak: 0,
      bestStreak: 0,
      missedMap: new Map(), // key "6x7" -> { a, b, answer }
      inputLocked: true,
      running: false,
      finished: false,
      startTime: 0,
      elapsedSeconds: 0,
      speedCfg,
      car: getCar(profile.equippedCar),
      flame: getFlame(profile.equippedFlame),
      topper: profile.equippedTopper,
      track: getTrack(profile.equippedTrack),
      player: {
        progress: 0,
        visualProgress: 0,
        boost: 0,
        wobble: 0
      },
      rivals: RIVALS.map((r, i) => ({
        ...r,
        progress: 0,
        finished: false,
        wavePhase: i * 1.9
      }))
    };

    raceRenderer.reset();
    showScreen("race");
    el.pitBanner.classList.add("hidden");
    syncRaceInputModeUI();
    loadNextQuestion();
    updateRaceHUD();

    // Start render loop immediately so the track & cars are visible during countdown
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(raceLoop);

    // 3 - 2 - 1 - GO! Countdown
    runCountdown();
  }

  function runCountdown() {
    el.countdownOverlay.classList.remove("hidden");
    const steps = ["3", "2", "1", "GO!"];

    steps.forEach((label, idx) => {
      const timer = setTimeout(() => {
        el.countdownText.textContent = label;
        el.countdownText.style.animation = "none";
        void el.countdownText.offsetWidth;
        el.countdownText.style.animation = "popIn 0.35s ease";

        const isGo = label === "GO!";
        AudioFX.countdownBeep(isGo);

        if (isGo) {
          race.running = true;
          race.inputLocked = false;
          race.startTime = performance.now();
          const hideTimer = setTimeout(() => {
            el.countdownOverlay.classList.add("hidden");
          }, 420);
          countdownTimers.push(hideTimer);
        }
      }, idx * 650);
      countdownTimers.push(timer);
    });
  }

  function syncRaceInputModeUI() {
    const isMc = profile.answerMode === "mc";
    el.controlsMc.classList.toggle("hidden", !isMc);
    el.controlsPad.classList.toggle("hidden", isMc);
    el.btnSwitchInput.textContent = isMc ? "⌨️ Pad" : "🎯 Choices";
  }

  function loadNextQuestion() {
    if (!race || race.queue.length === 0) return;
    const q = race.queue[0];
    race.currentQuestion = q;
    race.typedInput = "";

    el.questionTableTag.textContent = `${q.table}× Table`;
    el.eqA.textContent = q.a;
    el.eqB.textContent = q.b;
    el.eqAnswer.textContent = "?";
    el.eqAnswer.className = "eq-answer";
    el.hintBox.classList.add("hidden");
    el.hintBox.textContent = "";

    const choices = generateChoices(q.a, q.b);
    race.currentChoices = choices;
    el.mcBtns.forEach((btn, idx) => {
      btn.textContent = choices[idx];
      btn.dataset.value = choices[idx];
      btn.dataset.keyhint = String(idx + 1);
      btn.classList.remove("correct-flash", "wrong-flash");
      btn.disabled = false;
    });
  }

  function computePosition() {
    if (!race) return 1;
    let pos = 1;
    for (const r of race.rivals) {
      if (r.progress > race.player.progress + 0.002) pos++;
    }
    return pos;
  }

  function updateRaceHUD() {
    if (!race) return;
    const pos = computePosition();
    el.hudPosition.textContent = ordinal(pos);

    const gateDisplay = Math.min(TOTAL_GATES, race.gatesCleared + 1);
    el.hudProgress.textContent = `${gateDisplay} / ${TOTAL_GATES}`;

    const pct = Math.min(100, Math.round((race.gatesCleared / TOTAL_GATES) * 100));
    el.hudProgressFill.style.width = `${pct}%`;
    el.hudProgressCar.style.left = `${pct}%`;

    el.hudStreak.textContent = `🔥 ${race.streak}`;
    el.hudStreakChip.classList.toggle("hot", race.streak >= 3);
  }

  function submitAnswer(val, clickedBtn = null) {
    if (!race || !race.running || race.inputLocked || race.finished) return;
    const q = race.currentQuestion;
    if (!q) return;

    race.inputLocked = true;
    race.totalAttempts++;

    const isCorrect = Number(val) === q.answer;
    const pPos = raceRenderer.lastPlayerPos || { x: 260, y: 120 };

    if (isCorrect) {
      race.correctAttempts++;
      race.gatesCleared++;
      race.streak++;
      if (race.streak > race.bestStreak) race.bestStreak = race.streak;

      race.queue.shift();
      race.player.progress = Math.min(1, race.gatesCleared / TOTAL_GATES);
      race.player.boost = Math.min(1.35, 0.85 + Math.min(race.streak, 6) * 0.08);

      el.eqAnswer.textContent = q.answer;
      el.eqAnswer.className = "eq-answer correct";
      if (clickedBtn) clickedBtn.classList.add("correct-flash");

      AudioFX.turboBoost(race.streak);

      let boostLabel = "⚡ TURBO!";
      if (race.streak >= 8) boostLabel = `🚀 HYPER ${race.streak}x!`;
      else if (race.streak >= 5) boostLabel = `🔥 SUPER ${race.streak}x!`;
      else if (race.streak >= 3) boostLabel = `🔥 ${race.streak}x STREAK!`;

      raceRenderer.triggerTurbo(pPos.x, pPos.y, race.flame.colors, boostLabel);
      showPitBanner("⚡", `${q.a} × ${q.b} = ${q.answer} — ${boostLabel}`, "good", 900);
      updateRaceHUD();

      if (race.gatesCleared >= TOTAL_GATES) {
        finishRace();
      } else {
        const nextT = setTimeout(() => {
          if (!race || race.finished) return;
          loadNextQuestion();
          race.inputLocked = false;
        }, 340);
        countdownTimers.push(nextT);
      }
    } else {
      // Friendly bump + teach the right answer + recycle fact shortly!
      race.streak = 0;
      race.player.wobble = 1.0;
      race.player.boost = 0;

      const key = `${q.a}x${q.b}`;
      if (!race.missedMap.has(key)) {
        race.missedMap.set(key, { a: q.a, b: q.b, answer: q.answer });
      }

      el.eqAnswer.textContent = q.answer;
      el.eqAnswer.className = "eq-answer wrong";
      if (clickedBtn) clickedBtn.classList.add("wrong-flash");
      // Highlight the right multiple-choice button gently
      el.mcBtns.forEach(b => {
        if (Number(b.dataset.value) === q.answer) b.classList.add("correct-flash");
      });

      AudioFX.wrongBump();
      raceRenderer.triggerBump(pPos.x, pPos.y);
      showPitBanner("🔧", `Pit Crew: ${q.a} × ${q.b} = ${q.answer}! Try again soon!`, "oops", 1300);
      updateRaceHUD();

      // Re-insert this fact 2-3 spots later so he gets to master it!
      const missedQ = race.queue.shift();
      const insertAt = Math.min(race.queue.length, 2);
      race.queue.splice(insertAt, 0, missedQ);

      const nextT = setTimeout(() => {
        if (!race || race.finished) return;
        loadNextQuestion();
        race.inputLocked = false;
      }, 1150);
      countdownTimers.push(nextT);
    }
  }

  function finishRace() {
    race.finished = true;
    race.running = false;
    race.inputLocked = true;
    race.elapsedSeconds = (performance.now() - race.startTime) / 1000;

    const finalPosition = computePosition();
    const accuracy = Math.round((race.correctAttempts / Math.max(1, race.totalAttempts)) * 100);

    // Celebratory confetti & sound
    const rect = el.raceCanvas.getBoundingClientRect();
    raceRenderer.triggerConfetti(rect.width || 800, rect.height || 235);
    AudioFX.finishFanfare(finalPosition);

    // Calculate star reward
    const baseStars = 6;
    const accBonus = accuracy === 100 ? 6 : accuracy >= 85 ? 4 : accuracy >= 70 ? 2 : 1;
    const posBonus = finalPosition === 1 ? 5 : finalPosition === 2 ? 3 : finalPosition === 3 ? 2 : 1;
    const streakBonus = Math.floor(race.bestStreak / 4);
    const starsEarned = baseStars + accBonus + posBonus + streakBonus;

    profile.stars += starsEarned;

    // 1-3 star mastery badge
    let rating = 1;
    if (accuracy >= 90 && finalPosition <= 2) rating = 3;
    else if (accuracy >= 70) rating = 2;

    if (race.tables.length === 1) {
      const k = String(race.tables[0]);
      profile.tableStars[k] = Math.max(profile.tableStars[k] || 0, rating);
    }
    saveProfile();
    updateGlobalHUD();

    // Let player enjoy crossing the checkered line for 1.2s before podium!
    const podiumT = setTimeout(() => {
      showResultsScreen({
        finalPosition,
        accuracy,
        starsEarned,
        rating,
        bestStreak: race.bestStreak,
        elapsedSeconds: race.elapsedSeconds,
        tables: race.tables,
        missed: Array.from(race.missedMap.values())
      });
    }, 1250);
    countdownTimers.push(podiumT);
  }

  function showResultsScreen(summary) {
    clearRaceTimers();
    showScreen("results");

    const trophies = { 1: "🏆", 2: "🥈", 3: "🥉", 4: "🏁" };
    const headlines = {
      1: "1ST PLACE! CHAMPION!",
      2: "2ND PLACE! SUPER FAST!",
      3: "3RD PLACE! PODIUM FINISH!",
      4: "RACE COMPLETE! GREAT JOB!"
    };

    el.resultsTrophy.textContent = trophies[summary.finalPosition] || "🏁";
    el.resultsHeadline.textContent = headlines[summary.finalPosition] || "RACE COMPLETE!";

    const tableText = summary.tables.length === 1
      ? `the ${summary.tables[0]}× table`
      : summary.tables.length === 12
        ? "all times tables (1×–12×)"
        : `the ${summary.tables.map(t => t + "×").join(", ")} tables`;
    el.resultsSub.textContent = `Awesome turbo driving on ${tableText}!`;

    const starSpans = el.resultsStarsRow.querySelectorAll(".big-star");
    starSpans.forEach((sp, i) => {
      sp.classList.toggle("dim", i >= summary.rating);
    });

    el.resStarsEarned.textContent = `+${summary.starsEarned} ⭐`;
    el.resAccuracy.textContent = `${summary.accuracy}%`;
    el.resBestStreak.textContent = `🔥 ${summary.bestStreak}`;
    el.resTime.textContent = `${summary.elapsedSeconds.toFixed(1)}s`;

    if (summary.missed.length > 0) {
      el.resultsMissedBox.classList.remove("hidden");
      el.resultsMissedList.innerHTML = summary.missed
        .map(m => `<span class="missed-pill">${m.a} × ${m.b} = ${m.answer}</span>`)
        .join("");
    } else {
      el.resultsMissedBox.classList.add("hidden");
    }

    renderTablesGrid();
  }

  function raceLoop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (race) {
      // Smoothly ease player visualProgress toward actual progress
      const diff = race.player.progress - race.player.visualProgress;
      race.player.visualProgress += diff * Math.min(1, dt * 8.5);

      // Decay boost & wobble
      if (race.player.boost > 0) {
        race.player.boost = Math.max(0, race.player.boost - dt * 1.15);
      }
      if (race.player.wobble > 0) {
        race.player.wobble = Math.max(0, race.player.wobble - dt * 1.9);
      }

      // Advance rival cars while racing
      if (race.running && !race.finished) {
        const baseRate = race.speedCfg.baseRivalRate;
        race.rivals.forEach(r => {
          const wave = 1 + Math.sin(now * 0.0014 + r.wavePhase) * 0.16;
          // Gentle friendly rubber-banding so rivals stay excitingly close
          const lead = r.progress - race.player.progress;
          let throttle = 1;
          if (lead > 0.24) throttle = 0.45;
          else if (lead < -0.22) throttle = 1.2;

          r.progress = Math.min(1.06, r.progress + baseRate * r.speedFactor * wave * throttle * dt);
        });
        updateRaceHUD();
      } else if (race.finished) {
        // Coast smoothly across finish line
        race.player.visualProgress = Math.min(1.12, race.player.visualProgress + dt * 0.28);
      }

      raceRenderer.render(dt, race, now);
    }

    rafId = requestAnimationFrame(raceLoop);
  }

  // ==================== INPUT HANDLERS ====================
  function handlePadKey(key) {
    if (!race || !race.running || race.inputLocked || race.finished) return;
    if (key === "del") {
      AudioFX.click();
      race.typedInput = race.typedInput.slice(0, -1);
      el.eqAnswer.textContent = race.typedInput || "?";
    } else if (key === "go") {
      if (race.typedInput.length > 0) {
        submitAnswer(Number(race.typedInput));
      }
    } else if (/^\d$/.test(key)) {
      if (race.typedInput.length < 3) {
        AudioFX.click();
        race.typedInput += key;
        el.eqAnswer.textContent = race.typedInput;
      }
    }
  }

  // Lobby event wiring
  el.modeSingle.addEventListener("click", () => {
    AudioFX.click();
    profile.selectMode = "single";
    profile.selectedTables = [profile.selectedTables[0] || 2];
    saveProfile();
    renderTablesGrid();
  });

  el.modeMix.addEventListener("click", () => {
    AudioFX.click();
    profile.selectMode = "mix";
    saveProfile();
    renderTablesGrid();
  });

  document.querySelectorAll(".preset-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      AudioFX.click();
      profile.selectMode = "mix";
      profile.selectedTables = chip.dataset.tables.split(",").map(Number);
      saveProfile();
      renderTablesGrid();
    });
  });

  el.ansMc.addEventListener("click", () => {
    AudioFX.click();
    profile.answerMode = "mc";
    saveProfile();
    syncOptionButtons();
  });

  el.ansPad.addEventListener("click", () => {
    AudioFX.click();
    profile.answerMode = "pad";
    saveProfile();
    syncOptionButtons();
  });

  el.speedBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      AudioFX.click();
      profile.speed = btn.dataset.speed;
      saveProfile();
      syncOptionButtons();
    });
  });

  el.btnStartRace.addEventListener("click", startRace);

  // Top bar & navigation
  el.btnHome.addEventListener("click", () => {
    AudioFX.click();
    clearRaceTimers();
    race = null;
    showScreen("lobby");
    renderTablesGrid();
  });

  el.btnSound.addEventListener("click", () => {
    profile.soundEnabled = !profile.soundEnabled;
    AudioFX.setEnabled(profile.soundEnabled);
    if (profile.soundEnabled) AudioFX.click();
    saveProfile();
    updateGlobalHUD();
  });

  el.btnGarage.addEventListener("click", openGarage);
  el.btnCustomizeShortcut.addEventListener("click", openGarage);
  el.btnCloseGarage.addEventListener("click", closeGarage);
  el.modalGarage.addEventListener("click", e => {
    if (e.target === el.modalGarage) closeGarage();
  });

  el.garageTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      AudioFX.click();
      activeGarageTab = tab.dataset.tab;
      renderGarage();
    });
  });

  // Race screen controls
  el.btnQuitRace.addEventListener("click", () => {
    AudioFX.click();
    clearRaceTimers();
    race = null;
    showScreen("lobby");
    renderTablesGrid();
  });

  el.btnSwitchInput.addEventListener("click", () => {
    AudioFX.click();
    profile.answerMode = profile.answerMode === "mc" ? "pad" : "mc";
    saveProfile();
    syncOptionButtons();
    syncRaceInputModeUI();
    if (race) {
      race.typedInput = "";
      if (!race.inputLocked) el.eqAnswer.textContent = "?";
    }
  });

  el.btnHint.addEventListener("click", () => {
    if (!race || !race.currentQuestion) return;
    AudioFX.click();
    const { a, b } = race.currentQuestion;
    el.hintBox.textContent = `💡 Pit Crew Hint: ${generateHint(a, b)}`;
    el.hintBox.classList.remove("hidden");
  });

  el.mcBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      submitAnswer(Number(btn.dataset.value), btn);
    });
  });

  el.padKeys.forEach(btn => {
    btn.addEventListener("click", () => {
      handlePadKey(btn.dataset.key);
    });
  });

  // Results buttons
  el.btnRaceAgain.addEventListener("click", startRace);
  el.btnResultsGarage.addEventListener("click", openGarage);
  el.btnResultsHome.addEventListener("click", () => {
    AudioFX.click();
    showScreen("lobby");
    renderTablesGrid();
  });

  // Keyboard support
  window.addEventListener("keydown", e => {
    if (!el.modalGarage.classList.contains("hidden")) {
      if (e.key === "Escape") closeGarage();
      return;
    }

    if (activeScreen !== "race" || !race || !race.running || race.inputLocked) return;

    if (e.key === "h" || e.key === "H") {
      el.btnHint.click();
      return;
    }

    if (profile.answerMode === "pad") {
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handlePadKey(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handlePadKey("del");
      } else if (e.key === "Enter") {
        e.preventDefault();
        handlePadKey("go");
      }
    } else {
      // Keys 1-4 pick the 4 choices on desktop
      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const btn = el.mcBtns[idx];
        if (btn && !btn.disabled) {
          submitAnswer(Number(btn.dataset.value), btn);
        }
      }
    }
  });

  // ==================== PWA INSTALL & OFFLINE SUPPORT ====================
  const btnInstall = document.getElementById("btn-install");
  let deferredInstallPrompt = null;

  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (btnInstall) btnInstall.classList.remove("hidden");
  });

  if (btnInstall) {
    btnInstall.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      AudioFX.click();
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch {
        // Ignore cancelled prompt
      }
      deferredInstallPrompt = null;
      btnInstall.classList.add("hidden");
    });
  }

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (btnInstall) btnInstall.classList.add("hidden");
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // ==================== INIT ====================
  updateGlobalHUD();
  renderTablesGrid();
  syncOptionButtons();
  showScreen("lobby");
})();

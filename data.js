// TURBO TIMES — Game Data, Unlocks, Rivals & Math Helpers

window.TurboData = (() => {
  const CARS = [
    {
      id: "red-rocket",
      name: "Red Rocket",
      tagline: "Classic speedy racer",
      cost: 0,
      body: "#ff3b30",
      accent: "#ffd60a",
      stripe: "#ffffff",
      spoiler: "#b91c1c",
      cockpit: "#38bdf8",
      style: "f1"
    },
    {
      id: "bolt-gt",
      name: "Bolt GT",
      tagline: "Electric lightning coupe",
      cost: 15,
      body: "#0284c7",
      accent: "#38bdf8",
      stripe: "#facc15",
      spoiler: "#0f172a",
      cockpit: "#e0f2fe",
      style: "gt"
    },
    {
      id: "dino-crusher",
      name: "Dino Crusher",
      tagline: "Wild jungle turbo beast",
      cost: 30,
      body: "#16a34a",
      accent: "#bef264",
      stripe: "#f97316",
      spoiler: "#14532d",
      cockpit: "#fde047",
      style: "muscle"
    },
    {
      id: "shadow-viper",
      name: "Shadow Viper",
      tagline: "Stealth neon night racer",
      cost: 50,
      body: "#1e1b4b",
      accent: "#a855f7",
      stripe: "#22d3ee",
      spoiler: "#7e22ce",
      cockpit: "#c084fc",
      style: "f1"
    },
    {
      id: "cyber-blaze",
      name: "Cyber Blaze",
      tagline: "Futuristic jet-car",
      cost: 75,
      body: "#f97316",
      accent: "#06b6d4",
      stripe: "#ffffff",
      spoiler: "#0e7490",
      cockpit: "#67e8f9",
      style: "hyper"
    },
    {
      id: "golden-dragon",
      name: "Golden Dragon",
      tagline: "Ultimate champion supercar",
      cost: 110,
      body: "#f59e0b",
      accent: "#fef08a",
      stripe: "#dc2626",
      spoiler: "#92400e",
      cockpit: "#fffbeb",
      style: "hyper"
    }
  ];

  const FLAMES = [
    {
      id: "classic-fire",
      name: "Classic Fire",
      tagline: "Roaring orange & gold",
      cost: 0,
      colors: ["#fff7ed", "#facc15", "#f97316", "#ef4444"]
    },
    {
      id: "blue-plasma",
      name: "Blue Plasma",
      tagline: "Super-hot jet thrusters",
      cost: 10,
      colors: ["#ffffff", "#67e8f9", "#0ea5e9", "#2563eb"]
    },
    {
      id: "toxic-slime",
      name: "Turbo Slime",
      tagline: "Radioactive lime boost",
      cost: 20,
      colors: ["#f7fee7", "#bef264", "#4ade80", "#16a34a"]
    },
    {
      id: "electric-volt",
      name: "Electric Volt",
      tagline: "Crackling purple sparks",
      cost: 35,
      colors: ["#ffffff", "#f0abfc", "#a855f7", "#6366f1"]
    },
    {
      id: "rainbow-hyper",
      name: "Rainbow Hyper",
      tagline: "Prismatic mega-boost!",
      cost: 60,
      colors: ["#ff3b30", "#ff9500", "#ffcc00", "#34c759", "#0ea5e9", "#a855f7"]
    }
  ];

  const TRACKS = [
    {
      id: "sunny-speedway",
      name: "Sunny Speedway",
      tagline: "Green hills & red curbs",
      cost: 0,
      bg: "#22c55e",
      grassAlt: "#16a34a",
      road: "#334155",
      roadEdge: "#1e293b",
      curbA: "#ef4444",
      curbB: "#ffffff",
      laneLine: "rgba(255,255,255,0.55)",
      propType: "trees"
    },
    {
      id: "desert-canyon",
      name: "Desert Canyon",
      tagline: "Red rock mesas & cacti",
      cost: 20,
      bg: "#e79a52",
      grassAlt: "#d97736",
      road: "#44403c",
      roadEdge: "#292524",
      curbA: "#f59e0b",
      curbB: "#fef3c7",
      laneLine: "rgba(254,243,199,0.6)",
      propType: "cacti"
    },
    {
      id: "neon-city",
      name: "Neon Night City",
      tagline: "Glowing cyber highway",
      cost: 40,
      bg: "#0f172a",
      grassAlt: "#1e1b4b",
      road: "#1e293b",
      roadEdge: "#020617",
      curbA: "#ec4899",
      curbB: "#22d3ee",
      laneLine: "rgba(34,211,238,0.65)",
      propType: "neon"
    },
    {
      id: "volcano-island",
      name: "Volcano Island",
      tagline: "Lava rivers & obsidian road",
      cost: 65,
      bg: "#451a03",
      grassAlt: "#7c2d12",
      road: "#27272a",
      roadEdge: "#18181b",
      curbA: "#f97316",
      curbB: "#fde047",
      laneLine: "rgba(253,224,71,0.55)",
      propType: "lava"
    }
  ];

  const RIVALS = [
    {
      name: "Turbo Rex",
      body: "#8b5cf6",
      accent: "#ddd6fe",
      stripe: "#facc15",
      spoiler: "#4c1d95",
      cockpit: "#a5f3fc",
      style: "muscle",
      speedFactor: 1.06
    },
    {
      name: "Zippy Zap",
      body: "#ec4899",
      accent: "#fbcfe8",
      stripe: "#ffffff",
      spoiler: "#9d174d",
      cockpit: "#fde047",
      style: "gt",
      speedFactor: 0.96
    },
    {
      name: "Captain Zoom",
      body: "#14b8a6",
      accent: "#99f6e4",
      stripe: "#0f172a",
      spoiler: "#115e59",
      cockpit: "#fef08a",
      style: "f1",
      speedFactor: 0.87
    }
  ];

  const SPEED_PRESETS = {
    cruiser: { label: "Cruiser", baseRivalRate: 0.0115, boostBonus: 1.0 },
    racer:   { label: "Racer",   baseRivalRate: 0.0175, boostBonus: 1.2 },
    pro:     { label: "Turbo Pro", baseRivalRate: 0.0255, boostBonus: 1.5 }
  };

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * Build 12 questions for a race.
   * - If 1 table selected: covers all 1x..12x of that table in shuffled order!
   * - If multiple tables selected: draws balanced mix up to 12 questions (1..12 multipliers).
   */
  function generateRaceQuestions(selectedTables) {
    const tables = selectedTables.length ? selectedTables : [2];
    if (tables.length === 1) {
      const t = tables[0];
      const facts = [];
      for (let m = 1; m <= 12; m++) {
        facts.push({ a: t, b: m, answer: t * m, table: t });
      }
      return shuffle(facts);
    }

    // Multiple tables: build pool and pick 12 varied questions
    const pool = [];
    for (const t of tables) {
      for (let m = 1; m <= 12; m++) {
        pool.push({ a: t, b: m, answer: t * m, table: t });
      }
    }
    const mixed = shuffle(pool);
    // Guarantee at least one from each selected table if <= 12 tables
    const chosen = [];
    const usedKeys = new Set();

    for (const t of shuffle(tables)) {
      if (chosen.length >= 12) break;
      const candidate = mixed.find(q => q.table === t && !usedKeys.has(`${q.a}x${q.b}`));
      if (candidate) {
        chosen.push(candidate);
        usedKeys.add(`${candidate.a}x${candidate.b}`);
      }
    }

    for (const q of mixed) {
      if (chosen.length >= 12) break;
      const key = `${q.a}x${q.b}`;
      if (!usedKeys.has(key)) {
        chosen.push(q);
        usedKeys.add(key);
      }
    }

    return shuffle(chosen);
  }

  /**
   * Generate 4 smart multiple-choice options including the correct answer.
   */
  function generateChoices(a, b) {
    const correct = a * b;
    const candidates = new Set();

    const nearOffsets = [
      a * Math.max(1, b - 1),
      a * (b + 1),
      Math.max(1, a - 1) * b,
      (a + 1) * b,
      a * Math.max(1, b - 2),
      a * (b + 2),
      correct + 10,
      correct - 10,
      correct + 2,
      correct - 2,
      correct + 1,
      correct - 1
    ];

    for (const val of shuffle(nearOffsets)) {
      if (val > 0 && val !== correct) {
        candidates.add(val);
      }
      if (candidates.size >= 3) break;
    }

    // Fallback in rare edge cases (e.g. 1x1)
    let fallback = 2;
    while (candidates.size < 3) {
      if (fallback !== correct) candidates.add(fallback);
      fallback++;
    }

    return shuffle([correct, ...Array.from(candidates).slice(0, 3)]);
  }

  /**
   * Generate a kid-friendly Pit Crew Hint for a × b.
   */
  function generateHint(a, b) {
    if (b === 1) return `Any number × 1 stays the same!`;
    if (b === 2) return `Double ${a}: ${a} + ${a}`;
    if (b === 10) return `Add a 0 to the end of ${a}!`;
    if (b === 11 && a <= 9) return `Double digits! Write ${a} twice!`;
    if (b === 5) return `Half of ${a} × 10 (half of ${a * 10})!`;
    if (b === 9 && a <= 10) return `Try (${a} × 10) − ${a} = ${a * 10} − ${a}`;
    if (b > 5) {
      const rest = b - 5;
      return `Split it! (${a} × 5 = ${a * 5}) + (${a} × ${rest} = ${a * rest})`;
    }
    // Skip counting for smaller b (3, 4)
    const steps = [];
    for (let i = 1; i <= b; i++) steps.push(a * i);
    return `Count in ${a}s: ${steps.slice(0, -1).join(", ")}, ...?`;
  }

  return {
    CARS,
    FLAMES,
    TRACKS,
    RIVALS,
    SPEED_PRESETS,
    generateRaceQuestions,
    generateChoices,
    generateHint
  };
})();

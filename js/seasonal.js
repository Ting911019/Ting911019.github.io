(function (globalScope) {
  "use strict";

  const ArtPack = globalScope.SEASONAL_ART || (typeof require === "function" ? require("./seasonal-art.js") : null);

  const STORAGE_MODE_KEY = "portfolio_seasonal_mode";
  const STORAGE_MOTION_KEY = "portfolio_seasonal_motion";
  const STORAGE_ACTOR_MODE_PREFIX = "portfolio_seasonal_actor_mode_";
  const STORAGE_ACTOR_ID_PREFIX = "portfolio_seasonal_actor_id_";
  const STORAGE_NY_PLAYED_PREFIX = "portfolio_ny_finale_played_";
  const ACTOR_COOLDOWN_MS = 4000;
  const BUBBLE_DURATION_MS = 3800;
  const NY_CELEBRATION_GRACE_MS = 120000;
  const NY_FINALE_STATES = [
    "COUNTDOWN",
    "COUNTDOWN_COMPLETE",
    "CELEBRATION_ENTERING",
    "FIREWORKS_ACTIVE",
    "FIREWORKS_FINALE",
    "CELEBRATION_EXITING",
    "POST_CELEBRATION"
  ];
  const NY_OVERLAY_TIMINGS_MS = {
    LOW_AT: 1300,
    ACTIVE_AT: 3000,
    CROSSFIRE_AT: 8000,
    FINALE_AT: 13000,
    CLOSING_AT: 18000,
    EXITING_AT: 20400,
    COMPLETE_AT: 21500,
    HARD_DEADLINE: 24500,
    CARD_REPLAY: 4600
  };

  /**
   * Verified Gregorian dates (2025-2035) in Asia/Taipei.
   * Verifiable Source: Hong Kong Observatory (HKO) Gregorian-Lunar Calendar Conversion Tables
   * (https://www.hko.gov.hk/en/gmt/gmt.htm) & Taiwan CWA perpetual calendar.
   * Leap months in window: 2025 (Leap 6th), 2028 (Leap 5th), 2031 (Leap 3rd), 2033 (Leap 11th).
   * Lunar New Year's Eve (除夕) is always exact `cny - 1 day` across both 29-day small and 30-day large 12th lunar months.
   * Out-of-range years (<2025 or >2035) safely deactivate ONLY lunar holidays without guessing dates; Gregorian holidays stay active.
   */
  const LUNAR_YEAR_MIN = 2025;
  const LUNAR_YEAR_MAX = 2035;
  const LUNAR_HOLIDAY_TABLE_2025_2035 = {
    2025: { cny: "2025-01-29", dragonBoat: "2025-05-31", midAutumn: "2025-10-06" },
    2026: { cny: "2026-02-17", dragonBoat: "2026-06-19", midAutumn: "2026-09-25" },
    2027: { cny: "2027-02-06", dragonBoat: "2027-06-09", midAutumn: "2027-09-15" },
    2028: { cny: "2028-01-26", dragonBoat: "2028-05-28", midAutumn: "2028-10-03" },
    2029: { cny: "2029-02-13", dragonBoat: "2029-06-16", midAutumn: "2029-09-22" },
    2030: { cny: "2030-02-03", dragonBoat: "2030-06-05", midAutumn: "2030-09-12" },
    2031: { cny: "2031-01-23", dragonBoat: "2031-06-24", midAutumn: "2031-10-01" },
    2032: { cny: "2032-02-11", dragonBoat: "2032-06-12", midAutumn: "2032-09-19" },
    2033: { cny: "2033-01-31", dragonBoat: "2033-06-01", midAutumn: "2033-09-08" },
    2034: { cny: "2034-02-19", dragonBoat: "2034-06-20", midAutumn: "2034-09-27" },
    2035: { cny: "2035-02-08", dragonBoat: "2035-06-10", midAutumn: "2035-09-16" }
  };

  /**
   * Expandable Seasonal Theme Registry (All 7 holidays + Default baseline).
   */
  const SEASONAL_THEME_REGISTRY = {
    default: {
      id: "default",
      implemented: true,
      dateType: "none",
      priority: 0,
      icon: "✨",
      labels: { "zh-Hant": "預設主題", en: "Default" },
      greeting: { "zh-Hant": "", en: "" },
      particleType: "none",
      ambientPassType: null,
      actorIds: []
    },
    christmas: {
      id: "christmas",
      implemented: true,
      dateType: "gregorian",
      defaultStartMmDd: "12-20",
      defaultEndMmDd: "12-27",
      priority: 20,
      icon: "🎄",
      labels: { "zh-Hant": "聖誕節", en: "Christmas" },
      greeting: { "zh-Hant": "聖誕佳節愉快・冬日專案與資安研究筆記", en: "Season's Greetings · Winter Portfolio Edition" },
      particleType: "snow",
      ambientPassType: "christmas_sleigh",
      actorIds: ["snowman", "santa", "reindeer", "tree", "gift"]
    },
    new_year: {
      id: "new_year",
      implemented: true,
      dateType: "gregorian",
      defaultStartMmDd: "12-28",
      defaultEndMmDd: "01-03",
      priority: 30,
      icon: "🎆",
      labels: { "zh-Hant": "跨年", en: "New Year" },
      greeting: { "zh-Hant": "新年快樂・迎向下一階段技術里程碑", en: "Happy New Year · Ready for Next Milestones" },
      particleType: "fireworks",
      ambientPassType: null,
      actorIds: ["firework", "clock", "confetti", "star"]
    },
    halloween: {
      id: "halloween",
      implemented: true,
      dateType: "gregorian",
      defaultStartMmDd: "10-25",
      defaultEndMmDd: "11-01",
      priority: 20,
      icon: "🎃",
      labels: { "zh-Hant": "萬聖節", en: "Halloween" },
      greeting: { "zh-Hant": "萬聖夜奇幻角落・友善彩蛋互動中", en: "Spooky-Cute Halloween Edition" },
      particleType: "sparks_amber",
      ambientPassType: "halloween_bat",
      actorIds: ["pumpkin", "ghost", "bat", "spider", "black_cat", "vampire"]
    },
    lunar_new_year: {
      id: "lunar_new_year",
      implemented: true,
      dateType: "lunar",
      lunarKey: "cny",
      offsetStartDays: -2,
      offsetEndDays: 4,
      priority: 40,
      icon: "🏮",
      labels: { "zh-Hant": "農曆新年", en: "Lunar New Year" },
      greeting: { "zh-Hant": "新春愉快・歲歲平安萬事如意", en: "Happy Lunar New Year · Joy & Prosperity" },
      particleType: "plum_gold",
      ambientPassType: "lny_lion",
      actorIds: ["red_envelope", "gold_ingot", "lion_dance", "lantern", "caishen", "annual_zodiac"]
    },
    lantern_festival: {
      id: "lantern_festival",
      implemented: true,
      dateType: "lunar",
      lunarKey: "lantern",
      offsetStartDays: -1,
      offsetEndDays: 1,
      priority: 35,
      icon: "🏮",
      labels: { "zh-Hant": "元宵節", en: "Lantern Festival" },
      greeting: { "zh-Hant": "元宵佳節愉快・賞花燈猜燈謎", en: "Happy Lantern Festival · Riddles & Warm Glow" },
      particleType: "sky_lanterns",
      ambientPassType: null,
      actorIds: ["festival_lantern", "rabbit_lantern", "tangyuan"]
    },
    dragon_boat: {
      id: "dragon_boat",
      implemented: true,
      dateType: "lunar",
      lunarKey: "dragonBoat",
      offsetStartDays: -1,
      offsetEndDays: 1,
      priority: 20,
      icon: "🐉",
      labels: { "zh-Hant": "端午節", en: "Dragon Boat Festival" },
      greeting: { "zh-Hant": "端午安康・龍舟競渡迎盛夏", en: "Happy Dragon Boat Festival · Peace & Wellness" },
      particleType: "mugwort_leaves",
      ambientPassType: "dragon_boat_pass",
      actorIds: ["dragon_boat", "zongzi", "sachet", "mugwort_calamus", "realgar_wine", "xuxian_bainiangzi"]
    },
    mid_autumn: {
      id: "mid_autumn",
      implemented: true,
      dateType: "lunar",
      lunarKey: "midAutumn",
      offsetStartDays: -1,
      offsetEndDays: 1,
      priority: 25,
      icon: "🌕",
      labels: { "zh-Hant": "中秋節", en: "Mid-Autumn Festival" },
      greeting: { "zh-Hant": "花好月圓人團圓・中秋佳節愉快", en: "Happy Mid-Autumn Festival · Full Moon & Reunion" },
      particleType: "osmanthus",
      ambientPassType: "chang_e_flight",
      actorIds: ["jade_rabbit", "full_moon", "mooncake", "pomelo", "wu_gang", "chang_e", "moon_bbq"]
    }
  };

  function buildDefaultThemeEntry(id) {
    const def = SEASONAL_THEME_REGISTRY[id];
    const actorsMap = {};
    (def.actorIds || []).forEach((aid) => { actorsMap[aid] = true; });
    return {
      enabled: true,
      priority: def.priority,
      motionEnabled: true,
      sitewideEffectsEnabled: true,
      interactiveSceneEnabled: true,
      dateMode: "auto",
      startMmDd: def.defaultStartMmDd || "",
      endMmDd: def.defaultEndMmDd || "",
      bannerEnabled: true,
      defaultActorMode: "random",
      defaultActorId: (def.actorIds && def.actorIds[0]) || "",
      actors: actorsMap
    };
  }

  function getDefaultSsotSeasonalConfig() {
    const themes = {};
    Object.keys(SEASONAL_THEME_REGISTRY).forEach((id) => {
      if (id !== "default") themes[id] = buildDefaultThemeEntry(id);
    });
    return {
      visibility: "public",
      engineEnabled: true,
      timezone: "Asia/Taipei",
      respectReducedMotion: true,
      defaultMotionEnabled: true,
      flyoverFrequency: "normal",
      effectDensity: "normal",
      themes
    };
  }

  function parseValidIsoDate(value) {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    const m = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(trimmed);
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    const check = new Date(Date.UTC(y, mo - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() + 1 !== mo || check.getUTCDate() !== d) {
      return null;
    }
    return { year: y, month: mo, day: d, iso: trimmed, mmdd: `${m[2]}-${m[3]}` };
  }

  function addDaysToIso(isoDate, deltaDays) {
    const parsed = parseValidIsoDate(isoDate);
    if (!parsed) return null;
    const dt = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + Number(deltaDays || 0)));
    const y = String(dt.getUTCFullYear()).padStart(4, "0");
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getTaipeiParts(dateInput) {
    if (typeof dateInput === "string") {
      const parsed = parseValidIsoDate(dateInput);
      if (parsed) {
        return { ...parsed, hour: 12, minute: 0, second: 0 };
      }
    }
    const dt = dateInput instanceof Date && !Number.isNaN(dateInput.getTime()) ? dateInput : new Date();
    try {
      const fmt = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Taipei",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
      });
      const map = {};
      fmt.formatToParts(dt).forEach((p) => { map[p.type] = p.value; });
      const iso = `${map.year}-${map.month}-${map.day}`;
      const parsed = parseValidIsoDate(iso);
      if (parsed) {
        return {
          ...parsed,
          hour: Number(map.hour || 0) % 24,
          minute: Number(map.minute || 0),
          second: Number(map.second || 0)
        };
      }
    } catch (_) {
      // Fallback UTC+8
    }
    const t = new Date(dt.getTime() + 8 * 3600 * 1000);
    const y = String(t.getUTCFullYear()).padStart(4, "0");
    const m = String(t.getUTCMonth() + 1).padStart(2, "0");
    const d = String(t.getUTCDate()).padStart(2, "0");
    const parsed = parseValidIsoDate(`${y}-${m}-${d}`);
    return { ...parsed, hour: t.getUTCHours(), minute: t.getUTCMinutes(), second: t.getUTCSeconds() };
  }

  function formatTaipeiDate(dateInput) {
    const p = getTaipeiParts(dateInput);
    return { year: p.year, month: p.month, day: p.day, iso: p.iso, mmdd: p.mmdd };
  }

  function isValidMmDd(value) {
    if (typeof value !== "string") return false;
    const m = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(value.trim());
    if (!m) return false;
    const check = new Date(Date.UTC(2024, Number(m[1]) - 1, Number(m[2])));
    return check.getUTCMonth() + 1 === Number(m[1]) && check.getUTCDate() === Number(m[2]);
  }

  function mmddToInt(mmdd) {
    const parts = mmdd.split("-");
    return Number(parts[0]) * 100 + Number(parts[1]);
  }

  function matchesMmDdRange(currentMmDd, startMmDd, endMmDd) {
    if (!isValidMmDd(currentMmDd) || !isValidMmDd(startMmDd) || !isValidMmDd(endMmDd)) return false;
    const cur = mmddToInt(currentMmDd);
    const start = mmddToInt(startMmDd);
    const end = mmddToInt(endMmDd);
    return start <= end ? (cur >= start && cur <= end) : (cur >= start || cur <= end);
  }

  function getLunarWindowForYear(themeDef, year) {
    if (year < LUNAR_YEAR_MIN || year > LUNAR_YEAR_MAX) return null;
    const row = LUNAR_HOLIDAY_TABLE_2025_2035[year];
    if (!row || !themeDef) return null;
    const anchorIso = themeDef.lunarKey === "lantern" ? addDaysToIso(row.cny, 14) : (row[themeDef.lunarKey] || null);
    if (!anchorIso) return null;
    const startIso = addDaysToIso(anchorIso, themeDef.offsetStartDays || 0);
    const endIso = addDaysToIso(anchorIso, themeDef.offsetEndDays || 0);
    return (startIso && endIso) ? { startIso, endIso, anchorIso } : null;
  }

  function getLunarYearForTaipeiDate(taipeiDateInput) {
    const parsed = typeof taipeiDateInput === "string"
      ? parseValidIsoDate(taipeiDateInput)
      : (taipeiDateInput && taipeiDateInput.iso ? taipeiDateInput : formatTaipeiDate(taipeiDateInput));
    if (!parsed) return { lunarYear: 2026, isExact: false };
    const row = LUNAR_HOLIDAY_TABLE_2025_2035[parsed.year];
    if (row) {
      return {
        lunarYear: parsed.iso < row.cny ? parsed.year - 1 : parsed.year,
        isExact: true
      };
    }
    return { lunarYear: parsed.year, isExact: false };
  }

  const SEXAGENARY_STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  const SEXAGENARY_STEMS_EN = ["Jia", "Yi", "Bing", "Ding", "Wu", "Ji", "Geng", "Xin", "Ren", "Gui"];
  const SEXAGENARY_BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  const SEXAGENARY_BRANCHES_EN = ["zi", "chou", "yin", "mao", "chen", "si", "wu", "wei", "shen", "you", "xu", "hai"];

  function getSexagenaryYear(lunarYear) {
    const offset = ((Number(lunarYear) || 2026) - 4);
    const stemIdx = ((offset % 10) + 10) % 10;
    const branchIdx = ((offset % 12) + 12) % 12;
    return {
      zh: `${SEXAGENARY_STEMS[stemIdx]}${SEXAGENARY_BRANCHES[branchIdx]}`,
      en: `${SEXAGENARY_STEMS_EN[stemIdx]}${SEXAGENARY_BRANCHES_EN[branchIdx]}`
    };
  }

  function getZodiacInfoForDate(taipeiDateInput) {
    const { lunarYear, isExact } = getLunarYearForTaipeiDate(taipeiDateInput);
    const zodiac = (ArtPack && typeof ArtPack.getZodiacForYear === "function")
      ? ArtPack.getZodiacForYear(lunarYear)
      : null;
    const sexagenary = getSexagenaryYear(lunarYear);
    return { lunarYear, isExactLunarYear: isExact, zodiac, sexagenary };
  }

  function isThemeScheduledOnDate(themeId, taipeiDateObj, themeCfg) {
    const def = SEASONAL_THEME_REGISTRY[themeId];
    if (!def || themeId === "default" || !themeCfg || themeCfg.enabled !== true) return false;

    if (themeCfg.dateMode === "custom" && isValidMmDd(themeCfg.startMmDd) && isValidMmDd(themeCfg.endMmDd)) {
      return matchesMmDdRange(taipeiDateObj.mmdd, themeCfg.startMmDd, themeCfg.endMmDd);
    }

    if (def.dateType === "gregorian") {
      const start = isValidMmDd(themeCfg.startMmDd) ? themeCfg.startMmDd : def.defaultStartMmDd;
      const end = isValidMmDd(themeCfg.endMmDd) ? themeCfg.endMmDd : def.defaultEndMmDd;
      return matchesMmDdRange(taipeiDateObj.mmdd, start, end);
    }

    if (def.dateType === "lunar") {
      // Check year-1..year+1 solely for valid 2025..2035 years; out-of-range lunar years degrade safely
      const years = [taipeiDateObj.year - 1, taipeiDateObj.year, taipeiDateObj.year + 1];
      return years.some((y) => {
        const win = getLunarWindowForYear(def, y);
        return Boolean(win && taipeiDateObj.iso >= win.startIso && taipeiDateObj.iso <= win.endIso);
      });
    }

    return false;
  }

  function mergeSsotSeasonalConfig(rawCfg) {
    const base = getDefaultSsotSeasonalConfig();
    if (!rawCfg || typeof rawCfg !== "object") return base;
    if (typeof rawCfg.engineEnabled === "boolean") base.engineEnabled = rawCfg.engineEnabled;
    if (typeof rawCfg.respectReducedMotion === "boolean") base.respectReducedMotion = rawCfg.respectReducedMotion;
    if (typeof rawCfg.defaultMotionEnabled === "boolean") base.defaultMotionEnabled = rawCfg.defaultMotionEnabled;
    if (["low", "normal", "high"].includes(rawCfg.flyoverFrequency)) base.flyoverFrequency = rawCfg.flyoverFrequency;
    if (["normal", "minimal"].includes(rawCfg.effectDensity)) base.effectDensity = rawCfg.effectDensity;

    const rawThemes = rawCfg.themes && typeof rawCfg.themes === "object" ? rawCfg.themes : {};
    Object.keys(base.themes).forEach((id) => {
      const incoming = rawThemes[id];
      if (!incoming || typeof incoming !== "object") return;
      const dst = base.themes[id];
      ["enabled", "motionEnabled", "sitewideEffectsEnabled", "interactiveSceneEnabled", "bannerEnabled"].forEach((bk) => {
        if (typeof incoming[bk] === "boolean") dst[bk] = incoming[bk];
      });
      if (typeof incoming.priority === "number" && Number.isFinite(incoming.priority)) {
        dst.priority = Math.max(0, Math.min(1000, Math.round(incoming.priority)));
      }
      if (incoming.dateMode === "auto" || incoming.dateMode === "custom") dst.dateMode = incoming.dateMode;
      ["startMmDd", "endMmDd"].forEach((mk) => {
        if (typeof incoming[mk] === "string" && (incoming[mk] === "" || isValidMmDd(incoming[mk]))) {
          dst[mk] = incoming[mk];
        }
      });
      if (incoming.defaultActorMode === "random" || incoming.defaultActorMode === "fixed") {
        dst.defaultActorMode = incoming.defaultActorMode;
      }
      if (typeof incoming.defaultActorId === "string" && Object.prototype.hasOwnProperty.call(dst.actors, incoming.defaultActorId)) {
        dst.defaultActorId = incoming.defaultActorId;
      }
      if (incoming.actors && typeof incoming.actors === "object") {
        Object.keys(dst.actors).forEach((aid) => {
          if (typeof incoming.actors[aid] === "boolean") dst.actors[aid] = incoming.actors[aid];
        });
      }
      // Backward compatibility for Phase 7 Christmas specific fields if saved from 0.6.0-dev
      if (id === "christmas") {
        if (typeof incoming.snowmanInteractive === "boolean") dst.actors.snowman = incoming.snowmanInteractive;
        if (typeof incoming.santaInteractive === "boolean") dst.actors.santa = incoming.santaInteractive;
        if (typeof incoming.sleighFlyoverEnabled === "boolean") dst.sitewideEffectsEnabled = incoming.sleighFlyoverEnabled;
        if (["normal", "minimal"].includes(incoming.effectDensity)) base.effectDensity = incoming.effectDensity;
      }
    });
    return base;
  }

  function isLoopbackLocation(loc) {
    if (!loc || typeof loc.hostname !== "string") return false;
    return loc.hostname === "127.0.0.1" || loc.hostname === "localhost" || loc.hostname === "[::1]";
  }

  function extractQuerySeasonalDate(querySearch) {
    if (typeof querySearch !== "string" || !querySearch) return null;
    try {
      const cleaned = querySearch.startsWith("?") ? querySearch.slice(1) : querySearch;
      const params = new URLSearchParams(cleaned);
      return parseValidIsoDate(params.get("seasonalDate"));
    } catch (_) {
      return null;
    }
  }

  function extractQueryNySimulation(querySearch) {
    if (typeof querySearch !== "string" || !querySearch) return null;
    try {
      const cleaned = querySearch.startsWith("?") ? querySearch.slice(1) : querySearch;
      const params = new URLSearchParams(cleaned);
      const rawSec = params.get("nyCountdownSec");
      const rawFinale = (params.get("nyFinale") || "").trim().toLowerCase();
      const rawStage = (params.get("nyStage") || "").trim().toLowerCase();
      let countdownSec = null;
      if (rawSec !== null && /^\d+$/.test(rawSec.trim())) {
        countdownSec = Math.max(1, Math.min(60, parseInt(rawSec.trim(), 10)));
      }
      const validFinales = ["celebration", "post", "card-replay", "full-replay"];
      const finale = validFinales.includes(rawFinale) ? rawFinale : null;
      const validStages = ["complete", "entering", "low", "ascending", "active", "crossfire", "finale", "closing", "exiting"];
      const stage = validStages.includes(rawStage) ? rawStage : null;
      if (countdownSec === null && !finale) return null;
      return { countdownSec, finale, stage };
    } catch (_) {
      return null;
    }
  }

  function resolveSeasonalState(options) {
    const opts = options || {};
    const cfg = mergeSsotSeasonalConfig(opts.ssotConfig);
    const allowDebug = opts.allowDebugParams !== undefined
      ? Boolean(opts.allowDebugParams)
      : Boolean(globalScope.SITE_CONFIG && globalScope.SITE_CONFIG.allowSeasonalDebugParams === true);

    const nyQaSim = allowDebug ? extractQueryNySimulation(opts.querySearch || "") : null;
    const explicitSimDate = allowDebug ? extractQuerySeasonalDate(opts.querySearch || "") : null;
    const impliedNyDate = (!explicitSimDate && nyQaSim)
      ? parseValidIsoDate(nyQaSim.finale ? "2027-01-01" : "2026-12-31")
      : null;
    const simDate = explicitSimDate || impliedNyDate;
    const taipeiDate = simDate || formatTaipeiDate(opts.nowDate);
    const registryKeys = Object.keys(SEASONAL_THEME_REGISTRY);

    let autoMatchedThemeId = "default";
    if (cfg.engineEnabled) {
      const candidates = [];
      registryKeys.forEach((id, idx) => {
        if (id === "default") return;
        const def = SEASONAL_THEME_REGISTRY[id];
        const themeCfg = cfg.themes[id];
        if (isThemeScheduledOnDate(id, taipeiDate, themeCfg)) {
          const priority = themeCfg && typeof themeCfg.priority === "number" ? themeCfg.priority : def.priority;
          candidates.push({ id, priority, order: idx });
        }
      });
      candidates.sort((a, b) => (b.priority - a.priority) || (a.order - b.order));
      if (candidates.length > 0) autoMatchedThemeId = candidates[0].id;
    }

    const rawMode = typeof opts.visitorMode === "string" ? opts.visitorMode.trim() : "auto";
    let mode = "auto";
    let activeThemeId = autoMatchedThemeId;

    if (!cfg.engineEnabled) {
      mode = rawMode === "default" ? "default" : "auto";
      activeThemeId = "default";
    } else if (rawMode === "default") {
      mode = "default";
      activeThemeId = "default";
    } else if (rawMode !== "auto" && SEASONAL_THEME_REGISTRY[rawMode]) {
      const targetCfg = cfg.themes[rawMode];
      if (!targetCfg || targetCfg.enabled !== false) {
        mode = rawMode;
        activeThemeId = rawMode;
      }
    }

    const activeCfg = cfg.themes[activeThemeId];
    const osReduced = Boolean(opts.osReducedMotion);
    const rawMotion = typeof opts.visitorMotion === "string" ? opts.visitorMotion : "inherit";

    let motionEnabled = false;
    if (activeThemeId !== "default" && cfg.engineEnabled) {
      if (cfg.respectReducedMotion && osReduced) {
        motionEnabled = false;
      } else if (rawMotion === "off") {
        motionEnabled = false;
      } else if (rawMotion === "on") {
        motionEnabled = true;
      } else {
        motionEnabled = Boolean(cfg.defaultMotionEnabled && (!activeCfg || activeCfg.motionEnabled !== false));
      }
    }

    const bannerEnabled = Boolean(activeThemeId !== "default" && (!activeCfg || activeCfg.bannerEnabled !== false));
    const sitewideEffectsEnabled = Boolean(activeThemeId !== "default" && motionEnabled && (!activeCfg || activeCfg.sitewideEffectsEnabled !== false));

    const contentDef = ArtPack && ArtPack.SEASONAL_THEMES_CONTENT[activeThemeId];
    const allActors = contentDef ? contentDef.actors : [];
    const enabledActors = (activeCfg && activeCfg.actors)
      ? allActors.filter((a) => activeCfg.actors[a.id] !== false)
      : allActors;

    const interactiveSceneEnabled = Boolean(
      activeThemeId !== "default" &&
      cfg.engineEnabled &&
      (!activeCfg || activeCfg.interactiveSceneEnabled !== false) &&
      enabledActors.length > 0
    );

    const flyImmediately = Boolean(
      allowDebug &&
      sitewideEffectsEnabled &&
      typeof opts.querySearch === "string" &&
      opts.querySearch.includes("seasonalFlyNow=1")
    );
    const zodiacMeta = getZodiacInfoForDate(taipeiDate);

    return {
      activeThemeId,
      autoMatchedThemeId,
      mode,
      motionEnabled,
      bannerEnabled,
      sitewideEffectsEnabled,
      interactiveSceneEnabled,
      enabledActorIds: enabledActors.map((a) => a.id),
      flyoverFrequency: cfg.flyoverFrequency,
      effectDensity: cfg.effectDensity,
      flyImmediately,
      osReducedMotion: osReduced,
      taipeiDate: taipeiDate.iso,
      lunarYear: zodiacMeta.lunarYear,
      isExactLunarYear: zodiacMeta.isExactLunarYear,
      zodiac: zodiacMeta.zodiac,
      sexagenary: zodiacMeta.sexagenary,
      isSimulatedDate: Boolean(simDate),
      nyQaSim,
      allowDebugParams: allowDebug,
      engineEnabled: cfg.engineEnabled
    };
  }

  /**
   * Compute continuous analog clock hand angles (degrees clockwise from 12 o'clock)
   * strictly in Asia/Taipei time.
   * - Official / normal browsing mode passes `new Date()` (live real-time clock).
   * - QA / debug simulated date mode passes ISO string `YYYY-MM-DD` (reproducible Taipei 12:00:00).
   */
  function computeClockHandAngles(dateInput) {
    const parts = getTaipeiParts(dateInput);
    const secondDeg = parts.second * 6;
    const minuteDeg = (parts.minute + parts.second / 60) * 6;
    const hourDeg = ((parts.hour % 12) + parts.minute / 60 + parts.second / 3600) * 30;
    const pad = (n) => String(n).padStart(2, "0");
    return {
      hour: parts.hour,
      minute: parts.minute,
      second: parts.second,
      timeLabel: `${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`,
      hourDeg: Number(hourDeg.toFixed(2)),
      minuteDeg: Number(minuteDeg.toFixed(2)),
      secondDeg: Number(secondDeg.toFixed(2))
    };
  }

  /**
   * Compute Asia/Taipei countdown to next Jan 1 00:00:00 (targetYear = parts.year + 1).
   * When midnight passes into Jan 1–3, shows the New Year greeting AND immediately rolls over
   * the countdown target to next year's Jan 1 00:00:00.
   */
  function calcNewYearCountdown(nowDateInput, lang) {
    const parts = getTaipeiParts(nowDateInput);
    const targetYear = parts.year + 1;
    // Compute exact UTC epoch diff using UTC+8 fixed offset (Taiwan has zero DST)
    const nowUtcMs = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour - 8, parts.minute, parts.second);
    const targetUtcMs = Date.UTC(targetYear, 0, 1, -8, 0, 0);
    const diffSec = Math.max(0, Math.floor((targetUtcMs - nowUtcMs) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hrs = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    const pad = (n) => String(n).padStart(2, "0");

    if (parts.month === 1 && parts.day <= 3) {
      return lang === "en"
        ? `Happy New Year ${parts.year}! Countdown to ${targetYear} (Taipei): ${days}d ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`
        : `${parts.year} 新年快樂！距離 ${targetYear} 台北跨年：${days} 天 ${pad(hrs)} 時 ${pad(mins)} 分 ${pad(secs)} 秒`;
    }
    return lang === "en"
      ? `Countdown to ${targetYear} (Taipei): ${days}d ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`
      : `距離 ${targetYear} 台北跨年：${days} 天 ${pad(hrs)} 時 ${pad(mins)} 分 ${pad(secs)} 秒`;
  }

  /**
   * Year-agnostic Asia/Taipei New Year event & grace-window status.
   * Handles pre-midnight countdown (Dec 28..31 -> targetYear = parts.year + 1),
   * initial midnight grace window (Jan 1 00:00:00..00:02:00 -> auto celebration eligible),
   * and expired New Year arrival (Jan 1 00:02:01..Jan 3 23:59:59 -> skip forced overlay -> POST_CELEBRATION).
   */
  function computeTaipeiNewYearStatus(nowDateInput) {
    const parts = getTaipeiParts(nowDateInput);
    const nowUtcMs = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour - 8, parts.minute, parts.second);
    const jan1UtcMs = Date.UTC(parts.year, 0, 1, -8, 0, 0);
    const nextMidnightUtcMs = Date.UTC(parts.year + 1, 0, 1, -8, 0, 0);
    const isJanWindow = parts.month === 1 && parts.day <= 3;
    const elapsedSinceJan1Ms = nowUtcMs - jan1UtcMs;
    const isGraceWindow = Boolean(isJanWindow && elapsedSinceJan1Ms >= 0 && elapsedSinceJan1Ms <= NY_CELEBRATION_GRACE_MS);
    const isExpiredWindow = Boolean(isJanWindow && elapsedSinceJan1Ms > NY_CELEBRATION_GRACE_MS);
    const eventYear = isJanWindow ? parts.year : (parts.year + 1);
    const diffSecToNext = Math.max(0, Math.floor((nextMidnightUtcMs - nowUtcMs) / 1000));
    return {
      parts,
      nowUtcMs,
      eventYear,
      targetYear: parts.year + 1,
      diffSec: isJanWindow ? 0 : diffSecToNext,
      diffSecToNext,
      isJanWindow,
      isGraceWindow,
      isExpiredWindow
    };
  }

  /* ==============================================================
   * Controller: Universal Single-Actor + Ambient + Full Lifecycle
   * ============================================================== */
  function createEngineController() {
    let rafId = null;
    let lnyBoundsRafId = null;
    let ambientTimerId = null;
    let ambientCleanTimerId = null;
    let midnightTimerId = null;
    let clockIntervalId = null;
    let clockVisibilityDisposer = null;
    let clockSpinRafId = null;
    let clockSpinActive = false;
    let clockSyncCallback = null;
    let bubbleTimerId = null;
    const fxTimerIds = new Set();
    const fcTimerIds = new Set();
    let fcLifecycleState = {
      active: false,
      round: 0,
      phase: "idle",
      totalPerSide: 10,
      poppedLeft: 0,
      poppedRight: 0,
      activeBurstCount: 0,
      emberLit: false,
      totalBurstsTriggered: 0,
      roundMaxPopPerSegment: 0
    };
    const disposers = [];
    const stageDisposers = [];

    let lastPassDir = "rtl";
    let halloweenPassIdx = 0;
    let currentResolved = null;
    let currentSsotCfg = null;
    let currentLang = "zh-Hant";
    let isPopoverOpen = false;
    let lastTriggerFocus = null;
    let riddleIndex = 0;
    let riddleRevealed = false;
    let lastBlessingIdx = -1;
    const activeActorByTheme = {};
    const lastRandomByTheme = {};
    const cooldownUntil = {};

    // New Year Taipei 101 Celebration Finale State Machine & Bounded Resource Trackers
    let nyState = "COUNTDOWN";
    let nyEventYear = null;
    let nyLastObservedTargetYear = null;
    let nyLastObservedRemainingSec = null;
    let nyQaStartWallMs = null;
    let nyOverlayEl = null;
    let nyOverlaySavedScroll = { x: 0, y: 0 };
    let nyOverlaySavedFocus = null;
    let nyQaBootstrapped = false;
    let nyCardReplayTimerId = null;
    let nyCardRunner = null;
    let nyOverlayRunner = null;
    const nyTimers = new Set();
    const nyOverlayDisposers = [];

    function scheduleNyTimer(fn, delayMs) {
      const tid = setTimeout(() => {
        nyTimers.delete(tid);
        fn();
      }, delayMs);
      nyTimers.add(tid);
      return tid;
    }

    function clearNyTimers() {
      nyTimers.forEach((tid) => clearTimeout(tid));
      nyTimers.clear();
    }

    function isVisitorTypingInFormField() {
      if (typeof document === "undefined") return false;
      const ae = document.activeElement;
      if (!ae || !ae.tagName) return false;
      const tag = String(ae.tagName).toUpperCase();
      if (tag === "TEXTAREA" || tag === "SELECT") return true;
      if (tag === "INPUT") {
        const tp = String(ae.type || "text").toLowerCase();
        return !["button", "submit", "reset", "checkbox", "radio"].includes(tp);
      }
      return Boolean(ae.isContentEditable);
    }

    function createTaipei101FireworksRunner(canvas, containerEl, svgEl, opts) {
      const cfg = opts || {};
      const mode = cfg.mode === "card" ? "card" : "overlay";
      const motionEnabled = cfg.motionEnabled !== false;
      const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
      const dpr = Math.min(typeof window !== "undefined" && window.devicePixelRatio ? window.devicePixelRatio : 1, 2);
      const palettes = [
        ["#fde047", "#f59e0b", "#fef08a", "#ffffff"],
        ["#f8fafc", "#e2e8f0", "#fde047", "#93c5fd"],
        ["#f43f5e", "#fb7185", "#fde047", "#fda4af"],
        ["#38bdf8", "#60a5fa", "#f8fafc", "#67e8f9"],
        ["#a855f7", "#c084fc", "#f8fafc", "#fde047"],
        ["#34d399", "#2dd4bf", "#fef08a", "#f8fafc"]
      ];
      const anchorsRaw = (ArtPack && Array.isArray(ArtPack.TAIPEI101_LAUNCH_ANCHORS) && ArtPack.TAIPEI101_LAUNCH_ANCHORS.length > 0)
        ? ArtPack.TAIPEI101_LAUNCH_ANCHORS
        : [{ id: "spire_apex", band: "spire", tier: 10, side: "center", x: 180, y: 38, angleDeg: -90 }];
      const vb = (ArtPack && ArtPack.TAIPEI101_VIEWBOX) || { minX: 55, minY: 18, w: 250, h: 432, cardW: 180, cardH: 156, cardTx: 35, cardTy: 5, cardScale: 0.305 };

      let cssW = 360;
      let cssH = 480;
      let activeRaf = null;
      let destroyed = false;
      let currentPhase = cfg.initialStage || (mode === "card" ? "card" : "entering");
      let seq = 0;
      let syncWaveIdx = 0;
      let ascendTierCursor = 1;
      let lastLaunchAt = 0;
      const startedAtMs = Date.now();
      const rockets = [];
      const sparks = [];
      const launchedBands = new Set();
      const launchedAnchorIds = [];
      const syncWavesLog = [];

      function getDynamicCaps() {
        const viewportIsNarrow = isMobile || cssW <= 768;
        const areaRatio = Math.max(0.8, Math.min(1.65, (cssW * cssH) / (1440 * 900)));
        return {
          maxConcurrentRockets: mode === "card" ? 8 : (viewportIsNarrow ? 26 : Math.round(46 * areaRatio)),
          maxParticles: mode === "card" ? 170 : (viewportIsNarrow ? 520 : Math.min(1250, Math.round(880 * areaRatio)))
        };
      }

      const ctx = canvas && typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;

      function syncSize() {
        if (!canvas) return;
        const rect = containerEl && typeof containerEl.getBoundingClientRect === "function" ? containerEl.getBoundingClientRect() : null;
        cssW = rect && rect.width > 20 ? Math.round(rect.width) : (mode === "card" ? 280 : (typeof window !== "undefined" ? (window.innerWidth || 1280) : 1280));
        cssH = rect && rect.height > 20 ? Math.round(rect.height) : (mode === "card" ? 220 : (typeof window !== "undefined" ? (window.innerHeight || 720) : 720));
        canvas.width = Math.max(1, Math.round(cssW * dpr));
        canvas.height = Math.max(1, Math.round(cssH * dpr));
        if (ctx && typeof ctx.setTransform === "function") {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }

      function computePixelAnchors() {
        const vbW = mode === "card" ? vb.cardW : vb.w;
        const vbH = mode === "card" ? vb.cardH : vb.h;
        const minX = mode === "card" ? 0 : (vb.minX || 0);
        const minY = mode === "card" ? 0 : (vb.minY || 0);
        const cRect = containerEl && typeof containerEl.getBoundingClientRect === "function" ? containerEl.getBoundingClientRect() : null;
        const sRect = svgEl && typeof svgEl.getBoundingClientRect === "function" ? svgEl.getBoundingClientRect() : null;
        let scale = Math.min(cssW / vbW, cssH / vbH);
        let offX = (cssW - vbW * scale) / 2;
        let offY = (cssH - vbH * scale) / 2;
        if (cRect && sRect && sRect.width > 10 && sRect.height > 10) {
          scale = Math.min(sRect.width / vbW, sRect.height / vbH);
          offX = (sRect.left - cRect.left) + (sRect.width - vbW * scale) / 2;
          offY = (sRect.top - cRect.top) + (sRect.height - vbH * scale) / 2;
        }
        return anchorsRaw.map((a) => {
          const ux = mode === "card" ? (a.x * vb.cardScale + vb.cardTx) : (a.x - minX);
          const uy = mode === "card" ? (a.y * vb.cardScale + vb.cardTy) : (a.y - minY);
          return {
            ...a,
            px: offX + ux * scale,
            py: offY + uy * scale,
            renderScale: scale
          };
        });
      }

      function pushSpark(item, maxParticlesCap) {
        if (sparks.length >= maxParticlesCap) return false;
        sparks.push(item);
        return true;
      }

      function spawnFanFountain(anchor, pal, countOverride) {
        if (destroyed || !motionEnabled) return 0;
        const { maxParticles } = getDynamicCaps();
        launchedBands.add(anchor.band);
        if (launchedAnchorIds.length < 120) launchedAnchorIds.push(anchor.id);
        const scaleF = mode === "card" ? 0.35 : Math.max(0.75, Math.min(1.5, cssH / 880));
        const count = countOverride || (mode === "card" ? 6 : 12);
        const baseDeg = anchor.angleDeg;
        const palette = pal || palettes[0];
        let created = 0;
        for (let i = 0; i < count; i++) {
          const spread = ((i / Math.max(1, count - 1)) - 0.5) * 46 + ((i % 3) - 1) * 4;
          const rad = ((baseDeg + spread) * Math.PI) / 180;
          const spd = (3.4 + (i % 4) * 0.95) * scaleF;
          if (pushSpark({
            x: anchor.px,
            y: anchor.py,
            prevX: anchor.px,
            prevY: anchor.py,
            vx: Math.cos(rad) * spd,
            vy: Math.sin(rad) * spd,
            life: 1,
            decay: 0.022 + (i % 3) * 0.004,
            gravity: 0.055 * scaleF,
            drag: 0.964,
            color: palette[i % palette.length],
            size: (mode === "card" ? 1.4 : 2.1) * Math.max(0.85, scaleF * 0.85),
            twinkle: i % 2 === 0
          }, maxParticles)) created += 1;
        }
        return created;
      }

      function spawnGoldenWaterfall(anchor, countOverride) {
        if (destroyed || !motionEnabled) return 0;
        const { maxParticles } = getDynamicCaps();
        launchedBands.add(anchor.band);
        if (launchedAnchorIds.length < 120) launchedAnchorIds.push(anchor.id);
        const scaleF = mode === "card" ? 0.35 : Math.max(0.75, Math.min(1.5, cssH / 880));
        const count = countOverride || (mode === "card" ? 7 : 14);
        const dirX = anchor.side === "left" ? -1 : (anchor.side === "right" ? 1 : 0);
        const fallPalette = ["#fef08a", "#fde047", "#f59e0b", "#ffffff"];
        let created = 0;
        for (let i = 0; i < count; i++) {
          const vx = (dirX * (1.2 + (i % 4) * 0.65) + ((i % 5) - 2) * 0.25) * scaleF;
          const vy = (-0.65 - (i % 3) * 0.45) * scaleF;
          if (pushSpark({
            x: anchor.px,
            y: anchor.py,
            prevX: anchor.px,
            prevY: anchor.py,
            vx,
            vy,
            life: 1.05,
            decay: 0.011 + (i % 3) * 0.0025,
            gravity: 0.046 * scaleF,
            drag: 0.976,
            color: fallPalette[i % fallPalette.length],
            size: (mode === "card" ? 1.4 : 2.2) * Math.max(0.85, scaleF * 0.85),
            twinkle: true
          }, maxParticles)) created += 1;
        }
        return created;
      }

      function launchFromAnchor(anchor, scaleSpeed, optsRocket) {
        if (destroyed || !motionEnabled) return false;
        const { maxConcurrentRockets } = getDynamicCaps();
        if (rockets.length >= maxConcurrentRockets) return false;
        const rCfg = optsRocket || {};
        const speedMul = scaleSpeed || 1;
        const angleOffset = typeof rCfg.angleOffsetDeg === "number" ? rCfg.angleOffsetDeg : 0;
        const rad = ((anchor.angleDeg + angleOffset) * Math.PI) / 180;
        const scaleF = mode === "card" ? 0.4 : Math.max(0.76, Math.min(1.55, cssH / 860));
        const baseSpeed = (mode === "card" ? 2.5 : 5.4) * scaleF * speedMul;
        const pal = rCfg.palette || palettes[seq % palettes.length];
        seq += 1;
        launchedBands.add(anchor.band);
        if (launchedAnchorIds.length < 120) launchedAnchorIds.push(anchor.id);
        const isSpire = anchor.band === "spire";
        rockets.push({
          anchorId: anchor.id,
          band: anchor.band,
          tier: anchor.tier,
          x: anchor.px,
          y: anchor.py,
          vx: Math.cos(rad) * baseSpeed,
          vy: Math.sin(rad) * baseSpeed,
          life: typeof rCfg.initialLife === "number" ? rCfg.initialLife : 0,
          maxLife: rCfg.maxLife || (isSpire ? (mode === "card" ? 24 : 36) : (mode === "card" ? 20 : 28)),
          radius: (rCfg.radiusMul || 1) * (isSpire ? (mode === "card" ? 38 : Math.round(124 * scaleF)) : (mode === "card" ? 25 : Math.round(80 * scaleF))),
          palette: pal,
          isWillow: rCfg.isWillow !== undefined ? Boolean(rCfg.isWillow) : isSpire,
          isDoubleRing: Boolean(rCfg.isDoubleRing || isSpire || scaleF > 1),
          trail: []
        });
        return true;
      }

      function detonate(r) {
        if (!motionEnabled) return;
        const { maxParticles } = getDynamicCaps();
        const room = Math.max(0, maxParticles - sparks.length);
        if (room <= 0) return;
        const baseCount = r.isWillow ? (isMobile ? 42 : 64) : (mode === "card" ? 18 : (isMobile ? 28 : 40));
        const count = Math.min(room, baseCount);
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + ((seq + i) % 5 - 2) * 0.032;
          const spd = (r.radius * 0.034) + ((i % 3) * 0.012 + 0.008) * r.radius;
          sparks.push({
            x: r.x,
            y: r.y,
            prevX: r.x,
            prevY: r.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 1,
            decay: r.isWillow ? 0.011 : (mode === "card" ? 0.022 : 0.0145),
            gravity: r.isWillow ? 0.056 : 0.04,
            drag: 0.968,
            color: r.palette[i % r.palette.length],
            size: r.isWillow ? 2.6 : (mode === "card" ? 1.6 : 2.2),
            twinkle: r.isWillow || i % 4 === 0
          });
        }
        // Contrasting inner jewel crown ring for high-impact Taipei 101 blooms
        if (r.isDoubleRing && room > count + 10) {
          const innerCount = Math.min(room - count, mode === "card" ? 8 : 16);
          const innerCol = r.palette[(seq + 2) % r.palette.length];
          for (let k = 0; k < innerCount; k++) {
            const ang = (Math.PI * 2 * k) / innerCount + 0.14;
            const spd = r.radius * 0.021;
            sparks.push({
              x: r.x,
              y: r.y,
              prevX: r.x,
              prevY: r.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0.94,
              decay: 0.017,
              gravity: 0.032,
              drag: 0.962,
              color: innerCol,
              size: mode === "card" ? 1.3 : 1.9,
              twinkle: true
            });
          }
        }
      }

      function fireAllTiersSynchronizedWave(waveStyle) {
        if (destroyed || !motionEnabled) return;
        const anchors = computePixelAnchors();
        const floorAnchors = anchors.filter((a) => a.tier >= 1 && a.tier <= 8);
        const spireAnchors = anchors.filter((a) => a.band === "spire");
        const deckAnchors = anchors.filter((a) => a.id === "deck_l" || a.id === "deck_r");
        const { maxConcurrentRockets } = getDynamicCaps();
        // Retire oldest maturing non-spire rockets cleanly before full-tower salvo so all 8 tiers & spire fire atomically
        for (let i = rockets.length - 1; i >= 0 && rockets.length > Math.max(6, maxConcurrentRockets - 22); i--) {
          if (rockets[i].band !== "spire" && rockets[i].life >= rockets[i].maxLife * 0.45) {
            detonate(rockets[i]);
            rockets.splice(i, 1);
          }
        }
        const pal = palettes[syncWaveIdx % palettes.length];
        const altPal = palettes[(syncWaveIdx + 2) % palettes.length];
        const firedIds = [];
        const firedTiers = new Set();
        const firedSides = new Set();
        let rocketsCreated = 0;
        let sparksCreated = 0;
        const allTiers = floorAnchors.slice().sort((a, b) => a.tier - b.tier);

        // Fire spire & observation deck crown first so they are never starved by floor rocket count
        spireAnchors.forEach((a) => {
          firedIds.push(a.id);
          if (launchFromAnchor(a, a.id === "spire_apex" ? 1.24 : 1.14, {
            palette: a.id === "spire_apex" ? palettes[0] : pal,
            isWillow: true,
            isDoubleRing: true,
            maxLife: 30
          })) rocketsCreated += 1;
        });
        deckAnchors.forEach((a) => {
          firedIds.push(a.id);
          if (launchFromAnchor(a, 1.16, { palette: altPal, maxLife: 26 })) rocketsCreated += 1;
        });

        allTiers.forEach((a) => {
          firedIds.push(a.id);
          firedTiers.add(a.tier);
          firedSides.add(a.side);
          const palTier = (a.tier + syncWaveIdx) % 2 === 0 ? pal : altPal;
          if (waveStyle === "fan_sync") {
            sparksCreated += spawnFanFountain(a, palTier, isMobile ? 8 : 11);
            if (a.tier % 2 === (syncWaveIdx % 2)) {
              if (launchFromAnchor(a, 1.12, { palette: palTier, maxLife: 24, radiusMul: 0.96 })) rocketsCreated += 1;
            }
          } else if (waveStyle === "waterfall_sync") {
            sparksCreated += spawnGoldenWaterfall(a, isMobile ? 8 : 12);
            if (a.tier === 4 || a.tier === 8 || a.tier === 2) {
              if (launchFromAnchor(a, 1.16, { palette: palettes[0], maxLife: 25, isWillow: true })) rocketsCreated += 1;
            }
          } else {
            // Full symmetrical synchronized 8-tier radial rockets + outward cornice jets!
            if (launchFromAnchor(a, 1.08 + (a.tier * 0.025), {
              palette: palTier,
              maxLife: 22 + (a.tier % 3) * 3,
              radiusMul: 0.96,
              isDoubleRing: a.tier % 2 === 0
            })) rocketsCreated += 1;
            sparksCreated += spawnFanFountain(a, palettes[0], isMobile ? 5 : 8);
          }
        });

        syncWaveIdx += 1;
        syncWavesLog.push({
          waveIndex: syncWaveIdx,
          timeOffsetMs: Math.max(0, Date.now() - startedAtMs),
          timestampMs: Date.now(),
          waveStyle: waveStyle || "full_sync",
          tiers: Array.from(firedTiers).sort((a, b) => a - b),
          sides: Array.from(firedSides),
          hasSpire: spireAnchors.length > 0,
          anchorCount: firedIds.length,
          attemptedAnchorCount: firedIds.length,
          rocketsCreated,
          sparksCreated,
          anchorIds: firedIds
        });
      }

      function spawnWave(phase) {
        if (destroyed || !motionEnabled) return;
        const anchors = computePixelAnchors();
        const byBand = (band) => anchors.filter((a) => a.band === band);
        const byTier = (t) => anchors.filter((a) => a.tier === t);

        if (phase === "entering") {
          // Subtle plinth & tier-1 golden warm-up spark glow during initial 0-1.3s lighting reveal
          byTier(1).forEach((a) => spawnFanFountain(a, palettes[0], 5));
        } else if (phase === "low") {
          const lowT = ((seq % 2) === 0) ? 1 : 2;
          byTier(lowT).forEach((a) => {
            spawnFanFountain(a, palettes[0], 10);
            launchFromAnchor(a, 0.94, { palette: palettes[0], maxLife: 22 });
          });
          seq += 1;
        } else if (phase === "mid" || phase === "ascending") {
          const pair = byTier(ascendTierCursor);
          pair.forEach((a) => {
            const pal = palettes[(ascendTierCursor + seq) % palettes.length];
            spawnFanFountain(a, pal, 10);
            launchFromAnchor(a, 1.05, { palette: pal, maxLife: 24, isDoubleRing: ascendTierCursor >= 6 });
          });
          if (ascendTierCursor === 8) {
            const deck = byTier(9);
            deck.forEach((a) => launchFromAnchor(a, 1.12, { palette: palettes[0], maxLife: 26 }));
          }
          ascendTierCursor = ascendTierCursor >= 8 ? 1 : ascendTierCursor + 1;
        } else if (phase === "broadside" || phase === "crossfire") {
          // Opposing diagonal tiers + waterfalls + deck bursts
          const leftTier = ((seq * 2) % 8) + 1;
          const rightTier = 9 - leftTier;
          byTier(leftTier).filter((a) => a.side === "left").forEach((a) => {
            launchFromAnchor(a, 1.12, { palette: palettes[seq % palettes.length], isDoubleRing: true });
            spawnGoldenWaterfall(a, 9);
          });
          byTier(rightTier).filter((a) => a.side === "right").forEach((a) => {
            launchFromAnchor(a, 1.12, { palette: palettes[(seq + 2) % palettes.length], isDoubleRing: true });
            spawnGoldenWaterfall(a, 9);
          });
          if (seq % 2 === 0) {
            const apex = anchors.find((a) => a.id === "spire_apex");
            if (apex) launchFromAnchor(apex, 1.16, { palette: palettes[3], isWillow: true });
          }
        } else if (phase === "finale" || phase === "all_tiers_sync") {
          const styles = ["full_sync", "fan_sync", "waterfall_sync"];
          fireAllTiersSynchronizedWave(styles[syncWaveIdx % styles.length]);
        } else if (phase === "golden_closing") {
          // Golden willow crown + cascading golden waterfalls down tiers 8, 6, 4, 2
          const apex = anchors.find((a) => a.id === "spire_apex");
          if (apex) launchFromAnchor(apex, 1.15, { palette: palettes[0], isWillow: true, isDoubleRing: true, maxLife: 32 });
          [8, 6, 4, 2].forEach((t) => byTier(t).forEach((a) => spawnGoldenWaterfall(a, 8)));
        } else if (phase === "card") {
          const nonSpire = anchors.filter((a) => a.band !== "spire");
          const idx = (seq * 2) % Math.max(1, nonSpire.length);
          if (nonSpire[idx]) {
            launchFromAnchor(nonSpire[idx], 0.95);
            spawnFanFountain(nonSpire[idx], palettes[seq % palettes.length], 5);
          }
          if (nonSpire[idx + 1]) {
            launchFromAnchor(nonSpire[idx + 1], 0.95);
            spawnFanFountain(nonSpire[idx + 1], palettes[seq % palettes.length], 5);
          }
          if (seq % 2 === 1) {
            const apex = anchors.find((a) => a.id === "spire_apex");
            if (apex) launchFromAnchor(apex, 1.05, { isWillow: true });
          }
        }
      }

      let lastTickMs = Date.now();
      function frame() {
        if (destroyed || !motionEnabled || document.hidden) {
          activeRaf = null;
          return;
        }
        const now = Date.now();
        const dtMs = Math.min(50, Math.max(8, now - lastTickMs));
        lastTickMs = now;
        const dtScale = dtMs / 16.67;

        const interval = currentPhase === "finale" || currentPhase === "all_tiers_sync"
          ? 640
          : (currentPhase === "golden_closing" ? 760
            : (currentPhase === "crossfire" || currentPhase === "broadside" ? 440
              : (currentPhase === "ascending" ? 420
                : (currentPhase === "entering" ? 800
                  : (mode === "card" ? 640 : 520)))));
        if (currentPhase !== "exiting" && now - lastLaunchAt >= interval) {
          spawnWave(currentPhase);
          lastLaunchAt = now;
        }

        if (ctx) {
          ctx.clearRect(0, 0, cssW, cssH);
          const hasSave = typeof ctx.save === "function" && typeof ctx.restore === "function";
          if (hasSave) ctx.save();
          if (typeof ctx.globalCompositeOperation === "string") {
            ctx.globalCompositeOperation = "lighter";
          }

          for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            r.trail.push({ x: r.x, y: r.y });
            if (r.trail.length > 10) r.trail.shift();
            r.x += r.vx * dtScale;
            r.y += r.vy * dtScale;
            r.vx *= 0.985;
            r.vy = r.vy * 0.985 + 0.028 * dtScale;
            r.life += dtScale;

            for (let t = 0; t < r.trail.length; t++) {
              const pt = r.trail[t];
              const frac = (t + 1) / r.trail.length;
              ctx.globalAlpha = frac * 0.82;
              ctx.fillStyle = r.palette[0] || "#fde047";
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, 1.2 + frac * 1.6, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 0.98;
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(r.x, r.y, 2.7, 0, Math.PI * 2);
            ctx.fill();

            if (r.life >= r.maxLife) {
              detonate(r);
              rockets.splice(i, 1);
            }
          }

          for (let j = sparks.length - 1; j >= 0; j--) {
            const sp = sparks[j];
            sp.prevX = sp.x;
            sp.prevY = sp.y;
            const drag = sp.drag || 0.968;
            sp.vx *= drag;
            sp.vy = sp.vy * drag + sp.gravity * dtScale;
            sp.x += sp.vx * dtScale;
            sp.y += sp.vy * dtScale;
            sp.life -= sp.decay * dtScale;
            if (sp.life <= 0) {
              sparks.splice(j, 1);
              continue;
            }
            const flicker = sp.twinkle ? (0.72 + 0.28 * Math.sin((now * 0.025) + j)) : 1;
            const alpha = Math.max(0, Math.min(0.96, sp.life * flicker));
            ctx.globalAlpha = alpha * 0.82;
            if (typeof ctx.moveTo === "function" && typeof ctx.lineTo === "function" && typeof ctx.stroke === "function") {
              ctx.strokeStyle = sp.color;
              ctx.lineWidth = Math.max(1.15, sp.size * 1.0);
              ctx.beginPath();
              ctx.moveTo(sp.prevX - sp.vx * 2.5, sp.prevY - sp.vy * 2.5);
              ctx.lineTo(sp.x, sp.y);
              ctx.stroke();
            }
            ctx.globalAlpha = alpha * 0.26;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size * 2.1, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = alpha;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          if (hasSave) ctx.restore();
        }

        if (typeof requestAnimationFrame === "function") {
          activeRaf = requestAnimationFrame(frame);
        }
      }

      syncSize();
      return {
        start() {
          if (destroyed || !motionEnabled) return;
          syncSize();
          if (currentPhase !== "exiting") {
            spawnWave(currentPhase);
            lastLaunchAt = Date.now();
          }
          if (activeRaf === null && typeof requestAnimationFrame === "function") {
            lastTickMs = Date.now();
            activeRaf = requestAnimationFrame(frame);
          }
        },
        setPhase(nextPhase) {
          currentPhase = nextPhase;
          if (nextPhase === "ascending") ascendTierCursor = 1;
          if (!destroyed && motionEnabled && nextPhase !== "exiting") {
            spawnWave(nextPhase);
            if (nextPhase === "finale" || nextPhase === "all_tiers_sync") {
              // Seed immediate mid-air blooms crowning spire & outer flanks while full-tower rockets ascend
              const anchors = computePixelAnchors();
              const seeds = [
                { id: "spire_apex", dx: 0, dy: -56, palIdx: 0, willow: true },
                { id: "t8_l", dx: -95, dy: -24, palIdx: 2, willow: false },
                { id: "t8_r", dx: 95, dy: -24, palIdx: 3, willow: false },
                { id: "t5_l", dx: -115, dy: -20, palIdx: 4, willow: false },
                { id: "t5_r", dx: 115, dy: -20, palIdx: 1, willow: false }
              ];
              const { maxConcurrentRockets } = getDynamicCaps();
              seeds.forEach((s) => {
                if (rockets.length >= maxConcurrentRockets + 6) return;
                const a = anchors.find((item) => item.id === s.id);
                if (!a) return;
                const scaleF = mode === "card" ? 0.34 : Math.max(0.8, Math.min(1.5, cssH / 880));
                rockets.push({
                  anchorId: a.id,
                  band: a.band,
                  tier: a.tier,
                  x: a.px + s.dx * scaleF,
                  y: Math.max(44, a.py + s.dy * scaleF),
                  vx: 0,
                  vy: -0.3,
                  life: 99,
                  maxLife: 38,
                  radius: mode === "card" ? 34 : Math.round((s.willow ? 132 : 92) * scaleF),
                  palette: palettes[s.palIdx % palettes.length],
                  isWillow: s.willow,
                  isDoubleRing: true,
                  trail: []
                });
              });
            }
            lastLaunchAt = Date.now();
            if (activeRaf === null && typeof requestAnimationFrame === "function") {
              lastTickMs = Date.now();
              activeRaf = requestAnimationFrame(frame);
            }
          }
        },
        resize() { syncSize(); },
        getMetrics() {
          const caps = getDynamicCaps();
          return {
            dpr,
            cssW,
            cssH,
            maxConcurrentRockets: caps.maxConcurrentRockets,
            maxParticles: caps.maxParticles,
            activeRockets: rockets.length,
            activeParticles: sparks.length,
            launchedBands: Array.from(launchedBands),
            launchedAnchorCount: launchedAnchorIds.length,
            syncWavesCount: syncWavesLog.length,
            syncWavesSample: syncWavesLog.slice(-6),
            lastAllTiersSync: syncWavesLog.length > 0 ? syncWavesLog[syncWavesLog.length - 1] : null
          };
        },
        stop() {
          destroyed = true;
          if (activeRaf !== null && typeof cancelAnimationFrame === "function") {
            cancelAnimationFrame(activeRaf);
          }
          activeRaf = null;
          rockets.length = 0;
          sparks.length = 0;
          if (canvas) {
            if (ctx) ctx.clearRect(0, 0, cssW, cssH);
            canvas.width = 0;
            canvas.height = 0;
          }
        }
      };
    }

    function stopCardFireworks() {
      if (nyCardReplayTimerId !== null) {
        clearTimeout(nyCardReplayTimerId);
        nyCardReplayTimerId = null;
      }
      if (nyCardRunner) {
        nyCardRunner.stop();
        nyCardRunner = null;
      }
      const actorBtn = document.getElementById("scene-actor-primary");
      if (actorBtn && actorBtn.dataset) actorBtn.dataset.cardFireworksActive = "false";
    }

    function closeCelebrationOverlay(transitionToPost) {
      clearNyTimers();
      while (nyOverlayDisposers.length > 0) {
        const fn = nyOverlayDisposers.pop();
        try { fn(); } catch (_) {}
      }
      if (nyOverlayRunner) {
        nyOverlayRunner.stop();
        nyOverlayRunner = null;
      }
      const overlay = nyOverlayEl || document.getElementById("seasonal-ny-celebration-overlay");
      const hadOverlay = Boolean(overlay);
      if (overlay && overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
      nyOverlayEl = null;

      if (transitionToPost && currentResolved && currentResolved.activeThemeId === "new_year") {
        nyState = "POST_CELEBRATION";
        renderInteractiveScene(currentResolved, currentSsotCfg, currentLang);
        renderGreetingBanner(currentResolved, currentLang);
        scheduleMidnightCheck();
      }

      if (hadOverlay && typeof window !== "undefined" && typeof window.scrollTo === "function") {
        try {
          window.scrollTo({ left: nyOverlaySavedScroll.x || 0, top: nyOverlaySavedScroll.y || 0, behavior: "instant" });
        } catch (_) {
          try { window.scrollTo(nyOverlaySavedScroll.x || 0, nyOverlaySavedScroll.y || 0); } catch (__) {}
        }
      }
      const restoreEl = hadOverlay ? nyOverlaySavedFocus : null;
      nyOverlaySavedFocus = null;
      if (restoreEl && typeof restoreEl.focus === "function") {
        try { restoreEl.focus({ preventScroll: true }); } catch (_) { try { restoreEl.focus(); } catch (__) {} }
      }
    }

    function setNyOverlayPhase(stateName, runnerPhase, subPhase) {
      nyState = stateName;
      if (nyOverlayEl && nyOverlayEl.dataset) {
        nyOverlayEl.dataset.nyState = stateName;
        if (subPhase !== undefined) {
          nyOverlayEl.dataset.nyPhase = subPhase || "";
        }
        if (subPhase === "golden_blessing") {
          const titleEl = document.getElementById("ny-celebration-title");
          const subEl = nyOverlayEl.querySelector(".ny-celebration-subtitle");
          const lang = currentLang;
          const yr = Number(nyOverlayEl.dataset.eventYear) || (nyEventYear || 2027);
          if (titleEl) {
            titleEl.textContent = lang === "en"
              ? `Happy New Year ${yr} · Bright Horizons Ahead`
              : `${yr} 新年快樂！萬事如意`;
          }
          if (subEl) {
            subEl.textContent = lang === "en"
              ? "Taipei 101 Golden Finale · Thank you for celebrating together"
              : "台北 101 金色終章・點亮台北夜空・迎向新的一年";
          }
        }
      }
      if (nyOverlayRunner && runnerPhase) {
        nyOverlayRunner.setPhase(runnerPhase);
      }
    }

    function openCelebrationOverlay(eventYear, opts) {
      const cfg = opts || {};
      const resolved = currentResolved;
      if (!resolved || resolved.activeThemeId !== "new_year") return false;
      const mountParent = document.body || document.getElementById("seasonal-stage");
      if (!mountParent || typeof mountParent.appendChild !== "function") return false;

      const prevOverlayOpen = Boolean(nyOverlayEl);
      const preservedScroll = prevOverlayOpen ? nyOverlaySavedScroll : {
        x: typeof window !== "undefined" ? (window.scrollX || window.pageXOffset || 0) : 0,
        y: typeof window !== "undefined" ? (window.scrollY || window.pageYOffset || 0) : 0
      };
      const preservedFocus = prevOverlayOpen ? nyOverlaySavedFocus : (
        (document.activeElement && typeof document.activeElement.focus === "function")
          ? document.activeElement
          : null
      );

      closeCelebrationOverlay(false);
      stopCardFireworks();

      const dict = (globalScope.I18N_DATA && globalScope.I18N_DATA[currentLang]) || {};
      nyOverlaySavedScroll = preservedScroll;
      nyOverlaySavedFocus = preservedFocus;

      const overlay = document.createElement("div");
      overlay.id = "seasonal-ny-celebration-overlay";
      overlay.className = `ny-celebration-overlay${resolved.motionEnabled ? "" : " is-reduced-motion"}`;
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-labelledby", "ny-celebration-title");
      overlay.dataset.nyState = "COUNTDOWN_COMPLETE";
      overlay.dataset.nyPhase = "lighting";
      overlay.dataset.eventYear = String(eventYear);

      const topBar = document.createElement("div");
      topBar.className = "ny-celebration-topbar";

      const titleWrap = document.createElement("div");
      titleWrap.className = "ny-celebration-header";
      const h2 = document.createElement("h2");
      h2.id = "ny-celebration-title";
      h2.className = "ny-celebration-title";
      h2.textContent = currentLang === "en"
        ? `Happy New Year ${eventYear}!`
        : `${eventYear} ${dict.nyHappyNewYear || "新年快樂！"}`;
      const sub = document.createElement("p");
      sub.className = "ny-celebration-subtitle";
      sub.textContent = resolved.motionEnabled
        ? (dict.nyOverlaySubtitle || (currentLang === "en" ? "Taipei 101 New Year Fireworks Finale" : "台北 101 跨年煙火盛典・點亮台北夜空"))
        : (dict.nyStaticNote || (currentLang === "en" ? "Static Taipei 101 night view under reduced motion" : "已依減少動態設定顯示靜態台北 101 夜景"));
      titleWrap.appendChild(h2);
      titleWrap.appendChild(sub);

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.id = "ny-celebration-close-btn";
      closeBtn.className = "ny-celebration-close-btn";
      closeBtn.textContent = dict.nyOverlaySkipBtn || (currentLang === "en" ? "Skip Celebration (Esc)" : "略過慶典 (Esc)");
      closeBtn.setAttribute("aria-label", dict.nyOverlayCloseAria || (currentLang === "en" ? "Close celebration" : "關閉跨年慶典返回頁面"));
      closeBtn.addEventListener("click", () => closeCelebrationOverlay(true));

      topBar.appendChild(titleWrap);
      topBar.appendChild(closeBtn);
      overlay.appendChild(topBar);

      const stageWrap = document.createElement("div");
      stageWrap.className = "ny-celebration-stage";
      const canvas = document.createElement("canvas");
      canvas.id = "ny-celebration-canvas";
      canvas.className = "ny-celebration-canvas";
      canvas.setAttribute("aria-hidden", "true");
      const svg101 = ArtPack && typeof ArtPack.buildAmbientPassSvg === "function"
        ? ArtPack.buildAmbientPassSvg("taipei_101_overlay", resolved.effectDensity, { eventYear })
        : null;
      if (svg101) stageWrap.appendChild(svg101);
      stageWrap.appendChild(canvas);
      overlay.appendChild(stageWrap);

      mountParent.appendChild(overlay);
      nyOverlayEl = overlay;

      const onKeyDown = (e) => {
        if (!nyOverlayEl) return;
        if (e.key === "Escape") {
          e.preventDefault();
          closeCelebrationOverlay(true);
        } else if (e.key === "Tab") {
          e.preventDefault();
          if (typeof closeBtn.focus === "function") closeBtn.focus();
        }
      };
      const onResize = () => {
        if (nyOverlayRunner) nyOverlayRunner.resize();
      };
      if (typeof document.addEventListener === "function") {
        document.addEventListener("keydown", onKeyDown);
        nyOverlayDisposers.push(() => document.removeEventListener("keydown", onKeyDown));
      }
      if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
        window.addEventListener("resize", onResize);
        nyOverlayDisposers.push(() => window.removeEventListener("resize", onResize));
      }

      if (typeof closeBtn.focus === "function") {
        try { closeBtn.focus({ preventScroll: true }); } catch (_) { try { closeBtn.focus(); } catch (__) {} }
      }

      const stageJump = cfg.initialStage || null;
      const initialRunnerPhase = stageJump === "finale"
        ? "all_tiers_sync"
        : (stageJump === "crossfire"
          ? "crossfire"
          : (stageJump === "closing"
            ? "golden_closing"
            : (stageJump === "active" || stageJump === "ascending"
              ? "ascending"
              : (stageJump === "low" ? "low" : "entering"))));
      nyOverlayRunner = createTaipei101FireworksRunner(canvas, stageWrap, svg101, {
        mode: "overlay",
        motionEnabled: resolved.motionEnabled,
        eventYear,
        initialStage: initialRunnerPhase
      });

      if (!resolved.motionEnabled) {
        setNyOverlayPhase("CELEBRATION_ENTERING", null, "lighting");
        scheduleNyTimer(() => closeCelebrationOverlay(true), 4500);
        return true;
      }

      if (stageJump === "finale") {
        // Set overlay state metadata without pre-triggering runner.setPhase; nyOverlayRunner.start() fires Wave 1 exactly once.
        setNyOverlayPhase("FIREWORKS_FINALE", null, "all_tiers_sync");
        nyOverlayRunner.start();
        scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_FINALE", "golden_closing", "golden_blessing"), 5200);
        scheduleNyTimer(() => setNyOverlayPhase("CELEBRATION_EXITING", "exiting", "exiting"), 7600);
        scheduleNyTimer(() => closeCelebrationOverlay(true), 8800);
        return true;
      }
      if (stageJump === "closing") {
        setNyOverlayPhase("FIREWORKS_FINALE", null, "golden_blessing");
        nyOverlayRunner.start();
        scheduleNyTimer(() => setNyOverlayPhase("CELEBRATION_EXITING", "exiting", "exiting"), 3400);
        scheduleNyTimer(() => closeCelebrationOverlay(true), 4600);
        return true;
      }
      if (stageJump === "crossfire") {
        setNyOverlayPhase("FIREWORKS_ACTIVE", null, "crossfire");
        nyOverlayRunner.start();
        scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_FINALE", "all_tiers_sync", "all_tiers_sync"), 4500);
        scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_FINALE", "golden_closing", "golden_blessing"), 9500);
        scheduleNyTimer(() => setNyOverlayPhase("CELEBRATION_EXITING", "exiting", "exiting"), 11800);
        scheduleNyTimer(() => closeCelebrationOverlay(true), 13000);
        return true;
      }
      if (stageJump === "active" || stageJump === "ascending") {
        setNyOverlayPhase("FIREWORKS_ACTIVE", null, "ascending");
        nyOverlayRunner.start();
        scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_ACTIVE", "crossfire", "crossfire"), 4500);
        scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_FINALE", "all_tiers_sync", "all_tiers_sync"), 9000);
        scheduleNyTimer(() => closeCelebrationOverlay(true), 14500);
        return true;
      }
      if (stageJump === "low") {
        setNyOverlayPhase("FIREWORKS_ACTIVE", null, "low");
        nyOverlayRunner.start();
        return true;
      }
      if (stageJump === "entering") {
        setNyOverlayPhase("CELEBRATION_ENTERING", "entering", "lighting");
        nyOverlayRunner.start();
        return true;
      }

      // Choreographed 21.5s Taipei 101 show:
      // 0-3s lighting + low tiers | 3-8s ascending 1..8 | 8-13s multi-color crossfire |
      // 13-18s synchronized all-8-tier continuous climax | 18-21.5s golden wrap-up, large blessing & fadeout
      setNyOverlayPhase("CELEBRATION_ENTERING", "entering", "lighting");
      if (nyOverlayRunner) nyOverlayRunner.start();
      scheduleNyTimer(() => setNyOverlayPhase("CELEBRATION_ENTERING", "low", "low_fountains"), NY_OVERLAY_TIMINGS_MS.LOW_AT);
      scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_ACTIVE", "ascending", "ascending"), NY_OVERLAY_TIMINGS_MS.ACTIVE_AT);
      scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_ACTIVE", "crossfire", "crossfire"), NY_OVERLAY_TIMINGS_MS.CROSSFIRE_AT);
      scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_FINALE", "all_tiers_sync", "all_tiers_sync"), NY_OVERLAY_TIMINGS_MS.FINALE_AT);
      scheduleNyTimer(() => setNyOverlayPhase("FIREWORKS_FINALE", "golden_closing", "golden_blessing"), NY_OVERLAY_TIMINGS_MS.CLOSING_AT);
      scheduleNyTimer(() => setNyOverlayPhase("CELEBRATION_EXITING", "exiting", "exiting"), NY_OVERLAY_TIMINGS_MS.EXITING_AT);
      scheduleNyTimer(() => closeCelebrationOverlay(true), NY_OVERLAY_TIMINGS_MS.COMPLETE_AT);
      scheduleNyTimer(() => {
        if (nyOverlayEl) closeCelebrationOverlay(true);
      }, NY_OVERLAY_TIMINGS_MS.HARD_DEADLINE);
      return true;
    }

    function triggerNewYearCelebration(eventYear, opts) {
      const cfg = opts || {};
      const resolved = currentResolved;
      if (!resolved || resolved.activeThemeId !== "new_year") return false;
      const year = Number(eventYear) || (nyEventYear || 2027);
      nyEventYear = year;

      if (cfg.markPlayed !== false) {
        try { localStorage.setItem(STORAGE_NY_PLAYED_PREFIX + year, "1"); } catch (_) {}
      }

      // Respect unfinished visitor form input on automatic midnight transition
      if (cfg.isAuto && isVisitorTypingInFormField()) {
        nyState = "POST_CELEBRATION";
        renderInteractiveScene(resolved, currentSsotCfg, currentLang);
        renderGreetingBanner(resolved, currentLang);
        return false;
      }

      // Reduced motion skips automatic heavy full-screen celebration; renders calm static 101 card immediately
      if (cfg.isAuto && !resolved.motionEnabled) {
        nyState = "POST_CELEBRATION";
        renderInteractiveScene(resolved, currentSsotCfg, currentLang);
        renderGreetingBanner(resolved, currentLang);
        return false;
      }

      nyState = "COUNTDOWN_COMPLETE";
      clearNyTimers();
      if (cfg.immediateOverlay) {
        return openCelebrationOverlay(year, cfg);
      }
      const bubble = document.getElementById("scene-primary-bubble");
      const actorBtn = document.getElementById("scene-actor-primary");
      if (bubble) {
        bubble.textContent = currentLang === "en"
          ? `Happy New Year ${year}! Launching Taipei 101 finale...`
          : `${year} 新年快樂！台北 101 跨年煙火慶典啟動…`;
        bubble.hidden = false;
      }
      if (actorBtn && actorBtn.classList) {
        actorBtn.classList.add("is-active");
      }
      // Show 00s countdown zero / Happy New Year beat cleanly before launching the Taipei 101 viewport overlay
      scheduleNyTimer(() => openCelebrationOverlay(year, cfg), 650);
      return true;
    }

    function triggerNewYearCardFireworks() {
      const resolved = currentResolved;
      if (!resolved || resolved.activeThemeId !== "new_year" || nyState !== "POST_CELEBRATION") return false;
      const stageBox = document.querySelector ? document.querySelector("#seasonal-new_year-scene .seasonal-scene-stage") : null;
      const actorBtn = document.getElementById("scene-actor-primary");
      const svg101 = actorBtn ? queryClassNodes(actorBtn, "ny-101-card-svg")[0] : null;
      if (!stageBox || !actorBtn || !svg101) return false;

      stopCardFireworks();
      let cardCanvas = document.getElementById("ny-card-fx-canvas");
      if (!cardCanvas) {
        cardCanvas = document.createElement("canvas");
        cardCanvas.id = "ny-card-fx-canvas";
        cardCanvas.className = "ny-card-fx-canvas";
        cardCanvas.setAttribute("aria-hidden", "true");
        const fxLayer = document.getElementById("scene-fx-layer");
        if (fxLayer) fxLayer.appendChild(cardCanvas);
      }
      if (actorBtn.dataset) actorBtn.dataset.cardFireworksActive = "true";

      if (!resolved.motionEnabled) {
        const bubble = document.getElementById("scene-primary-bubble");
        if (bubble) {
          bubble.textContent = currentLang === "en"
            ? `Happy New Year ${nyEventYear || 2027}!`
            : `${nyEventYear || 2027} 新年快樂！台北 101 靜態夜景祝福`;
          bubble.hidden = false;
        }
        return true;
      }

      nyCardRunner = createTaipei101FireworksRunner(cardCanvas, stageBox, svg101, {
        mode: "card",
        motionEnabled: true,
        eventYear: nyEventYear || 2027,
        initialStage: "card"
      });
      nyCardRunner.start();
      nyCardReplayTimerId = setTimeout(() => {
        stopCardFireworks();
      }, NY_OVERLAY_TIMINGS_MS.CARD_REPLAY);
      return true;
    }

    function addTrackedListener(target, eventName, handler, options) {
      if (!target || typeof target.addEventListener !== "function") return;
      target.addEventListener(eventName, handler, options);
      disposers.push(() => {
        if (typeof target.removeEventListener === "function") {
          target.removeEventListener(eventName, handler, options);
        }
      });
    }

    function addStageListener(target, eventName, handler, options) {
      if (!target || typeof target.addEventListener !== "function") return;
      target.addEventListener(eventName, handler, options);
      stageDisposers.push(() => {
        if (typeof target.removeEventListener === "function") {
          target.removeEventListener(eventName, handler, options);
        }
      });
    }

    function clearStageDisposers() {
      while (stageDisposers.length > 0) {
        const fn = stageDisposers.pop();
        try { fn(); } catch (_) {}
      }
    }

    function clearGlobalListeners() {
      while (disposers.length > 0) {
        const fn = disposers.pop();
        try { fn(); } catch (_) {}
      }
    }

    function clearTrackedListeners() {
      clearStageDisposers();
      clearGlobalListeners();
    }

    function cancelClockSpin() {
      if (clockSpinRafId !== null) {
        if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(clockSpinRafId);
        clockSpinRafId = null;
      }
      clockSpinActive = false;
      const btn = document.getElementById("scene-actor-primary");
      if (btn && btn.dataset && btn.dataset.actorId === "clock") {
        btn.dataset.clockSpinning = "false";
      }
    }

    function startClockSpinAnimation(actorBtn) {
      if (!actorBtn || !currentResolved || currentResolved.activeThemeId !== "new_year") return false;
      if (!currentResolved.motionEnabled) return false;
      if (clockSpinActive) return false;

      const resolvedSnap = currentResolved;
      const startWallMs = Date.now();
      const startBase = resolvedSnap.isSimulatedDate ? resolvedSnap.taipeiDate : new Date(startWallMs);
      const startAngles = computeClockHandAngles(startBase);

      // Staggered ease-in-out durations (1.55s – 1.92s) for natural time-acceleration feel
      const DUR_SEC = 1550;
      const DUR_MIN = 1750;
      const DUR_HOUR = 1920;
      const TOTAL_DUR = DUR_HOUR;

      const forwardDeltaDeg = (fromDeg, toDeg) => {
        let d = (toDeg - fromDeg) % 360;
        if (d < 0) d += 360;
        return d;
      };
      const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

      // Compute exact monotonic clockwise travel (360° + forward progression during spin)
      // so the hands land smoothly on the real-time (or simulated) angle without any 360° flip or jump.
      const endSecAngles = resolvedSnap.isSimulatedDate
        ? startAngles
        : computeClockHandAngles(new Date(startWallMs + DUR_SEC));
      const endMinAngles = resolvedSnap.isSimulatedDate
        ? startAngles
        : computeClockHandAngles(new Date(startWallMs + DUR_MIN));
      const endHourAngles = resolvedSnap.isSimulatedDate
        ? startAngles
        : computeClockHandAngles(new Date(startWallMs + DUR_HOUR));

      const deltaSec = 360 + forwardDeltaDeg(startAngles.secondDeg, endSecAngles.secondDeg);
      const deltaMin = 360 + forwardDeltaDeg(startAngles.minuteDeg, endMinAngles.minuteDeg);
      const deltaHour = 360 + forwardDeltaDeg(startAngles.hourDeg, endHourAngles.hourDeg);

      const applyHandDeg = (cls, deg) => {
        const rounded = Math.round(deg * 100) / 100;
        queryClassNodes(actorBtn, cls).forEach((el) => {
          if (typeof el.setAttribute === "function") {
            el.setAttribute("transform", `rotate(${rounded} 90 76)`);
          }
        });
      };

      clockSpinActive = true;
      if (actorBtn.dataset) actorBtn.dataset.clockSpinning = "true";

      const step = () => {
        if (!clockSpinActive || !currentResolved || currentResolved.activeThemeId !== "new_year" || !currentResolved.motionEnabled) {
          cancelClockSpin();
          return;
        }
        const elapsed = Math.max(0, Date.now() - startWallMs);
        const pSec = Math.min(1, elapsed / DUR_SEC);
        const pMin = Math.min(1, elapsed / DUR_MIN);
        const pHour = Math.min(1, elapsed / DUR_HOUR);

        // Once an individual hand finishes its sweep, hold it synced to real-time / simulated time
        const curSecDeg = pSec < 1
          ? startAngles.secondDeg + deltaSec * easeInOutCubic(pSec)
          : computeClockHandAngles(resolvedSnap.isSimulatedDate ? resolvedSnap.taipeiDate : new Date()).secondDeg;
        const curMinDeg = pMin < 1
          ? startAngles.minuteDeg + deltaMin * easeInOutCubic(pMin)
          : computeClockHandAngles(resolvedSnap.isSimulatedDate ? resolvedSnap.taipeiDate : new Date()).minuteDeg;
        const curHourDeg = pHour < 1
          ? startAngles.hourDeg + deltaHour * easeInOutCubic(pHour)
          : computeClockHandAngles(resolvedSnap.isSimulatedDate ? resolvedSnap.taipeiDate : new Date()).hourDeg;

        applyHandDeg("part-clock-sec", curSecDeg);
        applyHandDeg("part-clock-min", curMinDeg);
        applyHandDeg("part-clock-hour", curHourDeg);

        if (elapsed < TOTAL_DUR) {
          clockSpinRafId = requestAnimationFrame(step);
        } else {
          clockSpinRafId = null;
          clockSpinActive = false;
          if (actorBtn.dataset) actorBtn.dataset.clockSpinning = "false";
          if (typeof clockSyncCallback === "function") {
            clockSyncCallback({ forceHands: true });
          }
        }
      };

      clockSpinRafId = requestAnimationFrame(step);
      return true;
    }

    function stopTimersAndLoops() {
      cancelClockSpin();
      clockSyncCallback = null;
      clearStageDisposers();
      stopCardFireworks();
      if (nyOverlayEl) closeCelebrationOverlay(false);
      clearNyTimers();
      if (lnyBoundsRafId !== null) {
        if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(lnyBoundsRafId);
        lnyBoundsRafId = null;
      }
      if (ambientTimerId !== null) { clearTimeout(ambientTimerId); ambientTimerId = null; }
      if (ambientCleanTimerId !== null) { clearTimeout(ambientCleanTimerId); ambientCleanTimerId = null; }
      if (midnightTimerId !== null) { clearTimeout(midnightTimerId); midnightTimerId = null; }
      if (clockIntervalId !== null) { clearInterval(clockIntervalId); clockIntervalId = null; }
      if (clockVisibilityDisposer) { clockVisibilityDisposer(); clockVisibilityDisposer = null; }
      if (bubbleTimerId !== null) { clearTimeout(bubbleTimerId); bubbleTimerId = null; }
      fxTimerIds.forEach((tid) => clearTimeout(tid));
      fxTimerIds.clear();
      fcTimerIds.forEach((tid) => clearTimeout(tid));
      fcTimerIds.clear();
      fcLifecycleState.active = false;
      fcLifecycleState.emberLit = false;
      fcLifecycleState.activeBurstCount = 0;
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
      const layer = document.getElementById("seasonal-sleigh-layer");
      if (layer) layer.innerHTML = "";
      const oldWreath = document.getElementById("seasonal-christmas-wreath");
      if (oldWreath && oldWreath.parentNode) oldWreath.parentNode.removeChild(oldWreath);
    }

    function destroy() {
      stopTimersAndLoops();
      clearTrackedListeners();
      const stage = document.getElementById("seasonal-stage");
      if (stage) stage.innerHTML = "";
      const oldWreath = document.getElementById("seasonal-christmas-wreath");
      if (oldWreath && oldWreath.parentNode) oldWreath.parentNode.removeChild(oldWreath);
      const slot = document.getElementById("seasonal-scene-slot");
      if (slot) {
        slot.innerHTML = "";
        slot.hidden = true;
      }
      const grid = document.querySelector("#timeline .two-col-grid");
      if (grid && grid.classList) grid.classList.remove("has-seasonal-scene");
      if (SeasonalEngine._activeController === ctrl) {
        SeasonalEngine._activeController = null;
      }
    }

    function getVisitorMode() {
      return localStorage.getItem(STORAGE_MODE_KEY) || "auto";
    }

    function getVisitorMotion() {
      return localStorage.getItem(STORAGE_MOTION_KEY) || "inherit";
    }

    function resolveActiveActorForTheme(themeId, themeCfg, enabledIds) {
      if (!enabledIds || enabledIds.length === 0) return null;
      const savedMode = localStorage.getItem(STORAGE_ACTOR_MODE_PREFIX + themeId);
      const savedId = localStorage.getItem(STORAGE_ACTOR_ID_PREFIX + themeId);
      const ssotMode = (themeCfg && themeCfg.defaultActorMode) || "random";
      const ssotId = (themeCfg && themeCfg.defaultActorId) || enabledIds[0];

      if (savedMode === "pinned" && savedId && enabledIds.includes(savedId)) {
        activeActorByTheme[themeId] = savedId;
        return savedId;
      }
      if (!savedMode && ssotMode === "fixed" && enabledIds.includes(ssotId)) {
        activeActorByTheme[themeId] = ssotId;
        return ssotId;
      }
      // Random mode: preserve in-session choice on UI re-renders unless actor was disabled
      const existing = activeActorByTheme[themeId];
      if (existing && enabledIds.includes(existing)) {
        return existing;
      }
      const pool = enabledIds.length > 1
        ? enabledIds.filter((id) => id !== lastRandomByTheme[themeId])
        : enabledIds;
      const picked = pool[Math.floor(Math.random() * pool.length)] || enabledIds[0];
      activeActorByTheme[themeId] = picked;
      lastRandomByTheme[themeId] = picked;
      return picked;
    }

    function getAmbientPassIntervalMs(freq) {
      const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
      if (freq === "low") return isMobile ? 45000 + Math.random() * 20000 : 35000 + Math.random() * 20000;
      if (freq === "high") return isMobile ? 16000 + Math.random() * 10000 : 12000 + Math.random() * 10000;
      return isMobile ? 30000 + Math.random() * 20000 : 20000 + Math.random() * 20000;
    }

    function spawnAmbientPass(explicitDir, explicitPassType) {
      if (!currentResolved || !currentResolved.sitewideEffectsEnabled) return false;
      if (document.hidden) return false;
      const def = SEASONAL_THEME_REGISTRY[currentResolved.activeThemeId];
      if (!def || !def.ambientPassType || !ArtPack) return false;
      const layer = document.getElementById("seasonal-sleigh-layer");
      if (!layer) return false;

      layer.innerHTML = "";
      if (ambientCleanTimerId !== null) {
        clearTimeout(ambientCleanTimerId);
        ambientCleanTimerId = null;
      }

      const dir = (explicitDir === "ltr" || explicitDir === "rtl")
        ? explicitDir
        : (lastPassDir === "ltr" ? "rtl" : "ltr");
      lastPassDir = dir;

      let chosenPassType = explicitPassType || def.ambientPassType;
      if (!explicitPassType && def.id === "halloween") {
        chosenPassType = halloweenPassIdx % 2 === 0 ? "halloween_vampire" : "halloween_bat";
        halloweenPassIdx = (halloweenPassIdx + 1) % 2;
      }

      let moonEl = null;
      if (chosenPassType === "chang_e_flight") {
        moonEl = document.createElement("div");
        moonEl.className = `seasonal-moon-target moon-${dir}`;
        moonEl.dataset.direction = dir;
        moonEl.appendChild(ArtPack.buildAmbientPassSvg("chang_e_moon_target", currentResolved.effectDensity));
        layer.appendChild(moonEl);
      }

      const runner = document.createElement("div");
      const passClass = chosenPassType === "chang_e_flight"
        ? `seasonal-sleigh-runner seasonal-change-runner fly-change-${dir}`
        : `seasonal-sleigh-runner fly-${dir}`;
      runner.className = passClass;
      runner.dataset.direction = dir;
      runner.dataset.passType = chosenPassType;
      runner.appendChild(ArtPack.buildAmbientPassSvg(chosenPassType, currentResolved.effectDensity, {
        lunarYear: currentResolved.lunarYear
      }));
      layer.appendChild(runner);

      const finish = () => {
        if (runner.parentNode === layer) layer.removeChild(runner);
        if (moonEl && moonEl.parentNode === layer) layer.removeChild(moonEl);
      };
      runner.addEventListener("animationend", finish);
      ambientCleanTimerId = setTimeout(finish, chosenPassType === "chang_e_flight" ? 11200 : 9800);
      return true;
    }

    function scheduleNextAmbientPass(immediate) {
      if (ambientTimerId !== null) {
        clearTimeout(ambientTimerId);
        ambientTimerId = null;
      }
      if (!currentResolved || !currentResolved.sitewideEffectsEnabled || document.hidden) return;
      const def = SEASONAL_THEME_REGISTRY[currentResolved.activeThemeId];
      if (!def || !def.ambientPassType) return;

      const delay = immediate ? 250 : getAmbientPassIntervalMs(currentResolved.flyoverFrequency);
      ambientTimerId = setTimeout(() => {
        spawnAmbientPass();
        scheduleNextAmbientPass(false);
      }, delay);
    }

    function startFireworksCanvas(canvas, ctx, density) {
      const isMobile = window.innerWidth <= 768;
      const maxConcurrentRockets = density === "minimal" ? 1 : (isMobile ? 2 : 3);
      const launchIntervalMs = density === "minimal" ? 2100 : (isMobile ? 1650 : 1250);
      const palettes = [
        ["#fde047", "#f59e0b", "#fb923c"],
        ["#f472b6", "#ec4899", "#fda4af"],
        ["#38bdf8", "#818cf8", "#a5b4fc"],
        ["#fde047", "#34d399", "#f43f5e"]
      ];
      const rockets = [];
      const sparks = [];
      let launchSeq = 0;
      let lastLaunchAt = 0;

      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      addTrackedListener(window, "resize", resize);

      const spawnRocket = () => {
        if (rockets.length >= maxConcurrentRockets) return;
        const w = Math.max(320, canvas.width);
        const h = Math.max(400, canvas.height);
        // Deterministic spread across varied X bands so consecutive rockets never overlap identically
        const laneFractions = [0.18, 0.78, 0.42, 0.65, 0.28, 0.85];
        const xBase = w * (laneFractions[launchSeq % laneFractions.length] + (Math.random() - 0.5) * 0.06);
        const targetY = h * (0.16 + (launchSeq % 3) * 0.1 + Math.random() * 0.05);
        const pal = palettes[launchSeq % palettes.length];
        launchSeq += 1;

        rockets.push({
          x: xBase,
          y: h - 6,
          vx: (Math.random() - 0.5) * 1.1,
          vy: -(Math.max(6.8, (h - targetY) * 0.017)),
          targetY,
          radius: density === "minimal" ? 44 : (isMobile ? 52 : (64 + (launchSeq % 3) * 16)),
          palette: pal,
          trail: []
        });
      };

      const detonateRocket = (r) => {
        const branchCount = density === "minimal" ? 18 : (isMobile ? 24 : 34);
        for (let i = 0; i < branchCount; i++) {
          const angle = (Math.PI * 2 * i) / branchCount + (Math.random() - 0.5) * 0.14;
          const speed = (r.radius * 0.036) + Math.random() * (r.radius * 0.042);
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.014 + Math.random() * 0.01,
            color: r.palette[i % r.palette.length],
            size: 1.8 + Math.random() * 1.8
          });
        }
        // Inner secondary shimmer ring
        const innerCount = Math.floor(branchCount * 0.5);
        for (let j = 0; j < innerCount; j++) {
          const a2 = (Math.PI * 2 * j) / innerCount;
          const sp2 = r.radius * 0.025;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(a2) * sp2,
            vy: Math.sin(a2) * sp2,
            life: 0.95,
            decay: 0.02,
            color: "#fef08a",
            size: 1.4
          });
        }
      };

      // Trigger first ascending launch quickly so bottom-to-sky motion is immediately visible
      spawnRocket();
      lastLaunchAt = Date.now();

      const tick = () => {
        if (document.hidden || !currentResolved || !currentResolved.sitewideEffectsEnabled) {
          rafId = null;
          return;
        }
        const now = Date.now();
        if (now - lastLaunchAt >= launchIntervalMs) {
          spawnRocket();
          lastLaunchAt = now;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 1. Ascending rockets + warm tail flames
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 14) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.988;

          // Draw rising exhaust trail
          for (let t = 0; t < r.trail.length; t++) {
            const pt = r.trail[t];
            const frac = (t + 1) / r.trail.length;
            ctx.globalAlpha = frac * 0.72;
            ctx.fillStyle = t > r.trail.length - 4 ? "#fef08a" : "#fb923c";
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.4 + frac * 1.9, 0, Math.PI * 2);
            ctx.fill();
          }

          // Bright rocket head
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.targetY || r.vy >= -1.2) {
            detonateRocket(r);
            rockets.splice(i, 1);
          }
        }

        // 2. Sky bloom sparks + gravity gold-dust fall & fadeout
        for (let j = sparks.length - 1; j >= 0; j--) {
          const sp = sparks[j];
          sp.vx *= 0.965;
          sp.vy = sp.vy * 0.965 + 0.045;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= sp.decay;

          if (sp.life <= 0) {
            sparks.splice(j, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(0, Math.min(0.82, sp.life * 0.82));
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    function startParticles(canvas, particleType, density) {
      if (!canvas || particleType === "none") return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      if (particleType === "fireworks") {
        startFireworksCanvas(canvas, ctx, density);
        return;
      }

      const isMobile = window.innerWidth <= 768;
      const baseCount = isMobile ? 12 : 22;
      const count = density === "minimal" ? Math.ceil(baseCount * 0.5) : baseCount;

      const paletteMap = {
        snow: ["rgba(255,255,255,0.82)", "rgba(186,230,253,0.75)"],
        sparks_amber: ["rgba(251,146,60,0.65)", "rgba(216,180,254,0.6)"],
        plum_gold: ["#f43f5e", "#facc15", "#fda4af"],
        sky_lanterns: ["rgba(245,158,11,0.7)", "rgba(253,224,71,0.65)"],
        mugwort_leaves: ["#10b981", "#34d399", "#5eead4"],
        osmanthus: ["#facc15", "#fde047", "#f59e0b"]
      };
      const colors = paletteMap[particleType] || paletteMap.snow;
      const upward = particleType === "sky_lanterns";

      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      addTrackedListener(window, "resize", resize);

      const particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 2 + Math.random() * 2.5,
        vx: -0.4 + Math.random() * 0.8,
        vy: upward ? -(0.4 + Math.random() * 0.65) : (0.45 + Math.random() * 0.8),
        color: colors[idx % colors.length],
        alpha: 0.52 + Math.random() * 0.36
      }));

      const tick = () => {
        if (document.hidden || !currentResolved || !currentResolved.sitewideEffectsEnabled) {
          rafId = null;
          return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (!upward && p.y > canvas.height + 10) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          } else if (upward && p.y < -16) {
            p.y = canvas.height + 12;
            p.x = Math.random() * canvas.width;
          }
          if (p.x < -10) p.x = canvas.width + 10;
          if (p.x > canvas.width + 10) p.x = -10;

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          if (particleType === "sky_lanterns") {
            ctx.fillRect(p.x, p.y, p.r * 2.2, p.r * 3);
          } else if (particleType === "plum_gold") {
            ctx.fillRect(p.x, p.y, p.r * 2, p.r * 1.2);
          } else {
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    function buildCornerDecors(themeId, resolved) {
      const frag = document.createDocumentFragment();
      if (!ArtPack) return frag;
      const svgEl = ArtPack.svgEl;

      if (themeId === "christmas") {
        const wrap = document.createElement("div");
        wrap.className = "seasonal-corner seasonal-top-garland";
        if (typeof ArtPack.buildAmbientPassSvg === "function") {
          wrap.appendChild(ArtPack.buildAmbientPassSvg("christmas_garland"));
        }
        frag.appendChild(wrap);
        // Fixed top-center Christmas Wreath hanging directly beneath the top light garland
        if (typeof ArtPack.buildAmbientPassSvg === "function") {
          const wWrap = document.createElement("div");
          wWrap.id = "seasonal-christmas-wreath";
          wWrap.className = "seasonal-corner seasonal-hero-wreath";
          wWrap.setAttribute("aria-hidden", "true");
          wWrap.appendChild(ArtPack.buildAmbientPassSvg("christmas_wreath"));
          frag.appendChild(wWrap);
        }
      } else if (themeId === "new_year") {
        const mkBurst = (cls, cA, cB) => {
          const w = document.createElement("div");
          w.className = `seasonal-corner ${cls}`;
          const svg = svgEl("svg", { viewBox: "0 0 140 140", class: "seasonal-svg-corner", "aria-hidden": "true" });
          for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5;
            const x2 = 70 + Math.cos(a) * 48;
            const y2 = 70 + Math.sin(a) * 48;
            svg.appendChild(svgEl("line", { x1: 70, y1: 70, x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: i % 2 === 0 ? cA : cB, "stroke-width": "2.4", "stroke-linecap": "round" }));
          }
          w.appendChild(svg);
          return w;
        };
        frag.appendChild(mkBurst("seasonal-top-left-burst", "#f59e0b", "#6366f1"));
        frag.appendChild(mkBurst("seasonal-bottom-right-burst", "#ec4899", "#fbbf24"));
      } else if (themeId === "halloween") {
        // True 1/4-circle curved radial corner cobwebs + mini dangling spider
        [["seasonal-top-left-corner", "left"], ["seasonal-top-right-corner", "right"]].forEach(([cls, side]) => {
          const w = document.createElement("div");
          w.className = `seasonal-corner ${cls}`;
          w.appendChild(ArtPack.buildAmbientPassSvg("halloween_cobweb", side));
          frag.appendChild(w);
        });
        // Non-blocking bottom spooky vampire & jack-o'-lantern silhouette corners
        if (resolved && resolved.sitewideEffectsEnabled) {
          ["left", "right"].forEach((side) => {
            const bw = document.createElement("div");
            bw.className = `seasonal-corner seasonal-bottom-corner seasonal-bottom-${side}`;
            bw.appendChild(ArtPack.buildAmbientPassSvg("halloween_bottom", side));
            frag.appendChild(bw);
          });
        }
      } else if (themeId === "lunar_new_year") {
        // Spring couplet diamond charms in upper corners
        ["seasonal-top-left-corner", "seasonal-top-right-corner"].forEach((cls, idx) => {
          const w = document.createElement("div");
          w.className = `seasonal-corner ${cls}`;
          const svg = svgEl("svg", { viewBox: "0 0 90 90", class: "seasonal-svg-corner", "aria-hidden": "true" });
          svg.appendChild(svgEl("polygon", { points: "45,8 82,45 45,82 8,45", fill: "#dc2626", stroke: "#facc15", "stroke-width": "3" }));
          svg.appendChild(svgEl("text", { x: 45, y: 53, "text-anchor": "middle", fill: "#fef08a", "font-size": "28", "font-weight": "bold" })).textContent = idx === 0 ? "春" : "福";
          w.appendChild(svg);
          frag.appendChild(w);
        });
        // Outer Left & Right full-height red/gold firecracker strings (wide desktop >= 1200px)
        if (resolved && resolved.sitewideEffectsEnabled) {
          ["left", "right"].forEach((side) => {
            const fcWrap = document.createElement("div");
            fcWrap.id = `seasonal-firecracker-${side}`;
            fcWrap.className = `seasonal-firecracker-wrap firecracker-side-${side}`;
            fcWrap.setAttribute("aria-hidden", "true");
            fcWrap.appendChild(ArtPack.buildAmbientPassSvg("lny_firecracker", side, {
              lunarYear: resolved.lunarYear,
              zodiac: resolved.zodiac,
              stemBranch: resolved.sexagenary && resolved.sexagenary.zh
            }));
            frag.appendChild(fcWrap);
          });
        }
      } else if (themeId === "dragon_boat") {
        const w = document.createElement("div");
        w.className = "seasonal-corner seasonal-top-right-corner";
        const svg = svgEl("svg", { viewBox: "0 0 100 90", class: "seasonal-svg-corner", "aria-hidden": "true" });
        svg.appendChild(svgEl("path", { d: "M76,72 Q52,32 34,18 M68,54 L42,50 M62,42 L48,30", fill: "none", stroke: "#0f766e", "stroke-width": "3", "stroke-linecap": "round" }));
        w.appendChild(svg);
        frag.appendChild(w);
      } else if (themeId === "mid_autumn") {
        // Non-blocking bottom moon-viewing silhouettes seated quietly beneath the night sky
        ["left", "right"].forEach((side) => {
          const bw = document.createElement("div");
          bw.className = `seasonal-corner seasonal-bottom-corner seasonal-bottom-${side}`;
          bw.appendChild(ArtPack.buildAmbientPassSvg("mid_autumn_viewers", side));
          frag.appendChild(bw);
        });
      }

      const passLayer = document.createElement("div");
      passLayer.id = "seasonal-sleigh-layer";
      passLayer.className = "seasonal-sleigh-layer";
      passLayer.setAttribute("aria-hidden", "true");
      frag.appendChild(passLayer);
      return frag;
    }

    function syncLnyFirecrackerBounds() {
      const stage = document.getElementById("seasonal-stage");
      if (!stage || !stage.style || !currentResolved || currentResolved.activeThemeId !== "lunar_new_year") return;
      const heroEl = document.getElementById("about") || (document.querySelector ? document.querySelector(".hero-section") : null);
      const coupletEl = stage.querySelector ? stage.querySelector(".seasonal-top-left-corner") : null;
      const coupletRect = coupletEl && coupletEl.getBoundingClientRect ? coupletEl.getBoundingClientRect() : null;
      const topGapStart = coupletRect && coupletRect.bottom > 80 ? Math.round(coupletRect.bottom + 24) : 176;
      const vh = typeof window !== "undefined" && window.innerHeight ? window.innerHeight : 900;
      const heroHeight = heroEl && heroEl.offsetHeight > 200 ? heroEl.offsetHeight : 675;
      const maxHeroReach = Math.round(64 + heroHeight - topGapStart - 8);
      const fcHeight = Math.max(280, Math.min(580, Math.min(maxHeroReach, vh - topGapStart - 16)));
      stage.style.setProperty("--lny-fc-top", `${topGapStart}px`);
      stage.style.setProperty("--lny-fc-height", `${fcHeight}px`);
    }

    const FC_IGNITION_OFFSETS_MS = [0, 340, 760, 1140, 1590, 1980, 2480, 2900, 3420, 3920];
    const FC_DISSIPATE_MS = 1050;
    const FC_CALM_PAUSE_MS = 1500;

    function walkNodesByClass(root, className, out) {
      if (!root) return;
      const cls = (root.getAttribute && root.getAttribute("class")) || root.className || "";
      if (typeof cls === "string" && cls.split(/\s+/).includes(className)) {
        out.push(root);
      }
      if (Array.isArray(root.children)) {
        root.children.forEach((c) => walkNodesByClass(c, className, out));
      } else if (root.children && root.children.length) {
        for (let i = 0; i < root.children.length; i++) {
          walkNodesByClass(root.children[i], className, out);
        }
      }
    }

    function queryClassNodes(root, className) {
      if (!root) return [];
      if (typeof root.querySelectorAll === "function") {
        const res = root.querySelectorAll(`.${className}`);
        if (res && res.length > 0) return Array.from(res);
      }
      const list = [];
      walkNodesByClass(root, className, list);
      return list;
    }

    function scheduleFcTimer(fn, delayMs) {
      const tid = setTimeout(() => {
        fcTimerIds.delete(tid);
        fn();
      }, delayMs);
      fcTimerIds.add(tid);
      return tid;
    }

    function startFirecrackerLifecycle(resolved) {
      fcTimerIds.forEach((tid) => clearTimeout(tid));
      fcTimerIds.clear();
      const stage = document.getElementById("seasonal-stage");
      if (!stage || !resolved || resolved.activeThemeId !== "lunar_new_year" || !resolved.sitewideEffectsEnabled) {
        fcLifecycleState.active = false;
        fcLifecycleState.phase = "inactive";
        return;
      }
      const sides = ["left", "right"]
        .map((side) => ({ side, el: document.getElementById(`seasonal-firecracker-${side}`) }))
        .filter((item) => Boolean(item.el));
      if (sides.length === 0) return;

      fcLifecycleState.active = true;

      function resetSideToIdle(sideObj) {
        const segs = queryClassNodes(sideObj.el, "fc-seg");
        segs.forEach((seg) => {
          if (seg.dataset) seg.dataset.fcState = "idle";
          if (seg.classList) {
            seg.classList.remove("is-bursting");
            seg.classList.remove("is-popped");
          }
        });
        const embers = queryClassNodes(sideObj.el, "fc-fuse-ember");
        embers.forEach((em) => {
          if (em.classList) em.classList.remove("is-lit");
        });
      }

      function runRound(roundNum, isFirstFastStart) {
        if (!currentResolved || currentResolved.activeThemeId !== "lunar_new_year" || !currentResolved.sitewideEffectsEnabled) {
          fcLifecycleState.active = false;
          fcLifecycleState.phase = "stopped";
          return;
        }
        const roundPopCounts = {};
        sides.forEach((s) => resetSideToIdle(s));

        fcLifecycleState.round = roundNum;
        fcLifecycleState.phase = "idle_intact";
        fcLifecycleState.poppedLeft = 0;
        fcLifecycleState.poppedRight = 0;
        fcLifecycleState.activeBurstCount = 0;
        fcLifecycleState.emberLit = false;

        const idleHoldMs = isFirstFastStart ? 900 : 2000;
        const igniteLastMs = FC_IGNITION_OFFSETS_MS[FC_IGNITION_OFFSETS_MS.length - 1];

        scheduleFcTimer(() => {
          if (!fcLifecycleState.active) return;
          fcLifecycleState.phase = "igniting";

          FC_IGNITION_OFFSETS_MS.forEach((offsetMs, idx) => {
            const targetOrder = String(idx + 1); // 1 (bottom) -> 10 (top)
            sides.forEach((sObj, sIdx) => {
              const microJitter = sIdx * 28;
              scheduleFcTimer(() => {
                if (!fcLifecycleState.active) return;
                const segs = queryClassNodes(sObj.el, "fc-seg");
                const targetSeg = segs.find((seg) => {
                  const ord = (seg.dataset && seg.dataset.fcOrder) || (seg.getAttribute && seg.getAttribute("data-fc-order"));
                  return String(ord) === targetOrder;
                });
                if (!targetSeg) return;
                const curState = targetSeg.dataset ? targetSeg.dataset.fcState : "idle";
                // Strict one-shot per round invariant: never re-burst an already popped tube
                if (curState === "popped") return;

                if (targetSeg.dataset) targetSeg.dataset.fcState = "popped";
                if (targetSeg.classList) {
                  targetSeg.classList.add("is-popped");
                  targetSeg.classList.add("is-bursting");
                }
                const key = `${sObj.side}-${targetOrder}`;
                roundPopCounts[key] = (roundPopCounts[key] || 0) + 1;
                if (roundPopCounts[key] > fcLifecycleState.roundMaxPopPerSegment) {
                  fcLifecycleState.roundMaxPopPerSegment = roundPopCounts[key];
                }
                if (sObj.side === "left") fcLifecycleState.poppedLeft += 1;
                else fcLifecycleState.poppedRight += 1;
                fcLifecycleState.activeBurstCount += 1;
                fcLifecycleState.totalBurstsTriggered += 1;

                // Position and light fuse ember at exact bursting barrel height
                const yVal = (targetSeg.dataset && targetSeg.dataset.fcY) || (targetSeg.getAttribute && targetSeg.getAttribute("data-fc-y"));
                const embers = queryClassNodes(sObj.el, "fc-fuse-ember");
                embers.forEach((em) => {
                  if (yVal && typeof em.setAttribute === "function") em.setAttribute("cy", String(yVal));
                  if (em.classList) em.classList.add("is-lit");
                });
                fcLifecycleState.emberLit = true;

                // Clear active burst animation class once one-shot smoke/confetti finish (~980ms)
                scheduleFcTimer(() => {
                  if (targetSeg.classList) targetSeg.classList.remove("is-bursting");
                  fcLifecycleState.activeBurstCount = Math.max(0, fcLifecycleState.activeBurstCount - 1);
                }, 980);
              }, offsetMs + microJitter);
            });
          });

          // Immediately extinguish fuse ember after final (#10) barrel ignites
          scheduleFcTimer(() => {
            if (!fcLifecycleState.active) return;
            sides.forEach((sObj) => {
              queryClassNodes(sObj.el, "fc-fuse-ember").forEach((em) => {
                if (em.classList) em.classList.remove("is-lit");
              });
            });
            fcLifecycleState.emberLit = false;
            fcLifecycleState.phase = "dissipating";
          }, igniteLastMs + 220);

          // All bursts & smoke finished -> calm empty pause (zero new bursts or sparks!)
          scheduleFcTimer(() => {
            if (!fcLifecycleState.active) return;
            fcLifecycleState.phase = "paused_empty";
            fcLifecycleState.activeBurstCount = 0;
            fcLifecycleState.emberLit = false;
          }, igniteLastMs + FC_DISSIPATE_MS + 80);

          // Complete calm pause -> simultaneously restore full string & enter next round
          scheduleFcTimer(() => {
            if (!fcLifecycleState.active) return;
            sides.forEach((s) => resetSideToIdle(s));
            fcLifecycleState.phase = "restored";
            runRound(roundNum + 1, false);
          }, igniteLastMs + FC_DISSIPATE_MS + FC_CALM_PAUSE_MS + 80);
        }, idleHoldMs);
      }

      runRound(1, Boolean(resolved.flyImmediately));
    }

    function toggleScrollClass(el, faded) {
      if (!el || !el.classList) return;
      if (faded) {
        if (typeof el.classList.add === "function") el.classList.add("is-scrolled");
      } else {
        if (typeof el.classList.remove === "function") el.classList.remove("is-scrolled");
      }
    }

    function syncChristmasScrollFade() {
      const wreath = document.getElementById("seasonal-christmas-wreath");
      const garland = document.querySelector(".seasonal-top-garland");
      const sy = typeof globalScope.scrollY === "number"
        ? globalScope.scrollY
        : (document.documentElement && typeof document.documentElement.scrollTop === "number" ? document.documentElement.scrollTop : 0);
      const faded = sy > 40;
      toggleScrollClass(wreath, faded);
      if (wreath && wreath.dataset) wreath.dataset.scrollFaded = faded ? "true" : "false";
      toggleScrollClass(garland, faded);
    }

    function renderStage(resolved) {
      stopTimersAndLoops();
      const stage = document.getElementById("seasonal-stage");
      const rootEl = document.documentElement;
      rootEl.setAttribute("data-seasonal-theme", resolved.activeThemeId);
      rootEl.setAttribute("data-seasonal-motion", resolved.motionEnabled ? "on" : "off");

      if (!stage) return;
      stage.innerHTML = "";
      if (resolved.activeThemeId === "default") return;

      stage.appendChild(buildCornerDecors(resolved.activeThemeId, resolved));
      if (resolved.activeThemeId === "christmas") {
        syncChristmasScrollFade();
        addStageListener(window, "scroll", syncChristmasScrollFade, { passive: true });
      }
      if (resolved.activeThemeId === "lunar_new_year") {
        syncLnyFirecrackerBounds();
        addStageListener(window, "resize", syncLnyFirecrackerBounds);
        addStageListener(window, "load", syncLnyFirecrackerBounds);
        if (typeof requestAnimationFrame === "function") {
          lnyBoundsRafId = requestAnimationFrame(() => {
            lnyBoundsRafId = null;
            syncLnyFirecrackerBounds();
          });
        }
        const postPaintSync = setTimeout(syncLnyFirecrackerBounds, 120);
        stageDisposers.push(() => clearTimeout(postPaintSync));
        startFirecrackerLifecycle(resolved);
      }

      const def = SEASONAL_THEME_REGISTRY[resolved.activeThemeId];
      if (resolved.sitewideEffectsEnabled && def && def.particleType !== "none") {
        const canvas = document.createElement("canvas");
        canvas.className = "seasonal-particles";
        canvas.setAttribute("aria-hidden", "true");
        stage.appendChild(canvas);
        startParticles(canvas, def.particleType, resolved.effectDensity);
      }

      if (resolved.sitewideEffectsEnabled && def && def.ambientPassType) {
        if (resolved.flyImmediately) {
          scheduleNextAmbientPass(true);
        } else {
          ambientTimerId = setTimeout(() => {
            spawnAmbientPass();
            scheduleNextAmbientPass(false);
          }, 4200);
        }
      }
    }

    function spawnFxInLayer(fxLayer, fxType) {
      if (!fxLayer || !fxType || fxType === "none") return;
      fxLayer.innerHTML = "";
      const svgEl = ArtPack && ArtPack.svgEl;
      if (fxType === "snowball") {
        const ball = document.createElement("div");
        ball.className = "fx-snowball-flight";
        fxLayer.appendChild(ball);
      } else if (fxType === "firework-ring") {
        const ring = document.createElement("div");
        ring.className = "fx-burst-ring";
        fxLayer.appendChild(ring);
      } else if (fxType === "gold-shower" || fxType === "gold-coin-pop") {
        const count = fxType === "gold-shower" ? 6 : 3;
        for (let i = 0; i < count; i++) {
          const wrap = document.createElement("span");
          wrap.className = "fx-vector-item fx-gold-coin";
          wrap.style.left = `${22 + (i * 11)}%`;
          wrap.style.top = "52%";
          wrap.style.setProperty("--dx", `${(i - (count - 1) / 2) * 20}px`);
          wrap.style.setProperty("--dx2", `${(i - (count - 1) / 2) * 32}px`);
          if (svgEl) {
            const coinSvg = svgEl("svg", { viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true" });
            if (fxType === "gold-shower" && i % 2 === 1) {
              coinSvg.appendChild(svgEl("path", { d: "M2,11 Q12,18 22,11 L19,18 Q12,21 5,18 Z", fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.5" }));
              coinSvg.appendChild(svgEl("ellipse", { cx: 12, cy: 10, rx: 6, ry: 3, fill: "#fef08a" }));
            } else {
              coinSvg.appendChild(svgEl("circle", { cx: 12, cy: 12, r: 9, fill: "#facc15", stroke: "#b45309", "stroke-width": "1.6" }));
              coinSvg.appendChild(svgEl("rect", { x: 9, y: 9, width: 6, height: 6, fill: "#b45309" }));
            }
            wrap.appendChild(coinSvg);
          }
          fxLayer.appendChild(wrap);
        }
      } else if (fxType === "water-splash") {
        [30, 50, 70].forEach((xPct, idx) => {
          const drop = document.createElement("span");
          drop.className = "fx-vector-item fx-splash-drop";
          drop.style.left = `${xPct}%`;
          drop.style.top = "66%";
          drop.style.setProperty("--dx", `${(idx - 1) * 16}px`);
          drop.style.setProperty("--dx2", `${(idx - 1) * 26}px`);
          if (svgEl) {
            const s = svgEl("svg", { viewBox: "0 0 18 18", width: "16", height: "16", "aria-hidden": "true" });
            s.appendChild(svgEl("path", { d: "M9,2 Q15,9 9,16 Q3,9 9,2 Z", fill: "#38bdf8", stroke: "#0284c7", "stroke-width": "1" }));
            drop.appendChild(s);
          }
          fxLayer.appendChild(drop);
        });
      } else if (fxType === "osmanthus-drift" || fxType === "leaf-spark") {
        const isLeaf = fxType === "leaf-spark";
        [28, 46, 62, 74].forEach((xPct, idx) => {
          const item = document.createElement("span");
          item.className = "fx-vector-item fx-petal-drift";
          item.style.left = `${xPct}%`;
          item.style.top = "44%";
          item.style.setProperty("--dx", `${(idx - 1.5) * 16}px`);
          item.style.setProperty("--dx2", `${(idx - 1.5) * 28}px`);
          if (svgEl) {
            const s = svgEl("svg", { viewBox: "0 0 18 18", width: "16", height: "16", "aria-hidden": "true" });
            if (isLeaf) {
              s.appendChild(svgEl("path", { d: "M9,2 Q16,8 9,16 Q2,8 9,2 Z", fill: "#22c55e" }));
            } else {
              s.appendChild(svgEl("circle", { cx: 9, cy: 5, r: 3, fill: "#fde047" }));
              s.appendChild(svgEl("circle", { cx: 13, cy: 9, r: 3, fill: "#facc15" }));
              s.appendChild(svgEl("circle", { cx: 9, cy: 13, r: 3, fill: "#fde047" }));
              s.appendChild(svgEl("circle", { cx: 5, cy: 9, r: 3, fill: "#facc15" }));
            }
            item.appendChild(s);
          }
          fxLayer.appendChild(item);
        });
      } else if (fxType === "embers-smoke" || fxType === "serpent-mist") {
        [34, 52, 68].forEach((xPct, idx) => {
          const item = document.createElement("span");
          item.className = "fx-vector-item fx-mist-wisp";
          item.style.left = `${xPct}%`;
          item.style.top = "48%";
          item.style.setProperty("--dx", `${(idx - 1) * 12}px`);
          item.style.setProperty("--dx2", `${(idx - 1) * 20}px`);
          if (svgEl) {
            const s = svgEl("svg", { viewBox: "0 0 20 20", width: "18", height: "18", "aria-hidden": "true" });
            s.appendChild(svgEl("circle", {
              cx: 10,
              cy: 10,
              r: fxType === "embers-smoke" ? 5 : 6,
              fill: fxType === "embers-smoke" ? "#fb923c" : "#bae6fd",
              opacity: "0.75"
            }));
            item.appendChild(s);
          }
          fxLayer.appendChild(item);
        });
      } else if (fxType === "confetti-popper") {
        // Compute exact anchor relative to rendered .part-popper-mouth vs #scene-fx-layer (respecting stretch & recoil)
        const hostBtn = fxLayer.parentElement || document.getElementById("scene-actor-primary");
        const mouthEl = hostBtn && typeof hostBtn.querySelector === "function"
          ? hostBtn.querySelector(".part-popper-mouth")
          : null;
        const layerRect = typeof fxLayer.getBoundingClientRect === "function" ? fxLayer.getBoundingClientRect() : null;
        const mouthRect = mouthEl && typeof mouthEl.getBoundingClientRect === "function" ? mouthEl.getBoundingClientRect() : null;
        const hasLayout = Boolean(
          layerRect && mouthRect && layerRect.width > 0 && layerRect.height > 0 &&
          (mouthRect.width > 0 || mouthRect.height > 0)
        );
        const anchorLeft = hasLayout
          ? `${((mouthRect.left + mouthRect.width / 2) - layerRect.left).toFixed(1)}px`
          : "47.78%";
        const anchorTop = hasLayout
          ? `${((mouthRect.top + mouthRect.height / 2) - layerRect.top).toFixed(1)}px`
          : "51.28%";
        const distScale = hasLayout ? Math.max(0.7, Math.min(1.35, layerRect.width / 180)) : 1;
        if (fxLayer.dataset) {
          fxLayer.dataset.popperAnchorMode = hasLayout ? "measured" : "fallback";
          fxLayer.dataset.popperAnchorX = anchorLeft;
          fxLayer.dataset.popperAnchorY = anchorTop;
        }
        const shards = [
          { col: "#ec4899", dx1: 24, dy1: -26, dx2: 56, dy2: -46, rot: 45 },
          { col: "#facc15", dx1: 16, dy1: -34, dx2: 38, dy2: -58, rot: -35 },
          { col: "#38bdf8", dx1: 32, dy1: -18, dx2: 68, dy2: -30, rot: 70 },
          { col: "#6366f1", dx1: 28, dy1: -30, dx2: 62, dy2: -52, rot: -50 },
          { col: "#2dd4bf", dx1: 34, dy1: -10, dx2: 70, dy2: -14, rot: 25 },
          { col: "#f43f5e", dx1: 12, dy1: -28, dx2: 26, dy2: -50, rot: 85 }
        ];
        shards.forEach((sh) => {
          const item = document.createElement("span");
          item.className = "fx-vector-item fx-popper-shard";
          item.style.left = anchorLeft;
          item.style.top = anchorTop;
          item.style.setProperty("--dx", `${Math.round(sh.dx1 * distScale)}px`);
          item.style.setProperty("--dy", `${Math.round(sh.dy1 * distScale)}px`);
          item.style.setProperty("--dx2", `${Math.round(sh.dx2 * distScale)}px`);
          item.style.setProperty("--dy2", `${Math.round(sh.dy2 * distScale)}px`);
          item.style.setProperty("--rot", `${sh.rot}deg`);
          if (svgEl) {
            const s = svgEl("svg", { viewBox: "0 0 14 14", width: "13", height: "13", "aria-hidden": "true" });
            s.appendChild(svgEl("rect", { x: 2, y: 4, width: 10, height: 6, rx: 1.5, fill: sh.col }));
            item.appendChild(s);
          }
          fxLayer.appendChild(item);
        });
      } else {
        const sparkPalette = fxType === "confetti-pop" ? ["#ef4444", "#facc15", "#38bdf8", "#ec4899"] : ["#fde047", "#f59e0b", "#fef08a"];
        sparkPalette.forEach((col, idx) => {
          const item = document.createElement("span");
          item.className = "fx-vector-item fx-spark-star";
          item.style.left = `${30 + idx * 14}%`;
          item.style.top = "46%";
          item.style.setProperty("--dx", `${(idx - 1.5) * 18}px`);
          item.style.setProperty("--dx2", `${(idx - 1.5) * 30}px`);
          if (svgEl) {
            const s = svgEl("svg", { viewBox: "0 0 18 18", width: "16", height: "16", "aria-hidden": "true" });
            s.appendChild(svgEl("polygon", { points: "9,1 11,7 17,9 11,11 9,17 7,11 1,9 7,7", fill: col }));
            item.appendChild(s);
          }
          fxLayer.appendChild(item);
        });
      }
      const tid = setTimeout(() => {
        fxTimersCleanup(tid, fxLayer);
      }, 1150);
      fxTimerIds.add(tid);
    }

    function fxTimersCleanup(tid, fxLayer) {
      fxTimerIds.delete(tid);
      if (fxLayer) fxLayer.innerHTML = "";
    }

    function getActiveActorSpec(resolved) {
      if (!resolved || !resolved.interactiveSceneEnabled || !ArtPack) return null;
      const content = ArtPack.SEASONAL_THEMES_CONTENT[resolved.activeThemeId];
      if (!content) return null;
      const activeId = activeActorByTheme[resolved.activeThemeId];
      return content.actors.find((a) => a.id === activeId) || null;
    }

    function resolveEffectiveActorSpec(actorSpec, ctx) {
      if (!actorSpec) return null;
      if (typeof actorSpec.resolveDynamic === "function") {
        return { ...actorSpec, ...actorSpec.resolveDynamic(ctx) };
      }
      return actorSpec;
    }

    function triggerPrimaryActorInteraction() {
      if (!currentResolved || !currentResolved.interactiveSceneEnabled) return false;
      const rawActor = getActiveActorSpec(currentResolved);
      if (!rawActor) return false;
      const actor = resolveEffectiveActorSpec(rawActor, {
        themeId: currentResolved.activeThemeId,
        lunarYear: currentResolved.lunarYear,
        zodiac: currentResolved.zodiac,
        lang: currentLang
      });

      const coolKey = `${currentResolved.activeThemeId}:${actor.id}`;
      const now = Date.now();
      if (now < (cooldownUntil[coolKey] || 0)) return false;
      cooldownUntil[coolKey] = now + ACTOR_COOLDOWN_MS;

      let msg = actor.bubble[currentLang] || actor.bubble["zh-Hant"];
      if (Array.isArray(actor.dynamicBlessings) && actor.dynamicBlessings.length > 0) {
        let nextIdx = Math.floor(Math.random() * actor.dynamicBlessings.length);
        if (actor.dynamicBlessings.length > 1 && nextIdx === lastBlessingIdx) {
          nextIdx = (nextIdx + 1) % actor.dynamicBlessings.length;
        }
        lastBlessingIdx = nextIdx;
        const chosen = actor.dynamicBlessings[nextIdx];
        msg = chosen[currentLang] || chosen["zh-Hant"];
      }
      if (currentResolved.activeThemeId === "lunar_new_year" && currentResolved.zodiac && (actor.id === "red_envelope" || actor.id === "caishen" || actor.id === "lion_dance" || actor.id === "annual_zodiac")) {
        const z = currentResolved.zodiac;
        msg = currentLang === "en" ? `${z.enTitle}: ${msg}` : `【${z.zhTitle}】${msg}`;
      }

      const bubble = document.getElementById("scene-primary-bubble");
      const btn = document.getElementById("scene-actor-primary");
      const fxLayer = document.getElementById("scene-fx-layer");

      if (bubble) {
        bubble.textContent = msg;
        bubble.hidden = false;
      }

      if (btn) {
        btn.classList.remove("is-active", "is-static-active");
        btn.classList.add(currentResolved.motionEnabled ? "is-active" : "is-static-active");
      }

      if (currentResolved.motionEnabled) {
        if (actor.id === "clock" && currentResolved.activeThemeId === "new_year") {
          if (nyState === "POST_CELEBRATION") {
            triggerNewYearCardFireworks();
          } else {
            spawnFxInLayer(fxLayer, actor.fxType);
            if (btn) startClockSpinAnimation(btn);
          }
        } else {
          spawnFxInLayer(fxLayer, actor.fxType);
        }
      } else if (actor.id === "clock" && currentResolved.activeThemeId === "new_year" && nyState === "POST_CELEBRATION") {
        triggerNewYearCardFireworks();
      }

      if (bubbleTimerId !== null) clearTimeout(bubbleTimerId);
      bubbleTimerId = setTimeout(() => {
        bubbleTimerId = null;
        if (bubble) bubble.hidden = true;
        if (btn) btn.classList.remove("is-active", "is-static-active");
      }, BUBBLE_DURATION_MS);

      return true;
    }

    function switchActor(directionOrRandom) {
      if (!currentResolved || !currentResolved.interactiveSceneEnabled) return null;
      const ids = currentResolved.enabledActorIds || [];
      if (ids.length <= 1) return ids[0] || null;

      const themeId = currentResolved.activeThemeId;
      const currId = activeActorByTheme[themeId] || ids[0];
      const currIdx = Math.max(0, ids.indexOf(currId));
      let nextId;

      if (directionOrRandom === "random") {
        const pool = ids.filter((id) => id !== currId);
        nextId = pool[Math.floor(Math.random() * pool.length)] || ids[0];
        localStorage.setItem(STORAGE_ACTOR_MODE_PREFIX + themeId, "random");
        localStorage.removeItem(STORAGE_ACTOR_ID_PREFIX + themeId);
        lastRandomByTheme[themeId] = nextId;
      } else {
        const step = directionOrRandom === "prev" ? -1 : 1;
        nextId = ids[(currIdx + step + ids.length) % ids.length];
        localStorage.setItem(STORAGE_ACTOR_MODE_PREFIX + themeId, "pinned");
        localStorage.setItem(STORAGE_ACTOR_ID_PREFIX + themeId, nextId);
      }

      activeActorByTheme[themeId] = nextId;
      if (bubbleTimerId !== null) {
        clearTimeout(bubbleTimerId);
        bubbleTimerId = null;
      }
      renderInteractiveScene(currentResolved, currentSsotCfg, currentLang);
      return nextId;
    }

    function getCurrentNewYearClockBase(resolved) {
      if (resolved && resolved.nyQaSim && resolved.nyQaSim.countdownSec !== null) {
        if (nyQaStartWallMs === null) nyQaStartWallMs = Date.now();
        const baseStatus = computeTaipeiNewYearStatus(resolved.taipeiDate);
        const midnightUtcMs = baseStatus.isJanWindow
          ? Date.UTC(baseStatus.eventYear, 0, 1, -8, 0, 0)
          : Date.UTC(baseStatus.targetYear, 0, 1, -8, 0, 0);
        const elapsedSec = Math.max(0, Math.floor((Date.now() - nyQaStartWallMs) / 1000));
        const remSec = resolved.nyQaSim.countdownSec - elapsedSec;
        return new Date(midnightUtcMs - remSec * 1000);
      }
      return (resolved && resolved.isSimulatedDate) ? resolved.taipeiDate : new Date();
    }

    function syncNewYearInitialState(resolved) {
      if (!resolved || resolved.activeThemeId !== "new_year") {
        nyState = "COUNTDOWN";
        nyQaStartWallMs = null;
        return;
      }
      if (resolved.nyQaSim) {
        if (!activeActorByTheme.new_year && (resolved.enabledActorIds || []).includes("clock")) {
          activeActorByTheme.new_year = "clock";
        }
        const qaStatus = computeTaipeiNewYearStatus(getCurrentNewYearClockBase(resolved));
        if (resolved.nyQaSim.finale === "post" || resolved.nyQaSim.finale === "card-replay" || resolved.nyQaSim.finale === "full-replay") {
          nyState = "POST_CELEBRATION";
          nyEventYear = qaStatus.eventYear;
          return;
        }
        if (resolved.nyQaSim.finale === "celebration") {
          nyState = "COUNTDOWN";
          nyEventYear = qaStatus.eventYear;
          return;
        }
        if (resolved.nyQaSim.countdownSec !== null) {
          if (nyState !== "POST_CELEBRATION" && nyLastObservedTargetYear === null) {
            nyState = "COUNTDOWN";
            nyEventYear = qaStatus.eventYear;
            nyLastObservedTargetYear = qaStatus.eventYear;
            nyLastObservedRemainingSec = Math.max(1, qaStatus.diffSec);
          }
          return;
        }
      }

      const st = computeTaipeiNewYearStatus(getCurrentNewYearClockBase(resolved));
      nyEventYear = st.eventYear;
      if (st.isJanWindow) {
        let played = false;
        try { played = localStorage.getItem(STORAGE_NY_PLAYED_PREFIX + st.eventYear) === "1"; } catch (_) {}
        if (played || st.isExpiredWindow) {
          nyState = "POST_CELEBRATION";
          if (!resolved.isSimulatedDate && st.isExpiredWindow) {
            try { localStorage.setItem(STORAGE_NY_PLAYED_PREFIX + st.eventYear, "1"); } catch (_) {}
          }
        } else if (st.isGraceWindow && nyState === "COUNTDOWN" && !resolved.isSimulatedDate) {
          // DA-001: defer scheduling until after renderStage() finishes clearNyTimers().
          return { pendingGraceEventYear: st.eventYear };
        }
      } else {
        if (nyState !== "POST_CELEBRATION" || st.diffSec > 0) {
          nyState = "COUNTDOWN";
        }
        nyLastObservedTargetYear = st.eventYear;
        nyLastObservedRemainingSec = st.diffSec;
      }
      return null;
    }

    function renderInteractiveScene(resolved, ssotCfg, lang) {
      cancelClockSpin();
      clockSyncCallback = null;
      stopCardFireworks();
      if (clockIntervalId !== null) {
        clearInterval(clockIntervalId);
        clockIntervalId = null;
      }
      if (clockVisibilityDisposer) {
        clockVisibilityDisposer();
        clockVisibilityDisposer = null;
      }
      const slot = document.getElementById("seasonal-scene-slot");
      const gridEl = document.querySelector("#timeline .two-col-grid");

      if (!slot) return;
      slot.innerHTML = "";
      if (!resolved || !resolved.interactiveSceneEnabled || !ArtPack) {
        slot.hidden = true;
        if (gridEl && gridEl.classList) gridEl.classList.remove("has-seasonal-scene");
        return;
      }

      const themeId = resolved.activeThemeId;
      const themeDef = SEASONAL_THEME_REGISTRY[themeId];
      const themeCfg = ssotCfg && ssotCfg.themes ? ssotCfg.themes[themeId] : null;
      const enabledIds = resolved.enabledActorIds || [];
      const chosenActorId = resolveActiveActorForTheme(themeId, themeCfg, enabledIds);
      const content = ArtPack.SEASONAL_THEMES_CONTENT[themeId];
      const actorSpec = content && content.actors.find((a) => a.id === chosenActorId);

      if (!actorSpec) {
        slot.hidden = true;
        if (gridEl && gridEl.classList) gridEl.classList.remove("has-seasonal-scene");
        return;
      }

      const dict = (globalScope.I18N_DATA && globalScope.I18N_DATA[lang]) || {};
      const card = document.createElement("div");
      card.className = "seasonal-scene-card";
      card.id = `seasonal-${themeId}-scene`;

      // Header + Prev/Next/Random toolbar (independent from actor interaction!)
      const head = document.createElement("div");
      head.className = "seasonal-scene-header";
      const h3 = document.createElement("h3");
      h3.className = "seasonal-scene-title";
      const themeTitle = (themeDef.labels && (themeDef.labels[lang] || themeDef.labels["zh-Hant"])) || "";
      const zodiacBadge = themeId === "lunar_new_year" && resolved.zodiac
        ? (lang === "en" ? ` (${resolved.zodiac.enTitle})` : `（${resolved.zodiac.zhTitle}）`)
        : "";
      h3.textContent = `${themeDef.icon} ${dict.seasonalSceneHeading || (lang === "en" ? "Seasonal Corner" : "節慶互動角落")} · ${themeTitle}${zodiacBadge}`;
      head.appendChild(h3);

      const toolbar = document.createElement("div");
      toolbar.className = "scene-toolbar";
      toolbar.setAttribute("role", "toolbar");
      toolbar.setAttribute("aria-label", lang === "en" ? "Switch holiday character" : "切換節日互動角色");

      const actorIdx = enabledIds.indexOf(actorSpec.id);
      const counter = document.createElement("span");
      counter.className = "scene-counter-pill";
      counter.textContent = `${actorIdx + 1}/${enabledIds.length}`;

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.id = "scene-prev-btn";
      prevBtn.className = "btn btn-sm btn-outline scene-tool-btn";
      prevBtn.textContent = "‹";
      prevBtn.disabled = enabledIds.length <= 1;
      prevBtn.setAttribute("aria-label", lang === "en" ? "Previous character" : "上一個角色");
      prevBtn.addEventListener("click", () => switchActor("prev"));

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.id = "scene-next-btn";
      nextBtn.className = "btn btn-sm btn-outline scene-tool-btn";
      nextBtn.textContent = "›";
      nextBtn.disabled = enabledIds.length <= 1;
      nextBtn.setAttribute("aria-label", lang === "en" ? "Next character" : "下一個角色");
      nextBtn.addEventListener("click", () => switchActor("next"));

      const savedMode = localStorage.getItem(STORAGE_ACTOR_MODE_PREFIX + themeId);
      const isRandomMode = savedMode !== "pinned";
      const rndBtn = document.createElement("button");
      rndBtn.type = "button";
      rndBtn.id = "scene-random-btn";
      rndBtn.className = `btn btn-sm btn-outline scene-tool-btn${isRandomMode ? " active" : ""}`;
      rndBtn.textContent = "🎲";
      rndBtn.disabled = enabledIds.length <= 1;
      rndBtn.setAttribute("aria-label", lang === "en" ? "Random character" : "隨機切換角色");
      rndBtn.setAttribute("title", isRandomMode ? (lang === "en" ? "Random mode" : "隨機模式") : (lang === "en" ? "Pinned mode" : "固定角色"));
      rndBtn.addEventListener("click", () => switchActor("random"));

      toolbar.appendChild(counter);
      toolbar.appendChild(prevBtn);
      toolbar.appendChild(nextBtn);
      toolbar.appendChild(rndBtn);
      head.appendChild(toolbar);
      card.appendChild(head);

      // Single Primary Stage
      const isNyPostCard = Boolean(themeId === "new_year" && actorSpec.widgetType === "countdown" && nyState === "POST_CELEBRATION");
      const activeEventYear = nyEventYear || computeTaipeiNewYearStatus(getCurrentNewYearClockBase(resolved)).eventYear;
      const sceneCtx = {
        themeId,
        lunarYear: resolved.lunarYear,
        zodiac: resolved.zodiac,
        lang,
        eventYear: activeEventYear
      };
      const effActor = resolveEffectiveActorSpec(actorSpec, sceneCtx);
      const stageBox = document.createElement("div");
      stageBox.className = `seasonal-scene-stage${isNyPostCard ? " is-ny-101-post" : ""}`;
      stageBox.appendChild(ArtPack.buildBackdrop(themeId, sceneCtx));

      const fxLayer = document.createElement("div");
      fxLayer.id = "scene-fx-layer";
      fxLayer.className = "scene-fx-layer";
      fxLayer.setAttribute("aria-hidden", "true");
      stageBox.appendChild(fxLayer);

      const bubble = document.createElement("div");
      bubble.id = "scene-primary-bubble";
      bubble.className = "scene-bubble";
      bubble.setAttribute("role", "status");
      bubble.setAttribute("aria-live", "polite");
      bubble.hidden = true;
      stageBox.appendChild(bubble);

      const actorBtn = document.createElement("button");
      actorBtn.type = "button";
      actorBtn.id = "scene-actor-primary";
      actorBtn.className = `scene-actor-primary ${isNyPostCard ? "anim-101-card" : (effActor.animClass || "")}`;
      actorBtn.dataset.actorId = effActor.id;
      if (themeId === "new_year" && actorSpec.widgetType === "countdown") {
        actorBtn.dataset.nyState = nyState;
        actorBtn.dataset.eventYear = String(activeEventYear);
      }
      if (effActor.id === "annual_zodiac" && resolved.zodiac) {
        actorBtn.dataset.zodiac = resolved.zodiac.id;
      }
      actorBtn.setAttribute("aria-label", isNyPostCard
        ? (lang === "en" ? "Click Taipei 101 to replay card fireworks" : "點擊台北 101 重播卡片煙火慶典")
        : (effActor.aria[lang] || effActor.aria["zh-Hant"]));
      actorBtn.appendChild(
        isNyPostCard && typeof ArtPack.buildAmbientPassSvg === "function"
          ? ArtPack.buildAmbientPassSvg("taipei_101_card", resolved.effectDensity, { eventYear: activeEventYear })
          : effActor.buildSvg(sceneCtx)
      );

      const labelRow = document.createElement("div");
      labelRow.className = "scene-actor-label-row";
      const nameSpan = document.createElement("span");
      nameSpan.className = "scene-actor-name";
      nameSpan.textContent = isNyPostCard
        ? (dict.nyCardTitleSuffix || (lang === "en" ? "Taipei 101 Night Skyline" : "台北 101 跨年夜景"))
        : (effActor.labels[lang] || effActor.labels["zh-Hant"]);
      labelRow.appendChild(nameSpan);
      actorBtn.appendChild(labelRow);

      actorBtn.addEventListener("click", () => triggerPrimaryActorInteraction());
      stageBox.appendChild(actorBtn);
      card.appendChild(stageBox);

      // Special interactive micro-widgets (New Year real-time Taipei clock / Taipei 101 post-celebration card & Lantern riddles)
      if (actorSpec.widgetType === "countdown") {
        const widget = document.createElement("div");
        widget.className = "scene-micro-widget scene-countdown-box";
        widget.id = "scene-countdown-widget";
        const isLiveQaCountdown = Boolean(resolved.nyQaSim && resolved.nyQaSim.countdownSec !== null);

        const syncLiveClockAndCountdown = (syncOpts) => {
          const clockBase = getCurrentNewYearClockBase(resolved);
          const angles = computeClockHandAngles(clockBase);
          const status = computeTaipeiNewYearStatus(clockBase);
          // During click spin animation, pause 1s overwrites of hand angles so RAF sweep is uninterrupted,
          // while still keeping the Taipei time label and New Year countdown ticking every second.
          if ((!clockSpinActive || (syncOpts && syncOpts.forceHands)) && nyState !== "POST_CELEBRATION") {
            queryClassNodes(actorBtn, "part-clock-hour").forEach((el) => {
              if (typeof el.setAttribute === "function") el.setAttribute("transform", `rotate(${angles.hourDeg} 90 76)`);
            });
            queryClassNodes(actorBtn, "part-clock-min").forEach((el) => {
              if (typeof el.setAttribute === "function") el.setAttribute("transform", `rotate(${angles.minuteDeg} 90 76)`);
            });
            queryClassNodes(actorBtn, "part-clock-sec").forEach((el) => {
              if (typeof el.setAttribute === "function") el.setAttribute("transform", `rotate(${angles.secondDeg} 90 76)`);
            });
          }
          if (widget.dataset) {
            widget.dataset.clockMode = isLiveQaCountdown ? "qa_countdown" : (resolved.isSimulatedDate ? "simulated" : "live");
            widget.dataset.clockTime = angles.timeLabel;
            widget.dataset.nyState = nyState;
          }
          const timeTag = currentLang === "en" ? `Taipei ${angles.timeLabel}` : `台北時間 ${angles.timeLabel}`;
          widget.textContent = isNyPostCard
            ? `🏙️ ${timeTag} · ${currentLang === "en" ? `Happy New Year ${activeEventYear}!` : `${activeEventYear} 新年快樂！`} · ${calcNewYearCountdown(clockBase, currentLang).replace(/^.*?((?:Countdown|距離))/i, "$1")}`
            : `⏱️ ${timeTag} · ${calcNewYearCountdown(clockBase, currentLang)}`;

          // Zero-crossing detector: transitions positive countdown -> 0 into Taipei 101 celebration once per year
          if (syncOpts && syncOpts.fromInterval && nyState === "COUNTDOWN") {
            if (status.isJanWindow && status.isExpiredWindow && !resolved.nyQaSim) {
              // DA-002: OS sleep woke past the 2-minute midnight grace window before focus fired -> skip celebration safely.
              nyState = "POST_CELEBRATION";
              nyEventYear = status.eventYear;
              if (!resolved.isSimulatedDate) {
                try { localStorage.setItem(STORAGE_NY_PLAYED_PREFIX + status.eventYear, "1"); } catch (_) {}
              }
              renderInteractiveScene(resolved, ssotCfg, currentLang);
              renderGreetingBanner(resolved, currentLang);
            } else if ((status.isJanWindow || status.diffSec === 0) &&
                !status.isExpiredWindow &&
                nyLastObservedTargetYear === status.eventYear &&
                nyLastObservedRemainingSec !== null &&
                nyLastObservedRemainingSec > 0) {
              let played = false;
              if (!resolved.nyQaSim) {
                try { played = localStorage.getItem(STORAGE_NY_PLAYED_PREFIX + status.eventYear) === "1"; } catch (_) {}
              }
              if (played) {
                nyState = "POST_CELEBRATION";
                nyEventYear = status.eventYear;
                renderInteractiveScene(resolved, ssotCfg, currentLang);
              } else {
                triggerNewYearCelebration(status.eventYear, { isAuto: true, markPlayed: true });
              }
            } else if (status.diffSec > 0) {
              nyLastObservedTargetYear = status.eventYear;
              nyLastObservedRemainingSec = status.diffSec;
            }
          }
        };
        clockSyncCallback = syncLiveClockAndCountdown;
        if (actorBtn.dataset) actorBtn.dataset.clockSpinning = "false";
        syncLiveClockAndCountdown({ forceHands: true, fromInterval: false });
        if (!resolved.isSimulatedDate || isLiveQaCountdown) {
          clockIntervalId = setInterval(() => {
            if (!document.hidden) syncLiveClockAndCountdown({ fromInterval: true });
          }, 1000);
          const onClockVis = () => {
            if (!document.hidden) syncLiveClockAndCountdown({ fromInterval: true });
          };
          if (typeof document.addEventListener === "function") {
            document.addEventListener("visibilitychange", onClockVis);
            clockVisibilityDisposer = () => {
              if (typeof document.removeEventListener === "function") {
                document.removeEventListener("visibilitychange", onClockVis);
              }
            };
          }
        }
        card.appendChild(widget);

        if (isNyPostCard) {
          const nyActions = document.createElement("div");
          nyActions.className = "scene-ny-actions";
          const cardReplayBtn = document.createElement("button");
          cardReplayBtn.type = "button";
          cardReplayBtn.id = "scene-ny-replay-card-btn";
          cardReplayBtn.className = "btn btn-sm btn-primary";
          cardReplayBtn.textContent = dict.nyCardReplayBtn || (lang === "en" ? "Replay Card Fireworks" : "重播 101 煙火");
          cardReplayBtn.addEventListener("click", () => triggerNewYearCardFireworks());

          const fullReplayBtn = document.createElement("button");
          fullReplayBtn.type = "button";
          fullReplayBtn.id = "scene-ny-full-replay-btn";
          fullReplayBtn.className = "btn btn-sm btn-outline";
          fullReplayBtn.textContent = dict.nyFullReplayBtn || (lang === "en" ? "Full-Page Replay" : "全網頁重播");
          fullReplayBtn.addEventListener("click", () => {
            triggerNewYearCelebration(activeEventYear, {
              isAuto: false,
              markPlayed: false,
              immediateOverlay: true
            });
          });
          nyActions.appendChild(cardReplayBtn);
          nyActions.appendChild(fullReplayBtn);
          card.appendChild(nyActions);
        }
      } else if (actorSpec.widgetType === "riddle" && Array.isArray(ArtPack.LANTERN_RIDDLES)) {
        const widget = document.createElement("div");
        widget.className = "scene-micro-widget scene-riddle-box";
        widget.id = "scene-riddle-widget";
        const rList = ArtPack.LANTERN_RIDDLES;
        const currRiddle = rList[riddleIndex % rList.length];

        const qEl = document.createElement("div");
        qEl.id = "scene-riddle-question";
        qEl.textContent = `🏮 ${currRiddle.q[lang] || currRiddle.q["zh-Hant"]}`;
        const aEl = document.createElement("div");
        aEl.id = "scene-riddle-answer";
        aEl.hidden = !riddleRevealed;
        aEl.textContent = `${lang === "en" ? "Answer: " : "謎底："}${currRiddle.a[lang] || currRiddle.a["zh-Hant"]}`;

        const actRow = document.createElement("div");
        actRow.className = "scene-riddle-actions";
        const revBtn = document.createElement("button");
        revBtn.type = "button";
        revBtn.id = "scene-riddle-reveal";
        revBtn.className = "btn btn-sm btn-primary";
        revBtn.textContent = riddleRevealed
          ? (lang === "en" ? "Hide Answer" : "隱藏謎底")
          : (lang === "en" ? "Reveal Answer" : "揭曉謎底");
        revBtn.addEventListener("click", () => {
          riddleRevealed = !riddleRevealed;
          aEl.hidden = !riddleRevealed;
          revBtn.textContent = riddleRevealed
            ? (lang === "en" ? "Hide Answer" : "隱藏謎底")
            : (lang === "en" ? "Reveal Answer" : "揭曉謎底");
        });

        const nextRiddleBtn = document.createElement("button");
        nextRiddleBtn.type = "button";
        nextRiddleBtn.id = "scene-riddle-next";
        nextRiddleBtn.className = "btn btn-sm btn-outline";
        nextRiddleBtn.textContent = lang === "en" ? "Next Riddle" : "換一題";
        nextRiddleBtn.addEventListener("click", () => {
          riddleIndex = (riddleIndex + 1) % rList.length;
          riddleRevealed = false;
          renderInteractiveScene(currentResolved, currentSsotCfg, currentLang);
        });

        actRow.appendChild(revBtn);
        actRow.appendChild(nextRiddleBtn);
        widget.appendChild(qEl);
        widget.appendChild(aEl);
        widget.appendChild(actRow);
        card.appendChild(widget);
      }

      const hint = document.createElement("p");
      hint.className = "seasonal-scene-hint";
      hint.textContent = dict.seasonalSceneHint || (lang === "en"
        ? "Click or press Enter on the character; use toolbar arrows to switch"
        : "點擊或按 Enter 觸發角色互動；可用上方按鈕切換角色");
      card.appendChild(hint);

      slot.appendChild(card);
      slot.hidden = false;
      if (gridEl && gridEl.classList) gridEl.classList.add("has-seasonal-scene");
    }

    function renderGreetingBanner(resolved, lang) {
      const slot = document.getElementById("seasonal-greeting-slot");
      if (!slot) return;
      slot.innerHTML = "";
      if (!resolved || resolved.activeThemeId === "default" || !resolved.bannerEnabled) {
        slot.hidden = true;
        return;
      }
      const def = SEASONAL_THEME_REGISTRY[resolved.activeThemeId];
      let text = def && def.greeting && (def.greeting[lang] || def.greeting["zh-Hant"]);
      if (!text) {
        slot.hidden = true;
        return;
      }
      if (resolved.activeThemeId === "lunar_new_year" && resolved.zodiac) {
        const z = resolved.zodiac;
        const sb = resolved.sexagenary || { zh: "丙午", en: "Bingwu" };
        text = lang === "en"
          ? `Lunar New Year · ${resolved.lunarYear} ${z.enTitle} (${sb.en})`
          : `農曆新年特別主題 · ${resolved.lunarYear} ${sb.zh}／${z.zhTitle}`;
        // Prominent illustrated Zodiac Crest in Hero so visitors immediately recognize this year's Zodiac!
        if (ArtPack && typeof ArtPack.buildZodiacSvg === "function") {
          const zCard = document.createElement("div");
          zCard.id = "seasonal-zodiac-hero-badge";
          zCard.className = "seasonal-zodiac-hero-badge";
          zCard.dataset.zodiac = z.id;
          const zIconWrap = document.createElement("span");
          zIconWrap.className = "seasonal-zodiac-mini-wrap";
          zIconWrap.setAttribute("aria-hidden", "true");
          zIconWrap.appendChild(ArtPack.buildZodiacSvg(z.id, { compact: true }));
          const zTextWrap = document.createElement("div");
          zTextWrap.className = "seasonal-zodiac-hero-text";
          const zKicker = document.createElement("span");
          zKicker.className = "seasonal-zodiac-kicker";
          zKicker.textContent = lang === "en"
            ? `${resolved.lunarYear} ${z.enTitle}`
            : `${resolved.lunarYear} ${z.zhTitle} · ${sb.zh}年`;
          const zTitle = document.createElement("strong");
          zTitle.textContent = lang === "en"
            ? `${z.enWish}`
            : `${z.zhTitle}迎春 · ${z.zhWish}`;
          zTextWrap.appendChild(zKicker);
          zTextWrap.appendChild(zTitle);
          zCard.appendChild(zIconWrap);
          zCard.appendChild(zTextWrap);
          slot.appendChild(zCard);
        }
      }
      const badge = document.createElement("div");
      badge.className = "seasonal-greeting-pill";
      badge.textContent = `${def.icon} ${text}`;
      slot.appendChild(badge);
      slot.hidden = false;
    }

    function renderControlUi(resolved, cfg, lang) {
      const toggleBtn = document.getElementById("seasonal-toggle-btn");
      const popover = document.getElementById("seasonal-popover");
      const dict = (globalScope.I18N_DATA && globalScope.I18N_DATA[lang]) || {};
      const activeDef = SEASONAL_THEME_REGISTRY[resolved.activeThemeId] || SEASONAL_THEME_REGISTRY.default;

      if (toggleBtn) {
        toggleBtn.hidden = !cfg.engineEnabled;
        const themeName = (activeDef.labels && (activeDef.labels[lang] || activeDef.labels["zh-Hant"])) || activeDef.id;
        toggleBtn.innerHTML = "";
        const iconSpan = document.createElement("span");
        iconSpan.setAttribute("aria-hidden", "true");
        iconSpan.textContent = activeDef.icon;
        const textSpan = document.createElement("span");
        textSpan.className = "seasonal-btn-label";
        textSpan.textContent = ` ${dict.seasonalBtnLabel || "節慶"}`;
        toggleBtn.appendChild(iconSpan);
        toggleBtn.appendChild(textSpan);
        const ariaTitle = `${dict.seasonalBtnAria || "Seasonal Theme Settings"} (${themeName})`;
        toggleBtn.setAttribute("aria-label", ariaTitle);
        toggleBtn.setAttribute("title", ariaTitle);
      }
      if (!popover) return;

      popover.innerHTML = "";
      const title = document.createElement("div");
      title.className = "seasonal-pop-title";
      const autoDef = SEASONAL_THEME_REGISTRY[resolved.autoMatchedThemeId] || SEASONAL_THEME_REGISTRY.default;
      const autoLabel = (autoDef.labels && (autoDef.labels[lang] || autoDef.labels["zh-Hant"])) || "Default";
      title.textContent = lang === "en"
        ? `Seasonal Theme · Taipei ${resolved.taipeiDate}${resolved.isSimulatedDate ? " (Preview)" : ""}`
        : `節慶主題 · 台北時間 ${resolved.taipeiDate}${resolved.isSimulatedDate ? "（預覽日期）" : ""}`;
      popover.appendChild(title);

      const modeGroup = document.createElement("div");
      modeGroup.className = "seasonal-pop-list";

      const addModeBtn = (modeVal, labelText) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `seasonal-pop-option${resolved.mode === modeVal ? " active" : ""}`;
        b.textContent = labelText;
        b.addEventListener("click", () => {
          localStorage.setItem(STORAGE_MODE_KEY, modeVal);
          refresh({ lang: currentLang });
        });
        modeGroup.appendChild(b);
      };

      addModeBtn("auto", lang === "en" ? `Auto (${autoLabel})` : `自動排程（${autoLabel}）`);
      addModeBtn("default", lang === "en" ? "Default (No Decor)" : "預設（關閉裝飾）");

      Object.keys(SEASONAL_THEME_REGISTRY).forEach((id) => {
        if (id === "default") return;
        const def = SEASONAL_THEME_REGISTRY[id];
        const themeCfg = cfg.themes && cfg.themes[id];
        if (themeCfg && themeCfg.enabled === false) return;
        const lbl = (def.labels && (def.labels[lang] || def.labels["zh-Hant"])) || id;
        addModeBtn(id, `${def.icon} ${lbl}`);
      });
      popover.appendChild(modeGroup);

      const footerRow = document.createElement("div");
      footerRow.className = "seasonal-pop-actions";

      const motionBtn = document.createElement("button");
      motionBtn.type = "button";
      motionBtn.className = "btn btn-sm btn-outline";
      motionBtn.disabled = resolved.osReducedMotion || resolved.activeThemeId === "default";
      motionBtn.textContent = resolved.osReducedMotion
        ? (lang === "en" ? "Motion: OS Reduced" : "動態：系統減弱動態")
        : (resolved.motionEnabled
            ? (lang === "en" ? "Effects: On" : "動畫效果：開啟")
            : (lang === "en" ? "Effects: Off" : "動畫效果：關閉"));
      motionBtn.addEventListener("click", () => {
        const next = resolved.motionEnabled ? "off" : "on";
        localStorage.setItem(STORAGE_MOTION_KEY, next);
        refresh({ lang: currentLang });
      });

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn-sm btn-outline";
      resetBtn.textContent = lang === "en" ? "Reset Auto" : "重設自動";
      resetBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_MODE_KEY);
        localStorage.removeItem(STORAGE_MOTION_KEY);
        Object.keys(SEASONAL_THEME_REGISTRY).forEach((tid) => {
          localStorage.removeItem(STORAGE_ACTOR_MODE_PREFIX + tid);
          localStorage.removeItem(STORAGE_ACTOR_ID_PREFIX + tid);
          delete activeActorByTheme[tid];
        });
        refresh({ lang: currentLang });
      });

      footerRow.appendChild(motionBtn);
      footerRow.appendChild(resetBtn);
      popover.appendChild(footerRow);
    }

    function closePopover(restoreFocus) {
      const btn = document.getElementById("seasonal-toggle-btn");
      const popover = document.getElementById("seasonal-popover");
      if (!isPopoverOpen) return;
      isPopoverOpen = false;
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (popover) popover.hidden = true;
      if (restoreFocus && lastTriggerFocus && typeof lastTriggerFocus.focus === "function") {
        lastTriggerFocus.focus();
      }
      lastTriggerFocus = null;
    }

    function scheduleMidnightCheck() {
      if (midnightTimerId !== null) {
        clearTimeout(midnightTimerId);
        midnightTimerId = null;
      }
      if (!currentResolved || currentResolved.isSimulatedDate) return;
      const parts = getTaipeiParts(new Date());
      const secToday = parts.hour * 3600 + parts.minute * 60 + parts.second;
      const msUntilMidnight = Math.max(2000, (86400 - secToday + 2) * 1000);
      midnightTimerId = setTimeout(() => {
        if (nyOverlayEl || (nyState !== "COUNTDOWN" && nyState !== "POST_CELEBRATION")) {
          // Defer midnight page refresh until the active Taipei 101 celebration finale finishes
          midnightTimerId = null;
          return;
        }
        refresh({ lang: currentLang });
      }, msUntilMidnight);
    }

    function bindGlobalLifecycleHandlers() {
      clearGlobalListeners();

      const btn = document.getElementById("seasonal-toggle-btn");
      const popover = document.getElementById("seasonal-popover");
      if (btn && popover) {
        addTrackedListener(btn, "click", (e) => {
          e.stopPropagation();
          if (isPopoverOpen) {
            closePopover(false);
          } else {
            lastTriggerFocus = btn;
            isPopoverOpen = true;
            btn.setAttribute("aria-expanded", "true");
            popover.hidden = false;
          }
        });
        addTrackedListener(document, "click", (e) => {
          if (isPopoverOpen && !popover.contains(e.target) && e.target !== btn) {
            closePopover(false);
          }
        });
        addTrackedListener(document, "keydown", (e) => {
          if (isPopoverOpen && e.key === "Escape") {
            e.preventDefault();
            closePopover(true);
          }
        });
      }

      addTrackedListener(document, "visibilitychange", () => {
        if (document.hidden) {
          if (nyOverlayEl) {
            nyState = "POST_CELEBRATION";
          }
          stopTimersAndLoops();
        } else {
          refresh({ lang: currentLang });
        }
      });

      addTrackedListener(window, "focus", () => {
        const nowIso = formatTaipeiDate(new Date()).iso;
        if (currentResolved && !currentResolved.isSimulatedDate && currentResolved.taipeiDate !== nowIso) {
          refresh({ lang: currentLang });
        }
      });

      addTrackedListener(window, "pagehide", () => {
        stopTimersAndLoops();
      });

      addTrackedListener(window, "pageshow", (e) => {
        if (e && e.persisted) {
          refresh({ lang: currentLang });
        }
      });
    }

    function refresh(opts) {
      const o = opts || {};
      if (o.lang) currentLang = o.lang;
      const profileRoot = globalScope.PROFILE_DATA || {};
      const ssotCfg = mergeSsotSeasonalConfig(profileRoot.seasonalThemes);
      currentSsotCfg = ssotCfg;

      const osReduced = Boolean(
        globalScope.matchMedia && globalScope.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
      const allowDebug = Boolean(
        globalScope.SITE_CONFIG &&
        globalScope.SITE_CONFIG.allowSeasonalDebugParams === true &&
        isLoopbackLocation(globalScope.location)
      );

      const resolved = resolveSeasonalState({
        nowDate: o.nowDate,
        querySearch: o.querySearch !== undefined ? o.querySearch : ((globalScope.location && globalScope.location.search) || ""),
        allowDebugParams: allowDebug,
        ssotConfig: ssotCfg,
        visitorMode: getVisitorMode(),
        visitorMotion: getVisitorMotion(),
        osReducedMotion: osReduced
      });
      currentResolved = resolved;
      bindGlobalLifecycleHandlers();
      const nyInitResult = syncNewYearInitialState(resolved);
      renderStage(resolved);
      renderInteractiveScene(resolved, ssotCfg, currentLang);
      renderGreetingBanner(resolved, currentLang);
      renderControlUi(resolved, ssotCfg, currentLang);
      scheduleMidnightCheck();

      // DA-001: schedule the midnight 2-min grace-window auto-trigger AFTER renderStage() -> clearNyTimers().
      if (nyInitResult && nyInitResult.pendingGraceEventYear && !nyOverlayEl) {
        const pendingYear = nyInitResult.pendingGraceEventYear;
        scheduleNyTimer(() => {
          if (!currentResolved || currentResolved.activeThemeId !== "new_year" || nyState !== "COUNTDOWN" || currentResolved.isSimulatedDate) {
            return;
          }
          const liveSt = computeTaipeiNewYearStatus(getCurrentNewYearClockBase(currentResolved));
          let alreadyPlayed = false;
          try { alreadyPlayed = localStorage.getItem(STORAGE_NY_PLAYED_PREFIX + liveSt.eventYear) === "1"; } catch (_) {}
          if (alreadyPlayed || liveSt.isExpiredWindow) {
            nyState = "POST_CELEBRATION";
            nyEventYear = liveSt.eventYear;
            if (liveSt.isExpiredWindow) {
              try { localStorage.setItem(STORAGE_NY_PLAYED_PREFIX + liveSt.eventYear, "1"); } catch (_) {}
            }
            renderInteractiveScene(currentResolved, currentSsotCfg, currentLang);
            renderGreetingBanner(currentResolved, currentLang);
            return;
          }
          if (liveSt.isGraceWindow) {
            triggerNewYearCelebration(liveSt.eventYear || pendingYear, { isAuto: true, markPlayed: true, immediateOverlay: true });
          }
        }, 80);
      }

      if (resolved.activeThemeId === "new_year" && resolved.nyQaSim && !nyQaBootstrapped) {
        nyQaBootstrapped = true;
        const simFinale = resolved.nyQaSim.finale;
        if (simFinale === "celebration" || simFinale === "full-replay") {
          scheduleNyTimer(() => {
            openCelebrationOverlay(nyEventYear || 2027, {
              isAuto: false,
              markPlayed: false,
              initialStage: resolved.nyQaSim.stage
            });
          }, 40);
        } else if (simFinale === "card-replay") {
          scheduleNyTimer(() => triggerNewYearCardFireworks(), 60);
        }
      }
      return resolved;
    }

    const ctrl = {
      init(lang) { return refresh({ lang: lang || "zh-Hant" }); },
      setLanguage(lang) { return refresh({ lang: lang || "zh-Hant" }); },
      refresh(opts) { return refresh(opts); },
      getState() { return currentResolved; },
      getNewYearCelebrationState() {
        return {
          state: nyState,
          eventYear: nyEventYear,
          overlayOpen: Boolean(nyOverlayEl),
          overlayMetrics: nyOverlayRunner ? nyOverlayRunner.getMetrics() : null,
          cardMetrics: nyCardRunner ? nyCardRunner.getMetrics() : null,
          pendingTimers: nyTimers.size
        };
      },
      getFirecrackerLifecycle() { return { ...fcLifecycleState, pendingTimerCount: fcTimerIds.size }; },
      triggerSleighFlyover(direction, passOverride) { return spawnAmbientPass(direction, passOverride); },
      triggerActor() { return triggerPrimaryActorInteraction(); },
      switchActor(dirOrRnd) { return switchActor(dirOrRnd); },
      triggerNewYearCelebration(year, opts) { return triggerNewYearCelebration(year, opts); },
      closeNewYearCelebration(toPost) { closeCelebrationOverlay(toPost !== false); },
      triggerNewYearCardFireworks() { return triggerNewYearCardFireworks(); },
      destroy() { destroy(); }
    };
    SeasonalEngine._activeController = ctrl;
    return ctrl;
  }

  const SeasonalEngine = {
    _activeController: null,
    STORAGE_MODE_KEY,
    STORAGE_MOTION_KEY,
    ACTOR_COOLDOWN_MS,
    BUBBLE_DURATION_MS,
    LUNAR_YEAR_MIN,
    LUNAR_YEAR_MAX,
    LUNAR_HOLIDAY_TABLE_2025_2035,
    SEASONAL_THEME_REGISTRY,
    getDefaultSsotSeasonalConfig,
    mergeSsotSeasonalConfig,
    parseValidIsoDate,
    addDaysToIso,
    getTaipeiParts,
    formatTaipeiDate,
    isValidMmDd,
    matchesMmDdRange,
    getLunarWindowForYear,
    getLunarYearForTaipeiDate,
    getZodiacInfoForDate,
    isThemeScheduledOnDate,
    extractQuerySeasonalDate,
    extractQueryNySimulation,
    resolveSeasonalState,
    computeClockHandAngles,
    calcNewYearCountdown,
    computeTaipeiNewYearStatus,
    NY_FINALE_STATES,
    createController: createEngineController,
    getNewYearCelebrationState() {
      return SeasonalEngine._activeController ? SeasonalEngine._activeController.getNewYearCelebrationState() : null;
    },
    triggerSleighFlyover(direction, passOverride) {
      return SeasonalEngine._activeController ? SeasonalEngine._activeController.triggerSleighFlyover(direction, passOverride) : false;
    },
    triggerActor() {
      return SeasonalEngine._activeController ? SeasonalEngine._activeController.triggerActor() : false;
    },
    switchActor(dirOrRnd) {
      return SeasonalEngine._activeController ? SeasonalEngine._activeController.switchActor(dirOrRnd) : null;
    },
    destroy() {
      if (SeasonalEngine._activeController) SeasonalEngine._activeController.destroy();
    }
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = SeasonalEngine;
  }
  if (globalScope) {
    globalScope.SeasonalEngine = SeasonalEngine;
  }
})(typeof window !== "undefined" ? window : globalThis);

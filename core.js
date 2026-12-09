(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.BlackClockCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const STORAGE_KEY = "blackClockNewTabState";
  const WALLPAPER_DB_NAME = "black-clock-wallpapers";
  const WALLPAPER_STORE_NAME = "wallpapers";
  const WALLPAPER_ACTIVE_KEY = "active";
  const WEATHER_CACHE_TTL_MS = 30 * 60 * 1000;
  const MAX_IMAGE_DATA_URL_LENGTH = 2 * 1024 * 1024;
  const COORD_SHIFT_THRESHOLD = 0.05;
  const LIGHT_THEME_LUMINANCE_THRESHOLD = 0.46;

  const DEFAULT_SHORTCUTS = [
    { id: "youtube", name: "YouTube", url: "https://www.youtube.com" },
    { id: "github", name: "githubbb", url: "https://github.com" },
    { id: "gemini", name: "GEMINI", url: "https://gemini.google.com" },
    { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com" },
    { id: "gmail", name: "Gmail", url: "https://mail.google.com" },
    { id: "vercel", name: "Vercel", url: "https://vercel.com" }
  ];

  const BACKGROUND_PRESETS = {
    obsidian: {
      id: "obsidian",
      label: "Midnight Obsidian",
      css: "radial-gradient(circle at 50% 20%, #171a26 0%, #090b10 56%, #000000 100%)"
    },
    deepspace: {
      id: "deepspace",
      label: "Deep Space",
      css: "radial-gradient(ellipse at 72% 18%, #101f33 0%, #060b14 55%, #000000 100%)"
    },
    charcoal: {
      id: "charcoal",
      label: "Charcoal Matte",
      css: "linear-gradient(145deg, #1b1b1f 0%, #0e0e11 55%, #050506 100%)"
    },
    aurora: {
      id: "aurora",
      label: "Subtle Aurora",
      css: "radial-gradient(circle at 22% 20%, #0e2a24 0%, #08131d 45%, #000000 100%)"
    }
  };

  const SEARCH_ENGINES = {
    google: {
      id: "google",
      name: "Google",
      shortLabel: "G",
      placeholder: "Search Google or type a URL",
      buildUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`
    },
    github: {
      id: "github",
      name: "GitHub",
      shortLabel: "GH",
      placeholder: "Search GitHub or type a URL",
      buildUrl: (q) => `https://github.com/search?q=${encodeURIComponent(q)}`
    },
    youtube: {
      id: "youtube",
      name: "YouTube",
      shortLabel: "YT",
      placeholder: "Search YouTube or type a URL",
      buildUrl: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`
    },
    perplexity: {
      id: "perplexity",
      name: "Perplexity",
      shortLabel: "PX",
      placeholder: "Ask Perplexity or type a URL",
      buildUrl: (q) => `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}`
    },
    duckduckgo: {
      id: "duckduckgo",
      name: "DuckDuckGo",
      shortLabel: "DDG",
      placeholder: "Search DuckDuckGo or type a URL",
      buildUrl: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`
    }
  };

  // Single high-visibility Antigravity multi-neon palette tuned for both white & OLED black backgrounds
  const ANTIGRAVITY_NEON_PALETTE = ["#0066ff", "#00b8ff", "#7c3aed", "#ec4899"];

  const THEME_MODES = ["auto", "dark"];
  const DOCK_SLOTS = ["top-left", "top-right", "bottom"];
  const SOUNDSCAPES = ["none", "rain", "brown", "drone"];
  const CLOCK_TEXT_COLORS = [
    { label: "Pure White", hex: "#ffffff" },
    { label: "Warm Cream", hex: "#f5efe6" },
    { label: "Electric Cyan", hex: "#00b8ff" },
    { label: "Soft Gold", hex: "#facc15" },
    { label: "Neon Rose", hex: "#fb7185" },
    { label: "Mint", hex: "#34d399" }
  ];

  function cloneDefaultShortcuts() {
    return DEFAULT_SHORTCUTS.map((item) => ({ ...item }));
  }

  function createDefaultSettings() {
    return {
      updatedAt: 0,
      themeMode: "dark",
      greeting: {
        enabled: true,
        name: "",
        customText: ""
      },
      intention: {
        enabled: false,
        text: ""
      },
      clock: {
        use24Hour: false,
        showColon: false,
        showSeconds: false,
        font: "retro",
        textColor: ""
      },
      searchEngine: "google",
      background: {
        mode: "oled",
        preset: "obsidian",
        imageUrl: "",
        localDataUrl: "",
        hasLocalWallpaper: false,
        dim: 45,
        blur: 4
      },
      weather: {
        unit: "C",
        manualCity: null,
        cache: null
      },
      shortcuts: cloneDefaultShortcuts(),
      focus: {
        mode: "focus",
        focusMinutes: 25,
        breakMinutes: 5,
        remainingSec: 25 * 60,
        running: false,
        endTimestamp: null,
        completedCount: 0,
        soundscape: "none",
        soundVolume: 0.35
      },
      scratchpad: {
        notes: "",
        tasks: []
      },
      widgets: {
        weather: { enabled: true, dock: "top-right" },
        focus: { enabled: true, dock: "top-left" },
        scratchpad: { enabled: true, dock: "top-left" }
      },
      customWidgets: [],
      cursorEffect: {
        enabled: true,
        opacity: 75
      },
      stealthMode: false
    };
  }

  const UNSAFE_OBJECT_KEYS = new Set(["__proto__", "constructor", "prototype"]);
  const SAFE_LOCAL_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

  function isPlainObject(val) {
    return Boolean(val) && typeof val === "object" && !Array.isArray(val);
  }

  function stripUnsafeObjectKeys(val) {
    if (Array.isArray(val)) {
      return val.map(stripUnsafeObjectKeys);
    }
    if (!isPlainObject(val)) {
      return val;
    }
    const clean = {};
    for (const key of Object.keys(val)) {
      if (UNSAFE_OBJECT_KEYS.has(key)) continue;
      clean[key] = stripUnsafeObjectKeys(val[key]);
    }
    return clean;
  }

  function isSafeLocalImageDataUrl(val) {
    return (
      typeof val === "string" &&
      val.length > 0 &&
      val.length <= MAX_IMAGE_DATA_URL_LENGTH &&
      SAFE_LOCAL_IMAGE_DATA_URL_RE.test(val)
    );
  }

  function clampNumber(val, min, max, fallback) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function isValidHexColor(val) {
    return typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val.trim());
  }

  function sanitizeHexColor(val) {
    if (typeof val !== "string") return "";
    const trimmed = val.trim();
    return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toLowerCase() : "";
  }

  function normalizeHexInput(raw) {
    if (typeof raw !== "string") return "";
    let cleaned = raw.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
      cleaned = cleaned
        .split("")
        .map((ch) => ch + ch)
        .join("");
    }
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return "";
    return `#${cleaned.toLowerCase()}`;
  }

  function hexToHsv(hex) {
    const clean = sanitizeHexColor(hex) || "#ffffff";
    const r = parseInt(clean.slice(1, 3), 16) / 255;
    const g = parseInt(clean.slice(3, 5), 16) / 255;
    const b = parseInt(clean.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    if (delta > 0) {
      if (max === r) {
        h = 60 * (((g - b) / delta) % 6);
      } else if (max === g) {
        h = 60 * ((b - r) / delta + 2);
      } else {
        h = 60 * ((r - g) / delta + 4);
      }
      if (h < 0) h += 360;
    }

    const s = max === 0 ? 0 : delta / max;
    const v = max;
    return { h, s, v };
  }

  function hsvToHex(h, s, v) {
    const hue = ((Number(h) || 0) % 360 + 360) % 360;
    const sat = clampNumber(s, 0, 1, 1);
    const val = clampNumber(v, 0, 1, 1);

    const c = val * sat;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = val - c;

    let rPrime = 0;
    let gPrime = 0;
    let bPrime = 0;

    if (hue < 60) {
      rPrime = c;
      gPrime = x;
    } else if (hue < 120) {
      rPrime = x;
      gPrime = c;
    } else if (hue < 180) {
      gPrime = c;
      bPrime = x;
    } else if (hue < 240) {
      gPrime = x;
      bPrime = c;
    } else if (hue < 300) {
      rPrime = x;
      bPrime = c;
    } else {
      rPrime = c;
      bPrime = x;
    }

    const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, "0");
    return `#${toHex(rPrime)}${toHex(gPrime)}${toHex(bPrime)}`;
  }

  function isSafeHttpUrl(urlStr) {
    try {
      const parsed = new URL(urlStr);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function normalizeUrl(raw) {
    if (typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed || /\s/.test(trimmed)) return null;

    if (/^(javascript|data|vbscript|file|blob|about):/i.test(trimmed)) {
      return null;
    }

    let candidate = null;
    if (/^https?:\/\//i.test(trimmed)) {
      candidate = trimmed;
    } else if (/^localhost(:\d{1,5})?([/?#].*)?$/i.test(trimmed)) {
      candidate = `http://${trimmed}`;
    } else if (/^\d{1,3}(\.\d{1,3}){3}(:\d{1,5})?([/?#].*)?$/.test(trimmed)) {
      const hostOnly = trimmed.split(/[/:?#]/)[0];
      const octetsValid = hostOnly.split(".").every((part) => Number(part) >= 0 && Number(part) <= 255);
      if (!octetsValid) return null;
      candidate = `http://${trimmed}`;
    } else if (/^([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]+:\d{1,5}([/?#].*)?$/.test(trimmed)) {
      candidate = `http://${trimmed}`;
    } else if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
      return null;
    } else if (/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}([/?#].*)?$/.test(trimmed)) {
      candidate = `https://${trimmed}`;
    } else {
      return null;
    }

    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
      if (!parsed.hostname) return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  function normalizeShortcut(name, rawUrl, id) {
    const cleanName = typeof name === "string" ? name.trim() : "";
    const normalized = normalizeUrl(rawUrl);
    if (!cleanName || !normalized) return null;
    return {
      id: id || `sc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName.slice(0, 40),
      url: normalized
    };
  }

  function sanitizeCustomWidget(raw) {
    if (!isPlainObject(raw)) return null;
    const type = raw.type;
    if (!["embed", "countdown", "counter"].includes(type)) return null;
    const title = typeof raw.title === "string" ? raw.title.trim().slice(0, 40) : "";
    if (!title) return null;
    const dock = DOCK_SLOTS.includes(raw.dock) ? raw.dock : "bottom";
    const id =
      typeof raw.id === "string" && raw.id.trim()
        ? raw.id.trim().slice(0, 48)
        : `cw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    if (type === "embed") {
      const normalized = normalizeUrl(raw.url);
      if (!normalized) return null;
      return {
        id,
        type,
        title,
        dock,
        url: normalized,
        height: clampNumber(raw.height, 140, 480, 220)
      };
    }

    if (type === "countdown") {
      const targetDate = typeof raw.targetDate === "string" ? raw.targetDate.trim() : "";
      if (!targetDate || Number.isNaN(Date.parse(targetDate))) return null;
      return {
        id,
        type,
        title,
        dock,
        targetDate
      };
    }

    return {
      id,
      type: "counter",
      title,
      dock,
      count: clampNumber(raw.count, -99999, 999999, 0),
      step: clampNumber(raw.step, 1, 1000, 1)
    };
  }

  function mergeWidgetSlot(rawSlot, fallbackSlot) {
    const src = isPlainObject(rawSlot) ? rawSlot : {};
    return {
      enabled: typeof src.enabled === "boolean" ? src.enabled : fallbackSlot.enabled,
      dock: DOCK_SLOTS.includes(src.dock) ? src.dock : fallbackSlot.dock
    };
  }

  function mergeSettings(rawInput) {
    const defaults = createDefaultSettings();
    if (!rawInput || typeof rawInput !== "object") {
      return defaults;
    }
    const raw = stripUnsafeObjectKeys(rawInput);

    const rawWidgets = isPlainObject(raw.widgets) ? raw.widgets : {};
    const rawBg = isPlainObject(raw.background) ? raw.background : {};
    const rawCursor = isPlainObject(raw.cursorEffect) ? raw.cursorEffect : {};
    const safeImageUrl = typeof rawBg.imageUrl === "string" ? normalizeUrl(rawBg.imageUrl) || "" : "";
    const safeLocalDataUrl = isSafeLocalImageDataUrl(rawBg.localDataUrl) ? rawBg.localDataUrl : "";
    const rawUpdatedAt = Number(raw.updatedAt);
    const safeUpdatedAt = Number.isFinite(rawUpdatedAt) && rawUpdatedAt > 0 ? Math.floor(rawUpdatedAt) : 0;

    const merged = {
      updatedAt: safeUpdatedAt,
      themeMode: THEME_MODES.includes(raw.themeMode) ? raw.themeMode : defaults.themeMode,
      greeting: { ...defaults.greeting, ...(isPlainObject(raw.greeting) ? raw.greeting : {}) },
      intention: {
        enabled:
          isPlainObject(raw.intention) && typeof raw.intention.enabled === "boolean"
            ? raw.intention.enabled
            : defaults.intention.enabled,
        text:
          isPlainObject(raw.intention) && typeof raw.intention.text === "string"
            ? raw.intention.text.slice(0, 120)
            : defaults.intention.text
      },
      clock: { ...defaults.clock, ...(isPlainObject(raw.clock) ? raw.clock : {}) },
      searchEngine:
        typeof raw.searchEngine === "string" && SEARCH_ENGINES[raw.searchEngine]
          ? raw.searchEngine
          : defaults.searchEngine,
      background: {
        ...defaults.background,
        ...rawBg,
        imageUrl: safeImageUrl,
        localDataUrl: safeLocalDataUrl,
        hasLocalWallpaper: Boolean(rawBg.hasLocalWallpaper) || Boolean(safeLocalDataUrl)
      },
      weather: { ...defaults.weather, ...(isPlainObject(raw.weather) ? raw.weather : {}) },
      shortcuts: Array.isArray(raw.shortcuts)
        ? raw.shortcuts
            .map((s) => (s && typeof s.name === "string" && typeof s.url === "string" ? normalizeShortcut(s.name, s.url, s.id) : null))
            .filter(Boolean)
        : defaults.shortcuts,
      focus: { ...defaults.focus, ...(isPlainObject(raw.focus) ? raw.focus : {}) },
      scratchpad: {
        notes: isPlainObject(raw.scratchpad) && typeof raw.scratchpad.notes === "string" ? raw.scratchpad.notes : "",
        tasks: isPlainObject(raw.scratchpad) && Array.isArray(raw.scratchpad.tasks)
          ? raw.scratchpad.tasks
              .filter((t) => t && typeof t.text === "string")
              .map((t) => ({
                id: typeof t.id === "string" ? t.id : `t_${Math.random().toString(36).slice(2, 8)}`,
                text: t.text,
                done: Boolean(t.done)
              }))
          : []
      },
      widgets: {
        weather: mergeWidgetSlot(rawWidgets.weather, defaults.widgets.weather),
        focus: mergeWidgetSlot(rawWidgets.focus, defaults.widgets.focus),
        scratchpad: mergeWidgetSlot(rawWidgets.scratchpad, defaults.widgets.scratchpad)
      },
      customWidgets: Array.isArray(raw.customWidgets)
        ? raw.customWidgets.map(sanitizeCustomWidget).filter(Boolean)
        : [],
      cursorEffect: {
        enabled: typeof rawCursor.enabled === "boolean" ? rawCursor.enabled : defaults.cursorEffect.enabled,
        opacity: clampNumber(rawCursor.opacity, 0, 100, defaults.cursorEffect.opacity)
      },
      stealthMode: typeof raw.stealthMode === "boolean" ? raw.stealthMode : defaults.stealthMode
    };

    if (!["retro", "runiga", "muge", "sans", "mono"].includes(merged.clock.font)) {
      merged.clock.font = "retro";
    }
    merged.clock.textColor = sanitizeHexColor(merged.clock.textColor);
    if (!["oled", "preset", "url", "upload"].includes(merged.background.mode)) {
      merged.background.mode = "oled";
    }
    if (!BACKGROUND_PRESETS[merged.background.preset]) {
      merged.background.preset = "obsidian";
    }
    merged.background.dim = clampNumber(merged.background.dim, 0, 85, 45);
    merged.background.blur = clampNumber(merged.background.blur, 0, 24, 4);
    merged.weather.unit = merged.weather.unit === "F" ? "F" : "C";
    merged.focus.focusMinutes = clampNumber(merged.focus.focusMinutes, 1, 180, 25);
    merged.focus.breakMinutes = clampNumber(merged.focus.breakMinutes, 1, 60, 5);
    merged.focus.remainingSec = clampNumber(merged.focus.remainingSec, 0, 180 * 60, 25 * 60);
    merged.focus.completedCount = clampNumber(merged.focus.completedCount, 0, 9999, 0);
    if (!SOUNDSCAPES.includes(merged.focus.soundscape)) {
      merged.focus.soundscape = "none";
    }
    merged.focus.soundVolume = clampNumber(merged.focus.soundVolume, 0, 1, 0.35);

    return merged;
  }

  function computeAverageLuminanceFromRgba(rgbaBytes) {
    if (!rgbaBytes || rgbaBytes.length < 4) return 0;
    let sum = 0;
    let count = 0;
    for (let i = 0; i + 3 < rgbaBytes.length; i += 4) {
      const r = rgbaBytes[i] / 255;
      const g = rgbaBytes[i + 1] / 255;
      const b = rgbaBytes[i + 2] / 255;
      sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      count += 1;
    }
    return count > 0 ? sum / count : 0;
  }

  function computeEffectiveLuminance(rawLuminance, dimPercent = 0) {
    const lum = clampNumber(rawLuminance, 0, 1, 0);
    const dim = clampNumber(dimPercent, 0, 85, 0);
    return lum * (1 - dim / 100);
  }

  function resolveThemeMode({ themeMode, background, sampledLuminance = null, osPrefersDark = true }) {
    if (themeMode === "light") return "light";
    if (themeMode === "dark") return "dark";

    const bg = background || {};
    if (bg.mode === "preset") {
      // All curated presets are dark gradients
      return "dark";
    }
    if (bg.mode === "url" || bg.mode === "upload") {
      const hasImage =
        (bg.mode === "url" && Boolean(bg.imageUrl)) ||
        (bg.mode === "upload" && Boolean(bg.localDataUrl));
      if (hasImage) {
        if (typeof sampledLuminance === "number" && Number.isFinite(sampledLuminance)) {
          const eff = computeEffectiveLuminance(sampledLuminance, bg.dim);
          return eff >= LIGHT_THEME_LUMINANCE_THRESHOLD ? "light" : "dark";
        }
        // Fallback when external image URL cannot be pixel-sampled due to CORS
        if (Number(bg.dim) >= 35) return "dark";
        return osPrefersDark ? "dark" : "light";
      }
    }

    return osPrefersDark ? "dark" : "light";
  }

  function classifyOmniboxInput(raw) {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (!trimmed) return { type: "empty", query: "" };
    const normalized = normalizeUrl(trimmed);
    if (normalized) {
      return { type: "url", url: normalized };
    }
    return { type: "search", query: trimmed };
  }

  function buildSearchUrl(engineId, query) {
    const engine = SEARCH_ENGINES[engineId] || SEARCH_ENGINES.google;
    return engine.buildUrl(typeof query === "string" ? query.trim() : "");
  }

  function reorderShortcuts(shortcuts, sourceId, targetId) {
    if (!Array.isArray(shortcuts) || !sourceId || !targetId || sourceId === targetId) {
      return Array.isArray(shortcuts) ? shortcuts.slice() : [];
    }
    const fromIdx = shortcuts.findIndex((s) => s.id === sourceId);
    const toIdx = shortcuts.findIndex((s) => s.id === targetId);
    if (fromIdx === -1 || toIdx === -1) {
      return shortcuts.slice();
    }
    const copy = shortcuts.slice();
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    return copy;
  }

  function getFaviconUrl(url) {
    try {
      const parsed = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=64`;
    } catch {
      return "";
    }
  }

  function getShortcutInitial(name) {
    if (typeof name !== "string") return "?";
    const match = name.trim().match(/[A-Za-z0-9]/);
    return match ? match[0].toUpperCase() : "?";
  }

  function getGreetingText(greetingCfg, date = new Date()) {
    if (!greetingCfg || greetingCfg.enabled === false) return "";
    const custom = typeof greetingCfg.customText === "string" ? greetingCfg.customText.trim() : "";
    if (custom) return custom;

    const hour = date.getHours();
    let salutation = "Good evening";
    if (hour >= 5 && hour < 12) {
      salutation = "Good morning";
    } else if (hour >= 12 && hour < 17) {
      salutation = "Good afternoon";
    }

    const name = typeof greetingCfg.name === "string" ? greetingCfg.name.trim() : "";
    return name ? `${salutation}, ${name}` : salutation;
  }

  function formatClockParts(clockCfg, date = new Date()) {
    const cfg = clockCfg || {};
    const rawHours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    const sep = cfg.showColon ? ":" : " ";

    let hoursStr;
    let suffix = "";
    if (cfg.use24Hour) {
      hoursStr = String(rawHours).padStart(2, "0");
    } else {
      const h12 = rawHours % 12 || 12;
      hoursStr = String(h12).padStart(2, "0");
      suffix = rawHours >= 12 ? " PM" : " AM";
    }

    const timeCore = cfg.showSeconds
      ? `${hoursStr}${sep}${minutes}${sep}${seconds}`
      : `${hoursStr}${sep}${minutes}`;

    const dateText = date.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    return {
      timeText: `${timeCore}${suffix}`,
      dateText
    };
  }

  function roundCoords(lat, lon) {
    return {
      latitude: Math.round(Number(lat) * 100) / 100,
      longitude: Math.round(Number(lon) * 100) / 100
    };
  }

  function shouldReuseCachedCity(cache, lat, lon) {
    if (!cache || typeof cache.cityName !== "string" || !cache.cityName || cache.cityName === "Local") {
      return false;
    }
    if (typeof cache.latitude !== "number" || typeof cache.longitude !== "number") {
      return false;
    }
    return (
      Math.abs(cache.latitude - lat) <= COORD_SHIFT_THRESHOLD &&
      Math.abs(cache.longitude - lon) <= COORD_SHIFT_THRESHOLD
    );
  }

  function isWeatherCacheFresh(cache, nowMs = Date.now()) {
    if (!cache || typeof cache !== "object") return false;
    if (typeof cache.fetchedAt !== "number" || typeof cache.tempC !== "number") return false;
    return nowMs - cache.fetchedAt >= 0 && nowMs - cache.fetchedAt < WEATHER_CACHE_TTL_MS;
  }

  function formatTemperature(tempC, unit = "C") {
    if (typeof tempC !== "number" || !Number.isFinite(tempC)) return "--";
    if (unit === "F") {
      return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    }
    return `${Math.round(tempC)}°C`;
  }

  function mapWmoCodeToWeather(code) {
    const n = Number(code);
    if (n === 0) return { label: "Clear", icon: "sun" };
    if (n === 1 || n === 2) return { label: "Partly Cloudy", icon: "partly-cloudy" };
    if (n === 3) return { label: "Cloudy", icon: "cloud" };
    if (n === 45 || n === 48) return { label: "Fog", icon: "fog" };
    if ((n >= 51 && n <= 57) || (n >= 61 && n <= 67) || (n >= 80 && n <= 82)) {
      return { label: "Rain", icon: "rain" };
    }
    if ((n >= 71 && n <= 77) || n === 85 || n === 86) {
      return { label: "Snow", icon: "snow" };
    }
    if (n >= 95 && n <= 99) return { label: "Storm", icon: "storm" };
    return { label: "Clear", icon: "partly-cloudy" };
  }

  function formatWeatherDetails(cache, unit = "C") {
    if (!cache || typeof cache !== "object") {
      return {
        condition: "Unavailable",
        feelsLike: "--",
        highLow: "-- / --",
        humidity: "--",
        wind: "--"
      };
    }
    const mapped = mapWmoCodeToWeather(cache.weatherCode);
    const feelsLike =
      typeof cache.feelsLikeC === "number" ? formatTemperature(cache.feelsLikeC, unit) : "--";
    const high = typeof cache.tempMaxC === "number" ? formatTemperature(cache.tempMaxC, unit) : "--";
    const low = typeof cache.tempMinC === "number" ? formatTemperature(cache.tempMinC, unit) : "--";
    const humidity = typeof cache.humidity === "number" ? `${Math.round(cache.humidity)}%` : "--";
    const wind = typeof cache.windKmh === "number" ? `${Math.round(cache.windKmh)} km/h` : "--";

    return {
      condition: mapped.label,
      feelsLike,
      highLow: `${high} / ${low}`,
      humidity,
      wind
    };
  }

  function computeRemainingSeconds(focusState, nowMs = Date.now()) {
    if (!focusState || typeof focusState !== "object") return 0;
    if (focusState.running && typeof focusState.endTimestamp === "number") {
      return Math.max(0, Math.ceil((focusState.endTimestamp - nowMs) / 1000));
    }
    return Math.max(0, Math.floor(Number(focusState.remainingSec) || 0));
  }

  function formatTimerClock(totalSeconds) {
    const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const mins = String(Math.floor(safe / 60)).padStart(2, "0");
    const secs = String(safe % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function computeCountdownInfo(targetDateStr, nowMs = Date.now()) {
    if (typeof targetDateStr !== "string" || !targetDateStr.trim()) {
      return { label: "Invalid", days: null };
    }
    const ymd = targetDateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    let targetMs;
    if (ymd) {
      targetMs = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3])).getTime();
    } else {
      targetMs = Date.parse(targetDateStr);
    }
    if (Number.isNaN(targetMs)) {
      return { label: "Invalid", days: null };
    }
    const nowDate = new Date(nowMs);
    const todayStart = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
    const diffDays = Math.round((targetMs - todayStart) / 86400000);
    if (diffDays === 0) return { label: "Today", days: 0 };
    if (diffDays > 0) return { label: `${diffDays}d left`, days: diffDays };
    return { label: `${Math.abs(diffDays)}d ago`, days: diffDays };
  }

  function exportSettingsJson(state) {
    const sanitized = mergeSettings(state);
    return JSON.stringify(
      {
        schemaVersion: 3,
        exportedAt: new Date().toISOString(),
        settings: sanitized
      },
      null,
      2
    );
  }

  function importSettingsJson(rawText) {
    if (typeof rawText !== "string" || !rawText.trim()) {
      throw new Error("Backup file is empty.");
    }
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error("Invalid JSON backup file.");
    }
    if (!isPlainObject(parsed)) {
      throw new Error("Backup payload must be a JSON object.");
    }
    const cleanParsed = stripUnsafeObjectKeys(parsed);
    const payload = isPlainObject(cleanParsed.settings) ? cleanParsed.settings : cleanParsed;

    if (Array.isArray(payload.shortcuts)) {
      payload.shortcuts = payload.shortcuts
        .map((s) => (s && typeof s.name === "string" && typeof s.url === "string" ? normalizeShortcut(s.name, s.url, s.id) : null))
        .filter(Boolean);
    }
    if (Array.isArray(payload.customWidgets)) {
      payload.customWidgets = payload.customWidgets.map(sanitizeCustomWidget).filter(Boolean);
    }
    if (isPlainObject(payload.background)) {
      if (typeof payload.background.localDataUrl === "string" && !isSafeLocalImageDataUrl(payload.background.localDataUrl)) {
        payload.background.localDataUrl = "";
      }
      if (typeof payload.background.imageUrl === "string") {
        payload.background.imageUrl = normalizeUrl(payload.background.imageUrl) || "";
      }
    }

    return mergeSettings(payload);
  }

  function stripHeavyWallpaperForSync(settings) {
    const normalized = mergeSettings(settings);
    return {
      ...normalized,
      background: {
        ...normalized.background,
        localDataUrl: "",
        hasLocalWallpaper: Boolean(normalized.background.hasLocalWallpaper || normalized.background.localDataUrl)
      }
    };
  }

  function reconcileStoredStates(chromePayload, localPayload) {
    const hasChrome = isPlainObject(chromePayload);
    const hasLocal = isPlainObject(localPayload);
    if (!hasChrome && !hasLocal) {
      return { payload: null, source: "default" };
    }
    if (hasChrome && !hasLocal) {
      return { payload: chromePayload, source: "chrome" };
    }
    if (!hasChrome && hasLocal) {
      return { payload: localPayload, source: "local" };
    }
    const chromeTs = Number(chromePayload.updatedAt) || 0;
    const localTs = Number(localPayload.updatedAt) || 0;
    if (localTs > chromeTs) {
      return { payload: localPayload, source: "local" };
    }
    return { payload: chromePayload, source: "chrome" };
  }

  function dataUrlToImageBlob(dataUrl) {
    if (!isSafeLocalImageDataUrl(dataUrl) || typeof Blob === "undefined") {
      return null;
    }
    const commaIdx = dataUrl.indexOf(",");
    if (commaIdx === -1) return null;
    const header = dataUrl.slice(0, commaIdx);
    const base64 = dataUrl.slice(commaIdx + 1);
    const mimeMatch = header.match(/^data:(image\/(?:png|jpeg|webp|gif));base64$/i);
    if (!mimeMatch) return null;
    const mimeType = mimeMatch[1].toLowerCase();
    try {
      const binStr = atob(base64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i += 1) {
        bytes[i] = binStr.charCodeAt(i);
      }
      return new Blob([bytes], { type: mimeType });
    } catch {
      return null;
    }
  }

  function blobToDataUrl(blob) {
    if (!blob || typeof FileReader === "undefined") {
      return Promise.resolve("");
    }
    return new Promise((resolve) => {
      try {
        const reader = new FileReader();
        reader.onload = () => {
          const res = typeof reader.result === "string" ? reader.result : "";
          resolve(isSafeLocalImageDataUrl(res) ? res : "");
        };
        reader.onerror = () => resolve("");
        reader.readAsDataURL(blob);
      } catch {
        resolve("");
      }
    });
  }

  function createWallpaperStore(idbFactory) {
    const idb = idbFactory !== undefined ? idbFactory : typeof indexedDB !== "undefined" ? indexedDB : null;
    let dbPromise = null;

    function openDb() {
      if (!idb) return Promise.resolve(null);
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve) => {
        try {
          const req = idb.open(WALLPAPER_DB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(WALLPAPER_STORE_NAME)) {
              db.createObjectStore(WALLPAPER_STORE_NAME);
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => {
            dbPromise = null;
            resolve(null);
          };
          req.onblocked = () => resolve(null);
        } catch {
          dbPromise = null;
          resolve(null);
        }
      });
      return dbPromise;
    }

    async function saveWallpaper(blobOrDataUrl) {
      let blob = blobOrDataUrl;
      if (typeof blobOrDataUrl === "string") {
        blob = dataUrlToImageBlob(blobOrDataUrl);
      }
      if (!blob || typeof blob !== "object") {
        return false;
      }
      const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
      const mimeType = typeof blob.type === "string" ? blob.type.toLowerCase() : "";
      if (!allowedTypes.has(mimeType)) {
        return false;
      }
      const db = await openDb();
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(WALLPAPER_STORE_NAME, "readwrite");
          const store = tx.objectStore(WALLPAPER_STORE_NAME);
          store.put({ blob, mimeType, updatedAt: Date.now() }, WALLPAPER_ACTIVE_KEY);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }

    async function loadWallpaperBlob() {
      const db = await openDb();
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(WALLPAPER_STORE_NAME, "readonly");
          const store = tx.objectStore(WALLPAPER_STORE_NAME);
          const req = store.get(WALLPAPER_ACTIVE_KEY);
          req.onsuccess = () => {
            const record = req.result;
            if (record && record.blob) {
              resolve(record.blob);
              return;
            }
            resolve(null);
          };
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    }

    async function clearWallpaper() {
      const db = await openDb();
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(WALLPAPER_STORE_NAME, "readwrite");
          tx.objectStore(WALLPAPER_STORE_NAME).delete(WALLPAPER_ACTIVE_KEY);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }

    return {
      saveWallpaper,
      loadWallpaperBlob,
      clearWallpaper
    };
  }

  function createStorage(options = {}) {
    const chromeStorage =
      options.chromeStorage !== undefined
        ? options.chromeStorage
        : typeof chrome !== "undefined" && chrome.storage && chrome.storage.local
          ? chrome.storage.local
          : null;

    const webStorage =
      options.localStorage !== undefined
        ? options.localStorage
        : typeof localStorage !== "undefined"
          ? localStorage
          : null;

    const eventTarget =
      options.window !== undefined
        ? options.window
        : typeof window !== "undefined"
          ? window
          : null;

    const wallpaperStore = createWallpaperStore(options.indexedDB);
    const listeners = new Set();
    let lastUpdatedAt = 0;

    function readWebStoragePayload() {
      if (!webStorage) return null;
      try {
        const raw = webStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }

    async function readChromeStoragePayload() {
      if (!chromeStorage) return null;
      return new Promise((resolve) => {
        try {
          chromeStorage.get([STORAGE_KEY], (items) => {
            const err = typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.lastError;
            if (err) {
              resolve(null);
              return;
            }
            resolve(items ? items[STORAGE_KEY] : null);
          });
        } catch {
          resolve(null);
        }
      });
    }

    async function load() {
      const [chromePayload, localPayload] = await Promise.all([
        readChromeStoragePayload(),
        Promise.resolve(readWebStoragePayload())
      ]);

      const reconciled = reconcileStoredStates(chromePayload, localPayload);
      if (!reconciled.payload) {
        // Cold boot with empty storage: return defaults WITHOUT writing defaults back to disk
        return createDefaultSettings();
      }

      const loaded = mergeSettings(reconciled.payload);
      lastUpdatedAt = Math.max(lastUpdatedAt, loaded.updatedAt || 0);

      // Migrate any legacy inline localDataUrl into IndexedDB silently without clobbering user settings
      if (loaded.background.localDataUrl) {
        loaded.background.hasLocalWallpaper = true;
        await wallpaperStore.saveWallpaper(loaded.background.localDataUrl);
      }

      return loaded;
    }

    async function save(state) {
      const normalized = mergeSettings(state);
      const nextUpdatedAt = Math.max(Date.now(), lastUpdatedAt + 1);
      lastUpdatedAt = nextUpdatedAt;
      normalized.updatedAt = nextUpdatedAt;

      const lightweight = stripHeavyWallpaperForSync(normalized);

      // Always write lightweight mirror synchronously first so abrupt force-close never loses config
      if (webStorage) {
        try {
          webStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight));
        } catch {
          // Ignore localStorage quota/private-mode errors; chrome.storage/IndexedDB handles persistence
        }
      }

      if (chromeStorage) {
        await new Promise((resolve, reject) => {
          try {
            chromeStorage.set({ [STORAGE_KEY]: lightweight }, () => {
              const err = typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.lastError;
              if (err) {
                reject(new Error(err.message || "Failed to write chrome.storage.local"));
              } else {
                resolve();
              }
            });
          } catch (err) {
            reject(err);
          }
        });
      }

      return normalized;
    }

    function subscribe(callback) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    }

    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.onChanged && !options.chromeStorage) {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === "local" && changes[STORAGE_KEY]) {
          const next = mergeSettings(changes[STORAGE_KEY].newValue);
          if ((next.updatedAt || 0) >= lastUpdatedAt) {
            lastUpdatedAt = next.updatedAt || lastUpdatedAt;
            listeners.forEach((cb) => cb(next));
          }
        }
      });
    } else if (eventTarget && typeof eventTarget.addEventListener === "function") {
      eventTarget.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY) {
          try {
            const parsed = e.newValue ? JSON.parse(e.newValue) : null;
            const next = mergeSettings(parsed);
            if ((next.updatedAt || 0) >= lastUpdatedAt) {
              lastUpdatedAt = next.updatedAt || lastUpdatedAt;
              listeners.forEach((cb) => cb(next));
            }
          } catch {
            // Ignore malformed external storage payloads
          }
        }
      });
    }

    return {
      load,
      save,
      subscribe,
      saveWallpaper: wallpaperStore.saveWallpaper,
      loadWallpaperBlob: wallpaperStore.loadWallpaperBlob,
      clearWallpaper: wallpaperStore.clearWallpaper,
      blobToDataUrl
    };
  }

  return {
    STORAGE_KEY,
    WALLPAPER_DB_NAME,
    WALLPAPER_STORE_NAME,
    WEATHER_CACHE_TTL_MS,
    MAX_IMAGE_DATA_URL_LENGTH,
    COORD_SHIFT_THRESHOLD,
    LIGHT_THEME_LUMINANCE_THRESHOLD,
    DEFAULT_SHORTCUTS,
    BACKGROUND_PRESETS,
    SEARCH_ENGINES,
    ANTIGRAVITY_NEON_PALETTE,
    THEME_MODES,
    DOCK_SLOTS,
    SOUNDSCAPES,
    CLOCK_TEXT_COLORS,
    createDefaultSettings,
    mergeSettings,
    computeAverageLuminanceFromRgba,
    computeEffectiveLuminance,
    resolveThemeMode,
    isValidHexColor,
    sanitizeHexColor,
    normalizeHexInput,
    hexToHsv,
    hsvToHex,
    stripHeavyWallpaperForSync,
    reconcileStoredStates,
    stripUnsafeObjectKeys,
    isSafeLocalImageDataUrl,
    isSafeHttpUrl,
    normalizeUrl,
    classifyOmniboxInput,
    buildSearchUrl,
    normalizeShortcut,
    sanitizeCustomWidget,
    reorderShortcuts,
    getFaviconUrl,
    getShortcutInitial,
    getGreetingText,
    formatClockParts,
    roundCoords,
    shouldReuseCachedCity,
    isWeatherCacheFresh,
    formatTemperature,
    mapWmoCodeToWeather,
    formatWeatherDetails,
    computeRemainingSeconds,
    formatTimerClock,
    computeCountdownInfo,
    exportSettingsJson,
    importSettingsJson,
    createStorage
  };
});

import { describe, expect, test } from "bun:test";
import core from "../core.js";

describe("Omnibox & URL normalization", () => {
  test("navigates directly for localhost, IPs, ports, and domains", () => {
    expect(core.classifyOmniboxInput("localhost:3000")).toEqual({
      type: "url",
      url: "http://localhost:3000/"
    });
    expect(core.classifyOmniboxInput("127.0.0.1:8080/api")).toEqual({
      type: "url",
      url: "http://127.0.0.1:8080/api"
    });
    expect(core.classifyOmniboxInput("github.com")).toEqual({
      type: "url",
      url: "https://github.com/"
    });
    expect(core.classifyOmniboxInput("https://vercel.com/docs")).toEqual({
      type: "url",
      url: "https://vercel.com/docs"
    });
  });

  test("falls back to search for natural queries and blocks dangerous schemes", () => {
    expect(core.classifyOmniboxInput("black clock chrome extension")).toEqual({
      type: "search",
      query: "black clock chrome extension"
    });
    expect(core.classifyOmniboxInput("javascript:alert(1)")).toEqual({
      type: "search",
      query: "javascript:alert(1)"
    });
    expect(core.normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(core.normalizeUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(core.normalizeUrl("999.999.999.999")).toBeNull();
  });

  test("builds search URLs for all supported search engines", () => {
    expect(core.buildSearchUrl("google", "hello world")).toBe("https://www.google.com/search?q=hello%20world");
    expect(core.buildSearchUrl("github", "chrome ext")).toBe("https://github.com/search?q=chrome%20ext");
    expect(core.buildSearchUrl("youtube", "lofi")).toBe("https://www.youtube.com/results?search_query=lofi");
    expect(core.buildSearchUrl("perplexity", "mv3")).toBe("https://www.perplexity.ai/search?q=mv3");
    expect(core.buildSearchUrl("duckduckgo", "privacy")).toBe("https://duckduckgo.com/?q=privacy");
  });
});

describe("Adaptive theme & wallpaper luminance resolution", () => {
  test("computes RGBA perceptual luminance and dim-adjusted effective luminance", () => {
    const whitePixels = new Uint8ClampedArray([255, 255, 255, 255, 255, 255, 255, 255]);
    const blackPixels = new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255]);
    expect(core.computeAverageLuminanceFromRgba(whitePixels)).toBeCloseTo(1, 4);
    expect(core.computeAverageLuminanceFromRgba(blackPixels)).toBeCloseTo(0, 4);
    expect(core.computeEffectiveLuminance(0.9, 50)).toBeCloseTo(0.45, 4);
    expect(core.computeEffectiveLuminance(0.9, 0)).toBeCloseTo(0.9, 4);
  });

  test("resolves auto, dark, and light themes across wallpapers, dim levels, and OS preference", () => {
    expect(core.resolveThemeMode({ themeMode: "light", background: { mode: "oled" }, osPrefersDark: true })).toBe("light");
    expect(core.resolveThemeMode({ themeMode: "dark", background: { mode: "oled" }, osPrefersDark: false })).toBe("dark");

    // Auto without wallpaper follows OS preference
    expect(core.resolveThemeMode({ themeMode: "auto", background: { mode: "oled" }, osPrefersDark: false })).toBe("light");
    expect(core.resolveThemeMode({ themeMode: "auto", background: { mode: "oled" }, osPrefersDark: true })).toBe("dark");

    // Auto with dark preset resolves dark
    expect(core.resolveThemeMode({ themeMode: "auto", background: { mode: "preset" }, osPrefersDark: false })).toBe("dark");

    // Auto with bright wallpaper switches from light to dark when dim increases
    expect(
      core.resolveThemeMode({
        themeMode: "auto",
        background: { mode: "upload", localDataUrl: "data:image/png;base64,abc", dim: 10 },
        sampledLuminance: 0.85,
        osPrefersDark: true
      })
    ).toBe("light");

    expect(
      core.resolveThemeMode({
        themeMode: "auto",
        background: { mode: "upload", localDataUrl: "data:image/png;base64,abc", dim: 60 },
        sampledLuminance: 0.85,
        osPrefersDark: false
      })
    ).toBe("dark");

    // CORS-blocked URL fallback uses dim >= 35 -> dark, else OS preference
    expect(
      core.resolveThemeMode({
        themeMode: "auto",
        background: { mode: "url", imageUrl: "https://example.com/pic.jpg", dim: 45 },
        sampledLuminance: null,
        osPrefersDark: false
      })
    ).toBe("dark");
    expect(
      core.resolveThemeMode({
        themeMode: "auto",
        background: { mode: "url", imageUrl: "https://example.com/pic.jpg", dim: 10 },
        sampledLuminance: null,
        osPrefersDark: false
      })
    ).toBe("light");
  });
});

describe("Shortcuts normalization, defaults & drag reordering", () => {
  test("preserves exact v1.1 default shortcuts order and labels", () => {
    const defaults = core.createDefaultSettings().shortcuts;
    expect(defaults.map((s) => s.name)).toEqual([
      "YouTube",
      "githubbb",
      "GEMINI",
      "ChatGPT",
      "Gmail",
      "Vercel"
    ]);
  });

  test("normalizes custom shortcuts and computes favicon & fallback initial", () => {
    const sc = core.normalizeShortcut("  Linear  ", "linear.app", "id1");
    expect(sc).toEqual({
      id: "id1",
      name: "Linear",
      url: "https://linear.app/"
    });
    expect(core.getFaviconUrl(sc.url)).toBe(
      "https://www.google.com/s2/favicons?domain=linear.app&sz=64"
    );
    expect(core.getShortcutInitial("  linear")).toBe("L");
    expect(core.normalizeShortcut("", "https://example.com")).toBeNull();
    expect(core.normalizeShortcut("Bad", "javascript:void(0)")).toBeNull();
  });

  test("reorders shortcuts cleanly without mutating original array", () => {
    const list = [
      { id: "a", name: "A", url: "https://a.com" },
      { id: "b", name: "B", url: "https://b.com" },
      { id: "c", name: "C", url: "https://c.com" }
    ];
    const moved = core.reorderShortcuts(list, "a", "c");
    expect(moved.map((s) => s.id)).toEqual(["b", "c", "a"]);
    expect(list.map((s) => s.id)).toEqual(["a", "b", "c"]);
    expect(core.reorderShortcuts(list, "a", "missing").map((s) => s.id)).toEqual(["a", "b", "c"]);
  });
});

describe("Greeting & Clock formatters", () => {
  test("adapts time-of-day salutation with optional name, custom text, or disabled", () => {
    const morning = new Date(2026, 0, 1, 9, 15, 0);
    const afternoon = new Date(2026, 0, 1, 14, 0, 0);
    const evening = new Date(2026, 0, 1, 20, 30, 0);

    expect(core.getGreetingText({ enabled: true, name: "Alex", customText: "" }, morning)).toBe(
      "Good morning, Alex"
    );
    expect(core.getGreetingText({ enabled: true, name: "", customText: "" }, afternoon)).toBe(
      "Good afternoon"
    );
    expect(core.getGreetingText({ enabled: true, name: "Alex", customText: "" }, evening)).toBe(
      "Good evening, Alex"
    );
    expect(core.getGreetingText({ enabled: true, name: "Alex", customText: "Ship it" }, evening)).toBe(
      "Ship it"
    );
    expect(core.getGreetingText({ enabled: false, name: "Alex", customText: "" }, evening)).toBe("");
  });

  test("formats 12h/24h, colon/space, and optional seconds", () => {
    const sample = new Date(2026, 0, 1, 18, 37, 5);
    expect(
      core.formatClockParts({ use24Hour: false, showColon: false, showSeconds: false }, sample).timeText
    ).toBe("06 37 PM");
    expect(
      core.formatClockParts({ use24Hour: false, showColon: true, showSeconds: true }, sample).timeText
    ).toBe("06:37:05 PM");
    expect(
      core.formatClockParts({ use24Hour: true, showColon: true, showSeconds: false }, sample).timeText
    ).toBe("18:37");
  });
});

describe("Weather helpers, GPS privacy & details", () => {
  test("rounds GPS coords to 2 decimals and reuses cached city unless shifted", () => {
    expect(core.roundCoords(12.971598, 77.594566)).toEqual({
      latitude: 12.97,
      longitude: 77.59
    });
    const cache = { cityName: "Tokyo", latitude: 12.97, longitude: 77.59 };
    expect(core.shouldReuseCachedCity(cache, 12.98, 77.60)).toBe(true);
    expect(core.shouldReuseCachedCity(cache, 13.5, 77.59)).toBe(false);
    expect(core.shouldReuseCachedCity({ cityName: "Local", latitude: 12.97, longitude: 77.59 }, 12.97, 77.59)).toBe(false);
  });

  test("enforces 30-minute cache TTL, unit conversion, and weather popover details", () => {
    const now = 1_700_000_000_000;
    expect(core.isWeatherCacheFresh({ tempC: 22.4, fetchedAt: now - 29 * 60 * 1000 }, now)).toBe(true);
    expect(core.isWeatherCacheFresh({ tempC: 22.4, fetchedAt: now - 31 * 60 * 1000 }, now)).toBe(false);
    expect(core.formatTemperature(22.4, "C")).toBe("22°C");
    expect(core.formatTemperature(0, "F")).toBe("32°F");
    expect(core.mapWmoCodeToWeather(95)).toEqual({ label: "Storm", icon: "storm" });

    expect(
      core.formatWeatherDetails(
        { weatherCode: 1, feelsLikeC: 24, tempMaxC: 28, tempMinC: 18, humidity: 62, windKmh: 11.4 },
        "C"
      )
    ).toEqual({
      condition: "Partly Cloudy",
      feelsLike: "24°C",
      highLow: "28°C / 18°C",
      humidity: "62%",
      wind: "11 km/h"
    });
  });
});

describe("Custom widgets, Focus timer, Cursor Effect & JSON Backup", () => {
  test("validates custom widgets and computes countdown days cleanly", () => {
    expect(
      core.sanitizeCustomWidget({
        type: "embed",
        title: "Dev Server",
        url: "localhost:3000",
        height: 240,
        dock: "top-left"
      })
    ).toMatchObject({
      type: "embed",
      title: "Dev Server",
      url: "http://localhost:3000/",
      height: 240,
      dock: "top-left"
    });
    expect(core.sanitizeCustomWidget({ type: "embed", title: "Bad", url: "javascript:alert(1)" })).toBeNull();
    expect(core.sanitizeCustomWidget({ type: "counter", title: "Water", count: 3, step: 1, dock: "bottom" })).toMatchObject({
      type: "counter",
      title: "Water",
      count: 3,
      step: 1,
      dock: "bottom"
    });

    const baseNow = new Date(2026, 11, 9, 15, 0, 0).getTime();
    expect(core.computeCountdownInfo("2026-12-09", baseNow)).toEqual({ label: "Today", days: 0 });
    expect(core.computeCountdownInfo("2026-12-14", baseNow)).toEqual({ label: "5d left", days: 5 });
    expect(core.computeCountdownInfo("2026-12-07", baseNow)).toEqual({ label: "2d ago", days: -2 });
  });

  test("computes remaining seconds from endTimestamp and formats MM:SS", () => {
    const now = 1_000_000;
    expect(
      core.computeRemainingSeconds({ running: true, endTimestamp: now + 95_000, remainingSec: 0 }, now)
    ).toBe(95);
    expect(
      core.computeRemainingSeconds({ running: true, endTimestamp: now - 5_000, remainingSec: 10 }, now)
    ).toBe(0);
    expect(core.formatTimerClock(1500)).toBe("25:00");
    expect(core.formatTimerClock(65)).toBe("01:05");
  });

  test("simplifies cursorEffect to enabled + opacity (75 default) and sanitizes JSON backup", () => {
    const defaults = core.createDefaultSettings();
    expect(defaults.themeMode).toBe("dark");
    expect(defaults.clock.font).toBe("retro");
    expect(defaults.cursorEffect).toEqual({ enabled: true, opacity: 75 });
    expect(core.ANTIGRAVITY_NEON_PALETTE).toEqual(["#0066ff", "#00b8ff", "#7c3aed", "#ec4899"]);
    expect(core.mergeSettings({ themeMode: "light" }).themeMode).toBe("dark");
    expect(core.mergeSettings({ clock: { font: "unknown" } }).clock.font).toBe("retro");
    expect(core.mergeSettings({ clock: { font: "sans" } }).clock.font).toBe("sans");
    expect(core.mergeSettings({ clock: { font: "mono" } }).clock.font).toBe("mono");
    expect(core.mergeSettings({ clock: { font: "muge" } }).clock.font).toBe("muge");
    expect(core.mergeSettings({ clock: { font: "runiga" } }).clock.font).toBe("runiga");
    expect(core.mergeSettings({ clock: { font: "retro" } }).clock.font).toBe("retro");

    const maliciousJson = JSON.stringify({
      settings: {
        themeMode: "auto",
        searchEngine: "perplexity",
        stealthMode: true,
        cursorEffect: { enabled: true, opacity: 80, theme: "cyber" },
        background: {
          mode: "upload",
          imageUrl: "javascript:alert(1)",
          localDataUrl: "text/html,<script>evil()</script>"
        },
        shortcuts: [
          { id: "ok", name: "Docs", url: "developer.chrome.com" },
          { id: "xss", name: "Evil", url: "javascript:alert(1)" }
        ],
        customWidgets: [
          { id: "w1", type: "embed", title: "Local", url: "localhost:5173", dock: "top-right" },
          { id: "w2", type: "embed", title: "Evil", url: "data:text/html,hi", dock: "bottom" },
          { id: "w3", type: "counter", title: "Reps", count: 5, step: 1, dock: "bottom" }
        ]
      }
    });

    const imported = core.importSettingsJson(maliciousJson);
    expect(imported.themeMode).toBe("auto");
    expect(imported.searchEngine).toBe("perplexity");
    expect(imported.stealthMode).toBe(true);
    expect(imported.cursorEffect).toEqual({ enabled: true, opacity: 80 });
    expect(imported.background.imageUrl).toBe("");
    expect(imported.background.localDataUrl).toBe("");
    expect(imported.shortcuts).toEqual([{ id: "ok", name: "Docs", url: "https://developer.chrome.com/" }]);
    expect(imported.customWidgets.length).toBe(2);
    expect(imported.customWidgets[0].url).toBe("http://localhost:5173/");

    const exported = core.exportSettingsJson(imported);
    const roundTripped = core.importSettingsJson(exported);
    expect(roundTripped.shortcuts).toEqual(imported.shortcuts);
    expect(() => core.importSettingsJson("{bad json")).toThrow();
  });

  test("persists and reloads state via localStorage fallback and preserves empty shortcuts", async () => {
    const mem = new Map();
    const fakeLocalStorage = {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, v)
    };
    const storage = core.createStorage({ chromeStorage: null, localStorage: fakeLocalStorage, window: null });
    const initial = await storage.load();
    expect(initial.background.mode).toBe("oled");
    expect(initial.shortcuts.length).toBe(6);

    initial.shortcuts = [];
    initial.clock.use24Hour = true;
    await storage.save(initial);

    const reloaded = await storage.load();
    expect(reloaded.shortcuts).toEqual([]);
    expect(reloaded.clock.use24Hour).toBe(true);
  });
});

describe("Security hardening & Clock color validation (Stage 1 & 2)", () => {
  test("validates 6-digit hex colors strictly and rejects CSS injection strings", () => {
    const defaults = core.createDefaultSettings();
    expect(defaults.clock.textColor).toBe("");
    expect(core.CLOCK_TEXT_COLORS.length).toBe(6);

    expect(core.isValidHexColor("#00B8FF")).toBe(true);
    expect(core.isValidHexColor("#fff")).toBe(false);
    expect(core.sanitizeHexColor(" #00B8FF ")).toBe("#00b8ff");
    expect(core.sanitizeHexColor("#ffffff; background: url(javascript:alert(1))")).toBe("");
    expect(core.sanitizeHexColor("expression(alert(1))")).toBe("");
    expect(core.sanitizeHexColor(null)).toBe("");

    expect(core.mergeSettings({ clock: { textColor: "#00B8FF" } }).clock.textColor).toBe("#00b8ff");
    expect(core.mergeSettings({ clock: { textColor: "red; --x: 1" } }).clock.textColor).toBe("");
  });

  test("enforces strict raster base64 data URLs and blocks SVG/script payloads", () => {
    const validPng = "data:image/png;base64,iVBORw0KGgo=";
    const validWebp = "data:image/webp;base64,UklGRh4AAABXRUJQ";
    const svgXss = "data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+";
    const oversized = "data:image/png;base64," + "A".repeat(core.MAX_IMAGE_DATA_URL_LENGTH + 10);

    expect(core.isSafeLocalImageDataUrl(validPng)).toBe(true);
    expect(core.isSafeLocalImageDataUrl(validWebp)).toBe(true);
    expect(core.isSafeLocalImageDataUrl(svgXss)).toBe(false);
    expect(core.isSafeLocalImageDataUrl("data:image/png;charset=utf-8,notbase64")).toBe(false);
    expect(core.isSafeLocalImageDataUrl(oversized)).toBe(false);

    expect(core.mergeSettings({ background: { localDataUrl: validPng } }).background.localDataUrl).toBe(validPng);
    expect(core.mergeSettings({ background: { localDataUrl: svgXss } }).background.localDataUrl).toBe("");
  });

  test("strips prototype-pollution keys and unsafe URLs/colors in importSettingsJson", () => {
    const rawAttackPayload = `{
      "__proto__": { "pollutedRoot": true },
      "constructor": { "prototype": { "pollutedCtor": true } },
      "settings": {
        "__proto__": { "pollutedSettings": true },
        "clock": {
          "font": "retro",
          "textColor": "#FACC15",
          "prototype": { "bad": true }
        },
        "greeting": {
          "enabled": true,
          "name": "<img src=x onerror=alert(1)>"
        },
        "background": {
          "mode": "upload",
          "imageUrl": "data:text/html,<script>alert(1)</script>",
          "localDataUrl": "data:image/svg+xml;base64,PHN2Zz4="
        },
        "shortcuts": [
          { "id": "bad1", "name": "Bad", "url": "vbscript:msgbox(1)" },
          { "id": "ok1", "name": "Safe", "url": "example.com" }
        ],
        "customWidgets": [
          { "id": "badw", "type": "embed", "title": "Bad", "url": "file:///etc/passwd", "dock": "bottom" },
          { "id": "okw", "type": "embed", "title": "Good", "url": "https://example.org/embed", "dock": "top-left" }
        ]
      }
    }`;

    const imported = core.importSettingsJson(rawAttackPayload);
    expect(({}).pollutedRoot).toBeUndefined();
    expect(({}).pollutedCtor).toBeUndefined();
    expect(({}).pollutedSettings).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(imported, "__proto__")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(imported.clock, "prototype")).toBe(false);
    expect(imported.clock.textColor).toBe("#facc15");
    expect(imported.background.imageUrl).toBe("");
    expect(imported.background.localDataUrl).toBe("");
    expect(imported.shortcuts).toEqual([{ id: "ok1", name: "Safe", url: "https://example.com/" }]);
    expect(imported.customWidgets.length).toBe(1);
    expect(imported.customWidgets[0].url).toBe("https://example.org/embed");
  });
});

describe("Crash-proof cold-boot persistence & Glass Color Picker math (v2.7)", () => {
  test("never writes defaults on cold boot when stores are empty and recovers newer localStorage mirror", async () => {
    let chromeSetCalls = 0;
    let localSetCalls = 0;
    const chromeMap = new Map();
    const localMap = new Map();

    const mockChromeStorage = {
      get: (keys, cb) => {
        const out = {};
        keys.forEach((k) => {
          if (chromeMap.has(k)) out[k] = chromeMap.get(k);
        });
        cb(out);
      },
      set: (obj, cb) => {
        chromeSetCalls += 1;
        Object.entries(obj).forEach(([k, v]) => chromeMap.set(k, v));
        cb();
      }
    };
    const mockLocalStorage = {
      getItem: (k) => (localMap.has(k) ? localMap.get(k) : null),
      setItem: (k, v) => {
        localSetCalls += 1;
        localMap.set(k, v);
      }
    };

    const storage = core.createStorage({
      chromeStorage: mockChromeStorage,
      localStorage: mockLocalStorage,
      indexedDB: null,
      window: null
    });

    const coldDefaults = await storage.load();
    expect(coldDefaults.updatedAt).toBe(0);
    expect(chromeSetCalls).toBe(0);
    expect(localSetCalls).toBe(0);

    // Simulate chrome.storage having stale timestamp while localStorage mirror captured newer crash-safe save
    chromeMap.set(core.STORAGE_KEY, { updatedAt: 1000, clock: { font: "retro", textColor: "#ffffff" } });
    localMap.set(
      core.STORAGE_KEY,
      JSON.stringify({ updatedAt: 2500, clock: { font: "muge", textColor: "#00b8ff" }, cursorEffect: { opacity: 45 } })
    );

    const recovered = await storage.load();
    expect(recovered.updatedAt).toBe(2500);
    expect(recovered.clock.font).toBe("muge");
    expect(recovered.clock.textColor).toBe("#00b8ff");
    expect(recovered.cursorEffect.opacity).toBe(45);
    expect(chromeSetCalls).toBe(0);
    expect(localSetCalls).toBe(0);

    // Explicit user save strips heavy localDataUrl from sync mirrors while preserving hasLocalWallpaper & timestamps
    const withWallpaper = core.createDefaultSettings();
    withWallpaper.background.mode = "upload";
    withWallpaper.background.localDataUrl = "data:image/png;base64,iVBORw0KGgo=";
    withWallpaper.clock.textColor = "#facc15";
    await storage.save(withWallpaper);

    expect(chromeSetCalls).toBe(1);
    expect(localSetCalls).toBe(1);
    const savedChrome = chromeMap.get(core.STORAGE_KEY);
    const savedLocal = JSON.parse(localMap.get(core.STORAGE_KEY));
    expect(savedChrome.background.localDataUrl).toBe("");
    expect(savedChrome.background.hasLocalWallpaper).toBe(true);
    expect(savedLocal.background.localDataUrl).toBe("");
    expect(savedLocal.background.hasLocalWallpaper).toBe(true);
    expect(savedLocal.clock.textColor).toBe("#facc15");
    expect(savedLocal.updatedAt).toBeGreaterThan(2500);
  });

  test("converts between Hex and HSV cleanly and normalizes custom hex input", () => {
    expect(core.normalizeHexInput("0bf")).toBe("#00bbff");
    expect(core.normalizeHexInput(" #FACC15 ")).toBe("#facc15");
    expect(core.normalizeHexInput("javascript:alert(1)")).toBe("");
    expect(core.normalizeHexInput("#12345")).toBe("");

    const cyanHsv = core.hexToHsv("#00b8ff");
    expect(Math.round(cyanHsv.h)).toBe(197);
    expect(cyanHsv.s).toBe(1);
    expect(cyanHsv.v).toBe(1);
    expect(core.hsvToHex(cyanHsv.h, cyanHsv.s, cyanHsv.v)).toBe("#00b8ff");

    const roseHsv = core.hexToHsv("#ff6b9d");
    expect(core.hsvToHex(roseHsv.h, roseHsv.s, roseHsv.v)).toBe("#ff6b9d");

    expect(core.hsvToHex(0, 0, 1)).toBe("#ffffff");
    expect(core.hsvToHex(0, 0, 0)).toBe("#000000");
    expect(core.hsvToHex(48, 0.915, 0.98)).toBe("#facc15");
  });
});

(function () {
  "use strict";

  const Core = window.BlackClockCore;
  if (!Core) return;

  const storage = Core.createStorage();
  let state = Core.createDefaultSettings();

  // DOM References
  const bgLayer = document.getElementById("bg-layer");
  const bgOverlay = document.getElementById("bg-overlay");
  const particleCanvas = document.getElementById("cursor-particles");

  const dockTopLeft = document.getElementById("dock-top-left");
  const dockTopRight = document.getElementById("dock-top-right");
  const dockBottom = document.getElementById("dock-bottom");
  const widgetParking = document.getElementById("widget-parking");

  const greetingEl = document.getElementById("greeting");
  const clockEl = document.getElementById("clock");
  const dateEl = document.getElementById("date");
  const intentionLineEl = document.getElementById("intention-line");

  const searchForm = document.getElementById("search-form");
  const searchBox = document.getElementById("search-box");
  const searchInput = document.getElementById("search-input");
  const engineBtn = document.getElementById("engine-btn");
  const engineChipLabel = document.getElementById("engine-chip-label");
  const engineMenu = document.getElementById("engine-menu");
  const suggestionsList = document.getElementById("suggestions");

  const shortcutsContainer = document.getElementById("shortcuts-container");

  // Built-in Widget Triggers & Panels
  const focusToggleBtn = document.getElementById("focus-toggle-btn");
  const focusPillLabel = document.getElementById("focus-pill-label");
  const scratchpadToggleBtn = document.getElementById("scratchpad-toggle-btn");
  const weatherPill = document.getElementById("weather-pill");
  const weatherIconEl = document.getElementById("weather-icon");
  const weatherTextEl = document.getElementById("weather-text");
  const customizeToggleBtn = document.getElementById("customize-toggle-btn");

  const weatherPanel = document.getElementById("weather-panel");
  const focusPanel = document.getElementById("focus-panel");
  const scratchpadPanel = document.getElementById("scratchpad-panel");
  const embedPanel = document.getElementById("embed-panel");
  const customizePanel = document.getElementById("customize-panel");

  // Weather Popover Elements
  const weatherPanelTitle = document.getElementById("weather-panel-title");
  const weatherHeroTemp = document.getElementById("weather-hero-temp");
  const weatherHeroCondition = document.getElementById("weather-hero-condition");
  const weatherStatFeels = document.getElementById("weather-stat-feels");
  const weatherStatHiLow = document.getElementById("weather-stat-hilow");
  const weatherStatHumidity = document.getElementById("weather-stat-humidity");
  const weatherStatWind = document.getElementById("weather-stat-wind");
  const weatherRefreshBtn = document.getElementById("weather-refresh-btn");
  const weatherOpenSettingsBtn = document.getElementById("weather-open-settings-btn");

  // Embed Popover Elements
  const embedPanelTitle = document.getElementById("embed-panel-title");
  const embedPanelOpenLink = document.getElementById("embed-panel-open-link");
  const embedPanelFrame = document.getElementById("embed-panel-frame");

  // Focus Controls
  const focusTimeDisplay = document.getElementById("focus-time-display");
  const focusStatusText = document.getElementById("focus-status-text");
  const focusStartBtn = document.getElementById("focus-start-btn");
  const focusResetBtn = document.getElementById("focus-reset-btn");
  const focusCustomMins = document.getElementById("focus-custom-mins");
  const breakCustomMins = document.getElementById("break-custom-mins");
  const focusCompletedNote = document.getElementById("focus-completed-note");
  const soundscapeVolumeSlider = document.getElementById("soundscape-volume");
  const soundscapeVolumeVal = document.getElementById("soundscape-volume-val");

  // Scratchpad Controls
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskList = document.getElementById("task-list");
  const scratchpadNotes = document.getElementById("scratchpad-notes");

  // Customize Controls
  const themeStatusNote = document.getElementById("theme-status-note");
  const bgPresetControls = document.getElementById("bg-preset-controls");
  const bgUrlControls = document.getElementById("bg-url-controls");
  const bgUploadControls = document.getElementById("bg-upload-controls");
  const bgImageFilters = document.getElementById("bg-image-filters");
  const bgImageUrlInput = document.getElementById("bg-image-url-input");
  const applyBgUrlBtn = document.getElementById("apply-bg-url-btn");
  const bgUploadDropzone = document.getElementById("bg-upload-dropzone");
  const bgUploadLabel = document.getElementById("bg-upload-label");
  const bgUploadInput = document.getElementById("bg-upload-input");
  const bgDimSlider = document.getElementById("bg-dim-slider");
  const bgBlurSlider = document.getElementById("bg-blur-slider");
  const bgDimValue = document.getElementById("bg-dim-value");
  const bgBlurValue = document.getElementById("bg-blur-value");
  const bgStatusNote = document.getElementById("bg-status-note");
  const resetOledBtn = document.getElementById("reset-oled-btn");

  const cursorEffectToggle = document.getElementById("cursor-effect-toggle");
  const cursorOpacitySlider = document.getElementById("cursor-opacity-slider");
  const cursorOpacityValue = document.getElementById("cursor-opacity-value");

  const greetingEnabledToggle = document.getElementById("greeting-enabled-toggle");
  const greetingNameInput = document.getElementById("greeting-name-input");
  const greetingCustomInput = document.getElementById("greeting-custom-input");
  const intentionEnabledToggle = document.getElementById("intention-enabled-toggle");
  const intentionTextInput = document.getElementById("intention-text-input");

  const clock24hToggle = document.getElementById("clock-24h-toggle");
  const clockColonToggle = document.getElementById("clock-colon-toggle");
  const clockSecondsToggle = document.getElementById("clock-seconds-toggle");
  const clockColorCustomBtn = document.getElementById("clock-color-custom-btn");
  const clockColorCustomDot = document.getElementById("clock-color-custom-dot");
  const clockColorPopover = document.getElementById("clock-color-popover");
  const colorSvField = document.getElementById("color-sv-field");
  const colorSvThumb = document.getElementById("color-sv-thumb");
  const colorHueTrack = document.getElementById("color-hue-track");
  const colorHueThumb = document.getElementById("color-hue-thumb");
  const colorPreviewDot = document.getElementById("color-preview-dot");
  const colorHexInput = document.getElementById("color-hex-input");
  const colorPickerDoneBtn = document.getElementById("color-picker-done-btn");

  const stealthModeToggle = document.getElementById("stealth-mode-toggle");
  const builtinWidgetsList = document.getElementById("builtin-widgets-list");
  const customWidgetsList = document.getElementById("custom-widgets-list");
  const openWidgetStudioBtn = document.getElementById("open-widget-studio-btn");

  const weatherGeoBtn = document.getElementById("weather-geo-btn");
  const citySearchForm = document.getElementById("city-search-form");
  const citySearchInput = document.getElementById("city-search-input");
  const cityResultsList = document.getElementById("city-results");
  const weatherStatusNote = document.getElementById("weather-status-note");

  const exportBackupBtn = document.getElementById("export-backup-btn");
  const importBackupInput = document.getElementById("import-backup-input");
  const backupStatusNote = document.getElementById("backup-status-note");
  const resetShortcutsBtn = document.getElementById("reset-shortcuts-btn");

  // Modals
  const shortcutModal = document.getElementById("shortcut-modal");
  const shortcutModalTitle = document.getElementById("shortcut-modal-title");
  const shortcutForm = document.getElementById("shortcut-form");
  const shortcutNameInput = document.getElementById("shortcut-name-input");
  const shortcutUrlInput = document.getElementById("shortcut-url-input");
  const shortcutError = document.getElementById("shortcut-error");
  const closeShortcutModalBtn = document.getElementById("close-shortcut-modal-btn");
  const cancelShortcutBtn = document.getElementById("cancel-shortcut-btn");

  const widgetModal = document.getElementById("widget-modal");
  const widgetForm = document.getElementById("widget-form");
  const widgetTitleInput = document.getElementById("widget-title-input");
  const widgetDateInput = document.getElementById("widget-date-input");
  const widgetStepInput = document.getElementById("widget-step-input");
  const widgetUrlInput = document.getElementById("widget-url-input");
  const widgetHeightInput = document.getElementById("widget-height-input");
  const widgetDockSelect = document.getElementById("widget-dock-select");
  const widgetCountdownFields = document.getElementById("widget-countdown-fields");
  const widgetCounterFields = document.getElementById("widget-counter-fields");
  const widgetEmbedFields = document.getElementById("widget-embed-fields");
  const widgetError = document.getElementById("widget-error");
  const closeWidgetModalBtn = document.getElementById("close-widget-modal-btn");
  const cancelWidgetBtn = document.getElementById("cancel-widget-btn");

  let activeSuggestionIndex = -1;
  let currentSuggestions = [];
  let editingShortcutId = null;
  let draggingShortcutId = null;
  let isDraggingShortcut = false;
  let selectedWidgetType = "countdown";
  let activeEmbedWidgetId = null;
  let suggestionAbortController = null;
  let notesSaveTimer = null;
  let persistDebounceTimer = null;
  let hasPendingSave = false;
  let isInitialized = false;
  let runtimeWallpaperObjectUrl = "";
  let pickerHsv = { h: 200, s: 1, v: 1 };
  let sampledWallpaperKey = "";
  let sampledWallpaperLuminance = null;
  const osColorSchemeQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function setRuntimeWallpaperBlob(blob) {
    if (runtimeWallpaperObjectUrl) {
      URL.revokeObjectURL(runtimeWallpaperObjectUrl);
      runtimeWallpaperObjectUrl = "";
    }
    if (blob && typeof blob === "object" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
      runtimeWallpaperObjectUrl = URL.createObjectURL(blob);
    }
  }

  async function hydrateWallpaperFromIndexedDb() {
    if (typeof storage.loadWallpaperBlob !== "function") return;
    try {
      const blob = await storage.loadWallpaperBlob();
      if (blob) {
        setRuntimeWallpaperBlob(blob);
        state.background.hasLocalWallpaper = true;
      } else {
        setRuntimeWallpaperBlob(null);
      }
    } catch {
      // Keep existing state cleanly on IndexedDB errors
    }
  }

  // ---------- Persistence ----------
  async function persistState(nextState) {
    if (!isInitialized) return false;
    clearTimeout(persistDebounceTimer);
    clearTimeout(notesSaveTimer);
    persistDebounceTimer = null;
    notesSaveTimer = null;
    hasPendingSave = false;
    state = Core.mergeSettings(nextState);
    try {
      const savedState = await storage.save(state);
      state = savedState;
      return true;
    } catch (err) {
      bgStatusNote.textContent = err && err.message ? err.message : "Failed to save settings locally.";
      bgStatusNote.classList.add("error");
      return false;
    }
  }

  function scheduleDebouncedPersist(delayMs = 120) {
    if (!isInitialized) return;
    hasPendingSave = true;
    clearTimeout(persistDebounceTimer);
    persistDebounceTimer = setTimeout(() => {
      flushPendingPersist();
    }, delayMs);
  }

  function flushPendingPersist() {
    clearTimeout(persistDebounceTimer);
    clearTimeout(notesSaveTimer);
    persistDebounceTimer = null;
    notesSaveTimer = null;
    if (!isInitialized || !hasPendingSave) return;
    hasPendingSave = false;
    persistState(state);
  }

  // ---------- Panels & Modals (Mutually Exclusive) ----------
  const PANELS = [
    { el: weatherPanel, btn: weatherPill },
    { el: focusPanel, btn: focusToggleBtn },
    { el: scratchpadPanel, btn: scratchpadToggleBtn },
    { el: embedPanel, btn: null },
    { el: customizePanel, btn: customizeToggleBtn }
  ];

  function updatePanelBodyState() {
    const anyOpen = PANELS.some(({ el }) => !el.hidden);
    document.body.classList.toggle("panel-open", anyOpen);
  }

  function closeGlassColorPicker() {
    if (!clockColorPopover) return;
    clockColorPopover.hidden = true;
    if (clockColorCustomBtn) {
      clockColorCustomBtn.setAttribute("aria-expanded", "false");
    }
  }

  function closeAllPanels() {
    closeGlassColorPicker();
    PANELS.forEach(({ el, btn }) => {
      el.hidden = true;
      if (btn) {
        btn.classList.remove("active");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    activeEmbedWidgetId = null;
    document.querySelectorAll("[data-embed-pill]").forEach((p) => p.classList.remove("active"));
    updatePanelBodyState();
  }

  function positionPanelForSlot(panelEl, dock) {
    panelEl.classList.remove("left", "right");
    panelEl.classList.add(dock === "top-right" ? "right" : "left");
  }

  function togglePanel(panelEl, triggerBtn, dockSide = null) {
    const willOpen = panelEl.hidden;
    closeAllPanels();
    if (willOpen) {
      if (dockSide) positionPanelForSlot(panelEl, dockSide);
      panelEl.hidden = false;
      if (triggerBtn) {
        triggerBtn.classList.add("active");
        triggerBtn.setAttribute("aria-expanded", "true");
      }
    }
    updatePanelBodyState();
  }

  function openEmbedPopover(widget, pillBtn) {
    const isSameOpen = !embedPanel.hidden && activeEmbedWidgetId === widget.id;
    closeAllPanels();
    if (isSameOpen) return;

    activeEmbedWidgetId = widget.id;
    positionPanelForSlot(embedPanel, widget.dock);
    embedPanelTitle.textContent = widget.title;
    const safeEmbedUrl = Core.isSafeHttpUrl(widget.url) ? widget.url : "about:blank";
    embedPanelOpenLink.href = Core.isSafeHttpUrl(widget.url) ? widget.url : "https://www.google.com";
    embedPanelFrame.style.height = `${widget.height || 220}px`;
    if (embedPanelFrame.getAttribute("src") !== safeEmbedUrl) {
      embedPanelFrame.src = safeEmbedUrl;
    }
    embedPanel.hidden = false;
    if (pillBtn) pillBtn.classList.add("active");
    updatePanelBodyState();
  }

  function openShortcutModal(shortcut = null) {
    closeAllPanels();
    editingShortcutId = shortcut ? shortcut.id : null;
    shortcutModalTitle.textContent = shortcut ? "Edit Shortcut" : "Add Shortcut";
    shortcutNameInput.value = shortcut ? shortcut.name : "";
    shortcutUrlInput.value = shortcut ? shortcut.url : "";
    shortcutError.hidden = true;
    shortcutError.textContent = "";
    shortcutModal.hidden = false;
    shortcutNameInput.focus();
  }

  function closeShortcutModal() {
    shortcutModal.hidden = true;
    editingShortcutId = null;
  }

  function syncWidgetStudioType(type) {
    selectedWidgetType = type;
    document.querySelectorAll("[data-widget-type]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.widgetType === type);
    });
    widgetCountdownFields.hidden = type !== "countdown";
    widgetCounterFields.hidden = type !== "counter";
    widgetEmbedFields.hidden = type !== "embed";
  }

  function openWidgetModal() {
    closeAllPanels();
    widgetTitleInput.value = "";
    widgetUrlInput.value = "";
    widgetStepInput.value = "1";
    widgetHeightInput.value = "220";
    const tomorrow = new Date(Date.now() + 7 * 86400000);
    widgetDateInput.value = tomorrow.toISOString().slice(0, 10);
    widgetDockSelect.value = "bottom";
    widgetError.hidden = true;
    widgetError.textContent = "";
    syncWidgetStudioType("countdown");
    widgetModal.hidden = false;
    widgetTitleInput.focus();
  }

  function closeWidgetModal() {
    widgetModal.hidden = true;
  }

  function syncRangeSliderFill(sliderEl) {
    if (!sliderEl) return;
    const min = Number(sliderEl.min) || 0;
    const max = Number(sliderEl.max) || 100;
    const val = Number(sliderEl.value) || 0;
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    sliderEl.style.setProperty("--slider-pct", `${Math.min(100, Math.max(0, pct))}%`);
  }

  // ---------- Clock, Greeting & Intention ----------
  function renderClockAndGreeting() {
    const now = new Date();
    const { timeText, dateText } = Core.formatClockParts(state.clock, now);
    clockEl.textContent = timeText;
    dateEl.textContent = dateText;

    clockEl.classList.remove("font-runiga", "font-muge", "font-sans", "font-mono", "has-seconds");
    if (state.clock.font === "runiga") clockEl.classList.add("font-runiga");
    if (state.clock.font === "muge") clockEl.classList.add("font-muge");
    if (state.clock.font === "sans") clockEl.classList.add("font-sans");
    if (state.clock.font === "mono") clockEl.classList.add("font-mono");
    if (state.clock.showSeconds) clockEl.classList.add("has-seconds");

    const customColor = Core.sanitizeHexColor(state.clock.textColor);
    if (customColor) {
      document.documentElement.style.setProperty("--clock-custom-color", customColor);
    } else {
      document.documentElement.style.removeProperty("--clock-custom-color");
    }

    const greetingText = Core.getGreetingText(state.greeting, now);
    greetingEl.textContent = greetingText;
    greetingEl.hidden = !greetingText;

    const intText = state.intention && typeof state.intention.text === "string" ? state.intention.text.trim() : "";
    if (state.intention && state.intention.enabled && intText) {
      intentionLineEl.textContent = `Today: ${intText}`;
      intentionLineEl.hidden = false;
    } else {
      intentionLineEl.textContent = "";
      intentionLineEl.hidden = true;
    }
  }

  // ---------- Adaptive Light & Dark Theme ----------
  function applyAdaptiveTheme() {
    const osPrefersDark = osColorSchemeQuery ? osColorSchemeQuery.matches : true;
    const resolved = Core.resolveThemeMode({
      themeMode: state.themeMode,
      background: state.background,
      sampledLuminance: sampledWallpaperLuminance,
      osPrefersDark
    });

    document.documentElement.dataset.theme = resolved;
    document.body.dataset.theme = resolved;

    const label = resolved === "light" ? "Light Glass" : "Dark Glass";
    if (state.themeMode === "auto") {
      const sourceNote =
        typeof sampledWallpaperLuminance === "number" && (state.background.mode === "url" || state.background.mode === "upload")
          ? "sampled wallpaper"
          : state.background.mode === "preset"
            ? "dark preset"
            : "OS preference";
      themeStatusNote.textContent = `Auto: ${label} (${sourceNote})`;
    } else {
      themeStatusNote.textContent = `Active: ${label}`;
    }

    document.querySelectorAll("[data-theme-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeMode === state.themeMode);
    });
  }

  function sampleWallpaperLuminance(src, cacheKey) {
    if (!src) {
      sampledWallpaperKey = "";
      sampledWallpaperLuminance = null;
      applyAdaptiveTheme();
      return;
    }
    if (sampledWallpaperKey === cacheKey && typeof sampledWallpaperLuminance === "number") {
      applyAdaptiveTheme();
      return;
    }

    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, 32, 32);
        const data = ctx.getImageData(0, 0, 32, 32).data;
        sampledWallpaperKey = cacheKey;
        sampledWallpaperLuminance = Core.computeAverageLuminanceFromRgba(data);
      } catch {
        sampledWallpaperKey = cacheKey;
        sampledWallpaperLuminance = null;
      }
      applyAdaptiveTheme();
    };
    img.onerror = () => {
      sampledWallpaperKey = cacheKey;
      sampledWallpaperLuminance = null;
      applyAdaptiveTheme();
    };
    img.src = src;
  }

  // ---------- Background ----------
  function renderBackground() {
    const bg = state.background;
    bgLayer.style.backgroundImage = "none";
    bgLayer.style.backgroundColor = "";
    bgLayer.style.filter = "none";
    bgOverlay.style.backgroundColor = "rgba(0, 0, 0, 0)";

    const localSrc = runtimeWallpaperObjectUrl || (Core.isSafeLocalImageDataUrl(bg.localDataUrl) ? bg.localDataUrl : "");
    const hasValidUrl = bg.mode === "url" && bg.imageUrl && Core.isSafeHttpUrl(bg.imageUrl);
    const hasValidUpload = bg.mode === "upload" && Boolean(localSrc);
    const isImageMode = hasValidUrl || hasValidUpload;

    if (bg.mode === "preset") {
      const preset = Core.BACKGROUND_PRESETS[bg.preset] || Core.BACKGROUND_PRESETS.obsidian;
      bgLayer.style.backgroundColor = "#000000";
      bgLayer.style.backgroundImage = preset.css;
      sampledWallpaperKey = "";
      sampledWallpaperLuminance = null;
    } else if (hasValidUrl) {
      bgLayer.style.backgroundColor = "#000000";
      bgLayer.style.backgroundImage = `url("${bg.imageUrl.replace(/"/g, '\\"')}")`;
      sampleWallpaperLuminance(bg.imageUrl, `url:${bg.imageUrl}`);
    } else if (hasValidUpload) {
      bgLayer.style.backgroundColor = "#000000";
      bgLayer.style.backgroundImage = `url("${localSrc}")`;
      sampleWallpaperLuminance(localSrc, `upload:${bg.updatedAt || localSrc.slice(0, 64)}`);
    } else {
      sampledWallpaperKey = "";
      sampledWallpaperLuminance = null;
    }

    if (isImageMode) {
      bgLayer.style.filter = `blur(${bg.blur}px)`;
      bgOverlay.style.backgroundColor = `rgba(0, 0, 0, ${(bg.dim / 100).toFixed(2)})`;
    }

    applyAdaptiveTheme();

    document.querySelectorAll("[data-bg-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.bgMode === bg.mode);
    });
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === bg.preset);
    });

    bgPresetControls.hidden = bg.mode !== "preset";
    bgUrlControls.hidden = bg.mode !== "url";
    bgUploadControls.hidden = bg.mode !== "upload";
    bgImageFilters.hidden = bg.mode !== "url" && bg.mode !== "upload";

    bgUploadLabel.textContent =
      Boolean(localSrc) || bg.hasLocalWallpaper
        ? "Image saved in IndexedDB (click or drop to replace)"
        : "Drop an image here or click to choose";

    if (document.activeElement !== bgImageUrlInput) {
      bgImageUrlInput.value = bg.imageUrl || "";
    }
    bgDimSlider.value = String(bg.dim);
    bgBlurSlider.value = String(bg.blur);
    bgDimValue.textContent = String(bg.dim);
    bgBlurValue.textContent = String(bg.blur);
    syncRangeSliderFill(bgDimSlider);
    syncRangeSliderFill(bgBlurSlider);
  }

  function compressImageLocally(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please choose a valid image file."));
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        try {
          const maxDim = 1920;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          let dataUrl = canvas.toDataURL("image/webp", 0.85);
          if (!dataUrl.startsWith("data:image/webp")) {
            dataUrl = canvas.toDataURL("image/jpeg", 0.85);
          }
          if (dataUrl.length > Core.MAX_IMAGE_DATA_URL_LENGTH) {
            dataUrl = canvas.toDataURL("image/jpeg", 0.72);
          }
          if (!Core.isSafeLocalImageDataUrl(dataUrl)) {
            reject(new Error("Image is still too large after compression. Try a smaller file."));
            return;
          }
          const mimeMatch = dataUrl.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,/i);
          const mimeType = mimeMatch ? mimeMatch[1].toLowerCase() : "image/jpeg";
          canvas.toBlob(
            (blob) => {
              resolve({ dataUrl, blob: blob || null, mimeType });
            },
            mimeType,
            0.85
          );
        } catch (err) {
          reject(err);
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Could not decode the selected image."));
      };

      img.src = objectUrl;
    });
  }

  async function processUploadedImageFile(file) {
    if (!file) return;
    try {
      bgStatusNote.textContent = "Saving wallpaper locally...";
      bgStatusNote.classList.remove("error");
      const result = await compressImageLocally(file);
      const storedInIdb =
        typeof storage.saveWallpaper === "function"
          ? await storage.saveWallpaper(result.blob || result.dataUrl)
          : false;

      if (storedInIdb && result.blob) {
        setRuntimeWallpaperBlob(result.blob);
        state.background.localDataUrl = "";
        state.background.hasLocalWallpaper = true;
      } else {
        setRuntimeWallpaperBlob(null);
        state.background.localDataUrl = result.dataUrl;
        state.background.hasLocalWallpaper = true;
      }

      state.background.mode = "upload";
      renderBackground();
      const saved = await persistState(state);
      if (saved) {
        bgStatusNote.textContent = storedInIdb
          ? "Saved in IndexedDB (crash-safe)."
          : "Saved locally on this device.";
      }
    } catch (err) {
      bgStatusNote.textContent = err && err.message ? err.message : "Image upload failed.";
      bgStatusNote.classList.add("error");
    }
  }

  // ---------- Interactive Neon Cursor Particle Field ----------
  const particleEngine = (function createParticleEngine() {
    const ctx = particleCanvas ? particleCanvas.getContext("2d") : null;
    const particles = [];
    const COUNT = 72;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const TRAIL_MAX_AGE_MS = 550;
    const trailPoints = [];
    let rafId = null;
    const pointer = { x: -9999, y: -9999, active: false, lastMove: 0 };

    function ribbonColorAt(life) {
      // Smooth gradient: hot magenta (#ec4899) tail -> neon violet (#7c3aed) mid -> electric cyan (#00b8ff) tip
      const stops = [
        [236, 72, 153],
        [124, 58, 237],
        [0, 184, 255]
      ];
      const clamped = Math.min(1, Math.max(0, life));
      const scaled = clamped * 2;
      const idx = scaled >= 1 ? 1 : 0;
      const t = scaled - idx;
      const a = stops[idx];
      const b = stops[idx + 1];
      const r = Math.round(a[0] + (b[0] - a[0]) * t);
      const g = Math.round(a[1] + (b[1] - a[1]) * t);
      const bl = Math.round(a[2] + (b[2] - a[2]) * t);
      return `rgb(${r}, ${g}, ${bl})`;
    }

    function resize() {
      if (!particleCanvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      particleCanvas.width = Math.floor(width * dpr);
      particleCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seedParticles() {
      particles.length = 0;
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * (width || 1200),
          y: Math.random() * (height || 800),
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          baseVx: (Math.random() - 0.5) * 0.22,
          baseVy: (Math.random() - 0.5) * 0.22,
          size: 1.2 + Math.random() * 1.8,
          dash: Math.random() > 0.55,
          angle: Math.random() * Math.PI * 2,
          colorIdx: i
        });
      }
    }

    function step() {
      rafId = null;
      if (!ctx || !state.cursorEffect.enabled || document.hidden || state.cursorEffect.opacity <= 0) {
        if (ctx) ctx.clearRect(0, 0, width, height);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const palette = Core.ANTIGRAVITY_NEON_PALETTE;
      const globalAlpha = state.cursorEffect.opacity / 100;
      const now = performance.now();
      const pointerRecent = pointer.active && now - pointer.lastMove < 1800;

      // Prune ribbon points older than 550ms
      while (trailPoints.length && now - trailPoints[0].timestamp > TRAIL_MAX_AGE_MS) {
        trailPoints.shift();
      }

      // Render fading quadratic-midpoint neon ribbon trail
      if (trailPoints.length >= 2) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        const count = trailPoints.length;
        for (let i = 1; i < count; i++) {
          const prev = trailPoints[i - 1];
          const curr = trailPoints[i];
          const age = now - curr.timestamp;
          const life = Math.max(0, 1 - age / TRAIL_MAX_AGE_MS);
          if (life <= 0.005) continue;

          const startX = i === 1 ? prev.x : (trailPoints[i - 2].x + prev.x) * 0.5;
          const startY = i === 1 ? prev.y : (trailPoints[i - 2].y + prev.y) * 0.5;
          const endX = i === count - 1 ? curr.x : (prev.x + curr.x) * 0.5;
          const endY = i === count - 1 ? curr.y : (prev.y + curr.y) * 0.5;

          const segColor = ribbonColorAt(life);
          const tipWidth = 5 * life;
          const segAlpha = life * globalAlpha;

          // Pass 1: Vibrant neon outer bloom
          ctx.shadowColor = segColor;
          ctx.shadowBlur = 14;
          ctx.strokeStyle = segColor;
          ctx.lineWidth = Math.max(0.35, tipWidth * 1.45);
          ctx.globalAlpha = segAlpha * 0.55;
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(prev.x, prev.y, endX, endY);
          ctx.stroke();

          // Pass 2: Crisp saturated inner core
          ctx.shadowBlur = 0;
          ctx.strokeStyle = segColor;
          ctx.lineWidth = Math.max(0.2, tipWidth * 0.65);
          ctx.globalAlpha = Math.min(1, segAlpha);
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(prev.x, prev.y, endX, endY);
          ctx.stroke();
        }
        ctx.restore();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let proximityGlow = 0;

        if (pointerRecent) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const radius = 165;
          if (distSq < radius * radius && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / radius) * 0.72;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
            proximityGlow = 1 - dist / radius;
          }
        }

        // Relax gently back toward calm ambient drift
        p.vx = p.vx * 0.94 + p.baseVx * 0.06;
        p.vy = p.vy * 0.94 + p.baseVy * 0.06;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;

        const color = palette[p.colorIdx % palette.length];
        const baseAlpha = Math.min(1, (0.48 + proximityGlow * 0.52) * globalAlpha);
        ctx.save();
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10 + proximityGlow * 12;

        if (p.dash) {
          const angle = Math.atan2(p.vy, p.vx) || p.angle;
          const len = 5 + proximityGlow * 6;
          // Outer neon bloom pass
          ctx.globalAlpha = baseAlpha * 0.65;
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x - Math.cos(angle) * len * 0.5, p.y - Math.sin(angle) * len * 0.5);
          ctx.lineTo(p.x + Math.cos(angle) * len * 0.5, p.y + Math.sin(angle) * len * 0.5);
          ctx.stroke();

          // Crisp saturated core pass (stays sharp on white & dark backgrounds)
          ctx.shadowBlur = 0;
          ctx.globalAlpha = baseAlpha;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else {
          ctx.globalAlpha = baseAlpha * 0.7;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size + 0.6 + proximityGlow * 1.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.globalAlpha = baseAlpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.8 + proximityGlow * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(step);
    }

    function sync() {
      if (!ctx) return;
      const active = state.cursorEffect.enabled && !document.hidden && state.cursorEffect.opacity > 0;
      if (active && !rafId) {
        rafId = requestAnimationFrame(step);
      } else if (!active && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
        trailPoints.length = 0;
        ctx.clearRect(0, 0, width, height);
      } else if (!active) {
        trailPoints.length = 0;
        ctx.clearRect(0, 0, width, height);
      }
    }

    function init() {
      if (!ctx) return;
      resize();
      seedParticles();
      window.addEventListener("resize", resize);
      window.addEventListener("pointermove", (e) => {
        const now = performance.now();
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
        pointer.lastMove = now;
        if (state.cursorEffect.enabled && state.cursorEffect.opacity > 0) {
          const last = trailPoints[trailPoints.length - 1];
          if (!last || Math.hypot(e.clientX - last.x, e.clientY - last.y) >= 0.5) {
            trailPoints.push({ x: e.clientX, y: e.clientY, timestamp: now });
          }
        }
      });
      window.addEventListener("pointerleave", () => {
        pointer.active = false;
      });
      document.addEventListener("visibilitychange", sync);
      sync();
    }

    return { init, sync };
  })();

  // ---------- Shortcuts (with Drag-and-Drop Polish) ----------
  function renderShortcuts() {
    shortcutsContainer.textContent = "";

    state.shortcuts.forEach((sc) => {
      const card = document.createElement("div");
      card.className = "shortcut-card";
      card.setAttribute("draggable", "true");
      card.dataset.shortcutId = sc.id;

      const link = document.createElement("a");
      link.className = "shortcut";
      link.href = Core.isSafeHttpUrl(sc.url) ? sc.url : "https://www.google.com";
      link.setAttribute("draggable", "false");
      link.addEventListener("click", (e) => {
        if (isDraggingShortcut) {
          e.preventDefault();
        }
      });

      const iconCircle = document.createElement("div");
      iconCircle.className = "icon-circle";

      const faviconUrl = Core.getFaviconUrl(sc.url);
      if (faviconUrl) {
        const img = document.createElement("img");
        img.src = faviconUrl;
        img.alt = sc.name;
        img.setAttribute("draggable", "false");
        img.addEventListener("error", () => {
          iconCircle.textContent = Core.getShortcutInitial(sc.name);
        });
        iconCircle.appendChild(img);
      } else {
        iconCircle.textContent = Core.getShortcutInitial(sc.name);
      }

      const label = document.createElement("span");
      label.className = "shortcut-label";
      label.textContent = sc.name;

      link.appendChild(iconCircle);
      link.appendChild(label);

      const actions = document.createElement("div");
      actions.className = "shortcut-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "shortcut-action-btn";
      editBtn.title = `Edit ${sc.name}`;
      editBtn.setAttribute("aria-label", `Edit ${sc.name}`);
      editBtn.textContent = "✎";
      editBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openShortcutModal(sc);
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "shortcut-action-btn delete";
      deleteBtn.title = `Remove ${sc.name}`;
      deleteBtn.setAttribute("aria-label", `Remove ${sc.name}`);
      deleteBtn.textContent = "×";
      deleteBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        state.shortcuts = state.shortcuts.filter((item) => item.id !== sc.id);
        renderShortcuts();
        await persistState(state);
      });

      // Drag-and-drop reordering handlers
      card.addEventListener("dragstart", (e) => {
        draggingShortcutId = sc.id;
        isDraggingShortcut = true;
        card.classList.add("dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", sc.id);
        }
      });

      card.addEventListener("dragover", (e) => {
        if (!draggingShortcutId || draggingShortcutId === sc.id) return;
        e.preventDefault();
        card.classList.add("drag-over");
      });

      card.addEventListener("dragleave", () => {
        card.classList.remove("drag-over");
      });

      card.addEventListener("drop", async (e) => {
        e.preventDefault();
        card.classList.remove("drag-over");
        if (!draggingShortcutId || draggingShortcutId === sc.id) return;
        state.shortcuts = Core.reorderShortcuts(state.shortcuts, draggingShortcutId, sc.id);
        draggingShortcutId = null;
        renderShortcuts();
        await persistState(state);
      });

      card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
        document.querySelectorAll(".shortcut-card.drag-over").forEach((el) => el.classList.remove("drag-over"));
        draggingShortcutId = null;
        setTimeout(() => {
          isDraggingShortcut = false;
        }, 50);
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      card.appendChild(link);
      card.appendChild(actions);
      shortcutsContainer.appendChild(card);
    });

    const addCard = document.createElement("div");
    addCard.className = "shortcut-card";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.id = "add-shortcut-btn";
    addBtn.className = "shortcut shortcut-add";
    addBtn.setAttribute("aria-label", "Add custom shortcut");

    const addCircle = document.createElement("div");
    addCircle.className = "icon-circle";
    addCircle.textContent = "+";

    const addLabel = document.createElement("span");
    addLabel.className = "shortcut-label";
    addLabel.textContent = "Add";

    addBtn.appendChild(addCircle);
    addBtn.appendChild(addLabel);
    addBtn.addEventListener("click", () => openShortcutModal(null));

    addCard.appendChild(addBtn);
    shortcutsContainer.appendChild(addCard);
  }

  // ---------- Modular Dock & Custom Widgets ----------
  function getDockElement(slotName) {
    if (slotName === "top-right") return dockTopRight;
    if (slotName === "bottom") return dockBottom;
    return dockTopLeft;
  }

  function createCustomCountdownPill(widget) {
    const info = Core.computeCountdownInfo(widget.targetDate);
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "pill-btn";
    pill.title = `${widget.title} (${widget.targetDate})`;

    const titleSpan = document.createElement("span");
    titleSpan.textContent = `${widget.title} · ${info.label}`;
    pill.appendChild(titleSpan);
    return pill;
  }

  function createCustomCounterPill(widget) {
    const wrap = document.createElement("div");
    wrap.className = "counter-pill";

    const label = document.createElement("span");
    label.textContent = widget.title;

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "counter-step-btn";
    decBtn.setAttribute("aria-label", `Decrease ${widget.title}`);
    decBtn.textContent = "-";
    decBtn.addEventListener("click", async () => {
      widget.count = (Number(widget.count) || 0) - (Number(widget.step) || 1);
      renderDocks();
      await persistState(state);
    });

    const countEl = document.createElement("strong");
    countEl.textContent = String(widget.count);

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "counter-step-btn";
    incBtn.setAttribute("aria-label", `Increase ${widget.title}`);
    incBtn.textContent = "+";
    incBtn.addEventListener("click", async () => {
      widget.count = (Number(widget.count) || 0) + (Number(widget.step) || 1);
      renderDocks();
      await persistState(state);
    });

    wrap.appendChild(label);
    wrap.appendChild(decBtn);
    wrap.appendChild(countEl);
    wrap.appendChild(incBtn);
    return wrap;
  }

  function createCustomEmbedWidget(widget) {
    // Refinement #2: Top-left/top-right embeds render as compact pills opening #embed-panel popover;
    // only bottom-docked embeds render inline expanded frames.
    if (widget.dock === "bottom") {
      const card = document.createElement("div");
      card.className = "bottom-embed-card";

      const bar = document.createElement("div");
      bar.className = "embed-card-bar";

      const title = document.createElement("span");
      title.textContent = widget.title;

      const openLink = document.createElement("a");
      openLink.href = Core.isSafeHttpUrl(widget.url) ? widget.url : "https://www.google.com";
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.textContent = "Open ↗";

      bar.appendChild(title);
      bar.appendChild(openLink);

      const iframe = document.createElement("iframe");
      iframe.className = "embed-frame";
      iframe.style.height = `${widget.height || 220}px`;
      iframe.setAttribute("sandbox", "allow-scripts allow-forms allow-popups");
      iframe.setAttribute("referrerpolicy", "no-referrer");
      iframe.setAttribute("title", widget.title);
      iframe.src = Core.isSafeHttpUrl(widget.url) ? widget.url : "about:blank";

      card.appendChild(bar);
      card.appendChild(iframe);
      return card;
    }

    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "pill-btn";
    pill.dataset.embedPill = widget.id;
    if (!embedPanel.hidden && activeEmbedWidgetId === widget.id) {
      pill.classList.add("active");
    }
    pill.textContent = widget.title;
    pill.addEventListener("click", () => openEmbedPopover(widget, pill));
    return pill;
  }

  function renderDocks() {
    // Park built-in pills temporarily before reassigning to active slots
    widgetParking.appendChild(focusToggleBtn);
    widgetParking.appendChild(scratchpadToggleBtn);
    widgetParking.appendChild(weatherPill);

    dockTopLeft.textContent = "";
    dockTopRight.textContent = "";
    dockBottom.textContent = "";

    const w = state.widgets;
    if (w.focus.enabled) {
      getDockElement(w.focus.dock).appendChild(focusToggleBtn);
    }
    if (w.scratchpad.enabled) {
      getDockElement(w.scratchpad.dock).appendChild(scratchpadToggleBtn);
    }
    if (w.weather.enabled) {
      getDockElement(w.weather.dock).appendChild(weatherPill);
    }

    state.customWidgets.forEach((cw) => {
      const slot = getDockElement(cw.dock);
      if (cw.type === "countdown") {
        slot.appendChild(createCustomCountdownPill(cw));
      } else if (cw.type === "counter") {
        slot.appendChild(createCustomCounterPill(cw));
      } else if (cw.type === "embed") {
        slot.appendChild(createCustomEmbedWidget(cw));
      }
    });

    dockBottom.hidden = dockBottom.children.length === 0;
  }

  // ---------- Weather (Open-Meteo + Privacy-Rounded BigDataCloud Reverse-Geocoding) ----------
  function createWeatherSvg(iconKey) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const add = (tag, attrs) => {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      svg.appendChild(el);
    };

    if (iconKey === "sun") {
      add("circle", { cx: "12", cy: "12", r: "4" });
      add("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" });
    } else if (iconKey === "rain") {
      add("path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" });
      add("path", { d: "M16 14v6M8 14v6M12 16v6" });
    } else if (iconKey === "snow") {
      add("path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" });
      add("path", { d: "M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01" });
    } else if (iconKey === "storm") {
      add("path", { d: "M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973" });
      add("path", { d: "m13 12-3 5h4l-3 5" });
    } else if (iconKey === "fog") {
      add("path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" });
      add("path", { d: "M6 19h12M8 22h8" });
    } else {
      add("path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" });
    }
    return svg;
  }

  function renderWeatherPillAndPopover() {
    const cache = state.weather.cache;
    weatherIconEl.textContent = "";

    if (cache && typeof cache.tempC === "number") {
      const mapped = Core.mapWmoCodeToWeather(cache.weatherCode);
      weatherIconEl.appendChild(createWeatherSvg(mapped.icon));
      const tempText = Core.formatTemperature(cache.tempC, state.weather.unit);
      const cityLabel = cache.cityName || "Local";
      weatherTextEl.textContent = `${tempText} · ${cityLabel}`;

      const details = Core.formatWeatherDetails(cache, state.weather.unit);
      weatherPanelTitle.textContent = `Weather · ${cityLabel}`;
      weatherHeroTemp.textContent = tempText;
      weatherHeroCondition.textContent = details.condition;
      weatherStatFeels.textContent = details.feelsLike;
      weatherStatHiLow.textContent = details.highLow;
      weatherStatHumidity.textContent = details.humidity;
      weatherStatWind.textContent = details.wind;
    } else {
      weatherIconEl.appendChild(createWeatherSvg("partly-cloudy"));
      weatherTextEl.textContent = "Set weather";
      weatherPanelTitle.textContent = "Weather";
      weatherHeroTemp.textContent = "--";
      weatherHeroCondition.textContent = "No location selected";
      weatherStatFeels.textContent = "--";
      weatherStatHiLow.textContent = "-- / --";
      weatherStatHumidity.textContent = "--";
      weatherStatWind.textContent = "--";
    }

    document.querySelectorAll("[data-weather-unit]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.weatherUnit === state.weather.unit);
    });
  }

  async function reverseGeocodeCity(lat, lon) {
    const rounded = Core.roundCoords(lat, lon);
    if (Core.shouldReuseCachedCity(state.weather.cache, rounded.latitude, rounded.longitude)) {
      return state.weather.cache.cityName;
    }

    try {
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(rounded.latitude)}&longitude=${encodeURIComponent(rounded.longitude)}&localityLanguage=en`
      );
      if (!res.ok) return "Local";
      const data = await res.json();
      return data.city || data.locality || data.principalSubdivision || "Local";
    } catch {
      return "Local";
    }
  }

  async function fetchWeatherByCoords(lat, lon, explicitCityName = null) {
    const rounded = Core.roundCoords(lat, lon);
    const cityName = explicitCityName || (await reverseGeocodeCity(rounded.latitude, rounded.longitude));

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(rounded.latitude)}` +
      `&longitude=${encodeURIComponent(rounded.longitude)}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code` +
      `&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Weather API error (${res.status})`);
    const data = await res.json();
    const current = data && data.current;
    if (!current || typeof current.temperature_2m !== "number") {
      throw new Error("Incomplete weather payload");
    }

    const daily = data.daily || {};
    state.weather.cache = {
      tempC: current.temperature_2m,
      feelsLikeC: typeof current.apparent_temperature === "number" ? current.apparent_temperature : null,
      humidity: typeof current.relative_humidity_2m === "number" ? current.relative_humidity_2m : null,
      windKmh: typeof current.wind_speed_10m === "number" ? current.wind_speed_10m : null,
      tempMaxC: Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max[0] : null,
      tempMinC: Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min[0] : null,
      weatherCode: current.weather_code,
      cityName: cityName || "Local",
      latitude: rounded.latitude,
      longitude: rounded.longitude,
      fetchedAt: Date.now()
    };

    renderWeatherPillAndPopover();
    await persistState(state);
    weatherStatusNote.textContent = `Updated for ${state.weather.cache.cityName}.`;
    weatherStatusNote.classList.remove("error");
  }

  function requestGeolocationWeather(forceRefresh = false) {
    if (!navigator.geolocation) {
      weatherStatusNote.textContent = "Geolocation unavailable; search a city above.";
      return;
    }
    if (!forceRefresh && Core.isWeatherCacheFresh(state.weather.cache)) {
      return;
    }

    weatherStatusNote.textContent = "Detecting location...";
    weatherStatusNote.classList.remove("error");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude, null);
        } catch {
          weatherStatusNote.textContent = "Unable to refresh weather. Using cached data if available.";
          weatherStatusNote.classList.add("error");
        }
      },
      () => {
        weatherStatusNote.textContent = "Location permission denied. Search a city manually above.";
      },
      { timeout: 8000, maximumAge: 15 * 60 * 1000 }
    );
  }

  async function initWeather(forceRefresh = false) {
    renderWeatherPillAndPopover();
    if (!forceRefresh && Core.isWeatherCacheFresh(state.weather.cache)) {
      return;
    }
    if (state.weather.manualCity) {
      try {
        await fetchWeatherByCoords(
          state.weather.manualCity.latitude,
          state.weather.manualCity.longitude,
          state.weather.manualCity.name
        );
        return;
      } catch {
        // Keep cached weather on offline errors
      }
    } else if (state.weather.cache && typeof state.weather.cache.latitude === "number") {
      try {
        await fetchWeatherByCoords(
          state.weather.cache.latitude,
          state.weather.cache.longitude,
          null
        );
        return;
      } catch {
        // Keep cached weather on offline errors
      }
    } else {
      requestGeolocationWeather(forceRefresh);
    }
  }

  // ---------- Offline Web Audio Soundscapes & Visibility-Gated Chime ----------
  const audioEngine = (function createAudioEngine() {
    let ctx = null;
    let masterGain = null;
    let stopCurrent = null;
    let activeMode = "none";

    function ensureContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.connect(ctx.destination);
      }
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function stopSoundscape() {
      if (stopCurrent) {
        try {
          stopCurrent();
        } catch {
          // Ignore teardown errors
        }
        stopCurrent = null;
      }
      activeMode = "none";
    }

    function createNoiseBuffer(audioCtx, brown = false) {
      const bufferSize = audioCtx.sampleRate * 2;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (brown) {
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 3.2;
        } else {
          data[i] = white * 0.45;
        }
      }
      return buffer;
    }

    function sync(mode, volume) {
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), ctx.currentTime, 0.06);
      }
      if (mode === activeMode) return;
      stopSoundscape();
      if (!mode || mode === "none") return;

      const audioCtx = ensureContext();
      if (!audioCtx || !masterGain) return;
      masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), audioCtx.currentTime);
      activeMode = mode;

      if (mode === "rain" || mode === "brown") {
        const src = audioCtx.createBufferSource();
        src.buffer = createNoiseBuffer(audioCtx, mode === "brown");
        src.loop = true;

        const filter = audioCtx.createBiquadFilter();
        filter.type = mode === "rain" ? "bandpass" : "lowpass";
        filter.frequency.value = mode === "rain" ? 1100 : 320;
        filter.Q.value = mode === "rain" ? 0.6 : 0.7;

        src.connect(filter);
        filter.connect(masterGain);
        src.start();
        stopCurrent = () => {
          src.stop();
          src.disconnect();
          filter.disconnect();
        };
      } else if (mode === "drone") {
        const filter = audioCtx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 260;
        filter.connect(masterGain);

        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        osc1.type = "sine";
        osc2.type = "triangle";
        osc1.frequency.value = 110;
        osc2.frequency.value = 164.81;

        const gain2 = audioCtx.createGain();
        gain2.gain.value = 0.25;

        osc1.connect(filter);
        osc2.connect(gain2);
        gain2.connect(filter);

        osc1.start();
        osc2.start();
        stopCurrent = () => {
          osc1.stop();
          osc2.stop();
          osc1.disconnect();
          osc2.disconnect();
          gain2.disconnect();
          filter.disconnect();
        };
      }
    }

    function playChime() {
      if (document.visibilityState !== "visible") return;
      try {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        [523.25, 659.25].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.16);
          gain.gain.setValueAtTime(0.001, now + idx * 0.16);
          gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.55);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.16);
          osc.stop(now + idx * 0.16 + 0.6);
        });
      } catch {
        // Ignore if audio is blocked
      }
    }

    return { sync, playChime };
  })();

  function renderFocusTimer() {
    const f = state.focus;
    const rem = Core.computeRemainingSeconds(f);
    const formatted = Core.formatTimerClock(rem);

    focusTimeDisplay.textContent = formatted;
    focusStartBtn.textContent = f.running ? "Pause" : "Start";
    focusStatusText.textContent = f.running
      ? f.mode === "focus"
        ? "Focusing..."
        : "On break..."
      : rem === 0
        ? "Completed!"
        : "Ready";

    focusPillLabel.textContent = f.running ? `${f.mode === "focus" ? "Focus" : "Break"} · ${formatted}` : "Focus";
    focusCompletedNote.textContent = `Completed sessions: ${f.completedCount}`;

    if (document.activeElement !== focusCustomMins) {
      focusCustomMins.value = String(f.focusMinutes);
    }
    if (document.activeElement !== breakCustomMins) {
      breakCustomMins.value = String(f.breakMinutes);
    }

    document.querySelectorAll("[data-focus-mode]").forEach((btn) => {
      const mode = btn.dataset.focusMode;
      btn.classList.toggle("active", mode === f.mode);
      btn.textContent = mode === "focus" ? `Focus (${f.focusMinutes}m)` : `Break (${f.breakMinutes}m)`;
    });

    document.querySelectorAll("[data-soundscape]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.soundscape === f.soundscape);
    });
    const volPct = Math.round((f.soundVolume || 0.35) * 100);
    soundscapeVolumeSlider.value = String(volPct);
    soundscapeVolumeVal.textContent = String(volPct);
    syncRangeSliderFill(soundscapeVolumeSlider);
  }

  async function handleFocusCompletion() {
    const wasFocus = state.focus.mode === "focus";
    state.focus.running = false;
    state.focus.endTimestamp = null;
    if (wasFocus) {
      state.focus.completedCount += 1;
    }
    state.focus.mode = wasFocus ? "break" : "focus";
    state.focus.remainingSec = (state.focus.mode === "focus" ? state.focus.focusMinutes : state.focus.breakMinutes) * 60;

    focusToggleBtn.classList.add("pulse");
    setTimeout(() => focusToggleBtn.classList.remove("pulse"), 3000);
    audioEngine.playChime();
    renderFocusTimer();
    await persistState(state);
  }

  // ---------- Scratchpad ----------
  function renderScratchpad() {
    taskList.textContent = "";
    state.scratchpad.tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item${task.done ? " done" : ""}`;

      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(task.done);
      checkbox.addEventListener("change", async () => {
        task.done = checkbox.checked;
        renderScratchpad();
        await persistState(state);
      });

      const span = document.createElement("span");
      span.textContent = task.text;

      label.appendChild(checkbox);
      label.appendChild(span);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "task-del";
      delBtn.setAttribute("aria-label", `Delete ${task.text}`);
      delBtn.textContent = "×";
      delBtn.addEventListener("click", async () => {
        state.scratchpad.tasks = state.scratchpad.tasks.filter((t) => t.id !== task.id);
        renderScratchpad();
        await persistState(state);
      });

      li.appendChild(label);
      li.appendChild(delBtn);
      taskList.appendChild(li);
    });

    if (document.activeElement !== scratchpadNotes) {
      scratchpadNotes.value = state.scratchpad.notes || "";
    }
  }

  // ---------- Customize Panel Widget Manager & Controls ----------
  function renderWidgetManagers() {
    builtinWidgetsList.textContent = "";
    const builtins = [
      { key: "weather", label: "Live Weather Pill" },
      { key: "focus", label: "Focus & Soundscapes" },
      { key: "scratchpad", label: "Scratchpad & Tasks" }
    ];

    builtins.forEach(({ key, label }) => {
      const cfg = state.widgets[key];
      const row = document.createElement("div");
      row.className = "widget-row";

      const title = document.createElement("span");
      title.textContent = label;
      title.style.flex = "1";

      const dockSelect = document.createElement("select");
      dockSelect.className = "control-select";
      dockSelect.setAttribute("aria-label", `${label} dock slot`);
      Core.DOCK_SLOTS.forEach((slot) => {
        const opt = document.createElement("option");
        opt.value = slot;
        opt.textContent = slot === "top-left" ? "Top-Left" : slot === "top-right" ? "Top-Right" : "Bottom";
        opt.selected = cfg.dock === slot;
        dockSelect.appendChild(opt);
      });
      dockSelect.addEventListener("change", async () => {
        state.widgets[key].dock = dockSelect.value;
        renderDocks();
        await persistState(state);
      });

      const toggle = document.createElement("input");
      toggle.type = "checkbox";
      toggle.className = "toggle";
      toggle.checked = cfg.enabled;
      toggle.setAttribute("aria-label", `Toggle ${label}`);
      toggle.addEventListener("change", async () => {
        state.widgets[key].enabled = toggle.checked;
        renderDocks();
        await persistState(state);
      });

      row.appendChild(title);
      row.appendChild(dockSelect);
      row.appendChild(toggle);
      builtinWidgetsList.appendChild(row);
    });

    customWidgetsList.textContent = "";
    state.customWidgets.forEach((cw) => {
      const row = document.createElement("div");
      row.className = "widget-row";

      const title = document.createElement("span");
      title.textContent = `${cw.title} (${cw.type})`;
      title.style.flex = "1";
      title.style.overflow = "hidden";
      title.style.textOverflow = "ellipsis";
      title.style.whiteSpace = "nowrap";

      const dockSelect = document.createElement("select");
      dockSelect.className = "control-select";
      dockSelect.setAttribute("aria-label", `${cw.title} dock slot`);
      Core.DOCK_SLOTS.forEach((slot) => {
        const opt = document.createElement("option");
        opt.value = slot;
        opt.textContent = slot === "top-left" ? "Top-Left" : slot === "top-right" ? "Top-Right" : "Bottom";
        opt.selected = cw.dock === slot;
        dockSelect.appendChild(opt);
      });
      dockSelect.addEventListener("change", async () => {
        cw.dock = dockSelect.value;
        renderDocks();
        await persistState(state);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "task-del";
      delBtn.setAttribute("aria-label", `Remove ${cw.title}`);
      delBtn.textContent = "×";
      delBtn.addEventListener("click", async () => {
        state.customWidgets = state.customWidgets.filter((item) => item.id !== cw.id);
        renderDocks();
        renderWidgetManagers();
        await persistState(state);
      });

      row.appendChild(title);
      row.appendChild(dockSelect);
      row.appendChild(delBtn);
      customWidgetsList.appendChild(row);
    });
  }

  function syncCustomizeInputs() {
    document.body.classList.toggle("stealth-mode", Boolean(state.stealthMode));
    stealthModeToggle.checked = Boolean(state.stealthMode);

    cursorEffectToggle.checked = Boolean(state.cursorEffect.enabled);
    cursorOpacitySlider.value = String(state.cursorEffect.opacity);
    cursorOpacityValue.textContent = String(state.cursorEffect.opacity);
    syncRangeSliderFill(cursorOpacitySlider);
    applyAdaptiveTheme();

    greetingEnabledToggle.checked = state.greeting.enabled !== false;
    if (document.activeElement !== greetingNameInput) {
      greetingNameInput.value = state.greeting.name || "";
    }
    if (document.activeElement !== greetingCustomInput) {
      greetingCustomInput.value = state.greeting.customText || "";
    }

    intentionEnabledToggle.checked = Boolean(state.intention.enabled);
    if (document.activeElement !== intentionTextInput) {
      intentionTextInput.value = state.intention.text || "";
    }

    clock24hToggle.checked = Boolean(state.clock.use24Hour);
    clockColonToggle.checked = Boolean(state.clock.showColon);
    clockSecondsToggle.checked = Boolean(state.clock.showSeconds);

    document.querySelectorAll("[data-clock-font]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.clockFont === state.clock.font);
    });

    const activeColor = Core.sanitizeHexColor(state.clock.textColor);
    let matchedSwatch = false;
    document.querySelectorAll("[data-clock-color]").forEach((btn) => {
      const targetColor = btn.dataset.clockColor || "";
      const isMatch = targetColor === activeColor;
      btn.classList.toggle("active", isMatch);
      if (isMatch) matchedSwatch = true;
    });

    if (activeColor) {
      pickerHsv = Core.hexToHsv(activeColor);
    }
    if (clockColorCustomBtn && clockColorCustomDot) {
      const showCustomDot = Boolean(activeColor) && !matchedSwatch;
      clockColorCustomDot.hidden = !showCustomDot;
      if (showCustomDot) {
        clockColorCustomDot.style.backgroundColor = activeColor;
      }
      const isPopoverOpen = Boolean(clockColorPopover && !clockColorPopover.hidden);
      clockColorCustomBtn.classList.toggle("active", showCustomDot || isPopoverOpen);
    }
    renderGlassColorPickerUI();
  }

  function renderGlassColorPickerUI() {
    if (!clockColorPopover || !colorSvField || !colorSvThumb || !colorHueTrack || !colorHueThumb) return;
    const pureHueHex = Core.hsvToHex(pickerHsv.h, 1, 1);
    const computedHex = Core.hsvToHex(pickerHsv.h, pickerHsv.s, pickerHsv.v);
    const activeHex = Core.sanitizeHexColor(state.clock.textColor) || computedHex;
    colorSvField.style.backgroundColor = pureHueHex;
    colorSvThumb.style.left = `${Math.min(100, Math.max(0, pickerHsv.s * 100))}%`;
    colorSvThumb.style.top = `${Math.min(100, Math.max(0, (1 - pickerHsv.v) * 100))}%`;
    colorHueThumb.style.left = `${Math.min(100, Math.max(0, (pickerHsv.h / 360) * 100))}%`;
    colorHueTrack.setAttribute("aria-valuenow", String(Math.round(pickerHsv.h)));
    if (colorPreviewDot) {
      colorPreviewDot.style.backgroundColor = activeHex;
    }
    if (colorHexInput && document.activeElement !== colorHexInput) {
      colorHexInput.value = activeHex;
    }
  }

  // ---------- Search Engine Switcher & Autocomplete ----------
  function renderSearchEngineUI() {
    const engine = Core.SEARCH_ENGINES[state.searchEngine] || Core.SEARCH_ENGINES.google;
    engineChipLabel.textContent = engine.shortLabel;
    searchInput.placeholder = engine.placeholder;

    engineMenu.textContent = "";
    Object.values(Core.SEARCH_ENGINES).forEach((eng) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `engine-option${eng.id === engine.id ? " active" : ""}`;
      btn.setAttribute("role", "option");

      const nameSpan = document.createElement("span");
      nameSpan.textContent = eng.name;
      const badge = document.createElement("span");
      badge.textContent = eng.shortLabel;
      badge.style.opacity = "0.6";
      badge.style.fontSize = "0.72rem";

      btn.appendChild(nameSpan);
      btn.appendChild(badge);
      btn.addEventListener("click", async () => {
        state.searchEngine = eng.id;
        engineMenu.hidden = true;
        engineBtn.setAttribute("aria-expanded", "false");
        renderSearchEngineUI();
        searchInput.focus();
        await persistState(state);
      });
      engineMenu.appendChild(btn);
    });
  }

  function hideSuggestions() {
    suggestionsList.classList.remove("visible");
    searchBox.classList.remove("open");
    activeSuggestionIndex = -1;
  }

  function renderSuggestions(items) {
    currentSuggestions = items;
    suggestionsList.textContent = "";
    activeSuggestionIndex = -1;

    if (!items.length) {
      hideSuggestions();
      return;
    }

    items.forEach((text) => {
      const li = document.createElement("li");
      li.setAttribute("role", "option");

      const mag = document.createElement("span");
      mag.className = "mag";
      mag.setAttribute("aria-hidden", "true");
      mag.textContent = "⌕";

      const label = document.createElement("span");
      label.textContent = text;

      li.appendChild(mag);
      li.appendChild(label);

      li.addEventListener("mousedown", (e) => {
        e.preventDefault();
        window.location.href = Core.buildSearchUrl(state.searchEngine, text);
      });
      suggestionsList.appendChild(li);
    });

    suggestionsList.classList.add("visible");
    searchBox.classList.add("open");
  }

  function renderAll() {
    renderBackground();
    renderClockAndGreeting();
    renderSearchEngineUI();
    renderShortcuts();
    renderDocks();
    renderWeatherPillAndPopover();
    renderFocusTimer();
    renderScratchpad();
    renderWidgetManagers();
    syncCustomizeInputs();
    particleEngine.sync();
  }

  // ---------- Search Events ----------
  engineBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const nextHidden = !engineMenu.hidden;
    engineMenu.hidden = nextHidden;
    engineBtn.setAttribute("aria-expanded", String(!nextHidden));
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const action = Core.classifyOmniboxInput(searchInput.value);
    if (action.type === "empty") return;
    if (action.type === "url") {
      window.location.href = action.url;
      return;
    }
    window.location.href = Core.buildSearchUrl(state.searchEngine, action.query);
  });

  searchInput.addEventListener("input", async () => {
    const query = searchInput.value.trim();
    if (!query) {
      hideSuggestions();
      return;
    }

    if (suggestionAbortController) {
      suggestionAbortController.abort();
    }
    suggestionAbortController = new AbortController();

    try {
      const res = await fetch(
        `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(query)}`,
        { signal: suggestionAbortController.signal }
      );
      const data = await res.json();
      const results = (Array.isArray(data[1]) ? data[1] : []).slice(0, 7);
      renderSuggestions(results);
    } catch {
      hideSuggestions();
    }
  });

  searchInput.addEventListener("keydown", (e) => {
    const items = suggestionsList.querySelectorAll("li");
    if (!items.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeSuggestionIndex = (activeSuggestionIndex + 1) % items.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeSuggestionIndex = (activeSuggestionIndex - 1 + items.length) % items.length;
    } else if (e.key === "Escape") {
      hideSuggestions();
      return;
    } else {
      return;
    }

    items.forEach((li, idx) => li.classList.toggle("active", idx === activeSuggestionIndex));
    searchInput.value = currentSuggestions[activeSuggestionIndex];
  });

  searchInput.addEventListener("blur", hideSuggestions);

  // ---------- Panel Triggers & Outside Click ----------
  focusToggleBtn.addEventListener("click", () => togglePanel(focusPanel, focusToggleBtn, state.widgets.focus.dock));
  scratchpadToggleBtn.addEventListener("click", () => togglePanel(scratchpadPanel, scratchpadToggleBtn, state.widgets.scratchpad.dock));
  weatherPill.addEventListener("click", () => togglePanel(weatherPanel, weatherPill, state.widgets.weather.dock));
  customizeToggleBtn.addEventListener("click", () => togglePanel(customizePanel, customizeToggleBtn, "top-right"));

  weatherRefreshBtn.addEventListener("click", () => initWeather(true));
  weatherOpenSettingsBtn.addEventListener("click", () => {
    togglePanel(customizePanel, customizeToggleBtn, "top-right");
    document.getElementById("weather-settings-section").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  document.querySelectorAll("[data-close-panel]").forEach((btn) => {
    btn.addEventListener("click", closeAllPanels);
  });

  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    if (!document.contains(e.target)) return;

    if (!engineMenu.hidden && !e.target.closest("#engine-btn, #engine-menu")) {
      engineMenu.hidden = true;
      engineBtn.setAttribute("aria-expanded", "false");
    }

    if (focusPanel.hidden && scratchpadPanel.hidden && customizePanel.hidden && weatherPanel.hidden && embedPanel.hidden) {
      return;
    }
    if (e.target.closest(".floating-panel, .top-bar, .modal-backdrop")) return;
    closeAllPanels();
  });

  // ---------- Focus & Soundscapes Events ----------
  document.querySelectorAll("[data-focus-mode]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const mode = btn.dataset.focusMode;
      state.focus.mode = mode;
      state.focus.running = false;
      state.focus.endTimestamp = null;
      state.focus.remainingSec = (mode === "focus" ? state.focus.focusMinutes : state.focus.breakMinutes) * 60;
      renderFocusTimer();
      await persistState(state);
    });
  });

  focusStartBtn.addEventListener("click", async () => {
    if (state.focus.running) {
      state.focus.remainingSec = Core.computeRemainingSeconds(state.focus);
      state.focus.running = false;
      state.focus.endTimestamp = null;
    } else {
      const currentRem = Core.computeRemainingSeconds(state.focus) ||
        (state.focus.mode === "focus" ? state.focus.focusMinutes : state.focus.breakMinutes) * 60;
      state.focus.remainingSec = currentRem;
      state.focus.running = true;
      state.focus.endTimestamp = Date.now() + currentRem * 1000;
    }
    renderFocusTimer();
    await persistState(state);
  });

  focusResetBtn.addEventListener("click", async () => {
    state.focus.running = false;
    state.focus.endTimestamp = null;
    state.focus.remainingSec =
      (state.focus.mode === "focus" ? state.focus.focusMinutes : state.focus.breakMinutes) * 60;
    renderFocusTimer();
    await persistState(state);
  });

  document.querySelectorAll("[data-soundscape]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.focus.soundscape = btn.dataset.soundscape;
      audioEngine.sync(state.focus.soundscape, state.focus.soundVolume);
      renderFocusTimer();
      await persistState(state);
    });
  });

  soundscapeVolumeSlider.addEventListener("input", () => {
    const vol = Number(soundscapeVolumeSlider.value) / 100;
    state.focus.soundVolume = vol;
    soundscapeVolumeVal.textContent = String(soundscapeVolumeSlider.value);
    syncRangeSliderFill(soundscapeVolumeSlider);
    audioEngine.sync(state.focus.soundscape, vol);
    scheduleDebouncedPersist(120);
  });
  soundscapeVolumeSlider.addEventListener("change", () => persistState(state));

  async function applyCustomFocusDurations() {
    state.focus.focusMinutes = Math.min(180, Math.max(1, Number(focusCustomMins.value) || 25));
    state.focus.breakMinutes = Math.min(60, Math.max(1, Number(breakCustomMins.value) || 5));
    if (!state.focus.running) {
      state.focus.remainingSec =
        (state.focus.mode === "focus" ? state.focus.focusMinutes : state.focus.breakMinutes) * 60;
    }
    renderFocusTimer();
    await persistState(state);
  }

  focusCustomMins.addEventListener("change", applyCustomFocusDurations);
  breakCustomMins.addEventListener("change", applyCustomFocusDurations);

  // ---------- Scratchpad Events ----------
  taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    state.scratchpad.tasks.push({
      id: `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      text,
      done: false
    });
    taskInput.value = "";
    renderScratchpad();
    await persistState(state);
  });

  scratchpadNotes.addEventListener("input", () => {
    state.scratchpad.notes = scratchpadNotes.value;
    hasPendingSave = true;
    clearTimeout(notesSaveTimer);
    notesSaveTimer = setTimeout(() => {
      flushPendingPersist();
    }, 150);
  });

  // ---------- Customize & Upload Dropzone Events ----------
  document.querySelectorAll("[data-bg-mode]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.background.mode = btn.dataset.bgMode;
      bgStatusNote.textContent = "";
      bgStatusNote.classList.remove("error");
      renderBackground();
      await persistState(state);
    });
  });

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.background.mode = "preset";
      state.background.preset = btn.dataset.preset;
      renderBackground();
      await persistState(state);
    });
  });

  applyBgUrlBtn.addEventListener("click", async () => {
    const normalized = Core.normalizeUrl(bgImageUrlInput.value);
    if (!normalized) {
      bgStatusNote.textContent = "Enter a valid http:// or https:// image URL.";
      bgStatusNote.classList.add("error");
      return;
    }
    state.background.mode = "url";
    state.background.imageUrl = normalized;
    bgStatusNote.textContent = "Custom image URL applied.";
    bgStatusNote.classList.remove("error");
    renderBackground();
    await persistState(state);
  });

  bgUploadInput.addEventListener("change", () => {
    const file = bgUploadInput.files && bgUploadInput.files[0];
    processUploadedImageFile(file);
  });

  bgUploadDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    bgUploadDropzone.classList.add("drag-over");
  });
  bgUploadDropzone.addEventListener("dragleave", () => {
    bgUploadDropzone.classList.remove("drag-over");
  });
  bgUploadDropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    bgUploadDropzone.classList.remove("drag-over");
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    processUploadedImageFile(file);
  });

  bgDimSlider.addEventListener("input", () => {
    state.background.dim = Number(bgDimSlider.value);
    renderBackground();
    scheduleDebouncedPersist(120);
  });
  bgDimSlider.addEventListener("change", () => persistState(state));

  bgBlurSlider.addEventListener("input", () => {
    state.background.blur = Number(bgBlurSlider.value);
    renderBackground();
    scheduleDebouncedPersist(120);
  });
  bgBlurSlider.addEventListener("change", () => persistState(state));

  resetOledBtn.addEventListener("click", async () => {
    state.background.mode = "oled";
    bgStatusNote.textContent = "Reset to default solid background.";
    bgStatusNote.classList.remove("error");
    renderBackground();
    await persistState(state);
  });

  // Appearance (Theme Mode) Events
  document.querySelectorAll("[data-theme-mode]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.themeMode = btn.dataset.themeMode;
      applyAdaptiveTheme();
      await persistState(state);
    });
  });

  if (osColorSchemeQuery && typeof osColorSchemeQuery.addEventListener === "function") {
    osColorSchemeQuery.addEventListener("change", () => {
      if (state.themeMode === "auto") {
        applyAdaptiveTheme();
      }
    });
  }

  // Neon Cursor Effect Events
  cursorEffectToggle.addEventListener("change", async () => {
    state.cursorEffect.enabled = cursorEffectToggle.checked;
    particleEngine.sync();
    await persistState(state);
  });

  cursorOpacitySlider.addEventListener("input", () => {
    state.cursorEffect.opacity = Number(cursorOpacitySlider.value);
    cursorOpacityValue.textContent = String(state.cursorEffect.opacity);
    syncRangeSliderFill(cursorOpacitySlider);
    particleEngine.sync();
    scheduleDebouncedPersist(120);
  });
  cursorOpacitySlider.addEventListener("change", () => persistState(state));

  // Greeting, Intention, Clock & Stealth Events
  greetingEnabledToggle.addEventListener("change", async () => {
    state.greeting.enabled = greetingEnabledToggle.checked;
    renderClockAndGreeting();
    await persistState(state);
  });

  greetingNameInput.addEventListener("input", async () => {
    state.greeting.name = greetingNameInput.value;
    renderClockAndGreeting();
    await persistState(state);
  });

  greetingCustomInput.addEventListener("input", async () => {
    state.greeting.customText = greetingCustomInput.value;
    renderClockAndGreeting();
    await persistState(state);
  });

  intentionEnabledToggle.addEventListener("change", async () => {
    state.intention.enabled = intentionEnabledToggle.checked;
    renderClockAndGreeting();
    await persistState(state);
  });

  intentionTextInput.addEventListener("input", async () => {
    state.intention.text = intentionTextInput.value;
    renderClockAndGreeting();
    await persistState(state);
  });

  clock24hToggle.addEventListener("change", async () => {
    state.clock.use24Hour = clock24hToggle.checked;
    renderClockAndGreeting();
    await persistState(state);
  });

  clockColonToggle.addEventListener("change", async () => {
    state.clock.showColon = clockColonToggle.checked;
    renderClockAndGreeting();
    await persistState(state);
  });

  clockSecondsToggle.addEventListener("change", async () => {
    state.clock.showSeconds = clockSecondsToggle.checked;
    renderClockAndGreeting();
    await persistState(state);
  });

  document.querySelectorAll("[data-clock-font]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.clock.font = btn.dataset.clockFont;
      renderClockAndGreeting();
      syncCustomizeInputs();
      await persistState(state);
    });
  });

  function applyPickerHsvLive() {
    const hex = Core.sanitizeHexColor(Core.hsvToHex(pickerHsv.h, pickerHsv.s, pickerHsv.v));
    state.clock.textColor = hex;
    renderClockAndGreeting();
    syncCustomizeInputs();
    scheduleDebouncedPersist(120);
  }

  document.querySelectorAll("[data-clock-color]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.clock.textColor = Core.sanitizeHexColor(btn.dataset.clockColor || "");
      if (state.clock.textColor) {
        pickerHsv = Core.hexToHsv(state.clock.textColor);
      }
      renderClockAndGreeting();
      syncCustomizeInputs();
      await persistState(state);
    });
  });

  if (clockColorCustomBtn && clockColorPopover) {
    clockColorCustomBtn.addEventListener("click", () => {
      const nextOpen = clockColorPopover.hidden;
      clockColorPopover.hidden = !nextOpen;
      clockColorCustomBtn.setAttribute("aria-expanded", String(nextOpen));
      if (nextOpen) {
        pickerHsv = Core.hexToHsv(Core.sanitizeHexColor(state.clock.textColor) || "#00b8ff");
      }
      syncCustomizeInputs();
    });
  }

  if (colorSvField) {
    let draggingSv = false;
    const updateSvFromPointer = (clientX, clientY) => {
      const rect = colorSvField.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const sat = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const val = Math.min(1, Math.max(0, 1 - (clientY - rect.top) / rect.height));
      pickerHsv.s = Math.round(sat * 1000) / 1000;
      pickerHsv.v = Math.round(val * 1000) / 1000;
      applyPickerHsvLive();
    };
    colorSvField.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      draggingSv = true;
      colorSvField.setPointerCapture(e.pointerId);
      updateSvFromPointer(e.clientX, e.clientY);
    });
    colorSvField.addEventListener("pointermove", (e) => {
      if (!draggingSv) return;
      updateSvFromPointer(e.clientX, e.clientY);
    });
    const endSvDrag = (e) => {
      if (!draggingSv) return;
      draggingSv = false;
      if (colorSvField.hasPointerCapture(e.pointerId)) {
        colorSvField.releasePointerCapture(e.pointerId);
      }
      persistState(state);
    };
    colorSvField.addEventListener("pointerup", endSvDrag);
    colorSvField.addEventListener("pointercancel", endSvDrag);
  }

  if (colorHueTrack) {
    let draggingHue = false;
    const updateHueFromPointer = (clientX) => {
      const rect = colorHueTrack.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      pickerHsv.h = Math.round(ratio * 360);
      applyPickerHsvLive();
    };
    colorHueTrack.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      draggingHue = true;
      colorHueTrack.setPointerCapture(e.pointerId);
      updateHueFromPointer(e.clientX);
    });
    colorHueTrack.addEventListener("pointermove", (e) => {
      if (!draggingHue) return;
      updateHueFromPointer(e.clientX);
    });
    const endHueDrag = (e) => {
      if (!draggingHue) return;
      draggingHue = false;
      if (colorHueTrack.hasPointerCapture(e.pointerId)) {
        colorHueTrack.releasePointerCapture(e.pointerId);
      }
      persistState(state);
    };
    colorHueTrack.addEventListener("pointerup", endHueDrag);
    colorHueTrack.addEventListener("pointercancel", endHueDrag);
  }

  if (colorHexInput) {
    colorHexInput.addEventListener("input", () => {
      const normalized = Core.normalizeHexInput(colorHexInput.value);
      if (!normalized) return;
      pickerHsv = Core.hexToHsv(normalized);
      state.clock.textColor = normalized;
      renderClockAndGreeting();
      syncCustomizeInputs();
      scheduleDebouncedPersist(120);
    });
    colorHexInput.addEventListener("blur", () => {
      colorHexInput.value = Core.sanitizeHexColor(state.clock.textColor) || Core.hsvToHex(pickerHsv.h, pickerHsv.s, pickerHsv.v);
      flushPendingPersist();
    });
    colorHexInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const normalized = Core.normalizeHexInput(colorHexInput.value);
        if (normalized) {
          pickerHsv = Core.hexToHsv(normalized);
          state.clock.textColor = normalized;
          renderClockAndGreeting();
          syncCustomizeInputs();
          persistState(state);
        }
        colorHexInput.blur();
      }
    });
  }

  if (colorPickerDoneBtn) {
    colorPickerDoneBtn.addEventListener("click", async () => {
      closeGlassColorPicker();
      syncCustomizeInputs();
      await persistState(state);
    });
  }

  stealthModeToggle.addEventListener("change", async () => {
    state.stealthMode = stealthModeToggle.checked;
    syncCustomizeInputs();
    await persistState(state);
  });

  // Weather Settings Events
  document.querySelectorAll("[data-weather-unit]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.weather.unit = btn.dataset.weatherUnit;
      renderWeatherPillAndPopover();
      await persistState(state);
    });
  });

  weatherGeoBtn.addEventListener("click", async () => {
    state.weather.manualCity = null;
    await persistState(state);
    requestGeolocationWeather(true);
  });

  citySearchForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const query = citySearchInput.value.trim();
    if (!query) return;

    cityResultsList.textContent = "";
    weatherStatusNote.textContent = "Searching cities...";
    weatherStatusNote.classList.remove("error");

    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
      );
      const data = await res.json();
      const results = Array.isArray(data.results) ? data.results : [];
      if (!results.length) {
        weatherStatusNote.textContent = "No matching cities found.";
        return;
      }

      weatherStatusNote.textContent = "Select a city:";
      results.forEach((city) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        const parts = [city.name, city.admin1, city.country].filter(Boolean);
        btn.textContent = parts.join(", ");
        btn.addEventListener("click", async () => {
          state.weather.manualCity = {
            name: city.name,
            latitude: city.latitude,
            longitude: city.longitude
          };
          cityResultsList.textContent = "";
          citySearchInput.value = "";
          try {
            await fetchWeatherByCoords(city.latitude, city.longitude, city.name);
          } catch {
            weatherStatusNote.textContent = "Failed to load weather for that city.";
            weatherStatusNote.classList.add("error");
          }
        });
        li.appendChild(btn);
        cityResultsList.appendChild(li);
      });
    } catch {
      weatherStatusNote.textContent = "City search failed. Check your connection.";
      weatherStatusNote.classList.add("error");
    }
  });

  // JSON Export / Import & Shortcut Reset
  exportBackupBtn.addEventListener("click", async () => {
    let exportState = Core.mergeSettings(state);
    if (
      exportState.background.hasLocalWallpaper &&
      !exportState.background.localDataUrl &&
      typeof storage.loadWallpaperBlob === "function" &&
      typeof storage.blobToDataUrl === "function"
    ) {
      try {
        const blob = await storage.loadWallpaperBlob();
        const dataUrl = blob ? await storage.blobToDataUrl(blob) : "";
        if (dataUrl) {
          exportState = {
            ...exportState,
            background: { ...exportState.background, localDataUrl: dataUrl }
          };
        }
      } catch {
        // Export lightweight config cleanly if IndexedDB wallpaper read fails
      }
    }
    const json = Core.exportSettingsJson(exportState);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `black-clock-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    backupStatusNote.textContent = "Exported JSON backup.";
    backupStatusNote.classList.remove("error");
  });

  importBackupInput.addEventListener("change", async () => {
    const file = importBackupInput.files && importBackupInput.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = Core.importSettingsJson(text);
      if (imported.background.localDataUrl && typeof storage.saveWallpaper === "function") {
        await storage.saveWallpaper(imported.background.localDataUrl);
        await hydrateWallpaperFromIndexedDb();
        imported.background.hasLocalWallpaper = true;
      } else if (!imported.background.hasLocalWallpaper && typeof storage.clearWallpaper === "function") {
        await storage.clearWallpaper();
        setRuntimeWallpaperBlob(null);
      }
      await persistState(imported);
      renderAll();
      backupStatusNote.textContent = "Backup imported and applied.";
      backupStatusNote.classList.remove("error");
    } catch (err) {
      backupStatusNote.textContent = err && err.message ? err.message : "Failed to import backup.";
      backupStatusNote.classList.add("error");
    } finally {
      importBackupInput.value = "";
    }
  });

  resetShortcutsBtn.addEventListener("click", async () => {
    state.shortcuts = Core.createDefaultSettings().shortcuts;
    renderShortcuts();
    await persistState(state);
  });

  // ---------- Modals ----------
  shortcutForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const normalized = Core.normalizeShortcut(shortcutNameInput.value, shortcutUrlInput.value, editingShortcutId);
    if (!normalized) {
      shortcutError.textContent = "Please provide a valid name and http/https URL.";
      shortcutError.hidden = false;
      return;
    }

    if (editingShortcutId) {
      state.shortcuts = state.shortcuts.map((item) => (item.id === editingShortcutId ? normalized : item));
    } else {
      state.shortcuts.push(normalized);
    }

    closeShortcutModal();
    renderShortcuts();
    await persistState(state);
  });

  closeShortcutModalBtn.addEventListener("click", closeShortcutModal);
  cancelShortcutBtn.addEventListener("click", closeShortcutModal);
  shortcutModal.addEventListener("click", (e) => {
    if (e.target === shortcutModal) closeShortcutModal();
  });

  openWidgetStudioBtn.addEventListener("click", openWidgetModal);
  closeWidgetModalBtn.addEventListener("click", closeWidgetModal);
  cancelWidgetBtn.addEventListener("click", closeWidgetModal);
  widgetModal.addEventListener("click", (e) => {
    if (e.target === widgetModal) closeWidgetModal();
  });

  document.querySelectorAll("[data-widget-type]").forEach((btn) => {
    btn.addEventListener("click", () => syncWidgetStudioType(btn.dataset.widgetType));
  });

  widgetForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const candidate = {
      type: selectedWidgetType,
      title: widgetTitleInput.value,
      dock: widgetDockSelect.value,
      targetDate: widgetDateInput.value,
      step: widgetStepInput.value,
      count: 0,
      url: widgetUrlInput.value,
      height: widgetHeightInput.value
    };
    const sanitized = Core.sanitizeCustomWidget(candidate);
    if (!sanitized) {
      widgetError.textContent =
        selectedWidgetType === "embed"
          ? "Provide a widget title and valid http/https embed URL."
          : "Provide a valid widget title and settings.";
      widgetError.hidden = false;
      return;
    }

    state.customWidgets.push(sanitized);
    closeWidgetModal();
    renderDocks();
    renderWidgetManagers();
    await persistState(state);
  });

  // ---------- Global Keyboard Shortcuts ----------
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!widgetModal.hidden) {
        closeWidgetModal();
        return;
      }
      if (!shortcutModal.hidden) {
        closeShortcutModal();
        return;
      }
      if (!engineMenu.hidden) {
        engineMenu.hidden = true;
        engineBtn.setAttribute("aria-expanded", "false");
        return;
      }
      if (clockColorPopover && !clockColorPopover.hidden) {
        closeGlassColorPicker();
        syncCustomizeInputs();
        return;
      }
      if (!focusPanel.hidden || !scratchpadPanel.hidden || !customizePanel.hidden || !weatherPanel.hidden || !embedPanel.hidden) {
        closeAllPanels();
        return;
      }
      hideSuggestions();
      return;
    }

    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const target = e.target;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (!isEditable) {
        e.preventDefault();
        closeAllPanels();
        closeShortcutModal();
        closeWidgetModal();
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // ---------- Flush on Close / Background ----------
  window.addEventListener("beforeunload", flushPendingPersist);
  window.addEventListener("pagehide", flushPendingPersist);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushPendingPersist();
    }
  });

  // ---------- Cross-Tab Sync ----------
  storage.subscribe(async (nextState) => {
    state = nextState;
    if (state.background.hasLocalWallpaper) {
      await hydrateWallpaperFromIndexedDb();
    }
    renderAll();
  });

  // ---------- Initialization & Tickers ----------
  async function init() {
    state = await storage.load();
    await hydrateWallpaperFromIndexedDb();
    isInitialized = true;
    particleEngine.init();
    renderAll();
    initWeather(false);

    setInterval(renderClockAndGreeting, 1000);
    setInterval(() => {
      if (state.focus.running) {
        const rem = Core.computeRemainingSeconds(state.focus);
        if (rem <= 0) {
          handleFocusCompletion();
        } else {
          renderFocusTimer();
        }
      }
    }, 250);
  }

  init();
})();

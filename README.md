# Black Clock New Tab (v2.7)

A minimalist, OLED-black Manifest V3 Chrome New Tab extension featuring an ultra-transparent iOS Liquid Glass UI, wallpaper-aware adaptive theming, Times New Roman UI typography, `Retro 3D` (default) / `Runiga` / `Muge` / `Sans` / `Mono` single-line clock fonts, modular dockable widgets, custom shortcuts, live weather, offline focus soundscapes, and a fading neon ribbon cursor trail + particle field.

## Features

- **Ultra-Transparent iOS Liquid Glass & Adaptive Themes:** `backdrop-filter: blur(32px) saturate(210%)` surfaces with specular rim lighting, iOS 26 Liquid Glass capsule sliders, and `Auto (Smart)` / `Dark Glass` appearance modes driven by offscreen Canvas wallpaper luminance sampling.
- **Antigravity Neon Particles & Fading Ribbon Trail:** Single bright multi-neon particle & micro-dash canvas paired with a smooth 550ms fading quadratic-midpoint neon ribbon trail (`#00b8ff` -> `#7c3aed` -> `#ec4899`), controlled via On/Off toggle and Brightness/Opacity slider (`75%` default).
- **Crash-Proof Local Persistence:** Never writes defaults on cold boot; mirrors lightweight settings synchronously to `localStorage` with `updatedAt` timestamp reconciliation alongside `chrome.storage.local`, offloads uploaded wallpapers to **IndexedDB** (`black-clock-wallpapers`), and flushes debounced slider/color/note writes on `visibilitychange` / `beforeunload`.
- **Clock & Typography:** Times New Roman across all UI text and placeholders, with single-line `Retro 3D` (default) alongside `Runiga`, `Muge`, `Sans`, and `Mono` clock fonts, a custom **iOS Liquid Glass Color Picker** (`Auto` reset, 6 Liquid Glass swatches, 2D saturation/brightness field, hue spectrum bar, and `#RRGGBB` hex capsule), 12h/24h, colon & seconds toggles, time-of-day greeting, and optional "Today's Main Intention" line.
- **Minimalist Live Weather:** Keyless Open-Meteo weather pill & expandable details popover (feels-like, high/low, humidity, wind), privacy-rounded GPS reverse-geocoding (`BigDataCloud`), manual city search, `°C`/`°F`, and 30-minute local cache.
- **Search Engine Switcher & Smart Omnibox:** Switch between Google, GitHub, YouTube, Perplexity, and DuckDuckGo right inside the search bar, with live autocomplete and direct navigation for URLs (e.g., `localhost:3000`, `github.com`).
- **Drag-and-Drop Editable Shortcuts:** Default shortcuts (`YouTube`, `githubbb`, `GEMINI`, `ChatGPT`, `Gmail`, `Vercel`) plus `+` modal, hover edit/remove, drag-and-drop reordering, and letter-badge favicon fallbacks.
- **Modular Widget Dock & Custom Widget Studio:** Dock built-in widgets (`Weather`, `Focus`, `Scratchpad`) or custom user widgets (`Countdown`, `Quick-Counter`, `Embed / URL Card`) into Top-Left, Top-Right, or Bottom Dock slots.
- **Focus Pomodoro & Offline Soundscapes:** Cross-tab synced timer with visibility-gated completion chime and synthesized Web Audio ambient soundscapes (`Rain`, `Brown Noise`, `Soft Drone`).
- **JSON Backup & Hardened Security:** One-click Export and strictly sanitized Import (`__proto__`/`constructor`/`prototype` key stripping, `http:`/`https:` URL allowlisting, `data:image/(png|jpeg|webp|gif);base64,` wallpaper validation, opaque sandboxed widget embeds, and strict MV3 CSP).

## Install in Chrome (Unpacked)

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select this folder.
4. Open a new tab (`Ctrl+T` / `Cmd+T`).

## Development & Tests

```bash
bun test
```

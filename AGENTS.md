# Black Clock New Tab — Engineering & UI Guardrails

1. **Enforce `[hidden]` Globally in CSS:** Keep `[hidden] { display: none !important; }` at the top of `styles.css` so `display: flex` or `display: grid` component classes never expose hidden panels or controls.
2. **Zero 404s for Optional Local Assets:** Never reference unbundled local font/media files in CSS `url(...)` or `<img src>` unless the file exists in the repository; use `local(...)` + webfont fallbacks or SVG/monogram fallbacks.
3. **Match Dark/Light Glass Aesthetics Across All Controls:** Never leave unstyled native `<input type="file">`, raw white browser scrollbars, or jarring resize grips inside glass drawers. Verify both Dark and Light themes and inspect captured screenshots via `read_file` before declaring UI work complete.
4. **Verify Background Server State Before Browser Checks:** Call `manage_task` (`list`) to confirm the preview port is live before invoking the `browser` subagent, keep browser verification prompts concise/scoped, and stop temporary servers before finishing.
5. **Preserve Git TLS Verification:** When Git on Windows fails with `schannel: SEC_E_UNTRUSTED_ROOT`, override per-command with `http.sslBackend=openssl` so Git uses the runtime `GIT_SSL_CAINFO` bundle—never disable `sslVerify`.

# Website mirror/server implementation plan

Spec: docs/superpowers/specs/2026-10-26-web-server-design.md

- [x] Browser adapter: src/browser-store.js and minimal src/app.js bootstrap/copy. IndexedDB atomic mutations + rolling backup, strict shared schemas, five profiles, owner report access, browser export/import, persistence errors surfaced. No desktop data uploaded.
- [x] Static server: server/site-server.mjs, tests/web-server.test.js; loopback exact runtime allowlist, correct MIME, health and defensive request handling. No admin HTTP routes.
- [x] Local controls: server/control.ps1 and root launch script. Explicit public config, defaults off, hidden owned children, stop and crash cleanup, truthful status and URLs.
- [x] Browser integration checks on same app: local server/browser persistence, early childhood/owner reports, lesson, KJV, colors, import/export. Run Node suite and lifecycle checks.
- [ ] Domain setup after provider/cost choice. Inspect existing DNS before any change, preserve MX/TXT. No new paid subscription without authorization. Verify HTTPS externally; test Off removes public route. If account/DNS decision remains pending, leave public Off and state exactly what is ready.

Files owned by separate tasks; no duplicate implementations. Shared settings: local host 127.0.0.1, port4173; publicURL https://scholarotter.com. Keep services stopped after verification unless user explicitly turns On.

Free Cloudflare option selected by user. Domain setup now awaits user sign-in to Cloudflare and Namecheap. Existing NS/A/MX inspected without changes. Cloudflared official checksum verified; both browser race findings fixed with failing-before/passing-after tests; independent review found no remaining blocking issues. Controller defaults Off and refuses unconfigured public mode.

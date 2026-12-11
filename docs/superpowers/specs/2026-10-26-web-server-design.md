# PC-hosted website mirror and server control

User requests: public scholarotter.com served from this PC, a real On/Off switch, and a webpage that mirrors the PC application. Domain is registered at Namecheap, with PremiumDNS enabled. No DNS provider change, new purchase, or paid tunnel has yet been selected. Continue local work without those decisions.

Architecture: serve the same index, src modules/styles, and assets as the desktop. Add a browser bridge implementing the existing window.scholar contract using browser-local IndexedDB, with independent browser profiles and no access to the private desktop data. Same lessons, five profiles, colors, owner reports, Bible reader, age visibility. Web copy describes browser persistence accurately. No shared online accounts/sync in this test version.

A minimal Node static server listens only on 127.0.0.1:4173. It exposes only an exact runtime file manifest, GET/HEAD and health, denies traversal/hidden files/backups/source PDFs/config/desktop/scripts and arbitrary filesystem reads, uses security headers, request timeouts and no write API. It never reads Windows learner data. Public access uses an outbound HTTPS tunnel when configured; no router/firewall incoming ports or Windows service/auto-start.

A local Windows control panel has Start local test, Turn public On, Turn Off, browser links and truthful state. Off stops the managed tunnel and server; crash cleanup removes managed children. Process ownership is verified; no killing by generic image name. Public activation requires explicit provider/domain configuration; no silent temporary public URL. Defaults off, no automatic boot startup. No credentials in public files/logs or tool output.

Routing pending: Cloudflare standard tunnel requires Cloudflare DNS (PremiumDNS would be unused); maintaining Namecheap PremiumDNS can use a separately paid custom-domain tunnel, or a direct inbound hosting setup that has not been selected. Public setup will wait for this decision and user account login if needed.

Verification: server allowlist/traversal/headers/method tests; browser reload and multi-tab storage, profile limit, colors, reports, backups, KJV reader and representative lesson flow; control On/Off process lifecycle and refusal of unconfigured public mode. Separate domain/HTTPS/public reachability verification once configured. Do not claim the domain is live until it is.

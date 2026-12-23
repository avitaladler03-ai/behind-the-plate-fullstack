# Requirements and evidence

Sources: the lecturer's L09 slides, Part B (B0 to B5 and the submission slides), and the L10 instructions, which take precedence where they differ. "Verified" means checked by a command, a test or a screenshot.

| Source | Requirement | Implementation / evidence | Status |
|---|---|---|---|
| B0 | official `cloudflared.exe`, SHA-256 and version checked | 2026.12.2, hash matched the release page | Verified complete |
| B0 | tool readiness check | git 2.56.1, Python 3.13.2, Node 26.13.0 and uv present | Verified complete |
| B0, L10 | dedicated repository, `.gitignore` excludes executables, `.env`, logs | `.gitignore` | Verified complete |
| B0 | private repository `l09-fullstack-PAIR` | L10: individual, public or shared with the lecturer | Deliberate adaptation |
| B1 | Hebrew RTL page, CSS in the file, no external libraries | `site/index.html`; images and fonts are local assets | Verified complete |
| B1 | title "My agent", nickname, field, future agent, 3 tools | section "הסוכן שלי": name אביטל, purpose, 3 tools. The page title is the restaurant's, and the field of study is left out by my choice | Deliberate adaptation |
| B1 | site deployed, opens on a phone on mobile data (partner's phone) | my own phone; screen 01 was taken on Wi-Fi (screen 04 shows the same phone on mobile data) | Deliberate adaptation |
| B1, L10 | hosted on Cloudflare Pages `pages.dev` | behind-the-plate.pages.dev | Verified complete |
| B2 | Worker with 3 dishes, `?dish=N` returns dish, nuts, one-line Hebrew answer | `worker/worker.js`; screen 02; tests | Verified complete |
| B2 | Hebrew error for an unknown dish; `Access-Control-Allow-Origin: *` | tests, live checks | Verified complete |
| B2 bonus | `/count` with Workers KV; `wrangler deploy` | `worker/` | Optional enhancement |
| B3 | button "יש בזה אגוזים?" beside each dish calls the real Worker | screen 03; live browser tests | Verified complete |
| B3 | `diagram.md` with a Mermaid round trip | [diagram.md](diagram.md) | Verified complete |
| B4 | `local/hello.html` with the phrase and a JavaScript clock | `local/hello.html` | Verified complete |
| B4 | server on 8080, quick tunnel, opened on a phone on mobile data | screen 04 | Verified complete |
| B4 | close: page unavailable; restart: new address | screens 05 and 05b; README "Tunnel" | Verified complete |
| B5, L10 | five screenshots in `screens/`, in the README | 01, 02, 03, 04, 05 | Verified complete |
| B5 | README: both URLs, tunnel address and time, an error and fix, what I would never expose | [README.md](README.md) | Verified complete |
| B5 | `ai-usage.md` | [ai-usage.md](ai-usage.md) | Verified complete |
| B5, L10 | no secrets and no `cloudflared.exe` in the repository or its history | local git history scanned; rechecked after the push | Verified complete |
| Slides | commits from both partners | individual assignment | Deliberate adaptation |
| L10 | repository on GitHub, public or shared with the lecturer | | Incomplete |
| L10 | both addresses stay up during grading | permanent deployments | Verified at time of writing |
| L10 | PDF on the lecturer's template, submitted on Moodle | prepared outside the repository; I submit it | Requires student action |

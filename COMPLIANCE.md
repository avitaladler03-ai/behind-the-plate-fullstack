# Compliance audit

Sources: the lecturer's presentation `L09-Servers-Tunnels-Fullstack_slides`, Part B (slides 28 to 40), and the L10 instructions, which take precedence where they differ. Re-audited on 23 December 2026. "Pass" means checked by a command, a test or a screenshot.

## Mandatory requirements

| # | Source | Requirement | File | Verification result | Evidence | Status |
|---|---|---|---|---|---|---|
| 1 | slide 29 | Cloudflare account with Workers & Pages | n/a | both deployments succeeded | live URLs | Pass |
| 2 | slide 30 | official `cloudflared.exe` in the project folder, SHA-256 and version | not committed | 2026.12.2; hash equals the release digest | TESTS.md | Pass |
| 3 | slide 30 | readiness check: git, python, uv, node, folder | n/a | git 2.56.1, Python 3.13.2, uv 0.13.10, Node 26.13.0 | TESTS.md | Pass |
| 4 | slide 31 | git repository, `.gitignore` for the exe, `.env`, logs; README | `.gitignore`, `README.md` | present; history holds no exe or env file | history scan | Pass |
| 5 | slide 31, L10 | complete repository on GitHub (L10: public) | all | anonymous request and remote commit compared | repository | Pass |
| 6 | slide 32 | one Hebrew RTL page, CSS in the file, no external libraries | `site/index.html` | browser check; no external scripts or styles | tests | Pass |
| 7 | slide 32 | title "My agent" in Hebrew | `site/index.html` | tab title and section heading "הסוכן שלי" | page source | Pass |
| 8 | slide 32 | nickname | `site/index.html` | "אביטל" | agent section | Pass |
| 9 | slide 32 | what my future AI agent will do | `site/index.html` | transparency chef, purpose stated | agent section | Pass |
| 10 | slide 32 | 3 tools it would need | `site/index.html` | three listed | tests | Pass |
| 11 | slide 32 | field of study, and the agent's work for that field | `site/index.html` | "ניהול טכנולוגיה" in the About the Project section, with the three tools tied to information systems, process automation and digital service management | agent section, live page | Pass |
| 12 | slide 32, L10 | public site (L10: `pages.dev`) | `site/` | 200 | behind-the-plate.pages.dev | Pass |
| 13 | slide 32 | opens on a phone on mobile data | n/a | 4G indicator visible | screen 01 | Pass |
| 14 | slide 33, L10 | Worker (`export default { fetch }`), 3 dishes with Hebrew names, on `workers.dev` | `worker/worker.js` | 200 | live URL | Pass |
| 15 | slide 33 | `?dish=N` returns JSON: dish name, `nuts` true/false, one-line Hebrew answer | `worker/worker.js` | types string, boolean, string for dishes 1 to 3 | screen 02, TESTS.md | Pass |
| 16 | slide 33 | short Hebrew error for an unknown dish | `worker/worker.js` | 404 with Hebrew message | TESTS.md | Pass |
| 17 | slide 33 | `Access-Control-Allow-Origin: *` | `worker/worker.js` | header on success and error | TESTS.md | Pass |
| 18 | slide 34 | menu of the 3 dishes, button "יש בזה אגוזים?" beside each | `site/index.html` | exact label on three buttons | tests | Pass |
| 19 | slide 34, L10 | click calls `fetch` on the real Worker and shows the answer on the public site | `site/index.html` | one request per click, answer equals server | screen 03, live tests | Pass |
| 20 | slide 34 | `diagram.md`: Mermaid phone, Pages, Worker, back | `diagram.md` | present | GitHub rendering | Pass |
| 21 | slide 35 | `local/hello.html`, alone in `local/`, the exact sentence, JavaScript clock | `local/hello.html` | one file; phrase present; clock runs | screen 04 | Pass |
| 22 | slide 35 | server on 8080, quick tunnel, opened on a phone on mobile data | n/a | 200; 4G | screen 04 | Pass |
| 23 | slide 35, L10 | closing the tunnel makes the page unavailable; local page still works | n/a | Error 1033; localhost 200 | screens 05, 05b, 06 | Pass |
| 24 | slide 35 | restart gives a new address | n/a | new address 200, old one 530 (command output) | TESTS.md | Pass |
| 25 | slide 36, L10 | five screenshots in `screens/`, shown in the README | `screens/` | 01 to 05 | README | Pass |
| 26 | slide 36, L10 | README with both URLs | `README.md` | present, both 200 | README | Pass |
| 27 | slide 36 | README "Tunnel" section: address and time | `README.md` | present | README | Pass |
| 28 | slide 36 | one error hit and how it was fixed | `README.md` | real errors listed | README | Pass |
| 29 | slide 36 | what I would never expose and why | `README.md` | present | README | Pass |
| 30 | slide 36 | `ai-usage.md`: which agent did what | `ai-usage.md` | present | file | Pass |
| 31 | slides 36, 40, L10 | no secrets or `cloudflared.exe` in the repository or history | all | no matches | history scan | Pass |
| 32 | slide 40, L10 | both addresses live for grading | n/a | 200 at the time of the audit | live checks | Pass |
| 33 | L10 | explanations, analysis and insights in the README | `README.md` | present | README | Pass |
| 34 | L10 | PDF on the lecturer's blank template: code, self grade, repository link, student details | outside the repository | rendered and checked; the ID card field is typed by the student | PDF | Student step |

**33 of 34 pass.** Number 34 is complete once the student types the ID card number into the form.

Still for the student: that field, and the Moodle upload. Where the slides differ from the L10 instructions (deadline and submission details), the L10 instructions apply.

## Replaced by the L10 instructions, or not applicable

- Private repository `l09-fullstack-PAIR` with a partner as collaborator (slide 31): individual and public.
- Commits from both partners (slides 39, 40).
- Site uploaded to `workers.dev` by dragging the folder (slide 32): Cloudflare Pages instead.
- Working folder `~\AI-Course\L09` and the `agy` agent (slides 28 to 30): another folder; Claude Code, one of the slide's allowed agents.

## Lecturer bonuses (both done)

- `npx wrangler` deployment (slides 32, 33).
- `/count` visit counter with Workers KV (slide 33).

## Original enhancements

Eight kitchen questions per dish; request journey indicator; kitchen ticket; behind-the-scenes panel with the real request; error and retry states; fine-dining design; unit and browser test suites.

# BEHIND THE PLATE

*Every dish has a story.* L10, Full Stack & Cloudflare: an individual assignment in an Artificial Intelligence course, built by vibe coding.

A fictional Mediterranean restaurant about culinary transparency. A diner asks a question about a dish, the question travels to the kitchen (a Cloudflare Worker), and the answer comes back to the table.

## Live links

| What | Address |
|---|---|
| Website (Cloudflare Pages) | https://behind-the-plate.pages.dev |
| Kitchen API (Cloudflare Worker) | https://behind-the-plate-kitchen.avitaladler03.workers.dev |
| Example answer | https://behind-the-plate-kitchen.avitaladler03.workers.dev/?dish=1 |

Both are permanent deployments and stay up when my laptop is off.

## Screenshots

### 1. The public website on a physical phone
<img src="screens/01-phone-homepage.jpg" width="300" alt="Homepage on a phone, address behind-the-plate.pages.dev">

### 2. The Worker's JSON answer
![JSON returned by ?dish=1](screens/02-worker-json.png)

### 3. The button working: the chef's answer on the site
<img src="screens/03-phone-chef-answer.webp" width="300" alt="Nut question answered on the phone">

### 4. The Secret Kitchen through the tunnel, on mobile data
<img src="screens/04-phone-secret-kitchen-4g.png" width="300" alt="Secret Kitchen on a phone over 4G">

The same page from a computer: [04b](screens/04b-secret-kitchen-tunnel-desktop.png).

### 5. The same address after the tunnel was closed
<img src="screens/05-phone-tunnel-closed.jpg" width="300" alt="Cloudflare Error 1033 on the same address, phone on 4G">

On mobile data, at 22:46. The same error from a computer: [05b](screens/05b-tunnel-closed-desktop.png).

The local server was still running after the tunnel was closed (captured 22:41):

![localhost still serving the page](screens/06-localhost-still-up.png)

## How the Full Stack fits together

| Part | Where it runs | Job |
|---|---|---|
| Frontend (`site/index.html`) | the visitor's browser, served by Pages | shows the menu, sends questions, displays answers |
| Backend (`worker/worker.js`) | Cloudflare Worker | holds the dish data and decides the answer |
| Visit counter | Workers KV | the one piece of stored state |
| Secret Kitchen (`local/hello.html`) | my laptop | reachable from outside only through a tunnel |

The page holds no ingredient data used for answering: every answer comes from the Worker at the moment of the click. Diagrams: [diagram.md](diagram.md).

Stack: plain HTML, CSS and JavaScript with no framework and no build step; one Worker file; Wrangler for deployment. Three dishes and eight question types do not justify more.

## Why this is a Technology Management project

The digital chef is a small digital service. Its three proposed tools map to the field: the recipe book is an **information system**, the preference and allergen check is **process automation**, and the diner to kitchen channel is **digital service management**, something to design, measure and improve.

## API

`GET` only, except the counter. All responses are UTF-8 JSON with `Access-Control-Allow-Origin: *`.

| Request | Result |
|---|---|
| `GET /` | menu, supported questions, examples |
| `GET /?dish=1` | the nut question for dish 1, 2 or 3 |
| `GET /?dish=3&question=gluten` | `nuts`, `vegetarian`, `gluten`, `dairy`, `ingredients`, `preparation_time`, `recommendation`, `story` |
| `GET /count`, `POST /count` | read or add one site load |

```json
{"dish":"ריזוטו פטריות יער","nuts":false,"answer":"מתכון ההדגמה של המנה אינו מכיל אגוזים.",
 "dishId":2,"question":"nuts","questionLabel":"יש בזה אגוזים?","data":{"nutIngredients":[]},
 "note":"נתוני הדגמה למתכון בדיוני. ..."}
```

| Error | Status | `code` |
|---|---|---|
| `/?dish=9` | 404 | `unknown_dish` |
| `/?dish=abc` | 400 | `invalid_dish` |
| `/?dish=1&question=price` | 400 | `unknown_question` (lists the supported ones) |
| `DELETE /` | 405 | `Allow: GET, HEAD, OPTIONS` |

`nuts` is always the dish's nut flag, whatever the question was, so the basic `{dish, nuts, answer}` contract from the exercise never changes.

## Beyond the exercise

- Eight kitchen questions per dish, answered by the Worker.
- A journey indicator (diner, waiter, kitchen, chef) that follows the real request state, with no artificial delays.
- A "kitchen ticket" for each answer.
- "Behind the scenes": the real URL, method, status, duration and JSON of the last request.
- Error state and retry when the kitchen cannot be reached.
- Bonuses from the slides: a KV visit counter at `/count`, and deployment with Wrangler.

The digital chef is rule-based. No AI model or external AI service answers the questions.

## Tunnel

Server: `python -m http.server 8080 --bind 127.0.0.1`, started inside `local/`, which holds one file. Tunnel: `cloudflared.exe tunnel --url http://127.0.0.1:8080` (version 2026.12.2, SHA-256 matching the official release).

All times 23 December 2026, Israel time.

| Time | Step | Result |
|---|---|---|
| 22:06 | tunnel opened: `https://insertion-prayers-remedy-purposes.trycloudflare.com/hello.html` | 200, localhost 200 |
| 22:35 | opened on my phone, Wi-Fi off, 4G | page and live clock shown |
| 22:37 | tunnel closed, server left running | public: 530 (Error 1033); localhost: 200 |
| 22:39 | tunnel restarted: `https://grip-skills-former-immunology.trycloudflare.com` | new address 200, old address still 530 |
| 22:39 | closed again | 530 |
| 22:46 | old address reloaded on my phone, 4G | Error 1033 |
| after 22:46 | local server stopped | experiment complete |

**Hosting versus tunnel.** With Pages and Workers the code is copied to Cloudflare, gets a fixed address and runs without my laptop. With a quick tunnel nothing is uploaded: `cloudflared` opens an outbound connection, Cloudflare forwards visitors through it to the laptop, and the random address dies with the process. Hosting suits something people should find later; a tunnel suits showing something for a few minutes.

**What I would never expose, and why.** My home folder, or any folder with credentials or identity documents: anyone holding a tunnel address can read what the server serves, and a quick tunnel has no login.

## Problems I hit and how they were solved

| Problem | Cause | Fix |
|---|---|---|
| Worker deployment refused | the account had no `workers.dev` subdomain | registered one in the dashboard, deployed again |
| `wrangler pages project create` published a Worker, not a Pages project | Wrangler 4.177 redirects Pages commands run by AI agents to Workers | used `--force` for classic Pages, which the assignment requires; removed the config file it had added |
| `error code: 1042` on some Worker URLs right after the first deployment | not diagnosed; consistent with a new deployment still propagating | the same URLs returned 200 about a minute later |
| Navigation overflowed at 320px (first design) | five links did not fit | fixed, later replaced by a menu button |
| First design looked like a recipe blog | ingredient photography, stacked blocks | full redesign: dining-room hero, plated dishes |

## Security and privacy

- No API keys, tokens or passwords are used by the code. Wrangler's login stays in the user profile, outside the repository.
- `.gitignore` excludes `cloudflared.exe`, other executables, `.env`, `.dev.vars`, key files, logs and submission documents.
- The Worker validates input, allows only the listed methods and returns no internal error details.
- The page writes server text with `textContent`, not `innerHTML`, for answers.
- The site shows my first name only, and my field of study (Technology Management) in the "About the project" section. The Worker subdomain is my account name.
- The wildcard CORS header is deliberate: the data is public and read-only.

## Run it yourself

Needs Node 22 or newer.

```powershell
node tests/local-server.mjs
```

Site at http://localhost:8788, API at http://127.0.0.1:8787. Tests: see [TESTS.md](TESTS.md).

Deploy (after `npx wrangler login`; change the Worker name, KV id, project name and `WORKER_URL` for your account):

```powershell
cd worker; npx wrangler deploy
```

```powershell
npx wrangler pages deploy site --project-name behind-the-plate --branch main
```

## What I learned

- The split between dining room and kitchen is practical: I redesigned the whole frontend without touching the backend, and the same tests still applied.
- A deployment is not verified until the public address is tested; local success did not show the 1042 responses.
- Command-line tools change under you. Checking what a command actually created mattered more than its success message.
- "Online" has two meanings here: a copy that lives in the cloud, and a temporary door into my own computer.

## Limitations and next steps

- Three fictional dishes; the data is in code, so changing a recipe means redeploying.
- Allergen answers come from recipe data only. Cross-contamination is not modelled, and this is not an allergen safety service.
- The counter counts page loads, not people, and KV is eventually consistent, so simultaneous increments can be lost. My own tests are included in the number.
- The interface is Hebrew only.
- Possible next steps: free-text questions, a diner allergen profile, a database for the recipes.

## Repository

`site/` frontend · `worker/` backend · `local/` tunnel page · `screens/` evidence · `tests/` · `prompts/` · [diagram.md](diagram.md) · [ai-usage.md](ai-usage.md) · [COMPLIANCE.md](COMPLIANCE.md) · [TESTS.md](TESTS.md)

## Credits

Photos under the Unsplash License: [Tanja Tepavac](https://unsplash.com/photos/elegant-dining-tables-set-in-a-cozy-restaurant-interior-jSH-7IjJVsQ), [Nikita Tikhomirov](https://unsplash.com/photos/a-dining-room-table-with-place-settings-and-wine-glasses-zUQeFiobRYs), [Sebastian Coman](https://unsplash.com/photos/sliced-fruit-on-white-ceramic-plate-UE7YA2igrxQ), [Max Griss](https://unsplash.com/photos/cooked-rice-with-green-vegetable-on-white-round-plate-D9fAmtjC284), [Andreas Conrad](https://unsplash.com/photos/chocolate-tart-with-mousse-dessert-fUnJA6Qcszk). Font: Frank Ruhl Libre, SIL Open Font License.

# Tests

Run on 23 December 2026, Windows 11, Node 26.13.0, headless Microsoft Edge.

| Suite | Command | Result |
|---|---|---|
| Worker unit tests | `node --test tests/worker.test.mjs` | 52 passed, 0 failed |
| Browser, local servers | `node tests/e2e.mjs http://localhost:8788 http://127.0.0.1:8787` | 46 passed, 0 failed |
| Browser, live deployment | `node tests/e2e.mjs https://behind-the-plate.pages.dev https://behind-the-plate-kitchen.avitaladler03.workers.dev` | 46 passed, 0 failed |

The browser suite covers: structure and RTL; the nut button for each dish (one real request, disabled while waiting, server's answer shown); all 8 questions for all 3 dishes against the live JSON; kitchen ticket; behind-the-scenes panel; mobile menu; no horizontal overflow at 320, 360, 390, 768 and 1440px; no console errors; blocked-server error and retry; keyboard focus kept after an answer; page behind the mobile menu inert.

## Manual checks on the live system

| Case | Expected | Actual |
|---|---|---|
| `GET /?dish=1`, `2`, `3` | 200 JSON, nuts true / false / true | as expected |
| `GET /?dish=9` | 404 `unknown_dish` | as expected |
| `GET /?dish=abc` | 400 `invalid_dish` | as expected |
| `GET /?dish=1&question=price` | 400 `unknown_question` | as expected |
| `OPTIONS /` | 204 with CORS headers | as expected |
| `DELETE /` | 405 with `Allow` | as expected |
| Site and nut button on a physical phone | page and answer shown | screens 01, 03 |
| Tunnel page on a phone over 4G | page and clock shown | screen 04 |
| Old tunnel address after closing | unavailable | 530, Error 1033, screens 05 (phone, 4G) and 05b |
| localhost after closing the tunnel | 200 | screen 06 |
| Tunnel restart | new address, old one stays dead | as expected |

## Not tested

Screen readers, Safari and Firefox, and load.

## Review findings and fixes

Two independent AI reviewer agents checked the project before publication. Both unit and browser suites were rerun after the fixes.

| Finding | Fix |
|---|---|
| localhost screenshot (06) was blank | retaken and checked |
| screen readers did not hear the chef answer | answer added to the live status |
| Tab left the open mobile menu | page behind it is `inert` |
| keyboard focus lost after a request | focus restored; new browser check |
| low-contrast focus ring on light background | darker ring |
| a refused KV write would return 500 | stored count returned; new unit test |
| brand name wrapped badly on the tunnel page; invalid ARIA label | fixed |
| image description named a herb that is not in the recipe | fixed |
| compliance wording about mobile data and the pre-push scan | corrected |

## Final audit run

```text
cloudflared version 2026.12.2 (built 2026-12-17T05:15 UTC)
SHA-256 6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264 (equals the release asset digest)
git 2.56.1 | Python 3.13.2 | uv 0.13.10 | Node 26.13.0

?dish=1  200  nuts boolean true   ACAO *
?dish=2  200  nuts boolean false  ACAO *
?dish=3  200  nuts boolean true   ACAO *
?dish=4  404  Hebrew error        ACAO *

Tunnel restart: https://grip-skills-former-immunology.trycloudflare.com
  new address 200, old address 530, after closing 530
```

Suites rerun after the last change: 52 unit, 46 browser (local), 46 browser (live), no failures.

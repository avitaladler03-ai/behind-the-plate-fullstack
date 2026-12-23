# AI usage

One agent: **Claude Code** (Anthropic) in the desktop app. The commits are co-authored by Claude Sonnet 5.6.

| The agent did | I did |
|---|---|
| read the lecturer's slides and built the checklist | wrote the briefs and set the scope |
| wrote the Worker, the site, the local page and the tests | rejected the first visual design and specified the new one |
| proposed photos and fonts and downloaded them after my approval | approved the downloads and the final design |
| deployed with Wrangler, ran the tunnel | logged in to Cloudflare, registered the `workers.dev` subdomain |
| took the computer screenshots | took the phone screenshots on my own device |
| wrote the documentation | decided what personal details to publish |

## How the work went

1. A first brief led to a task-prioritization site. I stopped it: the exercise is the restaurant in Part B of the slides. That code is not part of this repository.
2. The restaurant brief: [prompts/01](prompts/01-project-brief.md).
3. The first design looked like a recipe blog. The redesign brief: [prompts/02](prompts/02-visual-redesign.md).
4. Deployment and continuation: [prompts/03](prompts/03-deploy-and-continue.md).

## Where checking mattered

- The agent's visual problems showed up only in rendered screenshots, not in passing tests.
- A Wrangler command reported success but created the wrong kind of project; the agent caught it from the returned address.
- Tests were rerun against the public deployment, not only locally.

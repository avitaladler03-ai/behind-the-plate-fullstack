# Architecture

## Website and kitchen (permanent cloud deployments)

```mermaid
sequenceDiagram
    actor D as Diner (phone or browser)
    participant P as Cloudflare Pages<br/>behind-the-plate.pages.dev
    participant JS as Frontend JavaScript
    participant W as Cloudflare Worker<br/>behind-the-plate-kitchen
    participant DB as Dish dataset (in the Worker code)

    D->>P: open the site
    P-->>D: index.html, images, fonts
    D->>JS: press "יש בזה אגוזים?"
    JS->>W: GET /?dish=1
    W->>DB: look up dish 1
    DB-->>W: ingredients and nut flag
    W-->>JS: JSON {dish, nuts, answer}
    JS-->>D: page updates with the answer
```

The visit counter is a second, separate call: `POST /count` increments a value in Workers KV.

| Restaurant | System |
|---|---|
| Diner | Browser |
| Waiter | HTTP request and response |
| Kitchen | Worker |
| Recipe book | Dish dataset |
| Order slip handed back | JSON |

## Secret Kitchen (temporary tunnel)

```mermaid
flowchart LR
    V[Visitor] -->|HTTPS| E[Cloudflare edge<br/>random trycloudflare.com address]
    E -->|outbound connection opened by cloudflared| C[cloudflared.exe<br/>on the laptop]
    C --> S[python http.server<br/>127.0.0.1:8080, local/ only]
    S --> H[hello.html]
```

Pages and the Worker stay up when the laptop is off. The tunnel exists only while `cloudflared` runs: the files never leave the laptop, and closing the process closes the public address.

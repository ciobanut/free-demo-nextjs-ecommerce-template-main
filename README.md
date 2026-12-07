# Behavora Demo Site

Demo site for testing [Behavora](https://behavora.com) — a customer journey tracking and prediction widget.

Built on the NextMerce Next.js e-commerce template.

## Configuration

Behavora environment settings (API URLs, site IDs, WebSocket keys) are configured via environment variables.

### Setup

Copy the example file and fill in the values:

```bash
cp .env.example .env
```

The `.env` file is gitignored and never committed. Available variables are documented in [`.env.example`](.env.example).

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_DEMO_BEHAVORA_DEV_*` | Dev environment (API, script, site ID, WS) |
| `NEXT_PUBLIC_DEMO_BEHAVORA_PROD_*` | Production environment (API, script, site ID) |
| `NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_*` | Local development overrides |

The values are read in `src/config/environments.ts` via `process.env.NEXT_PUBLIC_DEMO_BEHAVORA_*`, with hardcoded fallbacks so the app works even without a `.env` file. Next.js replaces these at build time.

### Switching environments

Visit `/env` in the browser to switch between Dev, Prod, and Local environments. The page reloads with the selected environment's widget script. You can also open any page with `?env=dev|prod|local`. The choice is saved in `localStorage` (`behavora_env`), and the default is Prod.

- **Local** is only visible when running on `localhost` or `127.0.0.1`.
- The Local environment has a form to override site ID, API URL, script URL, and WebSocket settings. Changes are saved to `localStorage` and persist across reloads.

### Track endpoint

The widget picks the track endpoint from the integration script:

```html
<script
  src="https://cdn.behavora.com/widget/loader.js"
  data-site-id="site_..."
  data-api-url="https://app.behavora.com"
  data-track-url="https://app.behavora.com/api/v2/track"
></script>
```

- **`data-track-url` missing**: the widget uses `<data-api-url>/api/v2/track`.
- **`data-track-url` set**: the widget sends events to that URL. The API version (`v1`/`v2`) comes from the URL path.

Dev and Prod leave `data-track-url` unset. Only Local sets it (see [Track endpoint on localhost](#track-endpoint-on-localhost)). The debug panel logs track requests to `/api/v1/track`, `/api/v2/track` and the configured track URL.

### Adding a new environment

Add an entry to `ENVIRONMENTS` in `src/config/environments.ts` and update the `Environment` type. Then add the corresponding `NEXT_PUBLIC_DEMO_BEHAVORA_*` variables to `.env` and `.env.example`.

## Local development

```bash
npm install
npm run dev
```

The site runs on `http://localhost:3000`.

> For local development, we need three additional projects running locally:
>
> - `https://github.com/zordecmax/journey-predictor-api` (cloned as `behavora`): Laravel backend API and WebSocket server (Reverb)
> - `https://github.com/zordecmax/behavora-track-service`: track endpoint `POST /api/v2/track`, in its own docker-compose container
> - `https://github.com/zordecmax/journey-predictor-client`: widget client
>
> All of them must be running and addressed on the correct ports.

### Connecting to a local backend

1. Set the environment to **Local** at `/env` page.
2. Fill in your local API URL and site ID in the form.
3. Fill Widget script URL (journey-predictor-client running locally, make sure to build it first with `npm run build:widget` and run it with `npm run dev`, and that port is correct).
4. Fill WebSocket WS Key = REVERB_APP_KEY from .env
5. Fill WebSocket WS Host with 'localhost' and not REVERB_HOST from .env
6. Fill WebSocket WS Port = REVERB_PORT from .env
7. Save.
8. Reload the page.
9. Check the console for any errors related to loading the widget script or connecting to the API/WebSocket.

The default local config expects:
- A backend API at `http://127.0.0.1:8082` (Laravel app, `docker compose up` in `behavora` with `docker-compose.yml`)
- A track service at `http://127.0.0.1:8092/api/v2/track` (in `behavora-track-service`: `docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build`)
- The widget client at `http://localhost:5173` (Vite dev server for [journey-predictor-client](https://github.com/zordecmax/journey-predictor-client))
- A WebSocket server at `ws://localhost:8080` (for real-time prediction updates)

#### Track endpoint on localhost

On dev and prod the widget builds the track URL from the API URL (`<apiBaseUrl>/api/v2/track`). Locally the track endpoint lives in a different container than the Laravel app, so it is on port **8092**, not 8082. The Local environment sets `trackUrl` in `src/config/environments.ts`, and the layout passes it to the widget as `data-track-url`.

If your track service runs on another port (e.g. `TRACK_NODE_PORT` in `behavora-track-service/.env`), set:

```bash
NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_TRACK_URL=http://127.0.0.1:<port>/api/v2/track
```

and restart `npm run dev`.

Notes:
- Start the track service with `docker-compose.local.yml`. It joins the `behavora_default` network and uses the Laravel `redis` container, whose streams `track-consumer` reads. With plain `docker compose up`, `REDIS_HOST=127.0.0.1` points at the track container itself, `/health` reports `unavailable`, and every track request gets **503** (the widget logs "rate-limited, retrying 503").
- `behavora/docker-compose.dev.yml` also binds port 8092 (`app_blue`). Locally use `behavora/docker-compose.yml` (app on 8082), or the two will clash.
- CORS is open (`*`) on the track service, so no extra setup is needed for `localhost:3000`.

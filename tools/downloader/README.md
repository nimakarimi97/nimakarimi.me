# Local Video Downloader

A tool to paste YouTube / Instagram links and download them in the highest
quality (defaults to **1080p** for YouTube). It uses [`yt-dlp`](https://github.com/yt-dlp/yt-dlp)
and `ffmpeg` and runs on your machine. Optionally, a Cloudflare Worker can expose it to the
live site (see section 4).

The UI is a Vue page at **`/downloader`** in the main app. It talks to a small local Node
backend (`server.mjs`) that does the actual downloading. Vite proxies `/api/downloader/*`
to the backend during `pnpm dev`.

## 1. Install prerequisites (one time)

```bash
brew install yt-dlp ffmpeg
```

## 2. Run both processes

In two terminals from the project root:

```bash
pnpm downloader   # backend on http://localhost:8787
pnpm dev          # Vite app on http://localhost:5173
```

Then open http://localhost:5173/downloader in your browser.

> The backend also serves a standalone page at http://localhost:8787 if you prefer to use
> it without running Vite.

## 3. Use

1. Paste a YouTube or Instagram URL.
2. Pick a quality from the dropdown (1080p is selected by default).
3. Click **Download**.

Files are saved to `tools/downloader/downloads/`.

### Options

- Change the backend port: `PORT=9000 pnpm downloader` (also update the proxy target in
  `vite.config.js`).
- Change the output folder: `DOWNLOAD_DIR=~/Downloads pnpm downloader`
- Require a shared secret on `/api/*`: `DOWNLOADER_SECRET=... pnpm downloader`

## 4. Use it from the live site (Cloudflare Worker)

Cloudflare Workers can't run `yt-dlp`/`ffmpeg`, so `server.mjs` still does the work on
your machine (or a VPS). The Worker in [`worker/`](./worker) is the public gateway: it
validates links, only allows your site's origins (CORS), adds the shared secret and streams
progress + the finished file back to the browser.

```
browser (nimakarimi.me/downloader) → Worker (workers.dev) → Cloudflare Tunnel → server.mjs
```

1. Start the backend with a secret:

   ```bash
   DOWNLOADER_SECRET="$(openssl rand -hex 32)" pnpm downloader   # keep this value
   ```

2. Expose it with a [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/):

   ```bash
   brew install cloudflared
   cloudflared tunnel --url http://localhost:8787          # quick, random trycloudflare.com URL
   # or a named tunnel on your own hostname, e.g. dl-backend.nimakarimi.me
   ```

3. Configure and deploy the Worker:

   - Adjust `ALLOWED_ORIGINS` in `worker/wrangler.jsonc` if needed.
   - Store the tunnel URL and the secret, then deploy (re-run the `BACKEND_URL` command
     whenever the tunnel URL changes; no redeploy needed):

     ```bash
     pnpm dlx wrangler@4 secret put BACKEND_URL --config tools/downloader/worker/wrangler.jsonc
     pnpm dlx wrangler@4 secret put BACKEND_SECRET --config tools/downloader/worker/wrangler.jsonc
     pnpm downloader:worker:deploy
     ```

   - If the tunnel hostname is protected by Cloudflare Access, also add the
     `CF_ACCESS_CLIENT_ID` / `CF_ACCESS_CLIENT_SECRET` secrets (service token).

4. Point the site at the Worker: add a GitHub repo variable
   **Settings → Secrets and variables → Actions → Variables** named `VITE_DOWNLOADER_API`
   with value `https://nk-downloader.<your-account>.workers.dev/api`, then redeploy. For a
   local test, run `VITE_DOWNLOADER_API=... pnpm dev`.

When the download finishes, the page shows a **Save file** button that streams the file
through the Worker. `pnpm downloader:worker:dev` runs the Worker locally on
http://localhost:8787 by default, so start `server.mjs` on another port (`PORT=8788`) and put
`BACKEND_URL=http://localhost:8788` in `worker/.dev.vars`.

> Only YouTube and Instagram hosts are accepted. This tool is for downloading content
> you have the right to download. Respect each platform's Terms of Service and copyright.

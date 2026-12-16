# Run doc — racira-nextjs (preview)

## How to reproduce the artifacts

1. **Dependencies** — npm is the package manager (`package-lock.json` present):
   ```
   npm install
   ```
   `postinstall` runs `patch-package`, `scripts/patch-lamejs.cjs`, and `scripts/copy-ffmpeg-core.cjs` automatically — do not skip it.

2. **Env files** — none are required to boot the app (verified: `.env.local`/`.env.development` absent, app serves 200). If the main checkout ever gains a `.env.local`, COPY it here (never symlink — values may need adapting per worktree).

3. **Framework** — Next.js 14.2.15 (app router), React 18, Tailwind 3.

## How to run the server

- **Primary / preview server** — the project default:
  ```
  npm run dev
  ```
  `predev` runs `copy-ffmpeg-core.cjs`; `next dev -p 3002` (port 3002 is baked into the `dev` script). Pick 3002 when free; if occupied, run a *secondary* server using the convention documented in `next.config.*`:
  ```
  RACIRA_DIST_DIR=.next-<name> npx next dev -p <free-port>
  ```
  (`distDir: process.env.RACIRA_DIST_DIR || '.next'` — the env var isolates the build cache of a secondary server; leave it unset for the primary.)

- **Detached start (Windows)** — stdout and stderr must go to DIFFERENT files:
  ```
  powershell -NoProfile -Command "(Start-Process -FilePath 'npm.cmd' -ArgumentList 'run','dev' -WorkingDirectory 'C:\Racira\racira-nextjs' -RedirectStandardOutput 'C:\Racira\racira-nextjs\.freebuff\preview.log' -RedirectStandardError 'C:\Racira\racira-nextjs\.freebuff\preview.log.err' -WindowStyle Hidden -PassThru).Id"
  ```
  Note: the invoking shell may not exit promptly (handle inheritance) — the process still starts; confirm with `netstat -ano | findstr :3002` and `powershell -NoProfile -Command "Get-Process -Id <pid>"`, then wait for `✓ Ready` in the log and `curl http://localhost:3002/` to answer.

- **Stop**: `powershell -NoProfile -Command "Stop-Process -Id <pid> -Force"` (kill the node pid listening on 3002).

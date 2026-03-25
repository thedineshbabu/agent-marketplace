# ── Run-AgentMarketplace.ps1 ──────────────────────────────────────────────────
# One-click launcher for AgentMarketplace (Vite + React)
# Double-click or: Right-click → Run with PowerShell
# ─────────────────────────────────────────────────────────────────────────────

$ErrorActionPreference = "Stop"
$ProjectDir = $PSScriptRoot

function Write-Step($msg) { Write-Host "  $msg" -ForegroundColor Cyan }
function Write-OK($msg)   { Write-Host "  OK $msg" -ForegroundColor Green }
function Write-Err($msg)  { Write-Host "  ERR $msg" -ForegroundColor Red }

Write-Host ""
Write-Host "  Agent Marketplace" -ForegroundColor White
Write-Host "  ─────────────────────────────────" -ForegroundColor DarkGray
Write-Host ""

# ── 1. Check Node.js ──────────────────────────────────────────────────────────
Write-Step "Checking Node.js..."
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Err "Node.js not found. Install it from https://nodejs.org then re-run."
    Read-Host "Press Enter to exit"
    exit 1
}
$nodeVersion = node --version
Write-OK "Node.js $nodeVersion found"

# ── 2. Scaffold Vite + React (only if not already done) ──────────────────────
if (-not (Test-Path "$ProjectDir\package.json")) {
    Write-Step "Creating package.json..."
    @'
{
  "name": "agent-marketplace",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --open",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.0"
  }
}
'@ | Set-Content "$ProjectDir\package.json" -Encoding UTF8
    Write-OK "package.json created"
}

if (-not (Test-Path "$ProjectDir\vite.config.js")) {
    Write-Step "Creating vite.config.js..."
    @'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
});
'@ | Set-Content "$ProjectDir\vite.config.js" -Encoding UTF8
    Write-OK "vite.config.js created"
}

if (-not (Test-Path "$ProjectDir\index.html")) {
    Write-Step "Creating index.html..."
    @'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Agent Marketplace</title>
    <link rel="icon" href="data:," />
  </head>
  <body style="margin:0">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
'@ | Set-Content "$ProjectDir\index.html" -Encoding UTF8
    Write-OK "index.html created"
}

if (-not (Test-Path "$ProjectDir\src")) {
    New-Item -ItemType Directory -Path "$ProjectDir\src" | Out-Null
}

if (-not (Test-Path "$ProjectDir\src\main.jsx")) {
    Write-Step "Creating src/main.jsx..."
    @'
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import AgentMarketplace from "../AgentMarketplace.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AgentMarketplace />
  </StrictMode>
);
'@ | Set-Content "$ProjectDir\src\main.jsx" -Encoding UTF8
    Write-OK "src/main.jsx created"
}

# ── 3. Install dependencies ───────────────────────────────────────────────────
if (-not (Test-Path "$ProjectDir\node_modules")) {
    Write-Step "Installing dependencies (first run only)..."
    Push-Location $ProjectDir
    npm install --silent
    Pop-Location
    Write-OK "Dependencies installed"
} else {
    Write-OK "Dependencies already installed"
}

# ── 4. Launch ─────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "  Starting dev server at http://localhost:3000" -ForegroundColor White
Write-Host "  Browser will open automatically." -ForegroundColor DarkGray
Write-Host "  Press Ctrl+C in this window to stop." -ForegroundColor DarkGray
Write-Host ""

Push-Location $ProjectDir
npm run dev
Pop-Location

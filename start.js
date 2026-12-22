#!/usr/bin/env node
/**
 * RetriveOs Unified Native Launcher (No Docker)
 * Starts both FastAPI backend (port 8000) and Next.js frontend (port 3000)
 * in a single terminal with prefixed logs and clean Ctrl+C shutdown.
 *
 * Usage:
 *   node start.js
 *   node start.js --open      (opens http://localhost:3000 when ready)
 *   node start.js --restart   (stops existing listeners on 8000/3000 first)
 */

const { spawn, execSync } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");

const ROOT_DIR = __dirname;
const BACKEND_DIR = path.join(ROOT_DIR, "backend");
const FRONTEND_DIR = path.join(ROOT_DIR, "frontend");
const ENV_FILE = path.join(BACKEND_DIR, ".env");
const ENV_EXAMPLE = path.join(BACKEND_DIR, ".env.example");
const IS_WIN = process.platform === "win32";

const BACKEND_HOST = "127.0.0.1";
const BACKEND_PORT = 8000;
const FRONTEND_PORT = 3000;

const args = new Set(process.argv.slice(2));
const SHOULD_OPEN = args.has("--open");
const SHOULD_RESTART = args.has("--restart");

const children = [];
let shuttingDown = false;

function log(prefix, message) {
  const lines = String(message).replace(/\r\n/g, "\n").split("\n");
  for (const line of lines) {
    if (line.length > 0) {
      process.stdout.write(`[${prefix}] ${line}\n`);
    }
  }
}

function prefixStream(stream, prefix, target = process.stdout) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const parts = buffer.split(/\r?\n/);
    buffer = parts.pop() ?? "";
    for (const line of parts) {
      if (line.length > 0) {
        target.write(`[${prefix}] ${line}\n`);
      }
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) {
      target.write(`[${prefix}] ${buffer}\n`);
    }
  });
}

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    const done = (result) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(500);
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
    socket.once("timeout", () => done(false));
  });
}

function stopPort(port) {
  try {
    if (IS_WIN) {
      const cmd = `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { if ($_ -gt 0) { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue } }`;
      execSync(`powershell -NoProfile -Command "${cmd}"`, { stdio: "ignore" });
    } else {
      execSync(`lsof -ti tcp:${port} | xargs -r kill -9`, { stdio: "ignore" });
    }
    log("launcher", `Cleared existing listener on port ${port}`);
  } catch {
    // No listener or unable to stop
  }
}

function resolvePython() {
  const venvPy = IS_WIN
    ? path.join(BACKEND_DIR, ".venv", "Scripts", "python.exe")
    : path.join(BACKEND_DIR, ".venv", "bin", "python");
  if (fs.existsSync(venvPy)) return venvPy;

  for (const candidate of IS_WIN ? ["python", "py"] : ["python3", "python"]) {
    try {
      execSync(`${candidate} --version`, { stdio: "ignore" });
      return candidate;
    } catch {
      // try next
    }
  }
  return null;
}

function checkEnvStatus() {
  if (!fs.existsSync(ENV_FILE) && fs.existsSync(ENV_EXAMPLE)) {
    fs.copyFileSync(ENV_EXAMPLE, ENV_FILE);
    log("launcher", "Created backend/.env from backend/.env.example");
  }
  if (!fs.existsSync(ENV_FILE)) {
    log("launcher", "WARNING: backend/.env not found; backend will use defaults (mock mode).");
    return;
  }

  const parsed = {};
  for (const raw of fs.readFileSync(ENV_FILE, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const eqIdx = line.indexOf("=");
    parsed[line.slice(0, eqIdx).trim()] = line.slice(eqIdx + 1).trim();
  }

  const statusOf = (key) => {
    const val = parsed[key];
    if (key === "GROQ_API_KEY" || key === "PINECONE_API_KEY") {
      return val ? "SET" : "EMPTY (mock fallback)";
    }
    if (key === "MONGODB_URI") {
      if (!val) return "EMPTY (local dev fallback)";
      return val.startsWith("mongodb+srv://")
        ? "ATLAS CONFIGURED"
        : "LOCAL CONFIGURED (fallback if stopped)";
    }
    return val || "(default)";
  };

  log("launcher", "Environment summary (backend/.env):");
  for (const k of ["GROQ_API_KEY", "PINECONE_API_KEY", "PINECONE_INDEX_NAME", "MONGODB_URI", "MOCK_MODE"]) {
    log("launcher", `  ${k.padEnd(21)} : ${statusOf(k)}`);
  }
}

function fetchHealth() {
  return new Promise((resolve) => {
    const req = http.get(
      { host: BACKEND_HOST, port: BACKEND_PORT, path: "/health", timeout: 2000 },
      (res) => {
        let body = "";
        res.on("data", (d) => (body += d));
        res.on("end", () => {
          try {
            resolve(JSON.parse(body));
          } catch {
            resolve(null);
          }
        });
      }
    );
    req.on("error", () => resolve(null));
    req.on("timeout", () => {
      req.destroy();
      resolve(null);
    });
  });
}

async function waitForBackend(maxAttempts = 40) {
  for (let i = 0; i < maxAttempts; i++) {
    if (shuttingDown) return null;
    const h = await fetchHealth();
    if (h && h.status === "ok") return h;
    await new Promise((r) => setTimeout(r, 500));
  }
  return null;
}

function openBrowser(url) {
  try {
    if (IS_WIN) {
      spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
    } else if (process.platform === "darwin") {
      spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
    } else {
      spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
    }
  } catch {
    // non-fatal
  }
}

function killTree(child) {
  if (!child || child.exitCode !== null) return;
  try {
    if (IS_WIN) {
      execSync(`taskkill /pid ${child.pid} /t /f`, { stdio: "ignore" });
    } else {
      process.kill(-child.pid, "SIGTERM");
    }
  } catch {
    try {
      child.kill("SIGTERM");
    } catch {
      // ignore
    }
  }
}

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  log("launcher", `\nReceived ${signal}. Stopping backend and frontend...`);
  for (const child of children) {
    killTree(child);
  }
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

async function main() {
  log("launcher", "RetriveOs Native Launcher (No Docker)");
  log("launcher", `Root: ${ROOT_DIR}`);

  const pythonExe = resolvePython();
  if (!pythonExe) {
    log("launcher", "ERROR: Python was not found in PATH. Install Python 3.11+ and retry.");
    process.exit(1);
  }

  checkEnvStatus();

  // Check frontend dependencies
  if (!fs.existsSync(path.join(FRONTEND_DIR, "node_modules"))) {
    log("launcher", "frontend/node_modules missing — running npm install...");
    execSync("npm install", { cwd: FRONTEND_DIR, stdio: "inherit", shell: IS_WIN });
  }

  if (SHOULD_RESTART) {
    stopPort(BACKEND_PORT);
    stopPort(FRONTEND_PORT);
    await new Promise((r) => setTimeout(r, 600));
  }

  const backendAlreadyUp = await isPortOpen(BACKEND_PORT);
  const frontendAlreadyUp = await isPortOpen(FRONTEND_PORT);

  if (backendAlreadyUp) {
    log("backend", `Port ${BACKEND_PORT} is already listening (use --restart to relaunch).`);
  } else {
    log("backend", `Starting FastAPI on http://${BACKEND_HOST}:${BACKEND_PORT} using ${pythonExe}`);
    const backend = spawn(
      pythonExe,
      ["-m", "uvicorn", "app.main:app", "--reload", "--host", BACKEND_HOST, "--port", String(BACKEND_PORT)],
      {
        cwd: BACKEND_DIR,
        stdio: ["ignore", "pipe", "pipe"],
        detached: !IS_WIN,
      }
    );
    prefixStream(backend.stdout, "backend", process.stdout);
    prefixStream(backend.stderr, "backend", process.stderr);
    backend.on("exit", (code) => {
      if (!shuttingDown) {
        log("backend", `Exited with code ${code}`);
      }
    });
    children.push(backend);
  }

  if (frontendAlreadyUp) {
    log("frontend", `Port ${FRONTEND_PORT} is already listening (use --restart to relaunch).`);
  } else {
    log("frontend", `Starting Next.js on http://localhost:${FRONTEND_PORT}`);
    const frontend = spawn(IS_WIN ? "npm.cmd" : "npm", ["run", "dev"], {
      cwd: FRONTEND_DIR,
      stdio: ["ignore", "pipe", "pipe"],
      shell: IS_WIN,
      detached: !IS_WIN,
    });
    prefixStream(frontend.stdout, "frontend", process.stdout);
    prefixStream(frontend.stderr, "frontend", process.stderr);
    frontend.on("exit", (code) => {
      if (!shuttingDown) {
        log("frontend", `Exited with code ${code}`);
      }
    });
    children.push(frontend);
  }

  const health = await waitForBackend();
  if (health) {
    log(
      "launcher",
      `Backend READY | mode=${health.mode} | storage=${health.storage_mode} | groq=${health.providers?.groq} | pinecone=${health.providers?.pinecone}`
    );
  } else {
    log("launcher", "WARNING: Backend /health did not respond in time. Check [backend] logs above.");
  }

  log("launcher", "--------------------------------------------------------");
  log("launcher", `Frontend : http://localhost:${FRONTEND_PORT}`);
  log("launcher", `Login    : http://localhost:${FRONTEND_PORT}/login`);
  log("launcher", `Backend  : http://${BACKEND_HOST}:${BACKEND_PORT}/health`);
  log("launcher", `API Docs : http://${BACKEND_HOST}:${BACKEND_PORT}/docs`);
  log("launcher", "Demo     : demo@retriveos.dev / RetriveOsDemo123!");
  log("launcher", "Press Ctrl+C to stop both servers.");
  log("launcher", "--------------------------------------------------------");

  if (SHOULD_OPEN) {
    openBrowser(`http://localhost:${FRONTEND_PORT}`);
  }

  if (children.length === 0) {
    log("launcher", "Both ports were already running; nothing new spawned.");
  }
}

main().catch((err) => {
  log("launcher", `ERROR: ${err.message}`);
  shutdown("ERROR");
});

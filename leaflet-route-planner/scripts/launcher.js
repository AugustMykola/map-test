#!/usr/bin/env node
// Simple launcher: starts the project via `npm start`, polls http://localhost:4200
// and opens the default browser (Windows: `start`) when server is up.

const { spawn, exec } = require("child_process");
const http = require("http");
const path = require("path");

const PROJECT_DIR = path.resolve(__dirname, "..");
const START_CMD = "npm";
const START_ARGS = ["start"];
const URL = "http://localhost:4200/";
const POLL_INTERVAL = 500; // ms
const TIMEOUT = 60 * 1000; // 60s

function waitForServer(url, interval, timeout) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const timer = setInterval(() => {
      const req = http.get(url, (res) => {
        clearInterval(timer);
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - start > timeout) {
          clearInterval(timer);
          reject(new Error("Timeout waiting for server"));
        }
        // else ignore and retry
      });
    }, interval);
  });
}

function openBrowserWin(url) {
  // Use start command on Windows. Provide empty title argument to avoid issues.
  exec(`start "" "${url}"`, (err) => {
    if (err) console.error("Failed to open browser:", err.message || err);
  });
}

function main() {
  console.log("Launcher: starting project with `npm start`...");

  const proc = spawn(START_CMD, START_ARGS, {
    cwd: PROJECT_DIR,
    shell: false,
    stdio: "inherit",
  });

  proc.on("error", (err) => {
    console.error("Failed to start process:", err.message || err);
    process.exit(1);
  });

  // Wait for dev server and open browser
  waitForServer(URL, POLL_INTERVAL, TIMEOUT)
    .then(() => {
      console.log("Server is up — opening browser...");
      openBrowserWin(URL);
    })
    .catch((err) => {
      console.error(
        "Launcher: server did not become ready:",
        err.message || err,
      );
    });

  // Forward termination signals
  const forward = (sig) => {
    try {
      proc.kill();
    } catch (e) {}
    process.exit();
  };
  process.on("SIGINT", forward);
  process.on("SIGTERM", forward);
}

if (require.main === module) main();

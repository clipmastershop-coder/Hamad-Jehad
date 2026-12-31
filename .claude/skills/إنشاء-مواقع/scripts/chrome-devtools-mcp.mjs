// Starts the official Chrome DevTools MCP server (used by .mcp.json).
// Uses the cloud container's Chromium when it is there, otherwise the computer's own Chrome.
// Usage statistics and sending page addresses to Google's CrUX service are off.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const VERSION = "1.17.0";
const cloudChrome = "/opt/pw-browsers/chromium";
const args = [
  "-y", `chrome-devtools-mcp@${VERSION}`,
  "--headless", "--isolated", "--no-usage-statistics", "--no-performance-crux",
];
if (existsSync(cloudChrome)) args.push("--executablePath", cloudChrome);
// Chrome refuses its own sandbox when run as root, as in the cloud container.
if (process.getuid?.() === 0) args.push("--chromeArg=--no-sandbox");

const child = spawn("npx", args, { stdio: "inherit", shell: process.platform === "win32" });
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => child.kill(s));
child.on("error", (e) => { console.error(e.message); process.exit(1); });
child.on("exit", (code) => process.exit(code ?? 0));

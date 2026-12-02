#!/usr/bin/env node
// =============================================================================
// scripts/package-extension.mjs
// Builds a Chrome Web Store zip from extension/ with the production app URL
// stamped in. The source tree keeps localhost as its dev default; the zip does
// not.
//
// Usage:
//   npm run extension:package -- --app-url https://your-app.example.com
//   EXTENSION_APP_URL=https://your-app.example.com npm run extension:package
// =============================================================================

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "extension");

function argValue(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : null;
}

function fail(message) {
  console.error(`\n  ${message}\n`);
  process.exit(1);
}

function normalizeAppUrl(raw) {
  if (!raw) {
    fail(
      "Missing app URL.\n\n  Usage: npm run extension:package -- --app-url https://your-app.example.com"
    );
  }
  let url;
  try {
    url = new URL(raw);
  } catch {
    fail(`"${raw}" is not a valid URL.`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    fail("The app URL must start with https:// (or http:// for localhost).");
  }
  const local = ["localhost", "127.0.0.1", "[::1]", "::1"].includes(url.hostname);
  if (url.protocol === "http:" && !local) {
    fail("Use https:// for a remote app URL. Plain http:// is only allowed for localhost.");
  }
  return url.href.replace(/\/$/, "");
}

const appUrl = normalizeAppUrl(argValue("--app-url") || process.env.EXTENSION_APP_URL);

try {
  execFileSync("zip", ["-v"], { stdio: "ignore" });
} catch {
  fail("The `zip` command is required. On macOS and Linux it is preinstalled.");
}

const manifest = JSON.parse(readFileSync(join(source, "manifest.json"), "utf8"));
const stage = mkdtempSync(join(tmpdir(), "trapkiller-extension-"));

try {
  const staged = join(stage, "extension");
  cpSync(source, staged, { recursive: true });

  const apiPath = join(staged, "lib/api.js");
  const api = readFileSync(apiPath, "utf8");
  const stamped = api.replace(
    /export const DEFAULT_APP_URL = "[^"]*";/,
    `export const DEFAULT_APP_URL = ${JSON.stringify(appUrl)};`
  );
  if (stamped === api) {
    fail("Could not find DEFAULT_APP_URL in extension/lib/api.js. Refusing to build a zip.");
  }
  writeFileSync(apiPath, stamped);

  const outputDir = join(root, "dist");
  mkdirSync(outputDir, { recursive: true });
  const output = join(outputDir, `trapkiller-extension-${manifest.version}.zip`);
  rmSync(output, { force: true });

  execFileSync("zip", ["-r", "-q", output, ".", "-x", "*.DS_Store"], { cwd: staged });

  const size = (statSync(output).size / 1024).toFixed(1);
  console.log(`\n  Built ${output}`);
  console.log(`  Version ${manifest.version} — ${size} KB`);
  console.log(`  App URL ${appUrl}\n`);
  console.log("  Upload this zip at https://chrome.google.com/webstore/devconsole\n");
} finally {
  rmSync(stage, { recursive: true, force: true });
}

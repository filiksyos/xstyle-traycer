#!/usr/bin/env node
/**
 * Test X API Bearer token. Run from project root:
 *   node scripts/test-x-api.mjs
 *
 * Requires X_API_BEARER_TOKEN in .env.local or environment.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv() {
  try {
    const envPath = resolve(process.cwd(), ".env.local");
    const content = readFileSync(envPath, "utf8");
    for (const line of content.split("\n")) {
      const m = line.match(/^X_API_BEARER_TOKEN=(.+)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    /* ignore */
  }
  return process.env.X_API_BEARER_TOKEN;
}

const token = loadEnv();
if (!token) {
  console.error("X_API_BEARER_TOKEN not found in .env.local or env");
  process.exit(1);
}

const decoded = (() => {
  try {
    return decodeURIComponent(token);
  } catch {
    return token;
  }
})();

console.log("Testing X API (decoded token)");
console.log("Token prefix:", decoded.slice(0, 25) + "...");
console.log("Token length:", decoded.length);
console.log("");

const url = "https://api.x.com/2/users/by/username/xdevelopers?user.fields=description";

console.log("Trying with decoded token...");
let res = await fetch(url, {
  headers: { Authorization: `Bearer ${decoded}` },
});

if (res.status === 401) {
  console.log("Decoded: 401. Trying with raw token...");
  res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

const body = await res.json().catch(() => ({}));
console.log("Status:", res.status);
console.log("Response:", JSON.stringify(body, null, 2));

if (res.ok) {
  console.log("\n✓ Token works!");
} else {
  console.log("\n✗ Token rejected. Check:");
  console.log("  1. Get token from https://console.x.com (NOT console.x.ai)");
  console.log("  2. App → Keys and Tokens → Bearer Token");
  console.log("  3. Add credits if needed (pay-per-use)");
  console.log("  4. In .env.local use raw token; if it has + or =, wrap in quotes");
  process.exit(1);
}

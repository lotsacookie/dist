import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SEED = process.argv[2] || "TomIll6/dist";
const STATE_PATH = ".github/repo-watch.json";
const INDEX_PATH = "index.html";
const TOKEN = process.env.REPO_WATCH_TOKEN || "";

function headers() {
  const h = { "User-Agent": "repo-watch", Accept: "application/vnd.github+json" };
  if (TOKEN) h.Authorization = "Bearer " + TOKEN;
  return h;
}

async function api(path) {
  const res = await fetch("https://api.github.com" + path, { headers: headers() });
  if (!res.ok) {
    throw new Error(`GitHub API ${path} failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

async function main() {
  let state = null;
  if (existsSync(STATE_PATH)) {
    try { state = JSON.parse(readFileSync(STATE_PATH, "utf8")); } catch {}
  }

  let current;
  if (state && state.id) {
    // Resolve by stable repository id, regardless of any rename since.
    current = await api(`/repositories/${state.id}`);
  } else {
    // First run: bootstrap from the known name.
    current = await api(`/repos/${SEED}`);
  }

  const fullName = current.full_name;
  const id = current.id;

  const newState = JSON.stringify({ id, full_name: fullName }, null, 2) + "\n";
  const stateChanged = !state || state.full_name !== fullName || state.id !== id;
  if (stateChanged) writeFileSync(STATE_PATH, newState);

  const html = readFileSync(INDEX_PATH, "utf8");
  const re = /var REPO = '([^']*)';/;
  const m = html.match(re);
  if (!m) {
    console.log("No `var REPO = '...'` line found in index.html; nothing to update there.");
  } else if (m[1] !== fullName) {
    writeFileSync(INDEX_PATH, html.replace(re, `var REPO = '${fullName}';`));
    console.log(`Updated REPO: '${m[1]}' -> '${fullName}'`);
  } else {
    console.log(`REPO already up to date ('${fullName}').`);
  }

  if (!stateChanged && m && m[1] === fullName) {
    console.log("No changes.");
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

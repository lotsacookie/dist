import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SEED = process.argv[2] || "TomIll6/dist";
const JSON_PATH = "repo.json";
const INDEX_PATH = "index.html";
const TOKEN = process.env.REPO_WATCH_TOKEN || "";

async function api(path) {
  const headers = { "User-Agent": "repo-watch", Accept: "application/vnd.github+json" };
  if (TOKEN) headers.Authorization = "Bearer " + TOKEN;
  const res = await fetch("https://api.github.com" + path, { headers });
  if (!res.ok) throw new Error(`GitHub API ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

async function main() {
  let state = null;
  if (existsSync(JSON_PATH)) {
    try { state = JSON.parse(readFileSync(JSON_PATH, "utf8")); } catch {}
  }

  const current = state && state.id ? await api(`/repositories/${state.id}`) : await api(`/repos/${SEED}`);
  const next = { repo: current.full_name, id: current.id };

  if (!state || state.repo !== next.repo || state.id !== next.id) {
    writeFileSync(JSON_PATH, JSON.stringify(next, null, 2) + "\n");
    console.log(`repo.json -> ${next.repo} (${next.id})`);
  } else {
    console.log(`repo.json already up to date (${next.repo})`);
  }

  const html = readFileSync(INDEX_PATH, "utf8");
  const re = /var REPO = '([^']*)';/;
  const m = html.match(re);
  if (m && m[1] !== next.repo) {
    writeFileSync(INDEX_PATH, html.replace(re, `var REPO = '${next.repo}';`));
    console.log(`index.html fallback REPO: ${m[1]} -> ${next.repo}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

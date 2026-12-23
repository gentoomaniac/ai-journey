// Checks the data files and scans everything that ships for private details.
// Prints OK and exits 0, or lists the problems and exits 1.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const problems = [];
const fail = (message) => problems.push(message);

const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

function loadScript(file) {
  const context = {window: {}};
  try {
    vm.runInNewContext(read(file), context, {filename: file});
  } catch (error) {
    fail(`${file} does not parse: ${error.message}`);
  }
  return context.window;
}

// A day ("2026-11-27") or, for events without a known day, a month ("2025-12").
const isIsoDate = (value) =>
  /^\d{4}-\d{2}(-\d{2})?$/.test(value) && !Number.isNaN(Date.parse(value));

function checkSorted(name, items) {
  items.forEach((item, i) => {
    if (!isIsoDate(item.date)) fail(`${name}[${i}] has an invalid date: ${item.date}`);
    if (i > 0 && item.date < items[i - 1].date) fail(`${name}[${i}] is not sorted by date`);
  });
}

function checkData() {
  const projects = JSON.parse(read("data/projects.json")).projects;
  const projectIds = new Set(projects.map((project) => project.id));
  const {GIT_STATS: stats} = loadScript("data/git-stats.js");
  const {EVENTS: events} = loadScript("data/events.js");
  if (!stats || !events) return fail("GIT_STATS or EVENTS is missing");

  for (const id of Object.keys(stats.projects)) {
    if (!projectIds.has(id)) fail(`git-stats has unknown project ${id}`);
  }
  for (const project of projects) {
    const projectStats = stats.projects[project.id];
    if (!projectStats) fail(`no git stats for project ${project.id}`);
    else if (projectStats.skipped) console.warn(`note: ${project.id} was skipped by the collector`);
  }

  for (const name of ["markers", "peaks", "practices"]) checkSorted(name, events[name]);
  for (const id of events.commitChartProjects) {
    if (!projectIds.has(id)) fail(`commitChartProjects has unknown project ${id}`);
  }
  for (const peak of events.peaks) {
    if (!projectIds.has(peak.project)) fail(`peak references unknown project ${peak.project}`);
    else if (!stats.projects[peak.project]?.daily?.[peak.date]) fail(`peak ${peak.date} has no commits in ${peak.project}`);
  }
}

// Amounts of money: a currency next to a number, or a number "per month". This also
// flags harmless prose such as "2 kr"; reword it rather than loosening the pattern.
const PRIVATE_PATTERNS = [
  /[\w.+-]+@[\w-]+\.\w+/, /€/, /SEK/, /\/home\//,
  /\d\s?(€|EUR\b|SEK\b|kr\b)/i, /(€|\b(EUR|SEK|kr)|\$)\s?\d/i,
  /\d[^\n]{0,12}per month/i, /per month[^\n]{0,12}\d/i,
];
// Names, domains and hosts live in research/private-patterns.txt, so this public file
// doesn't list them. The public mirror has no research/, and checks only the patterns above.
const PRIVATE_WORDS_FILE = path.join(root, "research", "private-patterns.txt");
// In the private repo the file must exist; only a copy without research/ may skip it.
if (fs.existsSync(path.join(root, "research")) && !fs.existsSync(PRIVATE_WORDS_FILE)) {
  fail("research/private-patterns.txt is missing, so the privacy scan would skip the names");
}
if (fs.existsSync(PRIVATE_WORDS_FILE)) {
  for (const line of fs.readFileSync(PRIVATE_WORDS_FILE, "utf8").split("\n")) {
    const word = line.replace(/\r/g, "").trim();
    if (word && !word.startsWith("#")) PRIVATE_PATTERNS.push(new RegExp(word, "i"));
  }
}
const BINARY_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".mp4"]);

const PAGES = ["index.html", "dk2/index.html"];

// The pages, README.md and every text file below the shipped directories.
function shippedFiles() {
  const files = [...PAGES, "README.md", "PRESENTATION.md"];
  const walk = (dir) => {
    if (!fs.existsSync(path.join(root, dir))) return;
    for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes: true})) {
      const file = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(file);
      else if (!BINARY_EXTENSIONS.has(path.extname(file).toLowerCase())) files.push(file);
    }
  };
  for (const dir of ["css", "js", "data", "assets", "dk2"]) walk(dir);
  return files.filter((file) => fs.existsSync(path.join(root, file)));
}

function scanPrivacy() {
  for (const file of shippedFiles()) {
    const text = read(file);
    for (const pattern of PRIVATE_PATTERNS) {
      const match = text.match(pattern);
      if (match) fail(`${file} contains private-looking text: ${match[0]}`);
    }
  }
}

// A missing image or poster fails the check, and so does an image without alt text, except one
// marked data-placeholder: the slide shows a dashed box with that name until the file arrives.
function checkImages() {
  for (const page of PAGES) {
    const dir = path.dirname(page);
    const exists = (src) => fs.existsSync(path.join(root, dir, src));
    for (const [, attributes] of read(page).matchAll(/<img\s([^>]*)>/g)) {
      const src = attributes.match(/(?:^|\s)src="([^"]+)"/);
      if (!src) fail(`an <img> in ${page} has no src`);
      else if (!exists(src[1]) && !/data-placeholder/.test(attributes)) fail(`image not found: ${src[1]}`);
      else if (!/(?:^|\s)alt="[^"]+"/.test(attributes)) fail(`image without alt text: ${src[1]}`);
    }
    for (const [, attributes] of read(page).matchAll(/<video\s([^>]*)>/g)) {
      for (const [, attribute, file] of attributes.matchAll(/(poster|src)="([^"]+)"/g)) {
        if (!exists(file)) fail(`video ${attribute} not found: ${file}`);
      }
    }
  }
}

checkData();
checkImages();
scanPrivacy();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("OK");

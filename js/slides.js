// Fills the list-shaped slides from window.EVENTS, so the facts live in data/events.js only.
(function () {
  const {gems, lessons, reviews, numbers, histropedia} = window.EVENTS;
  const {GIT_STATS: stats} = window;
  const FIRST_AGENT_DAY = "2026-10-24";

  function fill(id, html) {
    document.getElementById(id).innerHTML = html;
  }

  fill("gems", gems.map((gem) => `
    <div class="card">
      <h3>${Svg.escapeHtml(gem.name)}</h3>
      <div class="label">In the Gem</div>
      <p>${Svg.escapeHtml(gem.then)}</p>
      <div class="label">Today, in CLAUDE.md and the code style</div>
      <p>${Svg.escapeHtml(gem.now)}</p>
    </div>`).join(""));

  fill("lessons", lessons.map((lesson) => `
    <tr><td>${Svg.escapeHtml(lesson.happened)}</td><td>${Svg.escapeHtml(lesson.rule)}</td></tr>`).join(""));

  fill("histropedia", histropedia.map((row) => `
    <tr><td>${Svg.escapeHtml(row.before)}</td><td>${Svg.escapeHtml(row.after)}</td></tr>`).join(""));

  const fact = (item) => `
    <div class="fact"><div class="big">${Svg.escapeHtml(item.big)}</div><div class="text">${Svg.escapeHtml(item.text)}</div></div>`;
  fill("reviews", reviews.map(fact).join(""));

  // Counted from the git stats; only the typed facts in EVENTS.numbers are not.
  const commitsPerProject = Object.values(stats.projects).map((project) => Object.entries(project.daily)
    .filter(([day]) => day >= FIRST_AGENT_DAY)
    .reduce((sum, [, count]) => sum + count, 0));
  const trailers = (model) => Object.values(stats.modelsByWeek).reduce((sum, week) => sum + (week[model] || 0), 0);
  const thousands = (count) => `${(count / 1000).toFixed(1)}k`;
  const countedNumbers = [
    {big: commitsPerProject.reduce((a, b) => a + b, 0).toLocaleString("en-US"), text: "commits since Oct 24"},
    {big: String(commitsPerProject.filter((count) => count > 0).length), text: "projects with commits since then"},
    {big: `${thousands(trailers("Opus"))} / ${thousands(trailers("Sonnet"))}`, text: "Opus / Sonnet co-authored commits"},
  ];
  fill("numbers", [...countedNumbers, ...numbers].map(fact).join(""));

  // A screenshot that has not arrived yet becomes a dashed box with its name and path.
  for (const img of document.querySelectorAll("img[data-placeholder]")) {
    const showPlaceholder = () => {
      const box = document.createElement("div");
      box.className = "shot-slot";
      box.textContent = `${img.dataset.placeholder} (${img.getAttribute("src")})`;
      img.replaceWith(box);
    };
    if (img.complete && img.naturalWidth === 0) showPlaceholder();
    else img.addEventListener("error", showPlaceholder);
  }
})();

// The backup slide with the project swimlanes.
(function () {
  const {el, dayNumber, formatCount} = Svg;
  const {GIT_STATS: stats} = window;

  const WIDTH = 1440;
  const LEGEND_GROUPS = ["game", "infra", "tools", "home"];

  function drawGroupLegend(svg, groups, y) {
    Svg.legend(svg, groups.map((group) => ({label: stats.groups[group], className: `g-${group}`})), 0, y);
  }

  const SWIMLANE = {nameWidth: 245, barLeft: 255, barWidth: 400, countRight: 745, purposeLeft: 765, rowHeight: 28, top: 48};

  function drawSwimlanes() {
    const claudeProjects = Object.entries(stats.projects)
      .filter(([, project]) => project.group !== "early" && !project.skipped)
      .map(([id, project]) => {
        const days = Object.keys(project.daily).sort();
        return {id, project, firstDay: days[0], lastDay: days[days.length - 1],
          windowCommits: Object.values(project.daily).reduce((a, b) => a + b, 0)};
      })
      .sort((a, b) => a.firstDay.localeCompare(b.firstDay));

    const height = SWIMLANE.top + claudeProjects.length * SWIMLANE.rowHeight + 96;
    const svg = Svg.createChart("swimlane-chart", WIDTH, height);
    const windowFirst = dayNumber(stats.window.start);
    const windowLength = dayNumber(stats.window.end) - windowFirst + 1;
    const x = (iso) => SWIMLANE.barLeft + ((dayNumber(iso) - windowFirst) / windowLength) * SWIMLANE.barWidth;
    const gridBottom = SWIMLANE.top + claudeProjects.length * SWIMLANE.rowHeight;

    el(svg, "text", {x: SWIMLANE.nameWidth, y: 24, "text-anchor": "end", class: "tick"}, "Project");
    el(svg, "text", {x: SWIMLANE.countRight, y: 24, "text-anchor": "end", class: "tick"}, "Commits");
    el(svg, "text", {x: SWIMLANE.purposeLeft, y: 24, class: "tick"}, "What it is");

    // Weekly gridlines, labelled on Mondays every second week.
    const firstMonday = windowFirst + ((8 - new Date(windowFirst * 86400000).getUTCDay()) % 7);
    for (let day = firstMonday, week = 0; day < windowFirst + windowLength; day += 7, week++) {
      const iso = new Date(day * 86400000).toISOString().slice(0, 10);
      el(svg, "line", {x1: x(iso), y1: SWIMLANE.top - 14, x2: x(iso), y2: gridBottom, class: "grid"});
      if (week % 2 === 0) el(svg, "text", {x: x(iso), y: gridBottom + 28, "text-anchor": "middle", class: "tick"}, iso.slice(5));
    }

    claudeProjects.forEach(({project, firstDay, lastDay, windowCommits}, i) => {
      const y = SWIMLANE.top + i * SWIMLANE.rowHeight;
      const barLeft = x(firstDay);
      const barWidth = Math.max(6, x(lastDay) - barLeft + SWIMLANE.barWidth / windowLength);
      const isOlderRepo = project.first < stats.window.start;
      el(svg, "text", {x: SWIMLANE.nameWidth, y: y + 19, "text-anchor": "end", class: "label"}, project.name);
      const bar = el(svg, "rect", {x: barLeft, y: y + 4, width: barWidth, height: 18, rx: 3, class: `g-${project.group}`});
      el(bar, "title", {}, `${project.name}: ${formatCount(windowCommits)} commits, ${firstDay} to ${lastDay}`);
      if (isOlderRepo) {
        el(svg, "path", {d: `M${barLeft - 9},${y + 13} l8,-8 v16 z`, class: `g-${project.group}`});
      }
      el(svg, "text", {x: SWIMLANE.countRight, y: y + 19, "text-anchor": "end", class: "label"}, formatCount(windowCommits));
      el(svg, "text", {x: SWIMLANE.purposeLeft, y: y + 19, class: "tick"}, project.purpose);
    });
    drawGroupLegend(svg, LEGEND_GROUPS, gridBottom + 58);
    el(svg, "text", {x: 0, y: gridBottom + 88, class: "tick"}, "Triangle: the repo is older than Oct 20. Bars run from the first to the last commit in the window.");
  }

  drawSwimlanes();
})();

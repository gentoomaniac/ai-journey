// Slide 3 (overview timeline with a 2026 zoom) and slide 7 (project swimlanes).
(function () {
  const {el, createChart, dayNumber, monthKeys, monthEnd, formatCount} = Svg;
  const {GIT_STATS: stats} = window;
  const {phases, events} = window.EVENTS;

  const WIDTH = 1440;
  const GROUP_STACK_ORDER = ["early", "game", "infra", "tools", "home"];

  function commitsPerGroupAndMonth() {
    const byGroup = {};
    for (const group of GROUP_STACK_ORDER) byGroup[group] = {};
    for (const project of Object.values(stats.projects)) {
      for (const [month, count] of Object.entries(project.monthly)) {
        byGroup[project.group][month] = (byGroup[project.group][month] || 0) + count;
      }
    }
    return byGroup;
  }

  function drawGroupLegend(svg, groups, y) {
    Svg.legend(svg, groups.map((group) => ({label: stats.groups[group], className: `g-${group}`})), 0, y);
  }

  function monthScale(firstMonth, lastMonth, box) {
    const firstDay = dayNumber(`${firstMonth}-01`);
    const lastDay = dayNumber(monthEnd(lastMonth));
    return (iso) => box.left + ((dayNumber(iso) - firstDay) / (lastDay - firstDay)) * box.width;
  }

  // Stacked monthly bars from firstMonth to lastMonth; returns the x scale and the monthly totals.
  function drawMonthBars(svg, byGroup, firstMonth, lastMonth, box) {
    const x = monthScale(firstMonth, lastMonth, box);
    const months = monthKeys(firstMonth, lastMonth);
    const totals = months.map((month) => GROUP_STACK_ORDER.reduce((sum, g) => sum + (byGroup[g][month] || 0), 0));
    const maxTotal = Math.max(...totals);
    const MIN_VISIBLE_PX = 2;

    months.forEach((month, i) => {
      const left = x(`${month}-01`);
      const width = x(monthEnd(month)) - left - 2;
      let top = box.bottom;
      for (const group of GROUP_STACK_ORDER) {
        const count = byGroup[group][month] || 0;
        if (!count) continue;
        const height = Math.max(MIN_VISIBLE_PX, (count / maxTotal) * box.height);
        top -= height;
        const bar = el(svg, "rect", {x: left, y: top, width, height, class: `g-${group}`});
        el(bar, "title", {}, `${month}: ${formatCount(count)} commits, ${stats.groups[group]}`);
      }
    });
    return {x, totals, months};
  }

  function drawOverview() {
    const svg = Svg.createChart("overview-chart", WIDTH, 740);
    const byGroup = commitsPerGroupAndMonth();
    const TOP = {left: 0, width: WIDTH, bottom: 190, height: 140};
    const ZOOM = {left: 0, width: WIDTH, bottom: 580, height: 130};
    const ZOOM_TOP = 300;

    el(svg, "text", {x: 0, y: 24, class: "chart-title"}, "Commits per month, all projects, 2017 to now");
    const overview = drawMonthBars(svg, byGroup, "2017-01", "2026-12", TOP);
    for (let year = 2017; year <= 2026; year++) {
      el(svg, "text", {x: overview.x(`${year}-01-01`) + 2, y: 216, class: "tick"}, year);
    }
    const lateTotal = ["2026-10", "2026-11", "2026-12"].reduce((sum, m) => sum + overview.totals[overview.months.indexOf(m)], 0);
    const allTotal = overview.totals.reduce((a, b) => a + b, 0);
    el(svg, "text", {x: overview.x("2026-09-20"), y: 70, "text-anchor": "end", class: "label-strong"},
      `${Math.round((lateTotal / allTotal) * 100)}% of all commits fall in Oct to Dec 2026`);

    // The zoom: a wedge from the last 13 months of the overview to the full width below.
    const zoomFirst = "2025-12";
    const zoomLast = "2026-12";
    const wedgeLeft = overview.x(`${zoomFirst}-01`);
    const wedgeRight = overview.x(monthEnd(zoomLast));
    el(svg, "path", {
      d: `M${wedgeLeft},232 L${wedgeRight},232 L${WIDTH},${ZOOM_TOP - 8} L0,${ZOOM_TOP - 8} Z`,
      class: "zoom-link",
    });

    const zoomX = monthScale(zoomFirst, zoomLast, ZOOM);
    phases.forEach((phase) => {
      const left = zoomX(phase.start);
      const right = zoomX(phase.end) + (zoomX("2026-01-02") - zoomX("2026-01-01"));
      el(svg, "rect", {x: left, y: ZOOM_TOP, width: right - left, height: ZOOM.bottom - ZOOM_TOP,
        class: "band", opacity: phase.id % 2 ? 0.07 : 0.14});
      el(svg, "circle", {cx: (left + right) / 2, cy: ZOOM_TOP + 20, r: 17, class: "badge"});
      el(svg, "text", {x: (left + right) / 2, y: ZOOM_TOP + 27, class: "badge-text"}, phase.id);
    });

    const zoom = drawMonthBars(svg, byGroup, zoomFirst, zoomLast, ZOOM);

    // Later events get higher label rows, so no leader line crosses another label.
    const labelled = events.filter((event) => event.short);
    const ROW_HEIGHT = 30;
    const FIRST_ROW_Y = ZOOM_TOP + 62;
    const lateLabels = labelled.filter((event) => event.date >= "2026-10-01").reverse();
    const earlyLabels = labelled.filter((event) => event.date < "2026-10-01");
    const drawEvent = (event, row, anchor) => {
      const x = zoom.x(event.date);
      const y = FIRST_ROW_Y + row * ROW_HEIGHT;
      el(svg, "line", {x1: x, y1: y + 6, x2: x, y2: ZOOM.bottom, class: "marker"});
      el(svg, "circle", {cx: x, cy: ZOOM.bottom, r: 6, class: "dot"});
      el(svg, "text", {x: x + 8, y, "text-anchor": anchor, class: "label"}, event.short);
    };
    earlyLabels.forEach((event, i) => drawEvent(event, i, "start"));
    lateLabels.forEach((event, i) => drawEvent(event, i, "end"));

    for (const month of zoom.months) {
      const [year, number] = month.split("-");
      const name = new Date(`${month}-01`).toLocaleString("en-US", {month: "short", timeZone: "UTC"});
      const label = number === "01" || month === zoomFirst ? `${name} ${year}` : name;
      el(svg, "text", {x: zoom.x(`${month}-01`) + 2, y: ZOOM.bottom + 28, class: "tick"}, label);
    }

    phases.forEach((phase, i) => {
      const x = i * (WIDTH / phases.length);
      el(svg, "circle", {cx: x + 17, cy: 664, r: 17, class: "badge"});
      el(svg, "text", {x: x + 17, y: 671, class: "badge-text"}, phase.id);
      el(svg, "text", {x: x + 44, y: 671, class: "label"}, phase.name);
    });
    drawGroupLegend(svg, GROUP_STACK_ORDER, 722);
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
    drawGroupLegend(svg, GROUP_STACK_ORDER.slice(1), gridBottom + 58);
    el(svg, "text", {x: 0, y: gridBottom + 88, class: "tick"}, "Triangle: the repo is older than Oct 20. Bars run from the first to the last commit in the window.");
  }

  drawOverview();
  drawSwimlanes();
})();

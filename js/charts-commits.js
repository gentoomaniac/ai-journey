// Slide 8 (commits per day, stacked by project) and slide 9 (co-author trailers per week by model).
(function () {
  const {el, createChart, dayNumber, monthDay, niceStep, legend, formatCount} = Svg;
  const {GIT_STATS: stats} = window;
  const {markers, peaks} = window.EVENTS;

  const WIDTH = 1440;
  const FIRST_DAY = "2026-10-24";
  const TOP_PROJECT_COUNT = 7;

  function isoDays(first, last) {
    const days = [];
    for (let day = dayNumber(first); day <= dayNumber(last); day++) {
      days.push(new Date(day * 86400000).toISOString().slice(0, 10));
    }
    return days;
  }

  function drawYAxis(svg, box, max, label) {
    const step = niceStep(max, 5);
    for (let value = 0; value <= max; value += step) {
      const y = box.bottom - (value / max) * (box.bottom - box.top);
      el(svg, "line", {x1: box.left, x2: box.right, y1: y, y2: y, class: "grid"});
      el(svg, "text", {x: box.left - 10, y: y + 7, "text-anchor": "end", class: "tick"}, formatCount(value));
    }
    if (label) el(svg, "text", {x: box.left - 60, y: box.top - 20, class: "tick"}, label);
  }

  function drawCommitsPerDay() {
    const svg = createChart("commits-chart", WIDTH, 700);
    const box = {left: 70, right: WIDTH, top: 135, bottom: 570};
    const days = isoDays(FIRST_DAY, stats.window.end);

    const windowCommits = (project) => Object.entries(project.daily)
      .filter(([day]) => day >= FIRST_DAY)
      .reduce((sum, [, count]) => sum + count, 0);
    const ranked = Object.values(stats.projects)
      .map((project) => ({project, total: windowCommits(project)}))
      .sort((a, b) => b.total - a.total);
    const series = ranked.slice(0, TOP_PROJECT_COUNT).map(({project}, i) => ({
      name: project.name, className: `s-${i + 1}`, daily: project.daily,
    }));
    const others = ranked.slice(TOP_PROJECT_COUNT).map(({project}) => project);
    series.push({
      name: "Other projects", className: "s-other",
      daily: Object.fromEntries(days.map((day) => [day, others.reduce((sum, p) => sum + (p.daily[day] || 0), 0)])),
    });

    const dayTotals = days.map((day) => series.reduce((sum, s) => sum + (s.daily[day] || 0), 0));
    const peakTotal = Math.max(...dayTotals);
    const max = Math.ceil(peakTotal / niceStep(peakTotal, 5)) * niceStep(peakTotal, 5);
    const slot = (box.right - box.left) / days.length;
    const x = (iso) => box.left + (dayNumber(iso) - dayNumber(FIRST_DAY)) * slot;
    const y = (value) => box.bottom - (value / max) * (box.bottom - box.top);

    drawYAxis(svg, box, max, "Commits per day");

    days.forEach((day, i) => {
      let stacked = 0;
      for (const s of series) {
        const count = s.daily[day] || 0;
        if (!count) continue;
        const rect = el(svg, "rect", {
          x: x(day) + 1, y: y(stacked + count), width: slot - 2, height: y(stacked) - y(stacked + count),
          class: `segment ${s.className}`,
        });
        el(rect, "title", {}, `${day}: ${formatCount(count)} commits in ${s.name}`);
        stacked += count;
      }
      if (new Date(dayNumber(day) * 86400000).getUTCDay() === 1) {
        el(svg, "text", {x: x(day) + slot / 2, y: box.bottom + 28, "text-anchor": "middle", class: "tick"}, monthDay(day));
      }
    });

    // Later markers get lower label rows, so a leader line never crosses another label.
    const ROW_HEIGHT = 27;
    markers.forEach((marker, row) => {
      const markerX = x(marker.date) + slot / 2;
      const labelY = 24 + row * ROW_HEIGHT;
      el(svg, "line", {x1: markerX, x2: markerX, y1: labelY + 6, y2: box.bottom, class: "marker"});
      el(svg, "text", {x: markerX + 8, y: labelY, class: "label"}, `${monthDay(marker.date)} ${marker.label}`);
    });

    // A callout goes right of its bar and above the stack when it fits, else left of the bar.
    const CHAR_PX = 12;
    const CALLOUT_RISE_PX = 140;
    for (const peak of peaks) {
      const barX = x(peak.date) + slot / 2;
      const barTop = y(dayTotals[days.indexOf(peak.date)]);
      const project = stats.projects[peak.project];
      const text = `${formatCount(project.daily[peak.date])} commits in a day (${project.name}, ${monthDay(peak.date)})`;
      const fitsRight = barX + 14 + text.length * CHAR_PX < WIDTH;
      el(svg, "text", fitsRight
        ? {x: barX + 14, y: barTop - CALLOUT_RISE_PX, class: "label-strong"}
        : {x: barX - slot, y: barTop + 8, "text-anchor": "end", class: "label-strong"}, text);
    }

    legend(svg, series.slice(0, 4).map((s) => ({label: s.name, className: s.className})), box.left, 640);
    legend(svg, series.slice(4).map((s) => ({label: s.name, className: s.className})), box.left, 674);
  }

  const MODEL_CLASS = {Opus: "s-1", Sonnet: "s-2", Haiku: "s-3", Fable: "s-8", Sol: "s-7"};

  function drawModelMix() {
    const svg = createChart("models-chart", WIDTH, 700);
    const weeks = Object.keys(stats.modelsByWeek);
    const count = (week, model) => stats.modelsByWeek[week][model] || 0;
    const main = {left: 80, right: 820, top: 90, bottom: 540, models: ["Opus", "Sonnet", "Haiku"]};
    const side = {left: 910, right: WIDTH, top: 90, bottom: 540, models: ["Fable", "Sol"]};

    // Each panel has its own scale: Fable and Sol are far too small to show on the main one.
    el(svg, "text", {x: main.left, y: 28, class: "chart-title"}, "Opus, Sonnet and Haiku: co-authored commits per week");
    el(svg, "text", {x: side.left, y: 28, class: "chart-title"}, "Fable and Sol, own scale");

    const mainMax = Math.max(...weeks.map((w) => main.models.reduce((sum, m) => sum + count(w, m), 0)));
    const mainStep = niceStep(mainMax, 4);
    const mainTop = Math.ceil(mainMax / mainStep) * mainStep;
    drawYAxis(svg, main, mainTop);

    const mainSlot = (main.right - main.left) / weeks.length;
    weeks.forEach((week, i) => {
      let stacked = 0;
      for (const model of main.models) {
        const value = count(week, model);
        if (!value) continue;
        const height = (value / mainTop) * (main.bottom - main.top);
        const rect = el(svg, "rect", {
          x: main.left + i * mainSlot + 14, y: main.bottom - stacked - height,
          width: mainSlot - 28, height, class: `segment ${MODEL_CLASS[model]}`,
        });
        el(rect, "title", {}, `Week of ${week}: ${formatCount(value)} ${model}`);
        stacked += height;
      }
      el(svg, "text", {x: main.left + i * mainSlot + mainSlot / 2, y: main.bottom + 28, "text-anchor": "middle", class: "tick"}, monthDay(week));
    });

    const sideMax = Math.max(...weeks.flatMap((w) => side.models.map((m) => count(w, m))));
    const sideStep = niceStep(sideMax, 3);
    const sideTop = Math.ceil(sideMax / sideStep) * sideStep;
    drawYAxis(svg, side, sideTop);

    const sideSlot = (side.right - side.left) / weeks.length;
    weeks.forEach((week, i) => {
      side.models.forEach((model, j) => {
        const value = count(week, model);
        if (!value) return;
        const height = (value / sideTop) * (side.bottom - side.top);
        const barWidth = sideSlot / 2 - 4;
        const barX = side.left + i * sideSlot + 2 + j * (barWidth + 4);
        const rect = el(svg, "rect", {x: barX, y: side.bottom - height, width: barWidth, height, class: `segment ${MODEL_CLASS[model]}`});
        el(rect, "title", {}, `Week of ${week}: ${formatCount(value)} ${model}`);
        el(svg, "text", {x: barX + barWidth / 2, y: side.bottom - height - 8, "text-anchor": "middle", class: "tick"}, value);
      });
      el(svg, "text", {x: side.left + i * sideSlot + sideSlot / 2, y: side.bottom + 28, "text-anchor": "middle", class: "tick"}, monthDay(week));
    });

    el(svg, "text", {x: side.left, y: 52, class: "label"}, "Fable: a few commits 11-20 to 11-22");
    el(svg, "text", {x: side.left, y: 76, class: "label"}, "and design reviews, then not used again");
    legend(svg, main.models.map((m) => ({label: m, className: MODEL_CLASS[m]})), main.left, 630);
    legend(svg, side.models.map((m) => ({label: m, className: MODEL_CLASS[m]})), side.left, 630);
    el(svg, "text", {x: main.left, y: 664, class: "tick"},
      "Sol reviews complex and security tasks since 11-09. Reviews leave no trailers, so Sol is heavily undercounted.");
    el(svg, "text", {x: main.left, y: 692, class: "tick"},
      "Weeks start on Monday; the first and the last week are partial.");
  }

  drawCommitsPerDay();
  drawModelMix();
})();

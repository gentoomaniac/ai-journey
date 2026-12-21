// The backup slide with the rules: a proportional date strip above the numbered list of rules.
(function () {
  const {el, createChart, dayNumber, monthDay, escapeHtml} = Svg;
  const {practices} = window.EVENTS;

  const WIDTH = 1440;
  const AXIS_Y = 88;
  const DOT_RADIUS = 14;
  const DOT_ROW_HEIGHT = 32;
  const firstDay = dayNumber(practices[0].date);
  const lastDay = dayNumber(practices[practices.length - 1].date);
  const x = (iso) => DOT_RADIUS + ((dayNumber(iso) - firstDay) / (lastDay - firstDay)) * (WIDTH - 2 * DOT_RADIUS);

  const svg = createChart("rules-chart", WIDTH, 116);
  el(svg, "line", {x1: 0, x2: WIDTH, y1: AXIS_Y, y2: AXIS_Y, class: "grid"});

  const rulesOnDay = {};
  practices.forEach((practice, i) => {
    const row = rulesOnDay[practice.date] = (rulesOnDay[practice.date] ?? -1) + 1;
    const cy = AXIS_Y - 28 - row * DOT_ROW_HEIGHT;
    el(svg, "circle", {cx: x(practice.date), cy, r: DOT_RADIUS, class: "badge"});
    el(svg, "text", {x: x(practice.date), y: cy + 6, class: "badge-text", style: "font-size: 16px"}, i + 1);
  });

  for (const date of ["2026-11-01", "2026-12-01"]) {
    el(svg, "text", {x: x(date), y: AXIS_Y + 26, "text-anchor": "middle", class: "tick"}, date === "2026-11-01" ? "Nov" : "Dec");
  }

  document.getElementById("rules-list").innerHTML = practices.map((practice, i) => `
    <li><span class="number">${i + 1}</span><span class="date">${monthDay(practice.date)}</span><span>${escapeHtml(practice.text)}</span></li>`
  ).join("");
})();

// Small helpers shared by the chart and slide scripts. Charts are plain SVG built from window.GIT_STATS.
window.Svg = (function () {
  const NS = "http://www.w3.org/2000/svg";
  const DAY_MS = 86400000;

  function el(parent, tag, attrs, text) {
    const node = document.createElementNS(NS, tag);
    for (const [name, value] of Object.entries(attrs || {})) node.setAttribute(name, value);
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function createChart(containerId, width, height) {
    const container = document.getElementById(containerId);
    return el(container, "svg", {
      viewBox: `0 0 ${width} ${height}`,
      class: "chart",
      role: "img",
    });
  }

  const dayNumber = (iso) => Date.parse(iso) / DAY_MS;
  const monthDay = (iso) => iso.slice(5);

  // Gridline spacing that gives about `wantedTicks` lines for values up to `max`.
  function niceStep(max, wantedTicks) {
    const rough = max / wantedTicks;
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const factor = [1, 2, 5, 10].find((f) => f * magnitude >= rough);
    return factor * magnitude;
  }

  function monthKeys(firstKey, lastKey) {
    const keys = [];
    let [year, month] = firstKey.split("-").map(Number);
    const [lastYear, lastMonth] = lastKey.split("-").map(Number);
    while (year < lastYear || (year === lastYear && month <= lastMonth)) {
      keys.push(`${year}-${String(month).padStart(2, "0")}`);
      month += 1;
      if (month > 12) { month = 1; year += 1; }
    }
    return keys;
  }

  // First day of the month after `key`, as an ISO date.
  function monthEnd(key) {
    const [year, month] = key.split("-").map(Number);
    const next = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, "0")}`;
    return `${next}-01`;
  }

  // A row of colour swatches with labels. Text width is estimated: SVG cannot measure it before layout.
  const LEGEND_CHAR_PX = 11;
  function legend(svg, items, x, y) {
    let cursor = x;
    for (const item of items) {
      el(svg, "rect", {x: cursor, y: y - 16, width: 18, height: 18, rx: 3, class: item.className});
      el(svg, "text", {x: cursor + 26, y, class: "tick"}, item.label);
      cursor += 26 + item.label.length * LEGEND_CHAR_PX + 28;
    }
  }

  const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const formatCount = (n) => n.toLocaleString("en-US");

  return {el, createChart, dayNumber, monthDay, niceStep, monthKeys, monthEnd, legend, formatCount, escapeHtml};
})();

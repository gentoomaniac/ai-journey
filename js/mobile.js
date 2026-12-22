// Mobile view: on a narrow or portrait screen the deck is a scrolling document. This script
// only marks the page (`mobile` class on <html>, read by css/mobile.css and js/deck.js) and
// prepares the slides for it; it runs before deck.js.
(function () {
  const query = window.matchMedia("(max-width: 900px), (orientation: portrait) and (max-width: 1100px)");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const WIDE_CHART_VIEWBOX_WIDTH = 800;
  let prepared = false;

  // Notes become a collapsed block under their slide; charts get a wrapper that can scroll.
  function prepareSlides() {
    for (const slide of slides) {
      const notes = slide.querySelector("aside.notes");
      if (!notes) continue;
      const details = document.createElement("details");
      details.className = "mobile-notes";
      details.innerHTML = "<summary>Notes</summary>";
      details.append(...notes.cloneNode(true).childNodes);
      slide.append(details);
    }
    for (const chart of document.querySelectorAll("svg.chart")) {
      const wrapper = document.createElement("div");
      wrapper.className = "chart-scroll";
      if (chart.viewBox.baseVal.width > WIDE_CHART_VIEWBOX_WIDTH) wrapper.classList.add("wide");
      chart.replaceWith(wrapper);
      wrapper.append(chart);
      const hint = document.createElement("p");
      hint.className = "chart-hint";
      hint.textContent = "swipe sideways ↔";
      wrapper.after(hint);
      wrapper.addEventListener("scroll", () => updateScrollHint(wrapper), {passive: true});
    }
  }

  // The hint and the fade at the right edge show only while the chart really overflows.
  function updateScrollHint(wrapper) {
    const overflows = wrapper.scrollWidth > wrapper.clientWidth;
    wrapper.classList.toggle("overflowing", overflows);
    wrapper.classList.toggle("at-end", wrapper.scrollLeft + wrapper.clientWidth >= wrapper.scrollWidth - 1);
    wrapper.nextElementSibling.hidden = !overflows;
  }

  const updateScrollHints = () => {
    if (query.matches) document.querySelectorAll(".chart-scroll").forEach(updateScrollHint);
  };

  function scrollToHashSlide() {
    const number = parseInt(location.hash.slice(1), 10);
    if (slides[number - 1]) slides[number - 1].scrollIntoView();
  }

  function apply() {
    document.documentElement.classList.toggle("mobile", query.matches);
    if (query.matches) {
      if (!prepared) prepareSlides();
      prepared = true;
      updateScrollHints();
      scrollToHashSlide();
    } else {
      // Let deck.js fit the stage and show the slide from the hash again.
      window.dispatchEvent(new Event("resize"));
      window.dispatchEvent(new Event("hashchange"));
    }
  }

  query.addEventListener("change", apply);
  window.addEventListener("resize", updateScrollHints);
  window.addEventListener("load", updateScrollHints);
  window.addEventListener("hashchange", () => { if (query.matches) scrollToHashSlide(); });
  apply();
})();

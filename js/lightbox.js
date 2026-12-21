// Click a screenshot to see it large; a click or any key closes it again.
(function () {
  const box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Screenshot");
  box.innerHTML = '<img alt=""><p class="lightbox-caption"></p>';
  document.body.append(box);
  const large = box.querySelector("img");
  const caption = box.querySelector(".lightbox-caption");

  function open(src, text) {
    large.src = src;
    large.alt = text;
    caption.textContent = text;
    box.classList.add("open");
  }

  const close = () => box.classList.remove("open");

  // Screenshots in figures, and the theme-matched Lanes board inside the stack diagram's SVG.
  // A placeholder stands in for a missing file and has nothing to enlarge.
  document.addEventListener("click", (event) => {
    const img = event.target.closest(".shot img");
    if (img && img.naturalWidth > 0) {
      open(img.currentSrc || img.src, img.alt);
      return;
    }
    const image = event.target.closest('image[href^="assets/shots/"]');
    if (image) open(image.getAttribute("href"), image.querySelector("title")?.textContent || "");
  });
  box.addEventListener("click", close);

  // While it is open, keys only close it and swipes do nothing: the deck must not move to
  // another slide behind it. Browser shortcuts (Ctrl+P and the like) still work.
  const isOpen = () => box.classList.contains("open");
  window.addEventListener("keydown", (event) => {
    if (!isOpen() || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    close();
  }, true);
  for (const type of ["touchstart", "touchend"]) {
    // No preventDefault: the tap's click still reaches the overlay and closes it.
    window.addEventListener(type, (event) => { if (isOpen()) event.stopImmediatePropagation(); }, true);
  }
})();

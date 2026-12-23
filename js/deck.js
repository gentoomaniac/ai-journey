// Slide navigation, stage scaling, theme and notes toggles.
(function () {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const stage = document.querySelector(".stage");
  const counter = document.querySelector(".counter");
  const notesOverlay = document.querySelector(".notes-overlay");
  const helpOverlay = document.querySelector(".help-overlay");
  const STAGE_WIDTH = 1600;
  const STAGE_HEIGHT = 900;
  const SWIPE_MIN_PX = 60;
  let current = 0;

  // js/mobile.js shows all slides as a scrolling page; none of the stage controls apply then.
  const isMobile = () => document.documentElement.classList.contains("mobile");

  function fitStage() {
    if (isMobile()) return;
    const scale = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
    stage.style.setProperty("--scale", scale);
  }

  // A slide can build up: elements with data-step="N" appear with the Nth key press. Arriving
  // from the previous slide shows step 1; every other way in (back, #n, print) shows all.
  let shownStep = Infinity;
  const stepElements = () => Array.from(slides[current].querySelectorAll("[data-step]"));
  const lastStep = () => Math.max(0, ...stepElements().map((el) => Number(el.dataset.step)));

  function showStep(step) {
    shownStep = step;
    for (const el of stepElements()) el.classList.toggle("step-hidden", Number(el.dataset.step) > step);
  }

  function next() {
    if (shownStep < lastStep()) showStep(shownStep + 1);
    else show(current + 1, 1);
  }

  function previous() {
    if (shownStep > 1 && shownStep <= lastStep()) showStep(shownStep - 1);
    else show(current - 1);
  }

  function show(index, step = Infinity) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    showStep(step);
    slides.forEach((slide, i) => slide.classList.toggle("active", i === current));
    counter.textContent = `${current + 1} / ${slides.length}`;
    const notes = slides[current].querySelector("aside.notes");
    notesOverlay.replaceChildren(...(notes ? notes.cloneNode(true).childNodes : []));
    if (location.hash !== `#${current + 1}`) history.replaceState(null, "", `#${current + 1}`);
  }

  function showFromHash() {
    if (isMobile()) return;
    const number = parseInt(location.hash.slice(1), 10);
    show(Number.isNaN(number) ? 0 : number - 1);
  }

  function toggleTheme() {
    const root = document.documentElement;
    const isDark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = isDark ? "light" : "dark";
  }

  const toggleHelp = () => helpOverlay.classList.toggle("open");

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    // A refusal (no user gesture, or a browser that blocks it) just leaves the page as it is.
    else document.documentElement.requestFullscreen().catch(() => {});
  }

  const KEY_ACTIONS = {
    ArrowRight: next,
    ArrowDown: next,
    PageDown: next,
    " ": next,
    ArrowLeft: previous,
    ArrowUp: previous,
    PageUp: previous,
    Home: () => show(0),
    End: () => show(slides.length - 1),
    t: toggleTheme,
    n: () => document.body.classList.toggle("show-notes"),
    "?": toggleHelp,
    h: toggleHelp,
    Escape: () => helpOverlay.classList.remove("open"),
    f: toggleFullscreen,
  };

  // A clip with the focus keeps Space (play and pause) and its controls' swipes (scrubbing).
  const isVideo = (element) => element instanceof HTMLVideoElement;

  document.addEventListener("keydown", (event) => {
    const action = KEY_ACTIONS[event.key];
    if (!action || isMobile() || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === " " && isVideo(event.target)) return;
    event.preventDefault();
    action();
  });

  let swipeStartX = null;
  document.addEventListener("touchstart", (event) => {
    swipeStartX = isVideo(event.target) ? null : event.touches[0].clientX;
  });
  document.addEventListener("touchend", (event) => {
    if (swipeStartX === null || isMobile()) return;
    const dx = event.changedTouches[0].clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(dx) >= SWIPE_MIN_PX) { if (dx < 0) next(); else previous(); }
  });

  document.querySelector(".help-hint").addEventListener("click", (event) => {
    // Drop the focus, so a later Space only moves the slide and doesn't click the hint again.
    event.currentTarget.blur();
    toggleHelp();
  });
  helpOverlay.addEventListener("click", toggleHelp);

  // A tap target for full screen, since phones and tablets have no f key: the classic maximize
  // box, and the restore boxes while full screen. Hidden where the browser can't do it (Safari
  // on iPhone).
  const fullscreenHint = document.querySelector(".fullscreen-hint");
  const updateFullscreenHint = () => {
    const isFullscreen = Boolean(document.fullscreenElement);
    fullscreenHint.hidden = !document.fullscreenEnabled;
    fullscreenHint.classList.toggle("is-fullscreen", isFullscreen);
    const label = isFullscreen ? "Leave full screen" : "Full screen";
    fullscreenHint.setAttribute("aria-label", label);
    fullscreenHint.title = label;
  };
  fullscreenHint.addEventListener("click", (event) => {
    event.currentTarget.blur();
    toggleFullscreen();
  });
  document.addEventListener("fullscreenchange", updateFullscreenHint);
  updateFullscreenHint();

  window.addEventListener("resize", fitStage);
  window.addEventListener("hashchange", showFromHash);
  fitStage();
  showFromHash();
})();

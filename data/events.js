// Hand-written from research/notes.md. Dates are ISO (an event with an unknown day has just a month); lists are sorted by date.
window.EVENTS = {
  phases: [
    {id: 1, name: "Chat", start: "2025-12-01", end: "2026-01-31",
     note: "Gemini in the browser; started earlier and continued alongside everything later"},
    {id: 2, name: "Copy and paste", start: "2026-02-01", end: "2026-10-23",
     note: "Gemini chat and Gems, pasted into files by hand"},
    {id: 3, name: "Agent in the repo", start: "2026-10-24", end: "2026-11-11",
     note: "Claude Code on the work account"},
    {id: 4, name: "Scaling up", start: "2026-11-12", end: "2026-11-30",
     note: "Private plan, more projects, a second model family"},
    {id: 5, name: "Process and economy", start: "2026-12-01", end: "2026-12-20",
     note: "Token rules, max 4 agents, task boards, local models"}
  ],

  // Dated events. Those with a `short` label are drawn on the 2026 zoom of slide 3.
  events: [
    {date: "2025-12", short: "julenisse season 1", text: "First julenisse season with Gemini", project: "julenisse"},
    {date: "2026-02-12", short: "game-of-life", text: "game-of-life, written with Gemini", project: "game-of-life"},
    {date: "2026-04-01", short: "aislopgames", text: "aislopgames with the Web game developer Gem", project: "aislopgames"},
    {date: "2026-05-14", short: "IoT chat help", text: "IoT (ESP32): chat help with sample code", project: "iot"},
    {date: "2026-10-24", text: "watcher-timeline: Claude Code on the work account, first try with integrated agents in VS Code", project: "watcher-timeline"},
    {date: "2026-10-27", short: "10-27 first Claude commit", text: "First Claude Opus commit", project: "watcher-timeline"},
    {date: "2026-10-28", text: "puppet (a 2019 repo) picks up AI", project: "puppet"},
    {date: "2026-10-29", text: "AGENTS.md, REVIEW.md, worktrees, every branch reviewed", project: "watcher-timeline"},
    {date: "2026-10-29", text: "Giving back: a changelog of HistropediaJS workarounds for its authors, then a dialogue with its developer", project: "watcher-timeline"},
    {date: "2026-10-31", text: "aislopgames moves to Claude Code; a review fixes real bugs, two new games follow on 11-01", project: "aislopgames"},
    {date: "2026-11-05", text: "sandbox-game: spec first, 2,116 commits in 2 weeks", project: "sandbox-game"},
    {date: "2026-11-09", short: "11-09 Sol reviews", text: "ChatGPT Plus and opencode: GPT 6.1 Sol becomes the code reviewer on the private projects", project: "claude-rules"},
    {date: "2026-11-12", text: "Private plan, rules repo becomes the source of truth", project: "claude-rules"},
    {date: "2026-11-24", text: "agent-bus: v0.1 to v0.3 in 3 days", project: "agent-bus"},
    {date: "2026-11-27", short: "11-27 HistropediaJS 1.8.0", text: "HistropediaJS 1.8.0 adds API for four of those workarounds", project: "watcher-timeline"},
    {date: "2026-12-15", text: "Lanes: plan first, v0.1 the same day", project: "lanes"},
    {date: "2026-12-16", text: "720 commits in one day, PR-only merges", project: "lanes"},
    {date: "2026-12-20", short: "12-20 back to modding", text: "Back to Dungeon Keeper 2 modding, now with local models", project: "dk2-mod"}
  ],

  // Markers on the commit-volume chart (slide 8).
  markers: [
    {date: "2026-11-09", label: "ChatGPT Plus, Sol reviews"},
    {date: "2026-11-12", label: "Private plan"},
    {date: "2026-11-13", label: "Upgrade 1"},
    {date: "2026-11-27", label: "Upgrade 2: top flat-rate plan"}
  ],

  // Peak days called out on slide 8; the commit count comes from the git stats.
  peaks: [
    {date: "2026-11-27", project: "watcher-tools"},
    {date: "2026-12-16", project: "lanes"}
  ],

  // Slide 11: how the rules grew.
  practices: [
    {date: "2026-10-29", text: "Every branch reviewed; helpers work in worktrees"},
    {date: "2026-11-02", text: "Helpers on Sonnet, model chosen per task"},
    {date: "2026-11-03", text: "Delegate by task size; sub coordinators dropped"},
    {date: "2026-11-08", text: "Atomic commits become a global rule"},
    {date: "2026-11-09", text: "GPT 6.1 Sol (via opencode) reviews private projects"},
    {date: "2026-11-12", text: "Rules repo is the source of truth"},
    {date: "2026-11-16", text: "Sol is written into the rules repo"},
    {date: "2026-11-18", text: "Token budget rules; no sub-sub-agents"},
    {date: "2026-11-20", text: "Test the last commit only; bisect on failure"},
    {date: "2026-11-25", text: "Gate push on checks"},
    {date: "2026-11-26", text: "No /tmp: scratch goes to a cache folder"},
    {date: "2026-12-02", text: "Max 4 agents at once"},
    {date: "2026-12-09", text: "Developers rarely get Opus"},
    {date: "2026-12-15", text: "ways-of-working documents the setup"},
    {date: "2026-12-16", text: "PR-only merges and a revert guard"},
    {date: "2026-12-16", text: "Task queue moves to Lanes boards"}
  ],

  // Slide 12: from the "Lessons learned" table in ways-of-working.
  lessons: [
    {happened: "A failing check printed its exit code, and the same command line still committed and pushed to main",
     rule: "Chain commit, merge and push on the check with &&, never after ;"},
    {happened: "A worker's cd failed, and its git reset --hard ran in the main checkout",
     rule: "cd <worktree> && ... on every command; merges happen in a dedicated worktree"},
    {happened: "About 9 agents in parallel: checks timed out, RAM ran out",
     rule: "At most four agents at once"},
    {happened: "A visual fix was called good from one frame",
     rule: "Look at the output yourself before claiming it works"},
    {happened: "A redesign quietly dropped a deliberate security choice of the original",
     rule: "Find the original's deliberate choices first; flag any departure"},
    {happened: "A resumed worker re-read 300k tokens",
     rule: "A fresh worker per fix round, with a hand-off brief"}
  ],

  // Slide 6: workarounds in watcher-timeline and the HistropediaJS 1.8.0 API that replaces them.
  histropedia: [
    {before: "Capped row spacing by wrapping a function", after: "article.autoStacking.maxRowSpacing"},
    {before: "Private mouseover hit test for touch", after: "getArticleAtPoint()"},
    {before: "Private counters for an image loading screen", after: "image load events, image.loading"},
    {before: "Stopping pan and zoom while a card is held", after: "disableDragging(), enableUserControl"}
  ],

  // Slide 4: the three Gems next to the matching lines in today's rules.
  gems: [
    {name: "Web game developer",
     then: "Small contained changes. Ask before a major refactor. Ask before fixing other things.",
     now: "Atomic commits. A worker changes only what its brief asks for."},
    {name: "Fellow SRE",
     then: "Pragmatic. Business value over best practice. Less is more; celebrate deleting code.",
     now: "Choose the simplest thing that works. If a line has no purpose, remove it."},
    {name: "Gopher-0",
     then: "Socratic Go mentor. Mechanical sympathy over Clean Code. Zen of Python. Stdlib first.",
     now: "The Zen of Python is the guiding text, in any language: readability counts, explicit over implicit, flat over nested. Clean Code is mostly BS."}
  ],

  // Slide 13: concrete review catches.
  reviews: [
    {big: "11", text: "high findings from Sol on a branch Sonnet had approved (local-harness)"},
    {big: "2", text: "sandbox escapes found by Opus probes (local-harness)"},
    {big: "5", text: "bugs found by the security review before release (pixel-tracker)"},
    {big: "153 → 8.6", text: "ms p95 after profiling first (Lanes load test)"}
  ],

  // Slide 17: the facts that are not in the git stats; the counted ones are added by js/slides.js.
  numbers: [
    {big: "11", text: "coordinator sessions in parallel"}
  ]
};

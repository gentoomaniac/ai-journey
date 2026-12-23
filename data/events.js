// Hand-written from research/notes.md. Dates are ISO; lists are sorted by date.
window.EVENTS = {
  // The projects the commit-volume chart names, in stacking order: only those the deck has
  // introduced by then. The chart stops at 11-27, so Lanes and later projects stay out of it.
  commitChartProjects: ["watcher-tools", "sandbox-game", "watcher-timeline", "watcher-sandbox", "agent-bus", "dk2-mod"],

  // Markers on the commit-volume chart.
  markers: [
    {date: "2026-11-09", label: "ChatGPT Plus, Sol reviews"},
    {date: "2026-11-12", label: "Private plan"},
    {date: "2026-11-13", label: "Upgrade 1"},
    {date: "2026-11-27", label: "Upgrade 2"}
  ],

  // Peak days called out on the commit-volume chart; the commit count comes from the git stats.
  peaks: [
    {date: "2026-11-27", project: "watcher-tools"}
  ],

  // The backup slide "How the rules grew".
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
    {date: "2026-12-16", text: "Task queue moves to Lanes boards"},
    {date: "2026-12-22", text: "Coordinators switch to Opus 5.6"}
  ],

  // From the "Lessons learned" table in ways-of-working: the three incidents the deck tells.
  lessons: [
    {happened: "About 9 agents in parallel: checks timed out, RAM ran out",
     rule: "At most four agents at once"},
    {happened: "A worker's cd failed, and its git reset --hard ran in the main checkout",
     rule: "cd <worktree> && ... on every command; merges happen in a dedicated worktree"},
    {happened: "A resumed worker re-read 300k tokens",
     rule: "A fresh worker per fix round, with a hand-off brief"}
  ],

  // The Gem rule next to the matching line in today's rules.
  gem: {
    name: "Web game developer",
    then: "Small contained changes. Ask before a major refactor. Ask before fixing other things.",
    now: "Atomic commits: one change each. An agent changes only what it was asked to."
  },

  // The backup slide "Numbers": the facts that are not in the git stats; the counted ones are added by js/slides.js.
  numbers: []
};

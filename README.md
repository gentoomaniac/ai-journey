# My AI journey

A slide deck for a talk to colleagues: from copy and paste with Gemini to a coordinator with
Sonnet workers, reviewers and a second model family, in about a year. A static site: plain
HTML, CSS and JavaScript, no build step, no external requests, so it works offline.

## Open and present it

Open `index.html` in a browser (`file://` works), or run `make serve` and open
http://127.0.0.1:8000/. It serves only the shipped files (index.html, css, js, data, assets, dk2),
not research/ or the deploy key; `PORT=` and `BIND=` change the address.

| Key | Action |
|-----|--------|
| Right, Down, Space, Page Down | next slide |
| Left, Up, Page Up | previous slide |
| Home, End | first, last slide |
| `t` | toggle light and dark theme (starts with the system theme) |
| `n` | show or hide the speaker notes |
| `f` | full screen (or tap the maximize box in the corner, on phones and tablets) |
| click a picture | show it large; a click or any key closes it |
| `?`, `h` | show or hide the key list (or click "? keys" in the corner); Esc closes it |

The URL hash (`#7`) holds the current slide, so a reload stays on it. Swiping works on touch
screens. The 16:9 stage scales to the window.

On a phone or other narrow or portrait screen (up to 900px wide, or portrait up to 1100px) the
deck is a scrolling page instead: all slides stacked, text reflowed, the speaker notes folded
under each slide, `#12` scrolls to slide 12. Navigation keys, swipes and the overlays are off
there; clicking a picture still shows it large. `js/mobile.js` switches it on, `css/mobile.css`
styles it.

PDF: print from Chrome (A4 or any size, background graphics on). Every slide is one page.

## Structure

- `index.html` has the slides, each with its speaker notes in an `aside class="notes"`.
- `css/` has the theme colours (`theme.css`), the deck layout and print rules, and the chart styles.
- `js/` has one file per concern: deck navigation, SVG helpers, the charts, the rules timeline and
  the list-shaped slides.
- `data/events.js` is hand-written (the projects and markers of the commit chart, rules, lessons, the Gem rule, numbers).
  `data/git-stats.js` is generated. `data/projects.json` lists the repos to read.

## Regenerate the data

```sh
make data
```

This makes a `.venv`, installs `click` and runs `scripts/collect.py` over the repos in
`data/projects.json`. A repo that is missing is skipped with a warning. The Dungeon Keeper 2 mod
lives outside `~/git`; set `DK2_MOD_REPO` if it is somewhere else.

## Checks and screenshots

```sh
make check   # node --check on every script, data file sanity, images exist, privacy scan
make shots   # one PNG per slide and theme, via headless Chrome
make markdown   # PRESENTATION.md (text, screenshots, notes) and assets/slides of each deck, for GitHub
```

## Public mirror

`public/` is a git-ignored clone of the public mirror, with its own history. `make publish` runs
the checks, copies only the deck files into it (never `research/`), refuses if a private word
from `research/private-patterns.txt` shows up, then commits and pushes. Set it up once in the main checkout
(the deploy key lives there) with `git clone <mirror url> public`.

## A second deck: remastering Dungeon Keeper 2

`dk2/` holds a second, stand-alone deck about an unofficial fan project: replacing the drawing of
Dungeon Keeper 2 (1999) with the help of AI, without its source code. Open `dk2/index.html`, or read
[its Markdown version](dk2/PRESENTATION.md). It has its own `dk2/deck.css` and `dk2/assets/` and reuses
the shared `css/` and `js/`. `make serve` serves it at `/dk2/`.

The project is not affiliated with the game's publisher. The game, its name and its original art belong
to their owners; the pictures are here only to show the work.

## Privacy

`data/git-stats.js` holds counts only: commits per day and month, and co-author trailers per
week by model family. No commit subjects, authors, emails or paths. `make check` scans every
file that ships for private details and fails if it finds any. `research/` is not part of the
site. The names and hosts the scan looks for are listed in `research/private-patterns.txt`, not in
the script.

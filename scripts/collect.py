"""Collect commit counts from the repos in data/projects.json into data/git-stats.js.

The output holds counts only: no subjects, authors, emails or paths.
"""

import datetime as dt
import json
import re
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

import click

ROOT = Path(__file__).resolve().parent.parent
WINDOW_START = dt.date(2026, 10, 20)
WINDOW_END = dt.date(2026, 12, 20)

# First match wins. Copilot/Codex trailers come from upstream contributors, not from me.
MODEL_FAMILIES = [
    (re.compile(r"copilot|codex", re.I), None),
    (re.compile(r"opus", re.I), "Opus"),
    (re.compile(r"sonnet", re.I), "Sonnet"),
    (re.compile(r"haiku", re.I), "Haiku"),
    (re.compile(r"fable", re.I), "Fable"),
    (re.compile(r"gpt.*sol|sol.*gpt|\bsol\b", re.I), "Sol"),
]

FIELD_SEP = "\x1f"
TRAILER_SEP = "\x1e"
LOG_FORMAT = (
    f"%H{FIELD_SEP}%as{FIELD_SEP}"
    f"%(trailers:key=Co-Authored-By,valueonly,separator={TRAILER_SEP})"
)


def model_family(trailer):
    for pattern, family in MODEL_FAMILIES:
        if pattern.search(trailer):
            return family
    return None


def week_start(day):
    return day - dt.timedelta(days=day.weekday())


def read_commits(repo):
    """Return (date, set of model families) per unique commit hash."""
    log = subprocess.run(
        ["git", "-C", str(repo), "log", "--all", f"--format={LOG_FORMAT}%x00"],
        capture_output=True, text=True, check=True,
    ).stdout
    commits = {}
    for record in log.split("\x00"):
        record = record.strip("\n")
        if not record:
            continue
        sha, day, trailers = record.split(FIELD_SEP, 2)
        families = {model_family(t) for t in trailers.split(TRAILER_SEP) if t.strip()}
        commits[sha] = (dt.date.fromisoformat(day), families - {None})
    return commits.values()


def collect_project(project, repo, models_by_week):
    commits = [commit for commit in read_commits(repo) if commit[0] <= WINDOW_END]
    daily, monthly = Counter(), Counter()
    for day, families in commits:
        monthly[day.strftime("%Y-%m")] += 1
        if day >= WINDOW_START:
            daily[day.isoformat()] += 1
        for family in families:
            models_by_week[week_start(day).isoformat()][family] += 1
    days = sorted(day for day, _ in commits)
    if not days:
        return None
    return {
        "first": days[0].isoformat(),
        "last": days[-1].isoformat(),
        "total": len(days),
        "daily": dict(sorted(daily.items())),
        "monthly": dict(sorted(monthly.items())),
    }


@click.command()
@click.option("--projects", "projects_file", type=click.Path(exists=True, path_type=Path),
              default=ROOT / "data" / "projects.json", show_default=True)
@click.option("--repo", "repo_overrides", multiple=True, metavar="ID=PATH",
              help="Repo path for a project that has none in the projects file.")
@click.option("--out", type=click.Path(path_type=Path),
              default=ROOT / "data" / "git-stats.js", show_default=True)
def main(projects_file, repo_overrides, out):
    """Write commit statistics for every project in PROJECTS to OUT."""
    projects_config = json.loads(projects_file.read_text())
    projects = projects_config["projects"]
    repo_paths = dict(override.split("=", 1) for override in repo_overrides)
    models_by_week = defaultdict(Counter)
    stats = {}
    for project in projects:
        display = {"name": project["name"], "purpose": project["purpose"], "group": project["group"]}
        repo = repo_paths.get(project["id"]) or project.get("repo")
        repo = Path(repo).expanduser() if repo else None
        has_repo = repo is not None and (repo / ".git").exists()
        collected = collect_project(project, repo, models_by_week) if has_repo else None
        if collected is None:
            reason = "no commits up to the window end" if has_repo else "no git repo at its path"
            click.echo(f"warning: skipping {project['id']}, {reason}", err=True)
            # No commits, so charts and totals treat it as an empty project.
            collected = {"skipped": True, "total": 0, "daily": {}, "monthly": {}}
        stats[project["id"]] = {**display, **collected}

    data = {
        "window": {"start": WINDOW_START.isoformat(), "end": WINDOW_END.isoformat()},
        "groups": projects_config["groups"],
        "projects": stats,
        "modelsByWeek": {week: dict(counts) for week, counts in sorted(models_by_week.items())},
    }
    out.write_text("window.GIT_STATS = " + json.dumps(data, indent=1) + ";\n")
    click.echo(f"wrote {out.name}: {len(stats)} projects")


if __name__ == "__main__":
    main()

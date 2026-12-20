"""Start a private draft folder or check an educational campaign. No network calls."""
import argparse
import json
from pathlib import Path
import re
import shutil
import hashlib
from urllib.parse import parse_qs, urlsplit

REPO = Path(__file__).resolve().parents[1]


def start(name):
    if not re.fullmatch("[a-z0-9][a-z0-9-]{0,60}", name):
        raise SystemExit("Use a short lowercase name with letters, numbers and hyphens.")
    target = REPO / "outputs" / name
    if target.exists():
        raise SystemExit("That folder exists. Pick another name to keep your drafts.")
    target.mkdir(parents=True)
    shutil.copy(REPO / "starter/product.md", target)
    prompt = (REPO / "starter/prompt.md").read_text(encoding="utf-8")
    (target / "prompt.md").write_text(prompt.replace("MY-PRODUCT", name), encoding="utf-8")
    print(f"Complete outputs/{name}/product.md. Open the project in Codex and run outputs/{name}/prompt.md.")


def check_capture_example(folder):
    errors = []
    destinations = set()
    for file, channel in [("article.md", "blog"), ("newsletter.md", "newsletter"),
                          ("x.txt", "x"), ("linkedin.txt", "linkedin")]:
        path = folder / file
        if not path.is_file():
            errors.append("Missing " + file)
            continue
        text = path.read_text(encoding="utf-8").strip()
        links = re.findall(r"https?://[^\s)]+", text)
        if len(links) != 1 or len(text) < 40:
            errors.append(f"{file} needs copy and one destination")
            continue
        url = urlsplit(links[0])
        destinations.add((url.hostname, url.path, url.fragment))
        tags = parse_qs(url.query)
        if not url.hostname or tags.get("utm_source") != [channel] or not tags.get("utm_campaign"):
            errors.append(f"{file} needs a real URL with source {channel} and a campaign")
        if channel == "x" and len(text.replace(links[0], "x" * 23)) > 280:
            errors.append("Shorten the X draft and verify it in the composer")
    if len(destinations) > 1:
        errors.append("The links lead to different destinations. Check the intended action.")
    for story, movie in [("story.json", "short.mp4"), ("alternate.json", "alternate.mp4")]:
        if not (folder / movie).is_file() or (folder / movie).stat().st_size < 1000:
            errors.append("Missing or empty " + movie)
        path = folder / story
        if not path.is_file():
            errors.append("Missing " + story)
            continue
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            if not data["shots"]:
                errors.append("No shots in " + story)
            for shot in data["shots"]:
                if not (folder / shot["file"]).is_file():
                    errors.append("Missing capture " + shot["file"])
                if not shot["headline"] or not shot["caption"] or shot["seconds"] <= 0:
                    errors.append("Incomplete shot in " + story)
        except (ValueError, TypeError, KeyError) as exc:
            errors.append(f"Check {story} structure ({exc})")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"{folder.name} passed file and link checks. Review the claims, composer length, playback and destination yourself.")


def check(folder):
    if not (folder / "logs/runs.jsonl").is_file() and (folder / "story.json").is_file() and (folder / "alternate.json").is_file():
        return check_capture_example(folder)
    paths = ["business.md", "strategy.md", "hooks.md", "article.md", "newsletter.md",
             "theme.md", "storyboard.md", "short.mp4", "x.txt", "linkedin.txt", "review.md"]
    problems = []
    logged = {}
    history = folder / "logs/runs.jsonl"
    if history.exists():
        for line in history.read_text().splitlines():
            row = json.loads(line)
            for item in row["outputs"]:
                saved = folder / item["snapshot"]
                if not saved.is_file() or hashlib.sha256(saved.read_bytes()).hexdigest() != item["sha256"]:
                    problems.append("Check saved file " + item["snapshot"])
                logged[item["path"]] = item["sha256"]
    for name in paths:
        f = folder / name
        if not f.is_file() or not f.stat().st_size:
            problems.append("Missing " + name)
            continue
        if hashlib.sha256(f.read_bytes()).hexdigest() != logged.get(name):
            problems.append("Log the current version of " + name)
        if name == "x.txt" and len(re.sub(r"https?://\S+", "x" * 23, f.read_text().strip())) > 280:
            problems.append("Check the X composer length")
        if name == "short.mp4":
            with f.open("rb") as movie:
                if f.stat().st_size < 1000 or b"ftyp" not in movie.read(32):
                    problems.append("Check the MP4 container")
    if problems:
        raise SystemExit("\n".join(problems))
    print("Files and snapshots match. Confirm factual claims and watch the complete video.")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("action", choices=["new", "check"])
    cli.add_argument("target", help="new project slug or existing folder to check")
    args = cli.parse_args()
    if args.action == "new":
        start(args.target)
    else:
        check(Path(args.target))

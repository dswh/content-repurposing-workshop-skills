"""Rank a local sample or one SocialCrawl MCP response. No internet requests."""
import argparse
from collections import defaultdict
import json
from pathlib import Path


def normalize(report):
    if isinstance(report, list):
        yield from report
        return
    networks = {"twitter/search/tweets": "X", "linkedin/search/posts": "LinkedIn"}
    network = networks.get(report.get("endpoint"))
    if not network or not report.get("rows"):
        raise ValueError("Expected a list of selected examples or a connector search response with rows.")
    for row in report["rows"]:
        p = row["post"]
        metrics = p.get("engagement") or {}
        yield dict(product="Candidates", network=network, url=p.get("url"),
                   reactions=metrics.get("likes"), comments=metrics.get("comments"),
                   excerpt=" ".join(((p.get("content") or {}).get("text") or "").split()[:10]))


def rank(report):
    seen = set()
    groups = defaultdict(list)
    for item in normalize(report):
        url = (item.get("url") or "").split("?")[0].rstrip("/")
        key = (item.get("product", "Candidates"), item["network"])
        if not url.startswith("https://") or (key, url) in seen:
            continue
        seen.add((key, url))
        groups[key].append(item)
    for group, rows in groups.items():
        yield group, sorted(rows, key=lambda p: (
            p.get("reactions") if p.get("reactions") is not None else -1,
            p.get("comments") if p.get("comments") is not None else -1), reverse=True)


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("file", type=Path, nargs="?", default=Path("research/posts.json"))
    for (product, platform), posts in rank(json.loads(args.parse_args().file.read_text(encoding="utf-8"))):
        print(f"\n{product} / {platform}")
        for i, p in enumerate(posts, 1):
            count, comments = p.get("reactions"), p.get("comments")
            label = "likes" if platform == "X" else "reactions"
            print(f"{i if count is not None else '?'}  {count if count is not None else '?'} {label}"
                  f"  {comments if comments is not None else '?'} responses  {p['excerpt']}\n   {p['url']}")

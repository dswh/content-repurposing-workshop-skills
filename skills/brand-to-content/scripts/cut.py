"""Cut one unambiguous passage at SRT cue boundaries. Requires Python 3.9+ and FFmpeg."""

import argparse
import html
import json
import re
import shutil
import subprocess
import tempfile
import unicodedata
from pathlib import Path


def fail(reason):
    raise SystemExit(reason)


def milliseconds(s):
    h, m, sec, frac = map(int, re.split(r"[:,.]", s))
    return ((h * 60 + m) * 60 + sec) * 1000 + frac


def stamp(v):
    s, ms = divmod(v, 1000)
    m, s = divmod(s, 60)
    h, m = divmod(m, 60)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def words(s):
    # Keep combining marks in words, including vowel marks in Indian scripts.
    normalized = unicodedata.normalize("NFC", s.casefold())
    return "".join(
        c if c.isalnum() or unicodedata.category(c).startswith("M") else " "
        for c in normalized
    ).split()


def read_srt(path):
    result = []
    time = r"(\d{1,3}:\d\d:\d\d[,.]\d{3})"
    for segment in re.split(r"\n\s*\n", path.read_text(encoding="utf-8-sig").strip()):
        match = re.fullmatch(
            r"(?:\d+\s+)?" + time + r"\s*-->\s*" + time + r"[^\n]*\n(.+)",
            segment.strip(),
            re.DOTALL,
        )
        if not match:
            fail("Malformed SRT block " + str(len(result) + 1))
        a, b = map(milliseconds, match.group(1, 2))
        plain = html.unescape(re.sub(r"<[^>]+>", "", match[3]))
        line = " ".join(plain.split())
        if a >= b or (result and a < result[-1][0]):
            fail("Check cue ordering and length at block " + str(len(result) + 1))
        result.append((a, b, line))
    return result


def locate(tokens, ids, phrase, is_start):
    seq = words(phrase)
    if not seq:
        fail("Give a nonempty phrase.")
    found = [
        i
        for i, v in enumerate(tokens)
        if v == seq[0] and tokens[i : i + len(seq)] == seq
    ]
    if len(found) != 1:
        fail(f'{len(found)} matches for "{phrase}". Use a unique verbatim phrase.')
    i = found[0] if is_start else found[0] + len(seq) - 1
    j = i - 1 if is_start else i + 1
    if 0 <= j < len(ids) and ids[i] == ids[j]:
        fail(
            f"Phrase boundary falls inside cue {ids[i] + 1}. Select the whole cue or refine a copy of the SRT."
        )
    return ids[i], ids[found[0]], ids[found[0] + len(seq) - 1]


def probe(p):
    return json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration:stream=codec_type,width,height",
                "-of",
                "json",
                str(p),
            ]
        )
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    for k in ["video", "srt", "out"]:
        p.add_argument("--" + k, required=True, type=Path)
    for k in ["start", "end"]:
        p.add_argument("--" + k, required=True)
    for k in ["preview", "portrait", "no-burn"]:
        p.add_argument("--" + k, action="store_true")
    a = p.parse_args()
    source = a.video.resolve()
    if a.out.is_symlink():
        fail("Choose a fresh output path.")
    out = a.out.resolve()
    if not source.is_file() or not a.srt.is_file():
        fail("Supply a local video and its matching SRT.")
    if out.suffix.lower() != ".mp4":
        fail("Choose an MP4 output filename.")
    cues = read_srt(a.srt)
    tokens = []
    ids = []
    for i, (_, _, t) in enumerate(cues):
        block = words(t)
        tokens.extend(block)
        ids.extend([i] * len(block))
    left, _, opening_end = locate(tokens, ids, a.start, True)
    right, closing_start, _ = locate(tokens, ids, a.end, False)
    if left > right:
        fail("End phrase occurs before start phrase.")
    if opening_end > right or closing_start < left:
        fail(
            "The selected cut would omit part of a supplied phrase. Check the boundaries."
        )
    start = cues[left][0]
    stop = cues[right][1]
    group = cues[left : right + 1]
    if any(x[1] > y[0] for x, y in zip(group, group[1:])):
        fail("Overlapping captions. Correct the selected passage first.")
    print("Before  ", cues[left - 1][2] if left else "(beginning)")
    print("Passage ", " ".join(t for _, _, t in group))
    print("After   ", cues[right + 1][2] if right + 1 < len(cues) else "(end)")
    if a.preview:
        return
    for exe in ["ffprobe", "ffmpeg"]:
        if not shutil.which(exe):
            fail("Missing " + exe)
    meta = probe(source)
    if not meta.get("format", {}).get("duration"):
        fail("No usable video duration. Export a local MP4 and try again.")
    if stop > 1000 * float(meta["format"]["duration"]) + 40:
        fail("Selection extends past the source. Verify the SRT.")
    if not {"audio", "video"}.issubset({s["codec_type"] for s in meta["streams"]}):
        fail("Expected both video and audio.")
    dest = [out, out.with_suffix(".srt"), out.with_suffix(".json")]
    if any(f.exists() or f.is_symlink() for f in dest):
        fail("Output already exists. Choose a fresh name.")
    out.parent.mkdir(parents=True, exist_ok=True)
    subs = "".join(
        f"{i}\n{stamp(s - start)} --> {stamp(e - start)}\n{t}\n\n"
        for i, (s, e, t) in enumerate(group, 1)
    )
    with tempfile.TemporaryDirectory(dir=out.parent) as folder:
        tmp = Path(folder)
        (tmp / "clip.srt").write_text(subs, encoding="utf-8")
        length = (stop - start) / 1000
        cmd = [
            "ffmpeg",
            "-v",
            "error",
            "-nostdin",
            "-n",
            "-ss",
            str(start / 1000),
            "-i",
            str(source),
            "-t",
            str(length),
            "-map",
            "0:v:0",
            "-map",
            "0:a:0",
            "-map_metadata",
            "-1",
            "-map_chapters",
            "-1",
        ]
        if a.portrait:
            vf = "scale=1080:1340:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=1080:1920:(ow-iw)/2:(oh-ih)/2-115:color=0x0B1426,setsar=1"
            if not a.no_burn:
                filters = subprocess.check_output(
                    ["ffmpeg", "-hide_banner", "-filters"], text=True
                )
                if " subtitles " not in filters:
                    fail(
                        "This FFmpeg lacks subtitles. Add --no-burn to use the separate SRT."
                    )
                vf += ",subtitles=clip.srt:force_style='FontSize=11,MarginL=22,MarginR=22,MarginV=53,Bold=1,Outline=0,Shadow=0,Alignment=2'"
            cmd += ["-vf", vf]
        else:
            cmd += ["-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2"]
        cmd += [
            "-af",
            f"afade=t=in:d=0.012,afade=t=out:st={max(0, length - 0.045)}:d=0.045",
            "-c:v",
            "libx264",
            "-crf",
            "18",
            "-preset",
            "veryfast",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "160k",
            "-movflags",
            "+faststart",
            "clip.mp4",
        ]
        subprocess.run(cmd, cwd=tmp, check=True)
        report = probe(tmp / "clip.mp4")
        if not {"audio", "video"}.issubset(
            {s["codec_type"] for s in report["streams"]}
        ):
            fail("Output is missing audio or video. Check the selected passage.")
        if abs(float(report["format"]["duration"]) - length) > 0.12:
            fail(
                "Rough cut duration differs from the selected passage. Review the source."
            )
        record = {
            "source": source.name,
            "srt": a.srt.name,
            "first_cue": left + 1,
            "last_cue": right + 1,
            "in_ms": start,
            "out_ms": stop,
            "first": group[0][2],
            "last": group[-1][2],
            "portrait": a.portrait,
            "burned": a.portrait and not a.no_burn,
            "media": report,
        }
        (tmp / "clip.json").write_text(
            json.dumps(record, indent=2) + "\n", encoding="utf-8"
        )
        for f in dest:
            with (tmp / ("clip" + f.suffix)).open("rb") as src, f.open("xb") as target:
                shutil.copyfileobj(src, target)
        print(*dest, sep="\n")


if __name__ == "__main__":
    main()

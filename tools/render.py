"""Render one vertical story from a local JSON file with Pillow and FFmpeg."""
import argparse
import json
from pathlib import Path
from subprocess import Popen, PIPE, run
from tempfile import TemporaryDirectory

from PIL import Image, ImageDraw, ImageFont, ImageOps

FONT = Path(__file__).parent / "type" / "Manrope.ttf"
W, H, FPS = 720, 1280, 24


def font(size, weight):
    face = ImageFont.truetype(str(FONT), size)
    face.set_variation_by_name(weight)
    return face


def fit(draw, lines, size, weight):
    for n in range(size, 25, -1):
        face = font(n, weight)
        if max(draw.textlength(t, font=face) for t in lines) <= 616:
            return face
    raise ValueError("Break this text into shorter lines: " + " ".join(lines))


def frame_base(doc, shot, index):
    paper, ink, accent, rule = doc["colors"]
    frame = Image.new("RGB", (W, H), paper)
    d = ImageDraw.Draw(frame)
    for label, size, y, weight, color in [
        ("headline", 68, 87, "ExtraBold", ink),
        ("caption", 39, 858, "Bold", ink)
    ]:
        lines = shot[label].split("\n")
        if len(lines) > (2 if label == "headline" else 3):
            raise ValueError("Use two headline lines and up to three caption lines")
        face = fit(d, lines, size, weight)
        for j, line in enumerate(lines):
            d.text((52, y + j * (size + 9)), line, fill=color, font=face, anchor="lt")
    d.line((52, 1053, 668, 1053), rule, 2)
    d.text((52, 1091), doc["brand"], fill=ink, font=font(32, "ExtraBold"), anchor="lt")
    d.text((668, 1095), f'{index + 1:02} / {len(doc["shots"]):02}', fill=accent,
           font=font(26, "Bold"), anchor="rt")
    return frame


def media(path, shot, count, tmp):
    if path.suffix.lower() in (".mp4", ".mov", ".webm"):
        run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-vf", f"fps={FPS}",
             "-frames:v", str(count), str(tmp / "%04d.png")], check=True)
        files = sorted(tmp.glob("*.png"))
    else:
        files = [path]
    if not files:
        raise ValueError(f"No media in {path}")
    for f in files:
        with Image.open(f) as raw:
            picture = raw.convert("RGB")
        if "crop" in shot:
            x, y, w, h = shot["crop"]
            if min(x, y) < 0 or min(w, h) <= 0 or x + w > picture.width or y + h > picture.height:
                raise ValueError(f"Crop outside {path}")
            picture = picture.crop((x, y, x + w, y + h))
        yield ImageOps.contain(picture, (616, 550), method=Image.Resampling.LANCZOS)


def render(doc, root, output, poster):
    if not doc["shots"]:
        raise ValueError("No shots")
    counts = [round(FPS * shot["seconds"]) for shot in doc["shots"]]
    if min(counts) < 1:
        raise ValueError("Each shot needs at least one frame")
    with TemporaryDirectory() as folder:
        work = Path(folder)
        film = work / "silent.mp4"
        cmd = ["ffmpeg", "-loglevel", "error", "-f", "rawvideo", "-vcodec", "rawvideo",
               "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS), "-i", "-",
               "-an", "-pix_fmt", "yuv420p", "-vcodec", "libx264", "-threads", "4",
               "-crf", "17", "-preset", "veryfast", "-movflags", "+faststart", str(film)]
        elapsed = 0
        with Popen(cmd, stdin=PIPE) as encoder:
            for i, (shot, count) in enumerate(zip(doc["shots"], counts)):
                base = frame_base(doc, shot, i)
                part = work / str(i)
                part.mkdir()
                stream = media(root / shot["file"], shot, count, part)
                for k in range(count):
                    pic = next(stream, None)
                    if pic is not None:
                        composed = base.copy()
                        mask = Image.new("L", pic.size)
                        ImageDraw.Draw(mask).rounded_rectangle((0, 0, pic.width-1, pic.height-1), 22, fill=255)
                        composed.paste(pic, ((W-pic.width)//2, 535-pic.height//2), mask)
                    frame = composed.copy()
                    d = ImageDraw.Draw(frame)
                    d.rounded_rectangle((52, 822, 668, 830), 4, fill=doc["colors"][3])
                    d.rounded_rectangle((52, 822, 52+max(8, int(616*(elapsed+1)/sum(counts))), 830),
                                        4, fill=doc["colors"][2])
                    if i == k == 0 and poster:
                        frame.save(poster, quality=93)
                    encoder.stdin.write(frame.tobytes())
                    elapsed += 1
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError("FFmpeg could not encode video")
        audio = doc.get("audio", {})
        if not audio:
            output.write_bytes(film.read_bytes())
            return
        end = elapsed / FPS
        cmd = ["ffmpeg", "-loglevel", "error", "-y", "-i", str(film)]
        filters = []
        for num, (name, file) in enumerate(audio.items(), start=1):
            cmd += ["-i", str(root / file)]
            effect = {"voice": "volume=1.0", "music": "volume=0.085",
                      "tap": f"atrim=start=0.8,asetpts=PTS-STARTPTS,volume=0.38,adelay={round(1000*counts[0]/FPS)}:all=1"}[name]
            filters.append(f"[{num}:a]{effect}[a{num}]")
        inputs = "".join(f"[a{j+1}]" for j in range(len(audio)))
        filters.append(inputs + f"amix=inputs={len(audio)}:normalize=0,apad,atrim=end={end},afade=t=out:st={end-.4}:d=0.4,alimiter=limit=0.94[out]")
        run(cmd + ["-filter_complex", ";".join(filters), "-map", "0:v", "-map", "[out]",
                   "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(output)], check=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("story", type=Path)
    cli.add_argument("--out", type=Path, help="MP4 destination, defaults to a separate preview.mp4")
    cli.add_argument("--poster", type=Path)
    cli.add_argument("--replace", action="store_true")
    args = cli.parse_args()
    target = args.out or args.story.parent / "preview.mp4"
    if target.suffix.lower() != ".mp4":
        cli.error("Specify an MP4 destination")
    if not args.replace and (target.exists() or (args.poster and args.poster.exists())):
        cli.error("Choose a new destination or pass --replace")
    target.parent.mkdir(parents=True, exist_ok=True)
    render(json.loads(args.story.read_text(encoding="utf-8")), args.story.parent, target, args.poster)
    print(target)

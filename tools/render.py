"""Compose a vertical video from source captures, a colour palette and a shot list."""
import argparse
import json
from pathlib import Path
from subprocess import Popen, PIPE, run
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from PIL import Image, ImageDraw, ImageFont, ImageOps

TYPE = Path(__file__).parent / "type"
W, H, FPS = 720, 1280, 24


def font(face, size, weight=400):
    if face == 'Georgia':
        for path in ['/System/Library/Fonts/Supplemental/Georgia.ttf', 'C:/Windows/Fonts/georgia.ttf']:
            if Path(path).is_file():
                return ImageFont.truetype(path, size)
        face = 'Playfair'
    f = ImageFont.truetype(str(TYPE / (face + '.ttf')), size)
    if face == 'Inter':
        f.set_variation_by_axes([32 if size > 42 else 14, weight])
    return f


def write(d, lines, face, size, y, ink, center=False, italic=False, width=610, leading=1.08, weight=400):
    lines = lines.splitlines()
    for px in range(size, 24, -1):
        faces = [font('PlayfairItalic' if italic and i == len(lines)-1 else face, px, weight) for i in range(len(lines))]
        if all(d.textlength(s, font=f) < width for s,f in zip(lines,faces)):
            break
    else:
        raise ValueError('Shorten '+str(lines))
    for i, (s, f) in enumerate(zip(lines, faces)):
        d.text((360 if center else 54, y+i*round(leading*px)),s,font=f,fill=ink,anchor='ma' if center else 'la')
    return y+round(len(lines)*px*leading)


def compose(doc, shot, pic, index):
    paper, ink, tint, detail = doc['colors']
    mode = doc['layout']
    center = mode == 'center'
    photo = mode == 'editorial' and shot['file'].endswith('room.jpg')
    canvas = Image.new('RGB', (W,H), paper)
    d = ImageDraw.Draw(canvas)
    y, w, h, radius = 535, 612, 405, 0
    if mode == 'editorial':
        if photo:
            w,h,y = 720,530,265
            pic = ImageOps.fit(pic, (w,h), method=Image.Resampling.LANCZOS)
        else:
            d.rectangle((0,334,W,745),fill=detail)
        write(d,shot['headline'],'Playfair',79,574 if photo else 78,ink,italic=True)
    elif center:
        w,h,radius=610,393,24
        d.rounded_rectangle((31,310,689,758),radius=32,fill=tint if index%2==0 else detail)
        write(d,shot['headline'],'Inter',78,82,ink,True,leading=1.01)
    elif mode == 'ledger':
        d.line((54,69,666,69),fill=ink,width=2)
        d.line((54,765,666,765),fill=ink,width=1)
        d.rectangle((36,321,684,749),fill=tint)
        write(d,shot['headline'],'Georgia',78,104,ink)
    else:
        raise ValueError('Choose editorial, center or ledger')
    if not photo:
        pic = ImageOps.contain(pic,(w,h),method=Image.Resampling.LANCZOS)
    mask=Image.new('L',pic.size)
    ImageDraw.Draw(mask).rounded_rectangle((0,0,pic.width-1,pic.height-1),radius=radius,fill=255)
    pos=((W-pic.width)//2,y-pic.height//2)
    canvas.paste(pic,pos,mask)
    end=write(d,shot['caption'],'Inter',39,842 if photo else 814,ink,center,leading=1.27)
    if end>1054:
        raise ValueError('Caption reaches source line')
    source=urlsplit(doc['url']).hostname.removeprefix('www.')
    write(d,'Site study  /  '+source,'Inter',24+2,1092,ink,center)
    return canvas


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
        yield picture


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
                part = work / str(i)
                part.mkdir()
                stream = media(root / shot["file"], shot, count, part)
                for k in range(count):
                    pic = next(stream, None)
                    if pic is not None:
                        composed = compose(doc, shot, pic, i)
                    frame = composed
                    if i and k < 8:
                        t = (k+1)/8
                        frame = Image.blend(last,composed,t*t*(3-2*t))
                    if k == count-1:
                        last = composed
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

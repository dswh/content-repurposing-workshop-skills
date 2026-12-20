# Produce and check the drafts

- Run `python3 tools/studio.py new first-launch` from the repository root for a private working folder. Fill in product.md, then use the generated prompt in Codex.
- Open the actual page and inspect the evidence before rendering. The sample videos use original explanatory captions with cropped site references. The website itself stays unchanged.
- [See the measurement function](../skills/brand-to-content/scripts/measure.js). In a browser that supports read-only evaluation, evaluate the expression as an invoked function, for example `(functionExpression)()`. Confirm the viewport and compare it to the image. Omit any sensitive or unrelated material.
- Open [the production notes](../skills/brand-to-content/references/production.md), [clipping guide](../skills/brand-to-content/references/clips.md) and [audio and v2 options](../skills/brand-to-content/references/tools.md).

## Render a saved example

- Use Python 3.11 or newer and FFmpeg with libx264. The following commands use macOS or Linux. On Windows, use the interpreter in .venv/Scripts.

~~~sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
ffmpeg -version
python3 tools/render.py examples/pango/story.json --out outputs/review/short.mp4 --poster outputs/review/cover.jpg
python3 tools/render.py examples/pango/alternate.json --out outputs/review/alternate.mp4
python3 tools/studio.py check examples/pango
~~~

- Copy a [story](../examples/pango/story.json) into your project. Update url, colours, layout and shots. File paths are relative to the story. Crop values give the left edge, top edge, width and height in pixels.
- The layouts are editable examples. Center uses Inter. Editorial uses Playfair Display and Inter. Ledger uses Georgia when available and otherwise Playfair Display, with Inter body text. Adapt the renderer and use your permitted fonts if the brand needs a different style.
- For optional audio, add an audio object with any of the keys voice, music or tap. Values are local media paths. Watch and listen to the final mix. The sample cuts are silent.
- Preserve the originals. Each video should have a specific opening, product evidence and one action. Test the links and check what the destination actually says. The file checker cannot verify claims or consent.

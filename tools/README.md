# Make the next set

- For a private folder, run `python3 tools/studio.py new first-launch` from the repository root. Complete the brief and open the prompt it writes in Codex.
- Inspect saved research with `python3 tools/rank.py`. To change the source, pass the path to your local JSON file.
- Check finished drafts with `python3 tools/studio.py check outputs/first-launch`. This catches missing files, inconsistent links and obvious length issues. It cannot check facts, permission, accessibility or real conversions.

## Render the example

- Use Python 3.11 or newer. Install FFmpeg with the libx264 encoder on your system. Keep Python packages in a virtual environment.
- On Windows use the matching interpreter under `.venv/Scripts/`. On macOS and Linux use the following commands.

~~~sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
ffmpeg -version
python3 tools/render.py products/quotesplit/story.json --out outputs/demo/short.mp4 --poster outputs/demo/cover.jpg
python3 tools/render.py products/quotesplit/alternate.json --out outputs/demo/alternate.mp4
~~~

- [story.json](../products/quotesplit/story.json) is an editable cut list. The renderer reads paths relative to the story. The source article and narration explain the choices. The renderer uses the supplied shots. It does not infer a script from text.
- Set `brand` and four colors for the background, text, highlight and divider. Copy the media you can use. Update each `file`, `headline` and `caption`. Use a line break for a new line. Limit headlines to two lines and captions to three.
- Use `crop` for a close-up. The four pixel values are left, top, width and height. Remove the field for a complete frame. The `seconds` field controls the edit. A clip starts at its first frame and holds the last frame if needed.
- With no audio file, the renderer produces a silent, caption-led MP4. To include authorized audio, add the optional object below to the story. Copy your own files next to the JSON. Use only the keys you need. Listen through the end because the picture sets the final length.
- Keep the originals. The renderer defaults to a separate `preview.mp4`. Give it a fresh path or explicitly use `--replace` for a disposable export.

~~~json
"audio": {
  "voice": "voice.mp3",
  "music": "music.mp3",
  "tap": "click.mp3"
}
~~~

## Turn an article into a first edit in Codex

- Ask Codex to read the article and fill the story using [the video skill](../skills/article-to-video/SKILL.md). Check the wording against each screenshot. Then render.
- To trim a recording before the edit, use [Cut by words](../skills/article-to-video/clips.md). The bundled script uses the words in your own subtitle file.
- Use [the Sculta token project](../products/quotesplit/model/README.md) only if a 3D illustration helps explain the idea.
- For a new voice, use the approved narration in the story as the input to ElevenLabs. Choose a voice you may use. Request a light instrumental without vocals and a single soft tap. Check commercial rights before distribution. Keep the recording private until cleared.
- For review, keep a separate v2 project with the source, media and render. Ask the reviewer which number or action is unclear. Apply the change and compare the cuts. [Review instructions](../skills/article-to-video/tools.md)

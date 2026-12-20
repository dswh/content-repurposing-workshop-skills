# Choose a way to edit

- **Without an API key**, put your captures in a portrait project in a local editor. Order them by question, change and result. Record the lines yourself or use captions. Export an MP4 and open it to check the result.
- **With the workshop renderer**, use Python 3.11, Pillow and FFmpeg. From the companion workshop repository root, render the sample with this command.

```sh
python3 tools/render.py examples/elyra/story.json
```

- For a new project, inspect the sample story and renderer for supported inputs. Copy the story, replace the text and assets, choose a fresh destination and run the command with your copy.

## Compare private revisions with v2.video

- In a dedicated folder, run `v2 init` once. Read the project instructions. Render locally.
- Follow `v2 save --help` to record the cut, the actual prompt, model and changes. Compare saved cuts with `v2 diff`.
- Read feedback with `v2 comments`. Check the revision and include `--resolves` with the fixed comment ID on the next save.
- Local review needs no upload. [The v2 guide](https://v2.video/) explains how `v2 push` uploads all saved versions. Only do this with authorization after checking the assets and prompts. Keep private projects private.

## Add audio or a product illustration if useful

- With authorized ElevenLabs access, record narration using [Text to Speech](https://elevenlabs.io/docs/overview/capabilities/text-to-speech). Use a permitted voice. Check names and quantities by ear.
- Try a soft click from [Sound Effects](https://elevenlabs.io/docs/overview/capabilities/sound-effects) or a quiet instrumental from [Music](https://elevenlabs.io/docs/overview/capabilities/music). Keep the voice clear. Store credentials outside the project.
- For a 3D product detail, edit your model in [Sculta](https://github.com/wrong-nebula/sculta) and run `sculta render --out preview.png script.sculta`. Import the PNG as an illustration. Use the video editor for cuts and real footage for proof.

# A 25% deposit in four tokens

- Use [insert.mp4](insert.mp4) directly in your edit. No setup is needed.
- Each token represents ₹10,000 of a ₹40,000 fee.
- The orange token is the deposit. The three teal tokens are the ₹30,000 balance.

## Rebuild the insert

- [token.glb](token.glb) is one reusable token. [animate.py](animate.py) makes four copies and animates them with Blender.
- To change the shape, edit [token.pipe](token.pipe) and run the optional Sculta command from this folder.

```sh
npx --yes --package=sculta-3d@0.4.7 sculta eval --scene --out token.glb token.pipe
```

- To render, use Python 3.11 in a virtual environment with FFmpeg and its libx264 encoder available.
- The preview writes three images to `preview/`. The last command replaces `insert.mp4`.

```sh
python -m pip install bpy==4.5.3
python animate.py --preview
python animate.py
```

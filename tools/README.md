# Keep each version and verify the work

- The writing workflow needs no account beyond your own Codex access. The helper commands use Python 3.11 or newer on macOS or Linux. The optional sample renderer uses Pillow and FFmpeg.
- Run `python3 tools/studio.py new my-business` in the project root. Complete the product file and run the generated prompt. Keep customer information out of screenshots.
- Run this after each skill from inside outputs/my-business. Substitute the actual instructions, checks and the paths of all files produced by that step. Pass the appropriate status for a revised, partial, blocked or failed attempt.

~~~sh
python3 ../../tools/log.py --skill content-writer --step article \
  --prompt "Teach retailers how to notice delays" \
  --inputs "business.md and strategy.md" --tools "Codex" \
  --check "Compared the article with the shipping evidence" article.md
~~~

- The logger copies the exact files and local skill definition, records their hashes and appends to logs/runs.jsonl. It records only the files named in the command. Log a short failure note when a step produces no draft.
- Run `python3 tools/studio.py check outputs/my-business` at the project root. It checks the required files, saved versions and approximate X length. Confirm the claims, permissions, copy and playback yourself.
- [Inspect the site](../skills/brand-to-content/references/brief.md), [review hook research](../skills/brand-to-content/references/research.md) and [plan production](../skills/brand-to-content/references/production.md).
- Use `python3 tools/rank.py` for the saved research. The optional [older render exercise](../examples/elyra/story.json) demonstrates the JSON format used by tools/render.py. Choose your own visual theme before adapting the code.

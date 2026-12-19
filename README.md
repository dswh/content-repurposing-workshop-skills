# Content repurposing workshop

- A customer asks a question you have already answered in a video. Find the passage that helps them decide what to do next.
- Turn it into a post, an Instagram draft and a captioned clip using three skills.
- Start with the example below or bring a recording you have permission to reuse.

## Choose a skill

| I want to... | Skill | What I get |
| --- | --- | --- |
| Find useful ideas and write for a specific reader | [content-engine](skills/content-engine/SKILL.md) | Ranked ideas, source lines and drafts for LinkedIn, X or a newsletter |
| Pick between a Reel, carousel and Story | [ig-repurpose](skills/ig-repurpose/SKILL.md) | A format recommendation, opening, caption and exact passage when available |
| Cut a passage without entering timestamps | [cut-by-words](skills/cut-by-words/SKILL.md) | A local MP4, matching SRT and a JSON record of the edit |

## Get started

- Download the ZIP from GitHub’s **Code** menu and extract it, or clone this repository.
- Open the extracted project folder in Codex or Claude Code. The prompts use explicit paths so they also work when the skills menu is empty.
- The first two skills work with pasted text. No media setup is needed.
- To make a clip, use a local recording and its matching SRT subtitle file. Install [Python](https://www.python.org/downloads/) 3.9 or newer and [FFmpeg](https://ffmpeg.org/download.html) with ffprobe and libx264. Burned captions also require the subtitles filter.
- Keep your material in a local folder named `inputs/` and new drafts in `outputs/`. Both folders are excluded from Git.

## Try the writing skills with this sample

This fictional example is a training exercise. Paste it with the first prompt.

```text
Read skills/content-engine/SKILL.md.
My reader runs a small sales team.
Find the most useful decision in this excerpt and give me its source line.
Write a LinkedIn post that teaches the decision without promising results.

Our form sent every enquiry to a shared inbox.
Two salespeople could see a message, but neither knew who should reply.
We added an owner field to the CRM.
Now a message without an owner goes into a review queue.
We have not measured whether replies are faster.
```

**Check the draft.** The team changed how it assigns work. A claim that replies got faster would be unsupported.

```text
Read skills/ig-repurpose/SKILL.md.
Using the same excerpt, choose a Reel, carousel or Story.
Tell me why the format helps this audience. Draft one piece.
Separate the source wording from anything you add.
Check that it makes sense to someone who missed the original.
```

**Check the format.** A carousel could help a team trace an enquiry from the form to the owner. A Reel could show what happens when the owner field is empty.

## Cut a passage from your recording

Put a video and captions from the same edit in `inputs/`. Start a new chat for your recording.

```text
Read skills/cut-by-words/SKILL.md.
Check the local tools and identify the video and matching SRT in inputs/.
Find two passages that answer a buyer question.
Preview both with the included script. Show the nearby lines and flag missing context.
Wait for me to pick one before exporting.
```

```text
Use the first passage. Save the original framing as outputs/answer.mp4.
Also make outputs/portrait.mp4 with --portrait.
Keep the matching subtitles and edit records. Verify picture and sound.
Tell me what still needs human review. Keep everything local.
```

## Check before handing it over

- Listen to both edges. Does a word get cut off? Did the next sentence change the claim?
- Watch on mute. Can you still see the gesture, labels and exceptions?
- Review the caption against the recording. Keep the speaker’s actual words separate from new headlines.
- Give the owner the clip, the matching subtitles, the copy and one note about anything still uncertain.

## Common fixes

| What happened? | What to try |
| --- | --- |
| I have a video but no SRT. | Export subtitles from the same edit. The skill also describes a local Whisper option. |
| A phrase matched twice. | Include a few more words from the same sentence. |
| A phrase starts inside a subtitle block. | Choose the full block or correct its boundary in a copy of the SRT. |
| The portrait video has tiny labels. | The cutter keeps the full picture. Reframe individual shots in an editor before publishing. |
| FFmpeg cannot burn captions. | Use `--portrait --no-burn` and import the matching SRT into your editor. |

## Credits

- The two writing skills are self-contained workshop adaptations of [ECC](https://github.com/affaan-m/ECC) and [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill). The source links and MIT notices are in their skill folders.
- The local cutter uses Python’s standard library and your FFmpeg installation.

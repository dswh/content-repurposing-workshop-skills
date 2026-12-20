# Make content for your product

- Start with a question someone asks before trying your product.
- Show the answer in one article. Use it to write an email, two social posts and two short videos.
- [Try all three exercises](https://dswh.github.io/content-repurposing-workshop-skills/) · [Open the workshop](https://dswh.github.io/content-repurposing-workshop-skills/workshop.html) · [Download the files](https://github.com/dswh/content-repurposing-workshop-skills/archive/refs/heads/main.zip)

## Try one example first

| Product | Question | What to check |
| --- | --- | --- |
| [Elyra exercise](https://dswh.github.io/content-repurposing-workshop-skills/products/elyra/#try) | Can a family of four sit together? | Mark Table 4 taken. The host must offer another option. [See the drafts](products/elyra/) |
| [Pango exercise](https://dswh.github.io/content-repurposing-workshop-skills/products/pango/#try) | Should the shop still promise Friday? | Switch to Tracking stuck. The date disappears. [See the drafts](products/pango/) |
| [Rex exercise](https://dswh.github.io/content-repurposing-workshop-skills/products/rex/#try) | What is holding up a ₹48,000 invoice? | Verify the purchase order match. Check who receives the draft. [See the drafts](products/rex/) |

- The three companies are real. The interfaces, records and conversations are independent teaching examples. See [the company sources](research/README.md).

## Run it in Codex

- Clone the repository or extract the ZIP. Open the project folder in Codex. Open `index.html` locally for the examples. No key is needed to use the pages or read the saved research.
- Choose a product. Start with the prompt below. Replace the product folder when trying another case.
- If a shortcut is missing, point Codex to the linked SKILL.md file. The repository includes three skills.

| Skill | When to use it |
| --- | --- |
| [social-posts](skills/social-posts/SKILL.md) | Study real posts. Return after writing the article to make separate X and LinkedIn drafts. |
| [product-writing](skills/product-writing/SKILL.md) | Choose a topic, work through one example and write an email that stands on its own. |
| [article-to-video](skills/article-to-video/SKILL.md) | Choose two scenes, capture evidence, edit and review. Includes [clipping from subtitles](skills/article-to-video/clips.md). |

~~~text
Read products/elyra/product.md. Use the fictional restaurant floor plan.
Use $social-posts with research/posts.json. Compare the four restaurant posts.
Use $product-writing for an article and an email. Explain what changes if Table 4 is taken.
Use $article-to-video to plan two cuts. Show the chairs in one and the call in the other.
Use $social-posts for separate X and LinkedIn drafts. Link to the exercise in each.
Save under outputs/restaurant. Keep the examples intact. Do not publish or spend credits.
~~~

- **Check your answer.** Eight seats are free at first. After Table 4 is taken, four remain in two pairs. The family cannot sit together. Neither draft confirms a reservation.

## Use your own product

- Run `python3 tools/studio.py new first-launch` or copy [the blank brief](starter/product.md) to a private working folder.
- Fill in your facts. Run [the workflow prompt](starter/prompt.md) in Codex using your project name. Keep raw inputs and drafts in the ignored folders `inputs/` and `outputs/`. Never commit private material.
- [Compare posts](https://dswh.github.io/content-repurposing-workshop-skills/research.html) or read the [research notes](research/README.md). The notes explain the 12 references and the GitHub writing skills. [The rendering guide](tools/README.md) covers local setup, optional Sculta, ElevenLabs and v2.video.
- The videos in this repository use on-screen copy and no audio. No form submits data. The links carry source tags. There is no tracking script or automatic publishing.
- Review the final claim and link with a real reader. Ask them to use the product and show what they got. A completed action is more useful than a prediction of virality.

## Earlier examples

- [Open the previous gallery](https://dswh.github.io/content-repurposing-workshop-skills/previous.html) for the calculator, cooking and meeting exercises.

## Reuse

- You may reuse and adapt the original workshop instructions, example copy and code for your own work. Keep the supplied font licenses with the fonts. Linked posts and third-party tools remain subject to their owners’ terms.

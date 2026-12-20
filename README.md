# Make content for your product

- Start with a question someone asks before trying your product.
- Show the answer in one article. Use it to write an email, two social posts and two short videos.
- [Try all three products](https://dswh.github.io/content-repurposing-workshop-skills/) · [Open the workshop](https://dswh.github.io/content-repurposing-workshop-skills/workshop.html) · [Download the files](https://github.com/dswh/content-repurposing-workshop-skills/archive/refs/heads/main.zip)

## Try one example first

| Product | Question | What to check |
| --- | --- | --- |
| [QuoteSplit](https://dswh.github.io/content-repurposing-workshop-skills/products/quotesplit/#try) | Can the deposit cover a ₹16,000 shoot? | Change 25% to 40%. Download the payment plan. [See the drafts](products/quotesplit/) |
| [Pantry Picnic](https://dswh.github.io/content-repurposing-workshop-skills/products/pantry-picnic/#try) | What do I still need for dinner? | Remove Tomato and open Tomato rice. The list should show two tomatoes. [See the drafts](products/pantry-picnic/) |
| [Afterword](https://dswh.github.io/content-repurposing-workshop-skills/products/afterword/#try) | Who agreed to test the signup form? | After Jo confirms Wednesday, change the last line. Check the CSV. [See the drafts](products/afterword/) |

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
Read products/quotesplit/product.md. Keep this exercise hypothetical.
Use $social-posts with research/posts.json. Why do two creators disagree about 50% upfront?
Use $product-writing to explain a ₹40,000 fee with a ₹20,000 shoot. Recalculate both splits.
Use $article-to-video to plan two short edits. Check all numbers before reusing a screenshot.
Use $social-posts again for an X post and a LinkedIn post.
Save under outputs/design-practice. Keep the examples intact. Do not publish or spend credits.
~~~

- **Check your answer.** A quarter brings in ₹10,000. At 40% you get ₹16,000. Both leave a gap against a ₹20,000 bill.

## Use your own product

- Run `python3 tools/studio.py new first-launch` or copy [the blank brief](starter/product.md) to a private working folder.
- Fill in your facts. Run [the workflow prompt](starter/prompt.md) in Codex using your project name. Keep raw inputs and drafts in the ignored folders `inputs/` and `outputs/`. Never commit private material.
- [Compare posts](https://dswh.github.io/content-repurposing-workshop-skills/research.html) or read the [research notes](research/README.md). The notes explain the 12 references and the GitHub writing skills. [The rendering guide](tools/README.md) covers local setup, optional Sculta, ElevenLabs and v2.video.
- The videos in this repository use on-screen copy and no audio. The sample businesses are fictional. No form submits data. The links carry source tags. There is no tracking script or automatic publishing.
- Review the final claim and link with a real reader. Ask them to use the product and show what they got. A completed action is more useful than a prediction of virality.

## Reuse

- You may reuse and adapt the original workshop instructions, example copy and code for your own work. Keep the supplied font licenses with the fonts. Linked posts and third-party tools remain subject to their owners’ terms.

# How to research one topic with SocialCrawl

- If the sample answers your question, stop there. In the companion workshop, open `research/searches.json` or run `python3 tools/rank.py` from the repository root. This uses no credits.
- For a fresh search, connect your own [SocialCrawl](https://www.socialcrawl.dev/docs/mcp) account through the provider’s MCP setup. Credentials stay in your connection. Check the current tool catalogue, balance and estimate before requesting data.
- Pick a phrase a customer uses. Search one page per platform. Keep a local copy under `inputs/`. Repeat only if the results are off topic.
- In Codex, use the following prompt with the connector. Change the terms and the budget first if needed.

```text
Use SocialCrawl. Check the balance with socialcrawl_account.
Inspect the search contracts. Estimate both calls with socialcrawl_estimate.
My total limit is 6 credits. Stop if this estimate is higher.
Use socialcrawl_request once per platform. Set max_items to 30.
X uses platform twitter, resource search/tweets, max_credits 1.
Use query "restaurant" "missed calls" reservations -filter:replies lang:en
and sort top.
LinkedIn uses platform linkedin, resource search/posts, max_credits 5.
Use query missed calls restaurant reservations and sort_by relevance.
Do not paginate. Save the returned public post rows locally.
Use a unique idempotency key per request and reuse it for a retry.
Check actual credits. Record the queries and any truncated results.
Remove unrelated posts. Keep links, short excerpts, formats and counts.
Rank separately. Show two different openings. Explain one useful test.
```

- A search returns candidates. It cannot establish a platform-wide ranking. For the shipping example we searched for “where is my order” and the support abbreviation “WISMO”. Remove unrelated results and duplicate links before ranking.
- For a saved connector response, use `python3 tools/rank.py inputs/results.json`. Flag off-topic rows yourself before selecting examples.
- Without an account, open the public posts you can access. Copy the URL, platform, one short excerpt and visible counts into a local copy of the sample file. Leave hidden counts null. Keep reference screenshots private.

## Read the words on the screenshot

- Check the visible opening against the saved excerpt. An excerpt may come from the middle of the post. Keep quotes brief. Include a source link and state what was measured.
- Under each screenshot identify the reader, the words that catch attention, what the first sentence promises, and how the next line delivers. Explain why that might matter in this sector. Separate that interpretation from engagement counts.
- Compare with specific words from the brand. Name what to borrow and what to drop. A strong format can have the wrong audience or an unsupported claim. Reject weak references openly.
- Write an original first line and a second sentence for the intended channel. Mark its intended use or explain why it stays a draft. Link it to the final piece when used.

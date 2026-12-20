# Which posts gave us a useful idea?

- A designer can get opposite answers to the same deposit question. Test the percentage against an actual bill.
- We reviewed 116 returned rows across 12 SocialCrawl searches. The calls used 28 credits. Some rows can repeat. The first X search exposed only five rows to review. We did not page through the remaining results.
- [Search terms and counts](searches.json) record the scope. [Twelve selected posts](posts.json) include source links, short excerpts, counts, observations and suggested tests.
- Use `python3 tools/rank.py research/previous/posts.json` to sort the selected examples. The order is local to each product and platform. We chose relevant examples after removing unrelated matches. They are not global rankings.
- Posts vary in age and audience. Some results came from a backup search provider. Reactions and views can change. The counts provide no sales evidence.

| Product | Useful X example | Useful LinkedIn example | What to test |
| --- | --- | --- | --- |
| QuoteSplit | [Marcel](https://x.com/marcelkargul/status/1957163694573412419) gives a fixed rule. The post had 368 likes and 66 replies. | [Anchal Tiwari](https://www.linkedin.com/feed/update/urn:li:activity:7475178393807007744) questions a fixed rule. The post had 163 reactions and 11 comments. | Can a 25% deposit cover the photographer’s bill? |
| Pantry Picnic | [Chef Roro](https://x.com/rayzee_roland/status/2097718101290758550) pairs a short caption with food footage. The post had 3,728 likes and 142,737 views. | [Lael Giebel](https://www.linkedin.com/feed/update/urn:li:activity:7536790579909808128) counts portions in a household meal. The post had 24 reactions and 6 comments. | Show the dish. Remove one ingredient and reveal the exact quantity to buy. |
| Afterword | [Willow](https://x.com/WillowVoiceAI/status/2133265574297817588) shows a new meeting feature. The post had 101 likes and 28,739 views. | [Rohit T](https://www.linkedin.com/feed/update/urn:li:activity:7539052440898269184) opens a launch with a question. The post had 415 reactions and 40 comments. | Ask who tests the form. Show a missing owner and a confirmed one. |

## Why these skills?

- For an article, [ECC article-writing](https://github.com/affaan-m/ECC/blob/main/skills/article-writing/SKILL.md) starts with a concrete example and checks the writer’s voice. Its repository had 325,283 stars when checked.
- For email, [Anthropic content-creation](https://github.com/anthropics/knowledge-work-plugins/blob/main/marketing/skills/content-creation/SKILL.md) separates subject, preview and action. Its repository had 38,474 stars.
- For social drafts, [Corey Haines’ social skill](https://github.com/coreyhaines31/marketingskills/blob/main/skills/social/SKILL.md) starts with the audience and the story. Its repository had 67,307 stars.
- Those numbers describe repositories. We chose the methods for their fit with the examples. The three local skills are original workshop instructions. You can run them without installing any upstream collection.
- [X’s writing guidance](https://business.x.com/en/basics/get-your-business-started-with-x) favours conversational, concise posts. [LinkedIn’s feed guidance](https://news.linkedin.com/2026/ImprovingTheFeed) discourages generic recycled posts and engagement bait.
- [Refresh a sample with SocialCrawl](../../skills/social-posts/research.md). Save a new file when the buyer or topic changes.

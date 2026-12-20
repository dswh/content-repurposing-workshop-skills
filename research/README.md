# Which customer questions can we demonstrate?

- Start with the words a customer uses. Check the company’s own description before choosing an example.
- We reviewed 82 returned rows across seven SocialCrawl searches at a cost of 23 credits. Rows can overlap. We kept two relevant examples on each platform for each business.
- [Search terms and counts](searches.json) record the scope. [Twelve selected posts](posts.json) include links, short excerpts, counts and a suggestion for each opening.
- Run `python3 tools/rank.py` to rank these examples by likes on X and reactions on LinkedIn. This sample covers a small part of each platform. Counts can change and give no evidence of sales.
- The posts illustrate a topic. The companies have no implied connection to the authors. Each exercise is an original classroom example.

| Company and YC batch | Company description | What to test |
| --- | --- | --- |
| [Elyra, Spring 2026](https://www.ycombinator.com/companies/elyra) | [Restaurant enquiries and table allocation](https://www.elyrasystems.com/) | What happens if a transfer goes unanswered? |
| [Pango, Summer 2026](https://www.ycombinator.com/companies/pango) | [Tracking and customer support](https://pango.ai/) | Which support questions can the agent finish on its own? |
| [Rex, Summer 2026](https://www.ycombinator.com/companies/rex-inc) | [Purchase orders and invoice enquiries](https://www.rex.inc/) | What if the invoice and agreement show different terms? |

## Which writing methods informed the skill?

- For an article, [ECC article-writing](https://github.com/affaan-m/ECC/blob/main/skills/article-writing/SKILL.md) starts with a concrete example and checks the writer’s voice. Its repository had 325,283 stars when checked.
- For email, [Anthropic content-creation](https://github.com/anthropics/knowledge-work-plugins/blob/main/marketing/skills/content-creation/SKILL.md) separates subject, preview and action. Its repository had 38,474 stars.
- For social drafts, [Corey Haines’ social skill](https://github.com/coreyhaines31/marketingskills/blob/main/skills/social/SKILL.md) starts with the audience and the story. Its repository had 67,307 stars.
- Those numbers describe repositories. We chose the methods for their fit with the examples. The single local skill combines the methods as original workshop instructions. You can run them without installing any upstream collection.
- [X’s writing guidance](https://business.x.com/en/basics/get-your-business-started-with-x) favours conversational, concise posts. [LinkedIn’s feed guidance](https://news.linkedin.com/2026/ImprovingTheFeed) discourages generic recycled posts and engagement bait.
- [Refresh a sample with SocialCrawl](../skills/brand-to-content/references/research.md). Save a new file when the buyer or topic changes.

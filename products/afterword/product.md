# Afterword

- A project lead can leave a client call with a launch date and nobody assigned to test the signup form.
- Afterword turns short meeting notes into a list of actions, owners and dates. The draft asks for missing details before anyone sends the recap.
- [Try Afterword with your meeting notes](./index.html#try) or [download the sample action list](./example-actions.csv).

## What the team wrote

```text
The client approved the new pricing page.
Maya will send the final copy by Thursday.
Ravi will publish the page by Friday.
Check the signup form on mobile.
```

## What still needs an answer?

- The approval is context. The other three lines describe work.
- The CSV keeps each action beside the source sentence so the project lead can check it.

| Action | Owner | Timing as written | Missing |
| --- | --- | --- | --- |
| Send the final copy | Maya | by Thursday | None |
| Publish the page | Ravi | by Friday | None |
| Check the signup form on mobile | | | Owner and date |

## What goes into the follow-up?

```text
Hi team,

Here’s my read of the next steps.

- Maya will send the final copy by Thursday.
- Ravi will publish the page by Friday.

Could you help me fill in the gaps?

- Who can check the signup form on mobile, and by when?

Thanks!
```

## Check the edge case

- Change the last line to “We will check the signup form on mobile by Wednesday.”
- Afterword keeps Wednesday and still asks who will take it. “We” leaves the owner unclear.
- Once Jo agrees, change the line to “Jo will check the signup form on mobile by Wednesday.”
- All three actions now have owners and dates. The draft drops the question.

## What the browser does

- Open `index.html` directly or use a local web server. No setup, account or API key is required.
- Edit the sample or choose **Try my notes**. Results update as you type.
- **Copy follow-up** copies a plain-text draft. If the browser blocks copying, select the draft manually.
- **Export CSV** downloads the current action list with missing fields and source sentences.
- The page processes notes locally. It sends no messages and keeps no saved history.

## What to check before sharing

- The parser uses English sentence patterns. Try a capitalized name with “will” or “to”, or start with a common action verb like “Check”.
- Use one action per line. It can miss indirect commitments, mistake a noun for a name or combine multiple tasks.
- Put timing at the end. It recognizes common weekday names, written dates and phrases such as “tomorrow”. It does not validate dates or convert them to calendar entries.
- Compare the original notes with the results. An assigned action still needs the owner's agreement.
- Run `node --test actions.test.cjs` to check the parser, draft and example export.

## Article angle

- **Who tests the signup form before Friday’s launch?**
- Open with the approval, the Thursday copy handoff and the Friday launch. The team can name two owners. Nobody has agreed to test the form on mobile.
- Show why adding “by Wednesday” answers only half the question. Close with the draft question and Jo’s confirmed assignment.
- [Try Afterword with your meeting notes](./index.html#try)

# QuoteSplit

- A designer can split a project fee into a deposit before work starts and a balance at handover.
- The client gets the full fee, both payments and the handover condition in one message.
- The primary link is [Try a split](index.html#try).

## What changes when you ask for 40%?

- Use this article angle. **The ₹6,000 difference between two ₹40,000 quotes.**
- Open with a freelance designer who needs to cover ₹16,000 in upfront production costs for a brand launch.
- Treat the project as a worked example. It is fictional.
- A 25% deposit brings in ₹10,000. The designer still has ₹6,000 to cover.
- A 40% deposit brings in ₹16,000. The balance falls to ₹24,000.
- The client pays the same total. Both parties need to agree on when each amount is due.
- Close with the exact CTA [Try a split](index.html#try).

## Reproduce the example

1. Open `index.html#try` locally or serve this directory as a static site. Choose **Reset**.
2. Confirm ₹40,000 at 25% gives ₹10,000 before work starts and ₹30,000 at handover.
3. Choose **40%**. Confirm ₹16,000 and ₹24,000.
4. Choose **Copy message**. Paste the result into a blank draft and compare it with the text below.
5. Choose **Download PNG**. Open `quotesplit-inr-40000-40pct.png` and check the two amounts, percentages and total.
6. Enter ₹100.01 and 50%. Check that ₹50.01 plus ₹50 equals ₹100.01.
7. Clear the fee. Check that both export controls are disabled. Choose **Reset** to restore the default.

### Expected client message at 40%

The project fee is ₹40,000. To get started, I ask for a 40% deposit of ₹16,000. The remaining ₹24,000 is due when I hand over the final files.

## Verified behavior

- Edit the fee, choose a preset, type a percentage or adjust the slider. The receipt and message update together.
- Compare 25%, 40% and 50% at the same fee. Choose **Use** to apply a row.
- The downloadable image is a 1200 × 1360 PNG payment plan. It includes the fee, both percentages, both payments and when each is due.
- Local checks covered 792 combinations of totals and percentages, invalid inputs, reset, clipboard and selection fallback, and PNG generation. The checks used a simulated DOM and canvas. Actual clipboard and download permission depends on the browser.

## Scope and limits

- Accepts Indian rupees from ₹1 to ₹99,99,999.99 and whole percentages from 1 to 99.
- The calculation rounds the deposit to the nearest paisa, rounding half up. Subtraction gives the exact remaining balance.
- Payment terms assume two milestones and final file handover. Review the wording against the client agreement before sharing.
- The tool does not add taxes, issue invoices, collect money, store quotes or send messages.
- The page needs JavaScript. All assets are local. If automatic copy is blocked, use the selected text and the device’s copy command.
- DM Sans, Fraunces and IBM Plex Mono are bundled with their licenses in `fonts/`.

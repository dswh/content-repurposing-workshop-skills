# Pantry Picnic

- **Lead with the missing tomatoes.** Someone looking at cooked rice and a half-empty kitchen wants to know if dinner needs a shopping trip.
- **Show one change.** Remove Tomato from the sample pantry. Tomato rice stays first, but the list changes from nothing to buy to two medium tomatoes.
- **Call to action.** Select **Find my dinner**, pick what you have, then open a recipe and choose **Download dinner plan**.

## Try it yourself

1. Open [Pantry Picnic](index.html#try) with its assets folder and scripts in place. It also works from a local web server.
2. Start with **Cooked rice**, **Tomato**, **Onion**, **Cumin seeds** and **Turmeric**. Select **Use sample pantry** to restore these if needed.
3. Open **Tomato rice**. The shopping list says **Nothing to buy**.
4. Close the recipe and turn off **Tomato**. Reopen **Tomato rice**. The only item on the list should be **2 medium tomatoes**.
5. Select **Download dinner plan**. Open `pantry-picnic-tomato-rice.html` and tick the tomatoes. The file includes pantry quantities and cooking steps for two. Use the browser’s print command for a paper copy.
6. Choose **Clear all** to see the empty state. **Recipe book** still lets you browse every dish.

## What the match means

- The planner compares 12 ingredient choices with eight vegetarian recipes. It shows dishes with at least one match, ordered by fewest missing items, then most items on hand.
- It assumes oil, salt and water. Picking a food confirms its presence. Check that you have enough for two.
- The planner does not check dietary restrictions, allergies or food freshness. Selections reset on reload. Checkmarks in a downloaded plan are temporary.
- The page and downloaded file work offline. There is no account, model or external service.

## What was checked

- Local tests compared all 4,096 possible pantries against the ordering rule.
- A simulated page test exercised the sample, empty pantry, recipe book and all ingredient controls. Ten generated files were parsed for matching quantities, checklist items and cooking steps.
- The tomato illustration, basket and recipe bowls are original SVGs. The local Fraunces and DM Sans fonts include their licenses in `assets/`.

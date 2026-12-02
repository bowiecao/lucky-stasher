# Lucky Stash on Stasher 🍀

This is a **product demo** of the Stasher booking journey. It is styled with Stasher's real brand tokens, and it adds **Lucky Stash** as a native part of the flow. Lucky Stash is an explainable "AI picker" that surprises some customers with a reward after they pay. It also learns which rewards bring customers back.

It is not production code. There is no real backend, auth or payment. Everything runs on mock data stored in memory and `localStorage`. All stashpoints, prices, reviews and stats are **synthetic demo data**.

![Lucky Stash reveal](docs/screenshots/07-confirmation-reveal.png)

## Run it

```bash
npm install
npm run dev       # → http://localhost:5173
npm run build     # type-check + production build
```

Stack: React 18, Vite 6, TypeScript, Tailwind CSS v4 and `canvas-confetti`.

## Branding

The Tailwind theme tokens live in `src/index.css` (`@theme`). They were taken from the `:root` CSS variables on stasher.com:

- **Colours:**
  - navy `#102a56` / `#194185` for headings and the logo
  - primary blue `#1570ef` for links and map markers
  - CTA red-pink `#e41b54` for the pill buttons
  - Stasher's gold, gray, green and purple scales
- **Fonts:** Francois One for headings and CTA labels, Inter for UI text.
- **Shapes:** pill-shaped inputs and CTAs, 12px cards.

The logo in `src/assets/StasherLogo.tsx` is traced from the stasher.com header SVG.

The page structure, copy and price model come from the snapshots of the live booking flow. Some examples:

- bag sizes: Extra small, Small, Medium, Large
- "Includes £2.00 booking and guarantee fees"
- the Select → Confirm → Pay steps
- the line "Each booking is protected up to £10,000!"

## The journey (Lucky Stash is built into it)

1. **Search** (home page): a pill-shaped search with location, "Tomorrow 11am → 4pm" and the number of bags. "Show available storage" starts the search, and there are popular searches below.
2. **Results + map:** a split view with a card list on the left and an illustrative map on the right.
   - Cards show the CLOSEST and STASHER PICKS badges, "from £x bag/day", walking minutes, OPEN or FULLY BOOKED, and the "Open Till Late" and "Top host" tags.
   - On mobile, a button switches between the list and the map.
3. **Stashpoint page** (left panel): ratings, the £10,000 protection box, How Stasher works, opening hours and reviews.
   - A sticky bag selector shows prices by size and the total, with a **Book** button.
4. **Checkout:**
   - Confirm step: the booking summary with Edit booking, plus personal details for a synthetic customer.
   - Pay step: Quick Pay or Card, then **Pay £x**.
   - 🍀 The price summary carries an understated hint: *"You might be lucky today. Some bookings unlock a little surprise after payment."*
5. **Confirmation:** "You're all set" with the booking ID.
   - The **Lucky Stash** step opens a navy-and-gold gift box with confetti and the reward card, which has **Claim** and **Share** buttons.
   - A small "How was this picked?" link opens the admin drawer.
   - The page also shows the "Next step: Get the Stasher App" panel.
6. **My bookings** (header link): your bookings plus a **Lucky Stash wallet** showing each reward's status (Unclaimed, Ready to use, Used).
7. **Email receipt:** a mock-up of the confirmation email, with a Lucky Stash block showing the reward saved to the wallet.
8. **Book again:** a claimed "% off next booking" reward triggers a "Welcome back" banner on search and a Lucky Stash discount line at checkout. That discount is the repeat-booking story.

## Where the Lucky Stash logic lives

| File | What |
| --- | --- |
| `src/lib/luckyPicker.ts` | **All of the picker logic.** Pure, commented functions: the luck score, the reward catalogue, learned weights (bandit), and the synthetic-customer simulator. The tunables are at the top. |
| `src/lib/store.ts` | localStorage-backed mock backend: bookings, the reward wallet, picks, learning state, and the actions that feed outcomes into learning. |
| `src/components/LuckyStash.tsx` | Confirmation-page Lucky Stash step: gift box, confetti, reward card. |
| `src/components/WhyPanel.tsx` + `AdminDrawer.tsx` | "Why this pick?" score breakdown, learned weights, demo controls. |

### How the picker decides (short version)

**1. Is this customer lucky?** The picker adds up a score out of 100 and compares it to a threshold of **60**:

- base +20
- customer history: first-timer +18, returning +12, loyal regular +6
- booking value: +1 per £3, max +15
- off-peak drop-off: +8
- **win-rate balancer**: ±12, steering the observed win rate toward the target (30% normally, 65% in special-occasion mode)
- special-occasion boost: +15
- random luck: 0–25

**2. Which reward?** This is an ε-greedy weighted draw over the eligible rewards (10% explore, 90% exploit). Each reward's weight is `prior × multiplier`, where:

```
engagement = (claimed + 3·came back + 2·shared + 1) / (shown + 2)
multiplier = clamp(1 + 0.8·(engagement − 0.5), 0.25, 3)
```

Repeat bookings ("came back") count most, because they're the business goal.

**Learning signals:**

- **shown**: the reward was revealed.
- **claimed**: the customer pressed *Claim reward*.
- **shared**: the customer pressed *Share*.
- **came back**: a customer holding a claimed reward made another booking.

Learning state persists in `localStorage`, so it carries across sessions. **⚡ Simulate 50 customers** in the Why panel fast-forwards learning using hidden synthetic propensities. The picker only sees outcomes, so you can watch it discover, for example, that "20% off next time" beats "an extra hour".

**Reward tiers:**

- **Standard**: an extra free hour on this stash, 10% off your next stash, 20% off your next stash.
- **Big**: next stash free. Unlocked by a score of 82 or more, or by special-occasion mode.
- **Special** (special-occasion mode only): a free month of storage, a limited-edition Lucky Stasher tote. In this mode, big and special prizes also get a 4× weight boost.

## Demo admin (corner button)

The demo controls are kept out of the product UI. Click the small **⚙ Demo** button in the bottom-right corner to open the **Lucky Stash admin** drawer. It has three tabs:

- **Controls:**
  - 🎉 **Special occasion mode** shows the customer-facing "Lucky Week" banner, raises the win-rate target to 65%, adds +15 to the score, and unlocks the jackpot prizes (a free month or a branded tote) with 4× weight.
  - 🍀 **Always lucky** guarantees a win while presenting. The pick is still scored and is marked as forced.
  - **Reset demo data**.
- **Why this pick?** shows the latest decision's score against the threshold, every factor that went into it, and how the reward was drawn.
- **Learning** shows the learned reward weights and the outcome counts, with **⚡ Simulate 50 customers** and **Reset learning** buttons. It is labelled as synthetic demo data.

## Screenshots

These are in `docs/screenshots/`.

| Step | File |
| --- | --- |
| Search (home) | `01-search.png` |
| Results + map | `02-results-map.png` |
| Stashpoint page + bag selector | `03-stashpoint.png` |
| Checkout, Confirm step (lucky hint) | `04-checkout-confirm-lucky-hint.png` |
| Checkout, Pay step | `05-checkout-pay.png` |
| Confirmation (gift box) | `06-confirmation-giftbox.png` |
| Confirmation (reveal) | `07-confirmation-reveal.png` |
| Admin drawer | `08-admin-why-this-pick.png`, `09-admin-learning.png`, `10-admin-controls.png` |
| My bookings + wallet | `11-my-bookings.png` |
| Email receipt | `12-receipt-email.png` |
| Repeat booking | `13-welcome-back-search.png`, `14-checkout-discount-applied.png` |
| Special-occasion jackpot | `15-special-occasion-jackpot.png` |
| Mobile | `16-mobile-search.png` – `19-mobile-reveal.png` |

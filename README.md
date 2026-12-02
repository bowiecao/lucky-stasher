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
   - 🍀 **Before-booking ticket** (when the picker chooses *before*): a "Try your luck on this booking" scratch card appears at the top of checkout. A win is applied to this order's price right away. Otherwise, the price summary carries a quiet hint: *"You might be lucky today. Some bookings get a Lucky Stash scratch card."*
5. **Confirmation:** "You're all set" with the booking ID.
   - **After-booking ticket** (when the picker chooses *after*): a "Your Lucky Stash draw — for your next stash" card. It **reveals itself automatically**; there's nothing to scratch. If it wins, you get **Claim prize** and **Share your luck**. If it loses, it says *"Not this time — maybe your next stash."*
   - A small "How was this picked?" link opens the admin drawer.
   - The page also shows the "Next step: Get the Stasher App" panel.
6. **My bookings** (header link): lists each booking with its Lucky Stash outcome (won at checkout, won after booking, or not this time), plus **My prizes**, which lists any prizes waiting for your next stash.
7. **Email receipt:** a mock-up of the confirmation email. It includes a Lucky Stash block showing the prize applied to this booking, a prize saved for the next booking, or "not this time".
8. **Book again:** a claimed "% off next stash" prize triggers a "Welcome back" banner on search and is applied automatically at checkout.

## Where the Lucky Stash logic lives

| File | What |
| --- | --- |
| `src/lib/luckyPicker.ts` | **All of the picker logic.** Pure, commented functions: who gets a ticket and when, the odds of winning plus the random draw, the prize catalogue, learned weights (bandit), and the synthetic-customer simulator. The tunables are at the top. |
| `src/lib/store.ts` | localStorage-backed mock backend: bookings, the ticket/draw lifecycle, saved prizes, learning state, and the actions that feed outcomes into learning. |
| `src/components/ScratchCard.tsx` | The scratch card (canvas foil, odds, prize list, win/lose faces, confetti). |
| `src/components/WhyPanel.tsx` + `AdminDrawer.tsx` | "Why this pick?" (who / when / win / prize), learned weights, demo controls. |

### How the picker decides

Lucky Stash works like a **lottery (a scratch card)**, not a loyalty scheme. There are no points, balances, progress bars, streaks or tiers, and nobody earns a prize. For each booking the mocked AI makes four explainable calls. Each one is a probability built from named factors, settled by a visible random roll:

1. **Who gets a ticket.**
   - P(ticket) starts at 60%.
   - +15% if it's the customer's first booking.
   - +25% during a special occasion.
   - Capped at 95%.
2. **When the ticket appears.**
   - **Before** payment: a scratch card appears at checkout, and any prize applies to **this** booking (a free extra hour, 10% or 20% off, or a jackpot where this stash is free).
   - **After** payment: a scratch card appears on the confirmation page, and any prize is for the **next** stash (10% or 20% off, or the next stash free). In Lucky Week, a free month and a Stasher tote are added.
   - How P(before) is set:
     - It starts at 50%.
     - First booking adds 20%; a customer who has booked before loses 15%.
     - A basket of 15 or more (in the local currency) adds 10%.
     - P(before) drops to 0 if a prize from an earlier draw is already being applied to this order.
3. **Win or not.** The odds are built from these factors and clamped to 5–90%. The card shows them in lottery style, e.g. "about 1 in 3". You win if the roll is lower than the odds. Losing is common and shown plainly: *"Not this time — maybe your next stash."*
   - base 25%
   - first booking +8%, or a returning customer +5%
   - basket size, up to +6%
   - off-peak drop-off +4%
   - a win-rate balancer, ±10%
   - special occasion +25%
4. **Which prize.** If the ticket wins, the prize is an ε-greedy weighted draw (10% of the time it picks at random to explore). Each prize's weight is `prior × learned multiplier`, where:

   ```
   engagement = (claimed + 3·came back + 2·shared + 1) / (shown + 2)
   multiplier = clamp(1 + 0.8·(engagement − 0.5), 0.25, 3)
   ```

   During Lucky Week, jackpot and occasion prizes get 4× weight.

The result is fixed when the ticket is issued, just like a printed scratch card. **Before payment** the customer scratches the card (mouse or finger, or the "Scratch for me" button). **After payment** the card reveals itself automatically after a short beat. At checkout, the price only changes once you've scratched.

**Learning signals.** Learning is saved to `localStorage`, so it carries over to the next visit.
- shown
- claimed: a prize won before payment is claimed when the customer pays; a prize won after payment is claimed with "Claim prize".
- shared: "Share your luck".
- came back: the customer booked again while holding a prize.

## Demo admin (corner button)

**Out of the box** (and after **Reset demo data**) the demo starts with Special occasion mode **on**, Always lucky **on**, and Ticket timing set to **Before pay**. You can change all three in the drawer.

The demo controls are kept out of the product UI. Click the small **⚙ Demo** button in the bottom-right corner to open the **Lucky Stash admin** drawer. It has three tabs:

- **Controls:**
  - 🎉 **Special occasion mode** turns on the Lucky Week banner. It also gives more tickets and better odds, and adds a free month and a tote to the draw.
  - 🍀 **Always lucky** gives every booking a ticket that wins. The real odds are still computed and shown, and the result is marked as forced.
  - ⏱ **Ticket timing** can be set to *AI decides*, *Before pay* or *After pay*.
  - **Reset demo data**.
- **Why this pick?** shows the Who, When, Win and Prize decisions, including their factors and the actual random rolls.
- **Learning** shows the prize weights for the before and after groups and the outcome counts, with **⚡ Simulate 50 customers** and **Reset learning** buttons. It is labelled as synthetic demo data.

## Screenshots

These are in `docs/screenshots/`.

| Step | File |
| --- | --- |
| Search · results + map · stashpoint | `01-search.png`, `02-results-map.png`, `03-stashpoint.png` |
| **Before** booking: ticket at checkout (unscratched / mid-scratch / win applied to price) | `04-checkout-before-ticket.png`, `05-checkout-before-scratching.png`, `06-checkout-before-win-applied.png` |
| Confirmation recap of a before-payment win | `07-confirmation-before-recap.png` |
| **After** booking: card revealing itself on confirmation, then the **losing** state | `08-confirmation-after-revealing.png`, `09-losing-state.png` |
| After booking: win for the next stash | `10-confirmation-after-win.png` |
| Admin drawer (Why / Learning / Controls) | `11-admin-why-this-pick.png`, `12-admin-learning.png`, `13-admin-controls.png` |
| My bookings + My prizes, email receipt | `14-my-bookings.png`, `15-receipt-email.png` |
| Next booking: saved prize applied | `16-checkout-saved-prize-applied.png` |
| Lucky Week jackpot | `17-special-occasion-jackpot.png` |
| Mobile | `18-mobile-search.png`, `19-mobile-checkout-before-ticket.png`, `20-mobile-before-win.png` |

The dev server listens on all interfaces (`server.host: true`), so both http://127.0.0.1:5173 and http://localhost:5173 work.

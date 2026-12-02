# Lucky Stasher 🍀

A **product demo** of a Stasher-style luggage-storage booking flow, with one star feature: **Lucky Stash**, an explainable "AI picker" that surprises some customers with rewards after they book, and learns over time which rewards bring customers back.

Not production code. There's no real backend, auth or payments. Everything is mock data held in memory and `localStorage`, and all stashpoints, prices and stats are **synthetic demo data**.

![Lucky Stash reveal](docs/screenshots/05-lucky-reveal.png)

## Run it

```bash
npm install
npm run dev       # → http://localhost:5173
npm run build     # type-check + production build
```

Stack: React 18, Vite 6, TypeScript, Tailwind CSS v4, `canvas-confetti`.

## The demo flow

1. **Search**: pick a city (London / Paris / NYC chips, or type any city), drop-off and pick-up times, and the number of bags.
2. **Results**: synthetic stashpoints (café, shop, hotel, bar, convenience store) with distance, rating, price per bag per day, and an illustrative map.
3. **Booking details**: adjust bags and times, then check the live price summary.
4. **Pay** (mock, nothing is charged), then the **confirmation** page.
5. **Lucky Stash**: the picker "thinks" for a moment. If you're lucky, a gift box appears; tap it for confetti and your reward card (**Claim** / **Share**).
6. **Why this pick?**: a collapsible panel showing the score, every factor, and the learned reward weights.
7. **Book another stash**: a claimed "% off next booking" reward is applied automatically ("Welcome back!" banner, plus a discount line in the price summary). This shows the repeat-booking story.

## Where the Lucky Stash logic lives

| File | What |
| --- | --- |
| `src/lib/luckyPicker.ts` | **All of the picker logic.** Pure, commented functions: the luck score, the reward catalogue, learned weights (bandit), and the synthetic-customer simulator. The tunables are at the top. |
| `src/lib/store.ts` | localStorage-backed mock backend: bookings, the reward wallet, picks, learning state, and the actions that feed outcomes into learning. |
| `src/components/LuckyStash.tsx` | "Thinking" beat, gift-box reveal, confetti, reward card. |
| `src/components/WhyPanel.tsx` | The "Why this pick?" transparency/debug panel. |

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

## Demo admin strip (top of every page)

- **🎉 Special occasion mode**: turns on the "Lucky Week" banner, raises the win-rate target to 65%, adds +15 to the score, and unlocks and boosts the jackpot prizes.
- **🍀 Always lucky**: guarantees a win when you're presenting. The pick is still fully scored and explained, and the panel labels it as forced.
- **Reset demo**: clears bookings, rewards and learned weights. Your settings are kept.

Tip: add `?why` to the URL to open the Why panel by default.

## Screenshots

All in `docs/screenshots/`:

- landing (`01`)
- results (`02`)
- booking details (`03`)
- confirmation with gift box (`04`)
- lucky reveal (`05`)
- Why panel (`06`, `07`)
- welcome-back + discount applied (`08`, `09`)
- special-occasion jackpot (`10`, `11`, `11b`)
- rewards wallet (`12`)
- mobile (`13`–`15`)

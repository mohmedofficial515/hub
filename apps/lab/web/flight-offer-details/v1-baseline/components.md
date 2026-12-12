# v1-baseline — current fare details

Screenshots are copied from `../../flights-results/v1-baseline/` (journey audit, Arabic, light, 1440; the backend was
not running, so no new shots exist). They show the only place where offer details exist today: the "Fare details"
expander inside a result card.

| File | What it shows |
|---|---|
| `06-fare-details-baggage-ar-1440.png` | Expanded card, tab "Baggage": one bag line per segment, nothing about layovers, aircraft or terminals |
| `07-fare-details-conditions-vs-badge-ar-1440.png` | Red "Non-refundable" badge over a Conditions tab saying "airline did not specify" (L-13) |

| Component | File (web/src) | Note |
|---|---|---|
| DetailsPanel (tabs Baggage / Fare / Policy) | `features/flights/card/details-panel.tsx` | replaced by the page |
| BookPanel (total, refund badge, Book now) | `features/flights/card/book-panel.tsx` | card keeps price and a "Details" link |
| Fare facts (`baggageOf`, `refundStatusOf`, conditions) | `features/flights/fare/facts.ts`, `fare/details.tsx` | shared with checkout review; reuse |
| Adapters (`formatMoney`, `durationParts`) | `apiEndpoint/flights/adapters.ts` | reuse |

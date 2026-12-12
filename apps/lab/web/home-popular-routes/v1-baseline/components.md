# Baseline: the current "Destinations" section of the home page

Screenshots of the running real site (`F:/Goteav/web`, `pnpm dev`, port 6002), 2026-12-05, section only, fixed
chrome hidden: `{390,1440}-{rtl,ltr}-{light,dark}.png`. At 390 the headline block above the cards is not visible in
the shots (its scroll-in animation had not run for the clipped capture); at 1440 it is the large italic title.

## Where it lives
| Piece | File |
|---|---|
| Section (band, title, subtitle, button, grid) | `F:/Goteav/web/src/features/home/destinations.tsx` |
| Card | `F:/Goteav/web/src/features/destinations/destination-card.tsx` |
| Strings (`home.destinations`) | `F:/Goteav/web/messages/{ar,en}/domains/home.json` |
| Soon badge on each card | `F:/Goteav/web/src/components/shared/soon-badge.tsx` |
| Link | `@/i18n/routing` `Link` |

## Anatomy
- Full-width band, `py-16 sm:py-20 lg:py-28`, `overflow-hidden`; background photo
  `/images/content/home/photo-1499793983690-e29da59ef1c2-3943d88f.jpg` (`object-cover`) under `photo-scrim-full`
  (flat navy 60%).
- Below `xl`: stacked. From `xl`: text column 5/12, cards 7/12.
- Text: `h2` 4xl / 5xl / 7xl bold italic white with drop shadow; subtitle with a gold `border-s-4` bar (not to be carried
  over); button `bg-action hover:bg-action-hover` white bold text, `rounded-md`, "view all" + arrow flipped per locale,
  links to `/destinations`.
- Cards: 2-column grid from `md`, `h-[320px] rounded-3xl shadow-lg`, photo `object-cover`, hover zoom 110 %.
  - Phones and tablets (< 2xl): always-visible glass panel at the bottom (`bg-black/40 backdrop-blur-md`) with pin icon,
    place name, a gold duration pill and the SoonBadge.
  - Desktop hover (>= lg): inset panel fades in over the photo with duration pill, SoonBadge and place name; the
    resting state (>= 2xl) shows only pin + name over `photo-scrim`.
- Motion: framer-motion stagger on scroll-in, card `whileHover {scale 1.02, y -5}`.

## Content problems (why it is being redesigned)
- Four template holidays (Kenya, Bali, New Zealand, Thailand) with invented "5 Days, 4 Nights" durations; the product
  sells flights.
- Every card carries a "soon" badge; the card links to `/destinations/{id}` which is a placeholder page.
- Names truncate ("NEW ZEALAND (SOUTH I...") on phones and tablets.
- Duration pill is English-only text in the Arabic page ("Days, 6 Nights 7": reversed in RTL).
- Photo licences on these images are unverified (see `public/images/SOURCES.md`).
- No route, price or date information; the section does not help anyone search a flight.

## Tokens used
`bg-action`, `bg-action-hover`, `text-white`, `photo-scrim`, `photo-scrim-full`, `bg-highlight`, `text-highlight-foreground`,
`rounded-3xl`, `text-2xs`.

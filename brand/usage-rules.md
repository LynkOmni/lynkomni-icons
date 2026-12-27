# LynkOmni brand usage rules

**Status: draft.** Written from the artwork and the platform's accessibility rules. A designer must
confirm these before they are published outside the team. The numbers marked (measured) are checked
automatically on every pull request.

## Variants

| Variant | Use it for |
| --- | --- |
| `light` | Light backgrounds |
| `dark` | Dark backgrounds |
| `contrast-light`, `contrast-dark` | When the user turns on high contrast. The accent changes to `#4C1D95` / `#C4B5FD` so it stays easy to see |
| `mono` | Print, stamps, watermarks, receipts, anything in one colour. It takes the surrounding text colour |
| `Auto` (React) | Anywhere the platform design tokens are loaded. It follows light, dark and both high-contrast themes with no code |

## Sizes and space

- Minimum width: emblem 24 px, wordmark 80 px, logo 96 px.
- Clear space: keep at least a quarter of the asset's height free on every side.
- Never stretch, rotate, recolour, outline, add shadows, or place on photos or busy patterns.
- Never draw a product name inside the image. The name is always text beside the mark. LynkEmail is the one exception, below.

## Which asset to use where

Three assets, each in every theme: **logo** (emblem plus wordmark), **emblem** (symbol only), **wordmark** (the word "LynkOmni" only).

1. **Logo** is the default whenever the brand introduces itself and there is room.
2. **Emblem** is for small, square or crowded spaces, and anywhere the name is already written next to it.
3. **Wordmark** is for places that need the name read, not recognised, or where the symbol is already shown close by.

| Where | Asset |
| --- | --- |
| Website and dashboard header | Logo; emblem when under 96 px wide |
| Footer, login, onboarding, hero, status page, docs header | Logo |
| Side menu | Logo; emblem when collapsed |
| App icon, splash screen, favicon, browser tab, install icon, profile picture | Emblem |
| Top bar inside a product app | Emblem plus the product name as text |
| Loading and empty screens, chat launcher | Emblem |
| Notification icon, stamps, watermarks | Emblem, one colour |
| Invoice header (LynkOmni branding tier) | Logo, one colour in print |
| Printed receipts (58 and 80 mm) | Wordmark, one colour |
| Email header | Logo (embedded image) |
| Email footer, "Powered by LynkOmni", partner lockups | Wordmark |
| Share image for links | Logo |

Never place the emblem and the wordmark side by side to rebuild the logo: use the logo. Never draw a product
name inside the image. The platform repo holds the machine-readable version (`brand/surfaces.v1.json`) and
checks it on every pull request.

## Contrast (measured)

The brand must have at least 3:1 contrast against the background (WCAG 2.2 AA for graphics).

| Theme | Ink on background | Accent on background |
| --- | --- | --- |
| light | 16.1 to 17.7 : 1 | 4.4 to 4.8 : 1 |
| dark | 14.9 to 19.9 : 1 | 3.1 to 4.1 : 1 |
| contrast-light | 21 : 1 | 10.9 : 1 |
| contrast-dark | 21 : 1 | 11.4 : 1 |

Watch out: in the dark theme the accent on `bg-subtle` is only 3.09 : 1, barely above the limit. Prefer
`bg-base` or `bg-surface` for the logo in dark mode.

## Locked emblem construction (owner, 2026-11-20)

This is the final LynkOmni emblem. Do not redraw it; any change needs the owner's written approval.

- The three gaps (frame to arc, arc to lower dot, frame to lower dot) are all 72 units wide. The top gap is a
  straight cut; the two gaps around the lower dot are curves centred on the dot, so each is 72 along its whole length.
- Every gap around the centre dot is 180: left, top, right, bottom and the corner between top and right.
- The bar runs at exactly 45 degrees from the centre dot to the lower dot. Both dots are true circles.
- The violet arc and the black bottom bar are both 186 thick. Around the lower dot they are mirror images of each other
  across the bar, and the lower dot sits level with the bottom bar and with the arc's right side.
- The top is flat and level: the black frame and the violet arc meet the top gap at exactly the same height, and the
  line runs straight into the arc's curve at its highest point. The inner edge flows through the top gap as one curve.
- The full logo carries the same emblem, scaled; the wordmark is unchanged.
- At 16 to 24 px (browser tab, favicon) the small-size version is used: the same emblem with the gaps opened slightly
  so they stay visible. It is never used at 32 px or more.
- The numbers live in `brand/manifest.v1.json` "geometry"; `tests/geometry.test.mjs` fails if the artwork drifts.

## Profile pictures: LynkAssist and LynkSupport (owner, 2026-12-24)

Two pictures, and only these two, are what a customer sees in a chat. Agents never have their own photo.
Both are **draft** until the designer's sign-off. They are built by `scripts/pictures.mjs` from the locked emblem
sources and the numbers in `brand/pictures.v1.json`; nothing redraws the emblem.

- **LynkAssist ("Neural Link")**: on a violet disc, in white, the emblem's own arc, its 45 degree bar and lower dot,
  with the centre dot turned into a four-point spark that grows two small nodes. The same picture in light and dark.
  No face, no human figure, no name inside: "LynkAssist" is always written beside it. The owner's choice of this
  picture is the written approval the locked-emblem rule asks for; the emblem itself is unchanged.
- **Small-size LynkAssist picture**: at 24 px and below. Only the arc, spark, bar and dot, a little larger. The full
  picture is used at 28 px and above.
- **LynkSupport**: the LynkOmni emblem on a disc, each theme its own: the light emblem on `#EFE9FF`, the dark emblem
  on `#261D45` (violet on that disc measures 3.25 : 1; measured). The emblem fills 80% of the circle and is centred by
  its smallest enclosing circle. Beside a message (28 px) the small-size emblem is used inside the disc.
- **Approved exception (owner, 2026-12-24)**: in the LynkSupport profile picture only, the emblem has less clear space
  than a quarter of its height, so that it fits its circle. The clear-space rule holds everywhere else.
- **One size for both**: chat list 48 px, chat header 44 px, beside a message 28 px. LynkAssist and LynkSupport are
  always the same circle size in the same place.

## LynkEmail logo (owner, 2026-12-27)

LynkEmail is the only product with its name drawn into a logo. The gates refuse it for any other product.

- **Emblem**: the LynkOmni emblem, unchanged, at the same size and distance as in the LynkOmni logo.
- **Word**: "Lynk" in ink and "Email" in violet. "Lynk" has the shapes of the LynkOmni wordmark, spaced so that its
  letters do not touch. "Email" is Montserrat (SIL Open Font License) at the same weight: its straight strokes are as
  thick as those of n and k, and the E is as heavy as the L.
- **Themes**: light, dark, both high contrasts and mono, in the same colours as the LynkOmni logo.
- **Where**: LynkEmail's own apps, sign-in, emails and share images. Everywhere else in LynkOmni, "LynkEmail" stays
  text beside the emblem.
- App icons, alerts and opening screens use the emblem alone. They are in `dist/lynkemail/`.

## Offline and security

- Bundle the files with the app. Never load a logo from a web address at run time.
- Merchant-uploaded logos are PNG, JPEG or WebP only. SVG uploads are rejected.

## Not yet done

- The LynkOmni name and these marks are not trademark-checked.
- Favicon, share image and email images are generated automatically (the favicon from the small-size version), but no
  designer has reviewed them at small sizes.

# Using the brand files

## React

```jsx
import { LynkOmniLogoAuto, LynkOmniEmblemMono } from '@lynkomni/icons';

<LynkOmniLogoAuto style={{ height: 32 }} />
<LynkOmniEmblemMono style={{ height: 24, color: 'var(--text-secondary)' }} />
```

- Components are plain `svg` elements, so they work with server rendering and any bundler.
- `...Auto` reads `--logo-ink` (falling back to `--text-primary`) and `--brand-primary` from the platform tokens (light, dark and high
  contrast). Outside the platform, pick `Light` or `Dark` yourself.
- Size with CSS (`height` or `width`); the artwork keeps its proportions.
- Each one is announced as "LynkOmni". For a purely decorative copy, pass `aria-hidden="true"
  role="presentation"`.

## Plain SVG, email and documents

Use `@lynkomni/icons/svg/lynkomni-logo-light.svg` (or `dark`, `mono`...). For email and PDFs use the PNGs
in `email/` (`logo-light.png`, `logo-light@2x.png`, and the dark pair), plus the wordmark for email footers (`wordmark-light.png`, `wordmark-light@2x.png`, and the dark pair). Embed them; do not link to them.

## Web app and PWA

Copy from `web/`: `favicon.svg` (switches with the user's colour scheme), `favicon.ico`,
`favicon-32.png`, `apple-touch-icon-180.png`, `pwa-192.png`, `pwa-512.png`, `pwa-maskable-512.png`,
`og-1200x630.png`. `web/icons-snippet.json` has the `icons` list for a web app manifest.

## Android

Copy `android/res/drawable/*.xml` into `app/src/main/res/drawable/`. Names look like
`lynkomni_logo_dark`. The `mono` ones are black; tint them (`app:tint`). Needs `fillType="evenOdd"`
support (API 24+).

## iOS

Drag `ios/LynkOmniBrand.xcassets` into the Xcode project. Images are vector SVG; the `mono` ones render
as templates so they take the tint colour.

## LynkEmail

- The logo and wordmark are ordinary assets: `LynkEmailLogoAuto`, `svg/lynkomni-lynkemail-logo-light.svg`, `lynkomni_lynkemail_logo_dark` on Android, and so on.
- The emblem is LynkOmni's own.
- `lynkemail/` holds what the apps need: `web/` (tab, home screen and alert icons, share images), `email/` (logo, wordmark, emblem, and `sender-logo.svg` for mail services that show a picture beside the sender's name), `android/res/` (launcher, themed icon, `ic_notification`, `ic_splash`), `ios/LynkEmail.xcassets` (app icon in light, dark and tinted, opening screen background) and `social/`.

## Code that needs ids or checksums

```js
import { brand } from '@lynkomni/icons/brand';
brand.assets.logo.variants.dark.svg; // "svg/lynkomni-logo-dark.svg"
brand.assets.logo.minWidthPx; // 96
```

`@lynkomni/icons/brand.json` also lists a SHA-256 for every file. The platform repo copies this into
`brand.lock.json` and fails its build if a file does not match.

## Offline

Everything above is bundled at build time. No product may load a brand file over the network at run time.

## Icons: product marks, status icons, core UI icons

One-colour outline icons on a 24 grid (the full list is brand/icons.v1.json), drawn as drafts for designer review. They use `currentColor`, so they take the surrounding text colour and follow every theme; there are no light/dark variants.

- `status-*` (queued, sent, accepted, confirmed, failed) are the five states users ever see. Each has its own shape, so state is never shown by colour alone. Always show the word beside the icon, or give it an accessible name.
- `ui-*` are the core app icons (home, search, menu, offline, sync, QR and so on).
- `product-*` are product marks with no name drawn inside. The product name is always real text next to the mark.

React: `import { StatusQueuedIcon } from '@lynkomni/icons/icons/react'` (hidden from screen readers by default; pass `aria-label` and `role="img"` when the icon stands alone). Android: `lynkomni_icon_*` vector drawables. iOS: `LynkOmniIcons.xcassets` (template images). SVG: `icons/lynkomni-icon-<id>.svg`. The index of ids, groups and accessible names is `icons` in `brand.json`.
Add an icon by dropping an SVG in `src/<group>/` and listing it in `brand/icons.v1.json`; the gates check safety, grid, size, a single path, and (for status) distinct shapes.

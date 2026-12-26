# TW Post & CVS Shipping Radar (`tw-post-calc`)

Compare Taiwan domestic shipping tariffs and parcel size/weight limits across **Chunghwa Post** (ordinary letter, registered letter, small packet, convenience bags #1/#2/#3, convenience boxes/pouches, domestic parcel), **7-ELEVEN**, **FamilyMart**, and **Shopee Store-to-Store** — 100% locally in your browser with zero uploads.

- **Region**: Taiwan (`TW`, `data-region="TW"`, Class A region-specific tool)
- **Live URL** (pending publish): `https://peterkuo.github.io/tw-post-calc/`
- **Public Directory**: `https://peterkuo.github.io/webApps/`

## Disclaimer

For local estimation reference only; not a binding carrier quote or legal/tax advice. Tariffs and limits follow 2025–2026 public announcements from Chunghwa Post, 7-ELEVEN, FamilyMart, and Shopee Express in Taiwan.

## Features

- One-tap quick presets (Letter/Doc, Soft/Apparel, Book, Medium Box)
- Instant filtering by tracking requirement, rigid vs. soft/foldable item fit, and offshore islands (`本島 / 離島`)
- Ranks all eligible options from cheapest to most expensive with bag/box fee breakdown and lists why excluded options failed
- Shareable URL hash parameters and one-tap summary copy
- Full offline HTML download (`Ctrl+S` / `⌘S` / **? → Download offline HTML**)

## Languages

Per `webapp-kit/languages.md` Class (A) regional rules, the in-app UI supports **Traditional Chinese (`zh-TW`)** and **English (`en`)**; unsupported browser languages fall back safely to English. `tools/directory-names.json` provides all 18 localized directory labels.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/tw-post-calc/`. Local previews, offline launches, and downloaded files skip counting.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)

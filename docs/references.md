# Design references

## Awwwards 3D sites studied (Dec 2026)

Colours read from each live site's CSS (most-used values) or from the Awwwards palette block.

| Site | Type | Ground | Ink | Accent(s) |
|---|---|---|---|---|
| [Tovmach](https://www.tovmach.com) | Web studio | `#EEEDE8` warm paper | `#0D0D0D` | `#FF4F1F` orange |
| [temrysh.com](https://temrysh.com/) (Artem Gavrysh) | Product engineer portfolio | `#ECEBE6` warm paper | `#0B0D10` | `#C6ADFF` lilac, `#FFC6A0` peach |
| [Atlas Motion](https://atlasmotion.com/) (Lusion) | Product | `#ECE8E4` | `#181818` | monochrome |
| [Garcy Studio](https://www.garcy.studio/) — SOTD + Dev award | Studio | greys `#D0D0D0` | `#141414` | `#F3FF47` / `#F9FC50` acid yellow |
| [Jan Decker](https://www.deckerj.com) | Portfolio | `#FFFFFF` | `#141414` | `#1F3DFF` cobalt, `#EF2583` magenta, `#AADF37` lime |
| [Harma Davtian](https://harmadavtian.com/) | Portfolio | `#E8EEF6` | `#15161A` | `#FFCC2E` yellow, `#BAFFD3` mint, `#FF9A8A` coral |
| [Eightythree Design](https://www.eightythree-design.de/) | Agency | `#07080B` dark | `#EEF2F4` | `#F0C48A` sand, `#8FD8FF` sky, `#FF8A96` pink |
| [loumi.tech](https://loumi.tech) | Startup | `#FCFCFE` | `#1E201F` | `#B9A7F0` / `#A88BE8` lilac |
| [Piyon Creative](https://piyoncreative.com/) | Agency | dark `#0B0B0C` | `#F4F4F5` | `#8FA8FF` periwinkle |
| [Monet 100](https://100yearsmonet.com) — SOTD | Culture | `#FBF4E6` cream | `#1C2440` | — |
| [Superlocal 2026](https://www.superlocaldesign.com/) | Event | `#BCBCBC` silver | `#1A1302` warm black | metals: `#DD8DFF` patina, `#FFB948` gold, `#FF661A` copper, `#97EBFF` ice |
| [The Fold](https://thefold.news) | Magazine | `#2D2926` | `#0D0C0B` | `#E791AD`, `#62BDDB`, `#D4C14F` |

## What they have in common
- Light sites sit on **warm paper** (`#ECE8E4`–`#EEEDE8`), never cool lavender grey.
- Ink is a **neutral or warm near-black**, never blue-tinted.
- **One loud accent**, often an unexpected one: acid yellow, electric orange, cobalt.
- When purple appears it is a **soft lilac** (`#C6ADFF`, `#B9A7F0`, `#DD8DFF`) used as a fill, not an electric violet button.
- The main button is usually **ink black**, with the accent on hover.

## What anujbuilds took
Warm paper `#ECEAE4` + ink `#0E0E0D` + lilac `#C4A8FF` (brand fill, 3D) + acid `#E3FF3B` (purple's opposite, small doses). Tokens: `src/app/globals.css`.

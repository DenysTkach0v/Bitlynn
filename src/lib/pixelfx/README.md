# pixelfx (vendored)

Pixel art effects drawn in code, copied from https://github.com/patch-gg/pixelfx (commit `5294518`, MIT, see
`LICENSE` and `NOTICE.md`). Files here are unchanged copies: `core/` whole, plus the effects Bitlynn uses.

| effect | where |
|---|---|
| `fx/pickups/collect-burst.js` | correct answer in the question sheet (green), a right catch in «Лови» (gold) |
| `fx/ui/confetti.js` | result screen: new rank, Wave goal, perfect round |

The React wrapper is `src/components/fx/PixelFx.tsx`: add an effect to its `FX` map and its palettes to
`FX_PALETTES`. To add another effect, copy `src/fx/<category>/<name>.js` (and that category's `_lib.js` if it
imports one) from the pixelfx repo into `fx/<category>/` here.

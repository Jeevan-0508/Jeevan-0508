# Profile design system

## Direction

Evidence-led engineering portfolio: dark graphite and navy surfaces, restrained amber signal accents, cyan evidence paths, and compact information density.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| Graphite | #0b1220 | SVG background |
| Navy | #18243a | SVG secondary surface |
| Amber | #f59e0b | attention, status, active path |
| Cyan | #67e8f9 | evidence path, secondary signal |
| Slate | #cbd5e1 | supporting text |
| White | #f8fafc | primary text |

## Rendering rules

- Every non-decorative image has meaningful alt text.
- The README remains readable without images.
- SVGs are self-contained; no JavaScript, external fonts, tracking, or remote runtime dependencies.
- The same semantic content is exposed in Markdown below the visual.
- Use dark/light source switching only where a light asset exists; do not make a theme depend on a third-party endpoint.
- Animation is optional and must never carry meaning that is absent from the static fallback.
- Tables are short and scan-friendly on narrow screens; avoid wide multi-column dashboards.

## Reference influence

The supplied Notion reference uses contribution-square cards, dark/light variants, and SVG-native motion because GitHub README JavaScript is unavailable. This profile adopts the card/system thinking and SVG constraints while keeping the visual language original and using static evidence-first assets.

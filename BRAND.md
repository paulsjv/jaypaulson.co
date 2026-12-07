# Jay Paulson — Visual Identity v1.0

Approved December 7, 2026 following the WEB-16 Visual Identity Lab comparison. This is the personal brand reference for the website, future presentations, speaker kit, professional documents and potential book-related materials. Adapt the design to the medium; do not mechanically reproduce the website on slides.

## Design intent

Established executive practitioner with an editorial sensibility: technically credible, warm, readable, restrained and distinctive. Content and real evidence take precedence over decoration. Use navy as the foundation, orange sparingly for meaningful emphasis, and neutral grays for transitions.

## Approved palette

| Role | Hex | RGB | Usage |
| --- | --- | --- | --- |
| Deep navy | #142B45 | 20, 43, 69 | Header, primary text, headings, dark slide background |
| Burnt orange | #B84D18 | 184, 77, 24 | Primary actions, icons, key emphasis |
| Bright orange | #E87924 | 232, 121, 36 | Highlights, active navigation on navy, visual callouts |
| Light gray | #F5F6F8 | 245, 246, 248 | Page/background transitions |
| Section gray | #E5E7EB | 229, 231, 235 | Alternate section background |
| White | #FFFFFF | 255, 255, 255 | Content surfaces, text on dark backgrounds |
| Success green | #16A34A | 22, 163, 74 | Successful actions and confirmation check marks only |

Website supporting tokens: dark orange #923A12 (hover and small accent text on light/gray surfaces), muted text #4B5563, border #D1D5DB, success text #166534, warning #92400E, error #B91C1C. These supporting values are implementation choices; success green is reserved for actual confirmed states. Use a visible check and text, not color alone. Bright orange is not the default small-text color on white. White text on burnt orange has approximately 5.11:1 contrast; use dark orange for small text on gray. Verify contrast in each medium.

## Typography

- Headings: Source Serif 4, generally semibold (600), with Georgia as fallback.
- Body, navigation, labels and interface: Inter, generally regular (400), medium (500), semibold (600) and bold (700). System fallbacks: Avenir Next, Segoe UI, Helvetica Neue, sans-serif.
- Website responsive headline maximums: homepage 56px, interior hero 46px, section headings 34px, hero supporting text 19px. These are website proportions, not slide point sizes.
- Use restrained hierarchy, generous line length and readable body copy. Avoid oversized heroes, excessive all caps, overly heavy typography and stacked decorative elements.

## Components and presentation

- Cards: white surfaces, restrained neutral borders, subtle shadow and modest rounding (typically 12px; panels 16px).
- Buttons: compact 9px rounding; primary burnt orange with white text; secondary white with navy text.
- Section transitions: neutral gray and white, not the previous light blue.
- Consistent simple line icons. Use success check marks only for confirmations, not decoration.
- Preserve original data, annotations and semantics in historical evidence; do not recolor data series automatically to match the brand.
- For future decks: consider navy title/transition slides, white or light-gray content slides, orange highlights and Source Serif 4/Inter hierarchy. Choose sizes and chart colors for legibility at presentation distance. Existing decks do not need retroactive changes unless explicitly requested.
- Logo permissions and final speaker-kit/book templates remain separate decisions.

## Website implementation and maintenance

Shared styles live in `styles.css`. TD-19 self-hosts the WOFF2 builds returned by the original WEB-16 Google Fonts CSS2 request (Inter 400/500/600/700 and Source Serif 4 400/600/700). Preserve the returned font-face descriptors, weights, Unicode ranges and font-display behavior; only the source URLs are rewritten to local files. Do not override optical sizing to compensate for differences in full upstream variable fonts. Local fallback stacks remain. SIL Open Font License notices and font provenance are included under `fonts/`. Use `scripts/vendor-web-fonts.py` only for a deliberate font refresh, with visual review; do not automatically update the approved font builds. Update the stylesheet version consistently in every HTML entry page after shared CSS changes, including article pages. Keep brand decisions aligned with the reference in Notion; do not introduce a new palette or type pairing without review.

Future email signup (WEB-04): bright green check on successful submission, supported by explicit confirmation text. No signup or confirmation functionality is implemented by WEB-16.

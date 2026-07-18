# Plan

## Information Gathered
- The requested marketing copy (“Your Perfect Diani Escape Awaits… Handpicked villas…”) appears to be part of the Home page hero section inside `src/app/App.tsx`.
- That hero already contains a headline and a paragraph, but needs better classic/typographic layout (spacing, punctuation, line breaks, and “classic web” styling).

## Plan
1. Update the hero headline paragraph copy to exactly match the provided marketing text:
   - “Your Perfect Diani Escape Awaits”
   - “Handpicked villas, cottages & apartment stays on one of Kenya's most beautiful beaches.”
2. Improve the typography/layout to look like a classic landing page section:
   - Use a consistent heading style (serif/Playfair Display), smaller subtitle text, and refined letter-spacing.
   - Add a proper divider line.
   - Adjust max-width and spacing (`mb-*`, `mt-*`) for desktop/mobile.
3. Ensure the change is isolated to `HomePage()` in `src/app/App.tsx`.
4. Build/test via `npm test`/`npm run build` (or `pnpm` depending on existing lockfile) to confirm no TS/format errors.

## Dependent Files to be edited
- `src/app/App.tsx`

## Followup steps
- Run `npm run build` to verify compilation.



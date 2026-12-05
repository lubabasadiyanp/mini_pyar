# Design rules

## Precedence
1. Astryx and `AGENTS.md`
2. This file and `DESIGN.md`
3. Plugin skills

## Banned
- Gradient backgrounds
- Glassmorphism
- Emoji as icons
- Centered-everything hero
- Identical shadowed card grids
- Scroll-triggered animation
- Parallax
- Particles
- Typewriter text
- Spinners

## Motion
- Every theme duration token stays `0ms`.
- One rule gives interactive parts a `120ms` transition on `color`, `background-color` and `border-color` only.
- Under `prefers-reduced-motion: reduce`, that duration is `0ms`.
- If the Astryx theme editor cannot express the rule, use one small CSS file scoped to interactive elements. Never a global rule.
- After changing motion, search again for keyframes, animation and spinner styles, and check the live pages for running animations.
- Running state is elapsed-time text. Only aggregation may also show a plain progress bar.

## Copy
- Plain, specific lab-tool wording.
- No marketing phrases.
- State only what the application does.

## Boundaries
- Never touch backend files or API contracts.
- Never push, never create or contact a remote, never open a pull request; local commits on branch redesign only.

## Exception: landing page
The landing page content is final. It keeps its own markup (raw elements), `src/App.css` colours and the Manrope and DM Mono fonts. Change its presentation only, never its wording, order or sections. All other rules still apply to every other page.

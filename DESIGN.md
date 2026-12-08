# PyAR Molecular design reference

Read with `.agents/rules/design.md`. The app renders the `pyar` theme in light mode (`src/main.tsx`).

## Theme sources
| Value | File |
|---|---|
| Theme settings (duration tokens and the accent) | `themes/pyar/pyar.settings.ts`, which extends `@astryxdesign/theme-neutral` 0.7.17 |
| Colours, font families, radii, type weights | `src/themes/pyar/pyar.css` (generated) |
| Spacing scale, base font sizes, font weights | `node_modules/@astryxdesign/core/dist/astryx.css` (the theme does not override spacing) |
| Figtree font files | `@astryxdesign/theme-neutral/fonts.css` |

These values are a record. Use the tokens in code, never the hex or length values.

## Colours
| Token | Light (in use) | Dark |
|---|---|---|
| `--color-background-body` | `#edf0ed` | `#1b1b1b` |
| `--color-background-surface` | `#ffffff` | `#262626` |
| `--color-background-card` | `#ffffff` | `#1b1b1b` |
| `--color-background-popover` | `#ffffff` | `#1b1b1b` |
| `--color-background-muted` | `#f1f1f1` | `#1b1b1b` |
| `--color-text-primary` | `#000000` | `#ffffff` |
| `--color-text-secondary` | `#474747` | `#9e9e9e` |
| `--color-text-disabled` | `#919191` | `#525252` |
| `--color-accent` | `#1d4e89` | `#75aef7` |
| `--color-on-accent` | `#ffffff` | `#000000` |
| `--color-border` | `#00000014` | `#ffffff1A` |
| `--color-border-emphasized` | `#d4d4d4` | `#525252` |
| `--color-success` | `#198100` | `#64af4c` |
| `--color-warning` | `#ffce2f` | `#ffce2f` |
| `--color-error` | `#c9303a` | `#ff705d` |

## Fonts
| Role | Token | Stack |
|---|---|---|
| Interface and headings | `--font-family-body`, `--font-family-heading` | Figtree, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif |
| Code, coordinates, logs | `--font-family-code` | ui-monospace, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace |

The pair is Figtree for the interface and the system monospace for code.

## Type scale
| Role | Size token | Size | Weight |
|---|---|---|---|
| Heading 1 | `--font-size-2xl` | 1.5rem | 600 |
| Heading 2 | `--font-size-xl` | 1.25rem | 600 |
| Heading 3 | `--font-size-lg` | 1.0625rem | 700 |
| Body | `--font-size-base` | 0.875rem | 400 |
| Supporting | `--font-size-sm` | 0.75rem | 400 |

Below 1024 wide with a coarse pointer, the theme enlarges these: 1.625, 1.375, 1.1875, 1 and 0.875rem.

## Spacing scale
| Token | Value |
|---|---|
| `--spacing-0` | 0rem |
| `--spacing-0-5` | 0.125rem |
| `--spacing-1` | 0.25rem |
| `--spacing-1-5` | 0.375rem |
| `--spacing-2` | 0.5rem |
| `--spacing-3` | 0.75rem |
| `--spacing-4` | 1rem |
| `--spacing-5` | 1.25rem |
| `--spacing-6` | 1.5rem |
| `--spacing-7` | 1.75rem |
| `--spacing-8` | 2rem |
| `--spacing-9` | 2.25rem |
| `--spacing-10` | 2.5rem |
| `--spacing-11` | 2.75rem |
| `--spacing-12` | 3rem |

## Radii
`--radius-inner` 0.375rem, `--radius-element` 0.625rem, `--radius-container` 0.75rem, `--radius-page` 1.75rem, `--radius-full` fully round.

## Pages
| # | Page | Purpose |
|---|---|---|
| 1 | Landing | Say what the application does and start an upload: hero, problem, features and workflow, where the page ends. Upload XYZ file appears in the hero and the workflow band |
| 2 | Upload dialog | Choose and validate an XYZ structure, over the landing page or the workspace; the 3D preview is on Overview |
| 3 | Overview | Show the loaded file and give entry to each workflow |
| 4 | Conformers | Run, rank, inspect and export conformers |
| 5 | Aggregation | Set up, follow and inspect an aggregation job |
| 6 | Geometry optimization | Set xTB parameters, run and export the optimized structure |

Pages 3 to 6 keep a grey sidebar (`--color-background-body`) beside white content (`--color-background-surface`). Landing is grey with white panels; the upload dialog is white over a dimmed backdrop.

Pages 3 to 6 share a sidebar: a Home icon beside the product name, a file box with a plain delete icon (or Upload XYZ file when empty), workflows, and run status only while something runs. Overview is headed by the molecular formula.

## Interactive behaviours
| Behaviour | Rule |
|---|---|
| Upload | Opens as a dialog; Escape, the Close button or the backdrop dismiss it; browse or drag and drop; shows formula, atom count and file size; Show preview opens the 3D view in a second dialog; a red delete icon (tooltip "Remove molecule") clears the file; errors appear inline; Continue opens Overview |
| Remove | Confirm first if results or runs would be cleared |
| Aggregation export | Header holds Export all as CSV and a blue Download menu: selected XYZ, or all structures in one multi-structure XYZ file |
| Running | Elapsed-time text; a plain progress bar for aggregation only, with the percentage estimated from the PyAR log at aggregate size 2 and hidden when unknown; stages appear with the first result and the input is not listed; runs continue across pages |
| Selection | Table, chart, details, viewer and download stay in step |
| 3D viewer | Ball and stick, space filling and stick; zoom, reset and mouse rotation |
| Errors | Shown where the action happened; a banner when the backend is offline |
| Refresh | The page, structure, settings and results survive a browser refresh until the tab is closed; an interrupted run says so |
| Narrow screens | Sidebar moves into a menu; tables show fewer columns |
| Motion | 120ms colour, background and border transitions on interactive parts only; 0ms under reduced motion |

## Landing tokens
Direction B, "Instrument": compact headings, a wider structure panel and tight sections.

| Role | Value |
|---|---|
| Background | `#edf0ed`, the same grey as the workspace |
| Text | `#14181c` |
| Secondary text | `#4a5560` |
| Border | `#d9dee3` |
| Accent | `#1d4e89` |
| Accent on the dark band | `#9cc1ee` |
| Fonts | Manrope, DM Mono |
| Spacing | 4px grid |

Element colours in the structure drawing follow chemistry convention and are not theme tokens.

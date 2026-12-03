# PyAR Molecular feature checklist

Use this to check that the redesigned UI drops and hides nothing. Tick a box once the capability is reachable and verified in the redesign. This list comes from reading the code on 3 December 2026 (branch `feature/aggregation-workspace`, including uncommitted changes). It is not a test report.

**Status today**

| Tag | Meaning |
|---|---|
| **Live** | Reachable in the current UI |
| **Hidden** | Code exists, but a user cannot reach it |
| **Weak** | Reachable, but incomplete or easy to miss |
| **Gap** | Does not exist yet; listed as a recommendation, not an existing feature |

## Fixed since the first version of this list

1. **xTB geometry optimization is reachable again** from the sidebar and the workspace cards.
2. **GFN-FF now passes `--gfnff`.** GFN0-xTB also works: the wrapper sets `XTBPATH` to the parameter files shipped with xTB when it is not already set.
3. **A new aggregation can be started** after a job finishes or fails, using the same input file. The earlier results stay available until the new job starts.

## Proposed information architecture

| Area | Contents |
|---|---|
| **Landing** | Product introduction and "Launch app" |
| **Upload** | Choose, replace, remove and validate the input file |
| **App shell** (every screen after upload) | Sidebar: current file, Replace file, Overview, Conformers, Aggregation, Geometry optimization, run status |
| **Overview** | File facts and one entry per workflow |
| **Conformers** | Summary, filter and unit row, table, then "3D view" and "Analytics" tabs |
| **Aggregation** | Setup, then job status, stage tree, structure details and 3D view |
| **Geometry optimization** | Parameters, run, energy, 3D view, coordinates, download |

**Built:** every screen after upload now has this persistent sidebar.

## 1. Navigation and landing

- [ ] Launch the app from the landing page
  - Status: Live
  - Home: Landing, primary button
- [ ] Jump to Method, Workbench and Roadmap sections; back to top
  - Status: Live
  - Home: Landing navigation and footer
- [ ] Interactive concept workbench: select a sample conformer by chart point or row
  - Status: Weak: invented data (RMSD, DFT method, user name); some buttons do nothing
  - Home: Landing only, labelled as a sample, or replaced with a real screenshot. Never inside the app
- [ ] Return to the landing page from the brand mark
  - Status: Live (sidebar "Home")
  - Home: App shell, brand mark
- [ ] Go back to upload
  - Status: Live (sidebar)
  - Home: App shell, file block
- [ ] Open Aggregation, Conformers or Data Analytics from the sidebar or workspace cards
  - Status: Live
  - Home: App shell sidebar and Overview. Analytics may stay as a Conformers tab if a direct link remains
- [ ] Indicator that a workflow already has results
  - Status: Live
  - Home: Sidebar item
- [ ] Back to workspace from results
  - Status: Live: replaced by the persistent sidebar
  - Home: Page header, or replaced by the persistent sidebar

## 2. File input

- [ ] Browse for an `.xyz` file (upload screen)
  - Status: Live
  - Home: Upload
- [ ] Upload or replace from the sidebar and workspace header
  - Status: Live (sidebar)
  - Home: App shell, file block
- [ ] Replace file
  - Status: Live
  - Home: Upload and app shell
- [ ] Remove file (clears all results)
  - Status: Live (upload screen and sidebar), confirms when results or runs exist
  - Home: Upload and app shell menu, with confirmation if results exist
- [ ] Show filename, atom count and size (KB or MB on upload; KB in workspace)
  - Status: Live
  - Home: App shell file block and Overview
- [ ] Valid-file mark; supported format note
  - Status: Live
  - Home: Upload
- [ ] Continue is disabled with no file or with an error
  - Status: Live
  - Home: Upload
- [ ] Client checks: extension, atom count, number and validity of coordinate rows
  - Status: Live
  - Home: Upload, inline error
- [ ] Choosing a new file clears conformer and aggregation results
  - Status: Live: asks for confirmation first
  - Home: Confirmation before replacing
- [ ] Drag and drop
  - Status: Gap
  - Home: Upload

## 3. Conformer calculation

Fixed settings: PyAR with xTB, 5 conformers requested, up to 5 returned. Where PyAR supports them: 1 seed, 1 torsion round, 2 torsion kicks per conformer. The UI offers no parameters.

- [ ] Run conformer analysis on the uploaded file
  - Status: Live: explicit "Run conformer analysis" button
  - Home: Conformers page, explicit "Run" button
- [ ] Open results directly on 3D view or Analytics
  - Status: Live
  - Home: Sidebar and tabs
- [ ] Reopen existing results without recalculating
  - Status: Live
  - Home: Conformers page
- [ ] Running state
  - Status: Live: elapsed time on the page and in the sidebar
  - Home: Conformers page progress panel, plus sidebar status
- [ ] Duplicate runs are blocked while one is running
  - Status: Live: button disabled
  - Home: Disable the Run button
- [ ] Show the fixed run settings
  - Status: Gap
  - Home: Conformers page, "Method" details
- [ ] Rerun on the same file; cancel a run
  - Status: Gap
  - Home: Conformers page header
- [ ] View PyAR output (`stdout` is returned but not shown)
  - Status: Gap
  - Home: Collapsible "Run log"

## 4. Conformer ranking and results

- [ ] Rank successful conformers by xTB energy, lowest first
  - Status: Live
  - Home: Table
- [ ] Table: rank, conformer ID, energy (Eh, 6 decimals), relative energy, backend status
  - Status: Live
  - Home: Conformers table
- [ ] Select a conformer from the table
  - Status: Live
  - Home: Table
- [ ] Select from the chart by click, or keyboard (Tab, Enter, Space)
  - Status: Live
  - Home: Analytics tab
- [ ] Selection stays in step across table, chart, summary, viewer and download
  - Status: Live
  - Home: Whole page
- [ ] Summary: input file, input atoms, energy range, selected with relative energy
  - Status: Live
  - Home: Summary row
- [ ] Lowest and highest absolute energy
  - Status: Live in the table; removed from the summary in the latest refinement
  - Home: Table
- [ ] Relative energy stem chart with values, rank axis and focus outline
  - Status: Live
  - Home: Analytics tab
- [ ] Selected structure heading with atom count
  - Status: Live
  - Home: Above the 3D viewer

## 5. Units and filters

- [ ] Relative energy in kcal/mol (default) or kJ/mol
  - Status: Live
  - Home: Row above the table
- [ ] Unit applies to summary, table, chart and CSV
  - Status: Live
  - Home: Same control for all
- [ ] Absolute energy stays in Eh
  - Status: Live
  - Home: Table
- [ ] Top 3 or All filter
  - Status: Live, shown only with more than 3 conformers
  - Home: Row above the table
- [ ] A selection hidden by Top 3 falls back to the lowest, and returns under All
  - Status: Live
  - Home: Keep, or say so on screen
- [ ] Remember unit and filter after leaving the page
  - Status: Gap: both reset
  - Home: App state
- [ ] Unit conversion for aggregation energies
  - Status: Gap: shown in Ha only
  - Home: Aggregation details

## 6. Aggregation

- [ ] Set aggregate size (default 2) and orientations (default 4), positive whole numbers
  - Status: Live
  - Home: Aggregation setup
- [ ] Run is disabled for invalid values or while starting
  - Status: Weak: no message explains invalid values
  - Home: Setup, inline validation
- [ ] Server limits: `.xyz`, not empty, UTF-8, 25 MB or less, valid coordinates
  - Status: Live
  - Home: Setup, inline error
- [ ] "Starting aggregation" spinner (static if the redesign stays motion-free)
  - Status: Live
  - Home: Run button
- [ ] Job status (queued, running, completed, failed), job ID, input filename
  - Status: Live
  - Home: Aggregation header
- [ ] Progress percentage and latest message, refreshed about every 1.2 s
  - Status: Live: updates on every page
  - Home: Header, and sidebar status
- [ ] Reopen the existing job
  - Status: Live
  - Home: Sidebar
- [ ] Stage tree with parent and child structures, stage label, energy, status, candidate count
  - Status: Live
  - Home: Left panel
- [ ] Select any structure, including the input; first candidate is auto-selected
  - Status: Live
  - Home: Stage tree
- [ ] Details: ID, stage, parent, formula, atom count, energy, optimization status
  - Status: Live: optimization status removed (never sent); node status shown instead
  - Home: Details panel; supply the field or relabel to the node status
- [ ] Output file path
  - Status: Live
  - Home: Details panel
- [ ] Recent job log, collapsible (last 20 of up to 80 lines)
  - Status: Live
  - Home: Below the tree
- [ ] 3D view of the selected structure
  - Status: Live
  - Home: Main panel
- [ ] Download selected structure as XYZ
  - Status: Live
  - Home: Details panel, primary action
- [ ] Start a new job after one completes or fails (this is also how to retry)
  - Status: Live
  - Home: Aggregation header
- [ ] Cancel a running job
  - Status: Gap
  - Home: Aggregation header
- [ ] Export the structure table as CSV
  - Status: Gap
  - Home: Aggregation header

## 7. xTB geometry optimization

Home for every item below: a **Geometry optimization** page in the sidebar. The redesign should preselect the uploaded file and keep the option to choose another. The uploaded file is preselected, and the form and result are kept while you switch pages.

- [ ] Choose a separate `.xyz` file
  - Status: Live
- [ ] Charge (default 0)
  - Status: Live
- [ ] UHF, the number of unpaired electrons (default 0)
  - Status: Live
- [ ] Method GFN0-xTB
  - Status: Live
- [ ] Method GFN1-xTB
  - Status: Live
- [ ] Method GFN2-xTB (default)
  - Status: Live
- [ ] Method GFN-FF
  - Status: Live
- [ ] Client checks: XYZ validity, whole-number charge and UHF, supported method
  - Status: Live
- [ ] "Optimizing geometry" loading state; no double submit (900 s xTB timeout)
  - Status: Live
- [ ] Result: filename and total energy (add the Eh unit)
  - Status: Live, with Eh unit
- [ ] Read-only optimized coordinates
  - Status: Live
- [ ] Download `<name>_optimized.xyz`
  - Status: Live
- [ ] Errors, with server file paths replaced by `[path]`
  - Status: Live
- [ ] 3D view of the optimized structure
  - Status: Live

## 8. 3D viewer (Conformers and Aggregation)

- [ ] Ball and stick (default)
  - Status: Live
  - Home: Toolbar above the canvas
- [ ] Space filling
  - Status: Live
  - Home: Same toolbar
- [ ] Stick (called "Wireframe" in the last commit)
  - Status: Live
  - Home: Same toolbar
- [ ] Zoom in, zoom out, reset view, without animation
  - Status: Live
  - Home: Same toolbar
- [ ] Rotate and zoom with the mouse (3Dmol built-in)
  - Status: Live
  - Home: Canvas; add a short hint
- [ ] Style persists between conformers
  - Status: Weak: resets between aggregation structures
  - Home: Keep one style per session
- [ ] Atom labels, distance and angle measurement, PNG export
  - Status: Gap
  - Home: Toolbar

## 9. Exports

- [ ] "Export all as CSV": `<input>_conformers.csv` with rank, ID, energy in Eh (8 decimals), relative energy in the chosen unit, status. Ignores Top 3
  - Status: Live
  - Home: Conformers header
- [ ] Selected conformer: `<input>_<id>.xyz`; disabled without coordinates
  - Status: Live
  - Home: Conformers header, primary action
- [ ] Selected aggregation structure: `<id>.xyz`
  - Status: Live
  - Home: Aggregation details
- [ ] Optimized geometry: `<name>_optimized.xyz`
  - Status: Live
  - Home: Geometry optimization result

## 10. Loading, empty and error states

Each needs a visible place on the screen where the action happened.

- [ ] Invalid or unreadable upload
  - Status: Live
  - Home: Upload or file block
- [ ] Conformer errors: wrong or empty file, PyAR, xTB or obabel missing, option check failed or timed out, run timeout (900 s default), non-zero exit, missing summary or XYZ, no rows
  - Status: Weak: message, stderr and stdout appear as one raw block
  - Home: Conformers page: short message, collapsible log
- [ ] Unreadable or invalid response; no successful conformers; invalid energies
  - Status: Live
  - Home: Conformers page
- [ ] Backend unreachable during a conformer run
  - Status: Weak: shows the browser's raw network error
  - Home: Conformers page, with Retry
- [ ] Aggregation start errors: bad parameters or file, `pyar-cli` or xTB missing, cannot connect
  - Status: Live
  - Home: Setup form
- [ ] Job failures: timeout (3600 s default), non-zero exit, incomplete state, no structures
  - Status: Live
  - Home: Aggregation header and log
- [ ] Status polling failure or unknown job
  - Status: Weak: marks the job failed and stops polling
  - Home: Header, with "Check again"
- [ ] Malformed job data (ID, status, nodes, progress, duplicates)
  - Status: Live
  - Home: Aggregation header
- [ ] No workflow structures; no structure selected
  - Status: Live
  - Home: Tree and details panels
- [ ] Structure loading, load error, download error
  - Status: Live
  - Home: Over the viewer
- [ ] Connection status
  - Status: Live: sidebar and banner use GET /api/health (backend reachability only)
  - Home: Sidebar, backed by the health check

## 11. Deployment settings (not user controls)

- [ ] `PYAR_EXECUTABLE`, `PYAR_TIMEOUT_SECONDS`
- [ ] `PYAR_AGGREGATION_EXECUTABLE`, `PYAR_AGGREGATION_TIMEOUT_SECONDS`, `PYAR_AGGREGATION_NPROCS`, `PYAR_AGGREGATION_JOBS_DIR`
- [ ] `VITE_API_BASE_URL`, `VITE_AGGREGATION_ENDPOINT`
- [ ] Allowed origins: `localhost` and `127.0.0.1`, ports 5173 to 5176
- [ ] Aggregation jobs are held in memory, so a backend restart loses them from the UI

## Unused code

- `parseXyz` now lives in `src/utils/parseXyz.ts`; `tetrapeptideDemo.ts` and its sample data have been removed.
- `MoleculeViewer.tsx` and the unused images in `src/assets/` have been removed.
- `App.css` is still needed by the landing and upload pages.

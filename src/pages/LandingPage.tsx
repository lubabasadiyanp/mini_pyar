import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/700.css'
import '@fontsource/manrope/800.css'
import '@fontsource/dm-mono/400.css'
import '@fontsource/dm-mono/500.css'
import { ArrowUpRightIcon, UploadIcon } from '../components/icons'
import StructureDrawing from '../components/StructureDrawing'
import '../App.css'
import './LandingPageHero.css'

const features = [
  ['Conformer exploration', 'Generate and inspect candidate molecular conformations. Identify structures for further analysis.'],
  ['Geometry optimization', 'Relax candidate structures with xTB and evaluate converged energies.'],
  ['Molecular aggregation', 'Build and explore dimeric or multi-molecule aggregates step by step across sequential addition stages.'],
  ['Energy & structure comparison', 'Compare absolute and relative energies alongside 3D structural differences to identify favorable candidates.'],
] as const

const workflowSteps = [
  ['1', 'Input', 'Load .xyz Cartesian coordinates'],
  ['2', 'Explore', 'Generate conformers or aggregates'],
  ['3', 'Optimize & Rank', 'Evaluate xTB energies & RMSD'],
  ['4', 'Inspect', 'Compare 3D geometries & relative stability'],
] as const

function LandingPage({ onLaunch }: { onLaunch: () => void }) {
  const uploadButton = (
    <button className="button button-primary" type="button" aria-haspopup="dialog" onClick={onLaunch}>
      <UploadIcon />
      Upload XYZ file
    </button>
  )

  return (
    <main className="landing-page" id="top">
      <nav className="nav shell" aria-label="Primary">
        <a className="wordmark" href="#top">
          <span>PY</span>AR<span className="wordmark-dot">·</span>MOLECULAR
        </a>
        <div className="nav-links">
          <a href="#method">Method</a>
          <a href="#workflow">Workflow</a>
        </div>
      </nav>

      <section className="hero shell">
        <div className="hero-copy">
          <h1>
            See the shape of
            <br />
            <em>molecular possibility.</em>
          </h1>
          <p className="hero-intro">
            PyAR Molecular is an interactive workspace for computational molecular research. Explore molecular structures through a unified visual interface.
          </p>
          <div className="hero-actions">
            {uploadButton}
            <a className="text-link" href="#method">
              Understand the method
              <ArrowUpRightIcon />
            </a>
          </div>
          <p className="hero-meta-line">
            Conformer generation · Geometry optimization · Aggregation · Energy analysis
          </p>
        </div>
        <div className="hero-visual">
          <StructureDrawing />
        </div>
      </section>

      <section className="method-section shell" id="method">
      <div className="manifesto">
        <div className="manifesto-title">
          <p className="eyebrow">METHOD</p>
          <h2>
            Complex results deserve
            <br />
            <em>a clearer surface.</em>
          </h2>
        </div>
        <div className="manifesto-copy">
          <p>
            Molecular calculations generate ensembles of candidate geometries and energies. PyAR Molecular organizes conformer search, xTB optimization, and aggregation into one interactive workspace.
          </p>
        </div>
      </div>

      <section className="feature-strip">
        {features.map(([title, copy]) => (
          <article className="feature" key={title}>
            <h3>{title}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </section>
      </section>

      <section className="workflow-band" id="workflow">
        <div className="shell workflow">
          <div className="workflow-intro">
            <p className="eyebrow">WORKFLOW</p>
            <h2>From input coordinates to ranked structures.</h2>
            <p>Upload an .xyz geometry, run conformer search or sequential aggregation, optimize with xTB, and inspect energy rankings side by side.</p>
            {uploadButton}
          </div>
          <div className="workflow-map">
            {workflowSteps.map(([num, title, sub]) => (
              <div className="workflow-node" key={num}>
                <span>{num}</span>
                <strong>{title}</strong>
                <small>{sub}</small>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default LandingPage

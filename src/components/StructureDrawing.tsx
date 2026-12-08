import { useEffect, useRef, useState } from 'react'
import * as $3Dmol from '3dmol'
import source from '../data/tetrapeptide.xyz?raw'
import { parseXyz } from '../utils/parseXyz'

const DEG_PER_SECOND = 10

const COVALENT: Record<string, number> = { H: 0.31, C: 0.76, N: 0.71, O: 0.66 }
const DRAWN: Record<string, number> = { H: 0.2, C: 0.36, N: 0.36, O: 0.36 }
const FILL: Record<string, string> = { H: '#ffffff', C: '#6b7279', N: '#2f5fc4', O: '#d0342c' }
const EDGE = '#2b3035'

type Vec = [number, number, number]
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: Vec): Vec => {
  const n = Math.hypot(...a)
  return [a[0] / n, a[1] / n, a[2] / n]
}

function createFallbackSvg() {
  const atoms = parseXyz(source)
  const mean = (['x', 'y', 'z'] as const).map((key) => atoms.reduce((sum, atom) => sum + atom[key], 0) / atoms.length)
  const points = atoms.map((atom): Vec => [atom.x - mean[0], atom.y - mean[1], atom.z - mean[2]])
  const spread = (v: Vec): Vec =>
    points.reduce<Vec>((sum, p) => {
      const k = dot(p, v)
      return [sum[0] + p[0] * k, sum[1] + p[1] * k, sum[2] + p[2] * k]
    }, [0, 0, 0])
  const axis = (against?: Vec) => {
    let v: Vec = against ? [0.2, 1, 0.3] : [1, 0.3, 0.2]
    for (let step = 0; step < 80; step += 1) {
      v = spread(v)
      if (against) {
        const k = dot(v, against)
        v = [v[0] - k * against[0], v[1] - k * against[1], v[2] - k * against[2]]
      }
      v = unit(v)
    }
    return v
  }
  const u = axis()
  const v = axis(u)
  const w: Vec = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const flat = points.map((p, index) => ({ x: dot(p, u), y: -dot(p, v), z: dot(p, w), element: atoms[index].element }))

  const items: { z: number; node: React.ReactNode }[] = flat.map((atom, index) => ({
    z: atom.z,
    node: <circle key={`a${index}`} cx={atom.x} cy={atom.y} r={DRAWN[atom.element]} fill={FILL[atom.element]} stroke={EDGE} strokeWidth={0.045} />,
  }))
  flat.forEach((a, i) =>
    flat.forEach((b, j) => {
      if (j <= i || Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > COVALENT[a.element] + COVALENT[b.element] + 0.45) return
      const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 }
      for (const [end, key] of [
        [a, `b${i}-${j}`],
        [b, `b${j}-${i}`],
      ] as const) {
        const line = { x1: end.x, y1: end.y, x2: middle.x, y2: middle.y }
        items.push({
          z: (end.z + middle.z) / 2 - 0.01,
          node: (
            <g key={key}>
              <line {...line} stroke={EDGE} strokeWidth={0.2} />
              <line {...line} stroke={end.element === 'H' ? '#d9dee3' : FILL[end.element]} strokeWidth={0.13} />
            </g>
          ),
        })
      }
    }),
  )

  const xs = flat.map((atom) => atom.x)
  const ys = flat.map((atom) => atom.y)
  const pad = 0.6
  return {
    box: `${Math.min(...xs) - pad} ${Math.min(...ys) - pad} ${Math.max(...xs) - Math.min(...xs) + 2 * pad} ${Math.max(...ys) - Math.min(...ys) + 2 * pad}`,
    nodes: items.sort((a, b) => a.z - b.z).map((item) => item.node),
  }
}

const fallbackDrawing = createFallbackSvg()

export default function StructureDrawing() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [useFallback, setUseFallback] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let viewer: ReturnType<typeof $3Dmol.createViewer> | null = null
    try {
      viewer = $3Dmol.createViewer(container, {
        backgroundColor: '#ffffff',
        antialias: true,
        disableFog: true,
      })
    } catch {
      viewer = null
    }

    if (!viewer) {
      queueMicrotask(() => setUseFallback(true))
      return
    }

    viewer.addModel(source, 'xyz')
    viewer.setStyle({}, { stick: { radius: 0.14 }, sphere: { scale: 0.28 } })
    viewer.zoomTo()
    viewer.rotate(24, 'x')
    viewer.rotate(-26, 'y')
    viewer.rotate(-26, 'z')
    viewer.zoom(1.04)
    viewer.render()

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let isHovered = false
    let isDragging = false
    let isReducedMotion = motionQuery.matches
    let isVisible = true
    let isDocumentHidden = document.hidden
    let rafId = 0
    let lastTime: number | null = null

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      lastTime = null
    }

    const tick = (now: number) => {
      if (!viewer) return
      if (lastTime !== null) {
        const dt = Math.min((now - lastTime) / 1000, 0.05)
        viewer.rotate(dt * DEG_PER_SECOND, 'vy')
      }
      lastTime = now
      rafId = window.requestAnimationFrame(tick)
    }

    const syncLoop = () => {
      const shouldSpin = !isHovered && !isDragging && !isReducedMotion && isVisible && !isDocumentHidden
      if (shouldSpin && !rafId) {
        lastTime = null
        rafId = window.requestAnimationFrame(tick)
      } else if (!shouldSpin && rafId) {
        stopLoop()
      }
    }

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      isHovered = true
      syncLoop()
    }
    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      isHovered = false
      syncLoop()
    }
    const onPointerDown = () => {
      isDragging = true
      syncLoop()
    }
    const onPointerEnd = () => {
      if (!isDragging) return
      isDragging = false
      syncLoop()
    }
    const onMotionChange = (event: MediaQueryListEvent) => {
      isReducedMotion = event.matches
      syncLoop()
    }
    const onVisibilityChange = () => {
      isDocumentHidden = document.hidden
      syncLoop()
    }
    // Keep page wheel scrolling responsive over the stage instead of trapping scroll inside WebGL zoom.
    const onWheelCapture = (event: WheelEvent) => {
      event.stopPropagation()
    }

    const resizeObserver = new ResizeObserver(() => {
      viewer?.resize()
      viewer?.render()
    })
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        syncLoop()
      },
      { threshold: 0.05 },
    )
    intersectionObserver.observe(container)

    container.addEventListener('pointerenter', onPointerEnter)
    container.addEventListener('pointerleave', onPointerLeave)
    container.addEventListener('pointerdown', onPointerDown)
    container.addEventListener('wheel', onWheelCapture, { capture: true, passive: true })
    window.addEventListener('pointerup', onPointerEnd)
    window.addEventListener('pointercancel', onPointerEnd)
    motionQuery.addEventListener('change', onMotionChange)
    document.addEventListener('visibilitychange', onVisibilityChange)

    syncLoop()

    return () => {
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      container.removeEventListener('pointerenter', onPointerEnter)
      container.removeEventListener('pointerleave', onPointerLeave)
      container.removeEventListener('pointerdown', onPointerDown)
      container.removeEventListener('wheel', onWheelCapture, { capture: true })
      window.removeEventListener('pointerup', onPointerEnd)
      window.removeEventListener('pointercancel', onPointerEnd)
      motionQuery.removeEventListener('change', onMotionChange)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      viewer?.clear()
      viewer = null
      container.replaceChildren()
    }
  }, [])

  if (useFallback) {
    return (
      <svg className="structure-drawing" viewBox={fallbackDrawing.box} role="img" aria-label="3D molecular structure">
        {fallbackDrawing.nodes}
      </svg>
    )
  }

  return <div className="structure-stage" ref={containerRef} role="img" aria-label="Interactive 3D molecular structure" />
}

import { useMemo, useRef, useState } from 'react'

export interface Point {
  x: number
  y: number
  label?: string
}

interface Props {
  points: Point[]
  curve?: (x: number) => number
  xDomain: [number, number]
  yDomain: [number, number]
  xLabel?: string
  yLabel?: string
  xFormat?: (v: number) => string
  yFormat?: (v: number) => string
  curveColor?: string
  pointColor?: string
  curveLabel?: string
  referenceY?: { value: number; label: string }
  height?: number
}

function niceTicks(min: number, max: number, count = 5): number[] {
  if (!isFinite(min) || !isFinite(max) || min >= max) return []
  const span = max - min
  const step0 = span / count
  const mag = Math.pow(10, Math.floor(Math.log10(step0)))
  const norm = step0 / mag
  const step = norm >= 5 ? 5 * mag : norm >= 2 ? 2 * mag : mag
  const start = Math.ceil(min / step) * step
  const out: number[] = []
  for (let v = start; v <= max + step * 1e-9; v += step) {
    out.push(Math.round(v * 1e9) / 1e9)
  }
  return out
}

export default function CurveChart({
  points,
  curve,
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  xFormat = (v) => v.toString(),
  yFormat = (v) => v.toString(),
  curveColor = 'var(--accent-2)',
  pointColor = 'var(--accent)',
  curveLabel,
  referenceY,
  height = 380,
}: Props) {
  const W = 760
  const H = height
  const pad = { l: 62, r: 22, t: 20, b: 44 }
  const plotW = W - pad.l - pad.r
  const plotH = H - pad.t - pad.b

  const x = (v: number) => pad.l + ((v - xDomain[0]) / (xDomain[1] - xDomain[0])) * plotW
  const y = (v: number) => pad.t + plotH - ((v - yDomain[0]) / (yDomain[1] - yDomain[0])) * plotH

  const xTicks = niceTicks(xDomain[0], xDomain[1], 6)
  const yTicks = niceTicks(yDomain[0], yDomain[1], 5)

  const containerRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{ point: Point; px: number; py: number } | null>(null)

  const curvePath = useMemo(() => {
    if (!curve) return ''
    const N = 260
    let d = ''
    for (let i = 0; i <= N; i++) {
      const v = xDomain[0] + ((xDomain[1] - xDomain[0]) * i) / N
      const pv = y(curve(v))
      d += `${i === 0 ? 'M' : 'L'}${x(v).toFixed(2)},${pv.toFixed(2)}`
    }
    return d
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curve, xDomain, yDomain])

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || points.length === 0) return
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const scaleX = W / rect.width
    const vx = px * scaleX
    const dataX = Math.min(
      Math.max(xDomain[0] + ((vx - pad.l) / plotW) * (xDomain[1] - xDomain[0]), xDomain[0]),
      xDomain[1],
    )
    let best = points[0]
    let bestD = Infinity
    for (const p of points) {
      const d = Math.abs(p.x - dataX)
      if (d < bestD) {
        bestD = d
        best = p
      }
    }
    setHover({ point: best, px, py })
  }

  const hoverX = hover ? x(hover.point.x) : 0
  const hoverY = hover ? y(hover.point.y) : 0
  const tipLeft = hover ? (hover.px > W * 0.6 ? hover.px - 8 : hover.px + 14) : 0
  const tipTop = hover ? Math.max(6, hover.py - 10) : 0

  return (
    <div className="chart-box" ref={containerRef} onMouseMove={handleMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={xLabel && yLabel ? `${yLabel} vs ${xLabel}` : undefined}>
        {/* 网格线 */}
        {yTicks.map((t) => (
          <line key={`gy-${t}`} x1={pad.l} y1={y(t)} x2={W - pad.r} y2={y(t)} stroke="var(--grid)" strokeWidth="1" />
        ))}
        {xTicks.map((t) => (
          <line key={`gx-${t}`} x1={x(t)} y1={pad.t} x2={x(t)} y2={H - pad.b} stroke="var(--grid)" strokeWidth="1" />
        ))}

        {/* 轴线 */}
        <line x1={pad.l} y1={H - pad.b} x2={W - pad.r} y2={H - pad.b} stroke="var(--axis)" strokeWidth="1" />
        <line x1={pad.l} y1={pad.t} x2={pad.l} y2={H - pad.b} stroke="var(--axis)" strokeWidth="1" />

        {/* 刻度 */}
        {yTicks.map((t) => (
          <text key={`yt-${t}`} x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--text-2)">
            {yFormat(t)}
          </text>
        ))}
        {xTicks.map((t) => (
          <text key={`xt-${t}`} x={x(t)} y={H - pad.b + 18} textAnchor="middle" fontSize="11" fill="var(--text-2)">
            {xFormat(t)}
          </text>
        ))}

        {/* 轴标题 */}
        {xLabel && (
          <text x={pad.l + plotW / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--text-2)">
            {xLabel}
          </text>
        )}
        {yLabel && (
          <text
            x={14}
            y={pad.t + plotH / 2}
            textAnchor="middle"
            fontSize="12"
            fill="var(--text-2)"
            transform={`rotate(-90 14 ${pad.t + plotH / 2})`}
          >
            {yLabel}
          </text>
        )}

        {/* 参考线 */}
        {referenceY && (
          <g>
            <line
              x1={pad.l}
              y1={y(referenceY.value)}
              x2={W - pad.r}
              y2={y(referenceY.value)}
              stroke="var(--text-2)"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text
              x={W - pad.r - 4}
              y={y(referenceY.value) - 6}
              textAnchor="end"
              fontSize="11"
              fill="var(--text-2)"
            >
              {referenceY.label}
            </text>
          </g>
        )}

        {/* 拟合曲线 */}
        {curvePath && (
          <path d={curvePath} fill="none" stroke={curveColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        )}

        {/* 曲线标注 */}
        {curveLabel && curvePath && (
          <text x={pad.l + 10} y={pad.t + 14} fontSize="11" fill={curveColor}>
            {curveLabel}
          </text>
        )}

        {/* 数据点 */}
        {points.map((p, i) => {
          const isHover = hover && hover.point === p
          return (
            <circle
              key={i}
              cx={x(p.x)}
              cy={y(p.y)}
              r={isHover ? 6.5 : 5}
              fill={pointColor}
              stroke="var(--surface)"
              strokeWidth="2"
            />
          )
        })}

        {/* 十字准星 */}
        {hover && (
          <g>
            <line x1={hoverX} y1={pad.t} x2={hoverX} y2={H - pad.b} stroke="var(--text-3)" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={pad.l} y1={hoverY} x2={W - pad.r} y2={hoverY} stroke="var(--text-3)" strokeWidth="1" strokeDasharray="3 3" />
          </g>
        )}
      </svg>

      {hover && (
        <div
          className="chart-tooltip"
          style={{ left: tipLeft, top: tipTop, transform: hover.px > W * 0.6 ? 'translateX(-100%)' : undefined }}
        >
          {hover.point.label && <div className="tt-label">{hover.point.label}</div>}
          <div className="tt-row">
            <span className="k">{xLabel ?? 'x'}</span>
            <span>{xFormat(hover.point.x)}</span>
          </div>
          <div className="tt-row">
            <span className="k">{yLabel ?? 'y'}</span>
            <span>{yFormat(hover.point.y)}</span>
          </div>
        </div>
      )}
    </div>
  )
}

import type { Trial } from '../types'
import { fitCP, powerAt, timeAt, workJ } from '../lib/cpModel'
import { fmt, fmtJoules, fmtMinutes, fmtSeconds } from '../lib/format'
import CurveChart from '../components/CurveChart'
import StatTile from '../components/StatTile'

interface Props {
  trials: Trial[]
}

const DURATIONS_MIN = [1, 2, 3, 5, 10, 20, 30, 60]
const PCT_POWERS = [110, 120, 150, 200]

export default function CPAnalysis({ trials }: Props) {
  const usable = trials.filter((t) => t.durationMin > 0 && t.powerW > 0)
  const fit = fitCP(usable)

  if (!fit) {
    return (
      <div>
        <h1 className="page-title">CP 分析</h1>
        <p className="page-sub">拟合临界功率与 W′</p>
        <div className="card empty">
          <div className="big">数据不足</div>
          <p className="muted">至少需要 2 次恒定功率竭尽试验（建议 3–5 次）才能拟合 CP 与 W′。</p>
        </div>
      </div>
    )
  }

  const maxMin = Math.max(...usable.map((t) => t.durationMin))
  const minMin = Math.min(...usable.map((t) => t.durationMin))
  const maxPower = Math.max(...usable.map((t) => t.powerW))
  const maxWorkKJ = Math.max(...usable.map((t) => workJ(t))) / 1000

  const workPts = usable.map((t) => ({
    x: t.durationMin,
    y: workJ(t) / 1000,
    label: t.notes || t.protocol || `${fmtMinutes(t.durationMin)}`,
  }))
  const powerPts = usable.map((t) => ({
    x: t.durationMin,
    y: t.powerW,
    label: t.notes || t.protocol || `${fmtMinutes(t.durationMin)}`,
  }))

  const workCurve = (xMin: number) => (fit.wPrime + fit.cp * xMin * 60) / 1000
  const powerCurve = (xMin: number) => powerAt(xMin * 60, fit.cp, fit.wPrime)

  const powerXDomain: [number, number] = [minMin * 0.5, maxMin * 1.12]
  const powerYDomain: [number, number] = [fit.cp - (maxPower - fit.cp) * 0.28, maxPower * 1.06]
  const workXDomain: [number, number] = [0, maxMin * 1.08]
  const workYDomain: [number, number] = [0, maxWorkKJ * 1.1]

  const xFmt = (v: number) => fmtMinutes(v)
  const yPFmt = (v: number) => `${fmt(v)} W`
  const yWFmt = (v: number) => `${fmt(v, 1)} kJ`

  return (
    <div>
      <h1 className="page-title">CP 分析</h1>
      <p className="page-sub">临界功率（CP）与 W′ 无氧做功容量的模型拟合</p>

      <div className="stat-grid">
        <StatTile label="临界功率 CP" value={fmt(fit.cp)} unit="W" accent="var(--accent)" sub={`± ${fmt(fit.seCP)} W（标准误）`} />
        <StatTile label="无氧做功容量 W′" value={fmtJoules(fit.wPrime)} accent="var(--accent-2)" sub={`± ${fmt(fit.seWPrime, 0)} J（标准误）`} />
        <StatTile label="拟合优度 R²" value={fmt(fit.r2 * 100, 1)} unit="%" sub={`SEE ${fmt(fit.see, 0)} J`} />
        <StatTile label="试验次数 n" value={String(fit.n)} sub="恒定功率竭尽试验" />
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>做功-时间回归（W = W′ + CP·t）</h3>
        <p className="hint" style={{ marginTop: -6, marginBottom: 12 }}>
          直线的斜率 = CP，截距 = W′。这是临界功率模型最常用的拟合方式。
        </p>
        <CurveChart
          points={workPts}
          curve={workCurve}
          xDomain={workXDomain}
          yDomain={workYDomain}
          xLabel="时长"
          yLabel="做功"
          xFormat={xFmt}
          yFormat={yWFmt}
          curveLabel={`拟合 W = ${fmt(fit.wPrime, 0)} + ${fmt(fit.cp, 1)}·t`}
        />
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>功率-时长曲线（P = CP + W′/t）</h3>
        <p className="hint" style={{ marginTop: -6, marginBottom: 12 }}>
          双曲线逼近临界功率 CP；虚线为 CP 渐近线。
        </p>
        <CurveChart
          points={powerPts}
          curve={powerCurve}
          xDomain={powerXDomain}
          yDomain={powerYDomain}
          xLabel="时长"
          yLabel="功率"
          xFormat={xFmt}
          yFormat={yPFmt}
          referenceY={{ value: fit.cp, label: `CP ≈ ${fmt(fit.cp)} W` }}
        />
      </div>

      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <div className="card">
          <h3>模型结果</h3>
          <table className="data">
            <tbody>
              <tr>
                <td className="muted">CP（做功-时间）</td>
                <td className="num">{fmt(fit.cp, 1)} W ± {fmt(fit.seCP, 1)}</td>
              </tr>
              <tr>
                <td className="muted">W′（做功-时间）</td>
                <td className="num">{fmt(fit.wPrime, 0)} J ± {fmt(fit.seWPrime, 0)}</td>
              </tr>
              <tr>
                <td className="muted">CP（1/t 交叉验证）</td>
                <td className="num">{fmt(fit.cpAlt, 1)} W</td>
              </tr>
              <tr>
                <td className="muted">W′（1/t 交叉验证）</td>
                <td className="num">{fmt(fit.wPrimeAlt, 0)} J</td>
              </tr>
              <tr>
                <td className="muted">R²</td>
                <td className="num">{fmt(fit.r2, 4)}</td>
              </tr>
              <tr>
                <td className="muted">残差标准误 SEE</td>
                <td className="num">{fmt(fit.see, 0)} J</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>预测功率（给定时长）</h3>
          <table className="data">
            <thead>
              <tr>
                <th>时长</th>
                <th className="num">功率（W）</th>
              </tr>
            </thead>
            <tbody>
              {DURATIONS_MIN.map((m) => (
                <tr key={m}>
                  <td>{fmtMinutes(m)}</td>
                  <td className="num">{fmt(powerAt(m * 60, fit.cp, fit.wPrime))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>可持续时间（给定功率）</h3>
        <p className="hint" style={{ marginTop: -6, marginBottom: 8 }}>
          功率 ≤ CP 时可无限持续；功率高于 CP 时，可持续时间由 W′ 决定。
        </p>
        <table className="data">
          <thead>
            <tr>
              <th>功率</th>
              <th className="num">相对 CP</th>
              <th className="num">可持续时间</th>
            </tr>
          </thead>
          <tbody>
            {PCT_POWERS.map((pct) => {
              const p = (pct / 100) * fit.cp
              const t = timeAt(p, fit.cp, fit.wPrime)
              return (
                <tr key={pct}>
                  <td>{fmt(p)} W</td>
                  <td className="num">{pct}% CP</td>
                  <td className="num">{t != null ? fmtSeconds(t) : '无限（≤ CP）'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

import { useState } from 'react'
import type { Trial } from '../types'
import { fitCP } from '../lib/cpModel'
import { fmt, fmtJoules } from '../lib/format'
import StatTile from '../components/StatTile'

interface Props {
  trials: Trial[]
}

export default function ThreeMinTest({ trials }: Props) {
  const [meanPower, setMeanPower] = useState(350)
  const [endPower, setEndPower] = useState(280)

  const cpEst = endPower
  const wPrimeEst = (meanPower - endPower) * 180
  const valid = meanPower > endPower && endPower > 0 && meanPower > 0

  const trialFit = fitCP(trials)

  return (
    <div>
      <h1 className="page-title">3 分钟测试</h1>
      <p className="page-sub">单次 3 分钟全力测试（3-Min All-Out Test），快速估算 CP 与 W′</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>测试方案</h3>
        <ol className="prose" style={{ margin: 0, paddingLeft: 20 }}>
          <li>充分热身（约 10 分钟渐进强度 + 2–3 次短冲刺）。</li>
          <li>从第一秒起即以最大努力输出，持续 3 分钟全程，不要有所保留。</li>
          <li>记录全程平均功率（MP）与最后 30 秒的平均功率，即终点功率（EP）。</li>
          <li>估算：<strong>CP ≈ EP</strong>，<strong>W′ ≈ (MP − EP) × 180 秒</strong>（高于终点功率的总做功）。</li>
        </ol>
      </div>

      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <div className="card">
          <h3>输入</h3>
          <table className="data">
            <tbody>
              <tr>
                <td className="muted">全程平均功率 MP（W）</td>
                <td>
                  <input
                    className="num-input"
                    type="number"
                    min="0"
                    value={meanPower}
                    onChange={(e) => setMeanPower(Number(e.target.value))}
                    style={{ width: 120 }}
                  />
                </td>
              </tr>
              <tr>
                <td className="muted">终点功率 EP（W，最后 30 秒）</td>
                <td>
                  <input
                    className="num-input"
                    type="number"
                    min="0"
                    value={endPower}
                    onChange={(e) => setEndPower(Number(e.target.value))}
                    style={{ width: 120 }}
                  />
                </td>
              </tr>
            </tbody>
          </table>
          <p className="hint" style={{ marginBottom: 0 }}>
            要求 MP &gt; EP，否则结果无意义。
          </p>
        </div>

        <div className="card">
          <h3>估算结果</h3>
          {valid ? (
            <div className="stat-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <StatTile label="CP ≈ EP" value={fmt(cpEst)} unit="W" accent="var(--accent)" />
              <StatTile label="W′ ≈" value={fmtJoules(wPrimeEst)} accent="var(--accent-2)" />
            </div>
          ) : (
            <p className="muted">请输入有效的 MP 与 EP（MP &gt; EP）。</p>
          )}
        </div>
      </div>

      {trialFit && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3>与多次竭尽试验法的对比</h3>
          <p className="muted" style={{ margin: 0 }}>
            多次试验拟合结果：CP ≈ <strong style={{ color: 'var(--accent)' }}>{fmt(trialFit.cp)} W</strong>，
            W′ ≈ <strong style={{ color: 'var(--accent-2)' }}>{fmtJoules(trialFit.wPrime)}</strong>。
            3 分钟全力测试更快，但精度通常略低于 3–5 次竭尽试验，可作为快速筛查或补充。
          </p>
        </div>
      )}
    </div>
  )
}

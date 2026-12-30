import type { Trial } from '../types'
import { fitCP, trainingZones, workJ } from '../lib/cpModel'
import { fmt, fmtJoules, fmtMinutes } from '../lib/format'
import { toCSV } from '../lib/csv'
import StatTile from '../components/StatTile'

interface Props {
  trials: Trial[]
}

export default function Report({ trials }: Props) {
  const usable = trials.filter((t) => t.durationMin > 0 && t.powerW > 0)
  const fit = fitCP(usable)

  function exportJSON() {
    const payload = {
      generatedAt: new Date().toISOString(),
      model: 'critical-power-2p',
      fit,
      trials: usable.map((t) => ({
        ...t,
        workJ: Math.round(workJ(t)),
      })),
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cp-report.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function exportCSV() {
    const blob = new Blob(['﻿' + toCSV(usable)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cp-test-data.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <h1 className="page-title">报告</h1>
      <p className="page-sub">临界功率测试结果汇总 · 生成于 {new Date().toLocaleDateString('zh-CN')}</p>

      <div className="btn-row no-print" style={{ marginBottom: 16 }}>
        <button className="btn primary" onClick={() => window.print()}>打印 / 导出 PDF</button>
        <button className="btn" onClick={exportJSON} disabled={!fit}>导出 JSON</button>
        <button className="btn" onClick={exportCSV} disabled={trials.length === 0}>导出 CSV</button>
      </div>

      {fit ? (
        <>
          <div className="stat-grid">
            <StatTile label="临界功率 CP" value={fmt(fit.cp)} unit="W" accent="var(--accent)" />
            <StatTile label="无氧做功容量 W′" value={fmtJoules(fit.wPrime)} accent="var(--accent-2)" />
            <StatTile label="R²" value={fmt(fit.r2 * 100, 1)} unit="%" />
            <StatTile label="试验次数" value={String(fit.n)} />
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3>测试记录</h3>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>方案</th>
                    <th className="num">时长</th>
                    <th className="num">功率（W）</th>
                    <th className="num">做功（J）</th>
                    <th>日期</th>
                    <th>备注</th>
                  </tr>
                </thead>
                <tbody>
                  {usable.map((t) => (
                    <tr key={t.id}>
                      <td>{t.protocol || '—'}</td>
                      <td className="num">{fmtMinutes(t.durationMin)}</td>
                      <td className="num">{fmt(t.powerW)}</td>
                      <td className="num">{fmt(workJ(t))}</td>
                      <td>{t.date || '—'}</td>
                      <td>{t.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3>训练区间（按 CP 百分比）</h3>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>区间</th>
                    <th>范围</th>
                    <th className="num">功率（W）</th>
                    <th>说明</th>
                  </tr>
                </thead>
                <tbody>
                  {trainingZones(fit.cp).map((z) => (
                    <tr key={z.name}>
                      <td>{z.name}</td>
                      <td>{z.range}</td>
                      <td className="num">
                        {z.highW != null ? `${z.lowW} – ${z.highW}` : `> ${z.lowW}`}
                      </td>
                      <td className="muted">{z.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3>模型参数</h3>
            <p className="muted small" style={{ margin: 0 }}>
              CP = {fmt(fit.cp, 1)} W（± {fmt(fit.seCP, 1)}），W′ = {fmt(fit.wPrime, 0)} J（± {fmt(fit.seWPrime, 0)}），
              R² = {fmt(fit.r2, 4)}，SEE = {fmt(fit.see, 0)} J。
              拟合模型：W = W′ + CP·t；等价地 P = CP + W′/t。
            </p>
          </div>
        </>
      ) : (
        <div className="card empty">
          <div className="big">暂无数据</div>
          <p className="muted">请先在「测试数据」中录入至少 2 次竭尽试验。</p>
        </div>
      )}
    </div>
  )
}

import type { PageId, Trial } from '../types'
import { fitCP } from '../lib/cpModel'
import { fmt, fmtJoules, fmtSeconds } from '../lib/format'
import StatTile from '../components/StatTile'

interface Props {
  trials: Trial[]
  onNavigate: (p: PageId) => void
  onLoadDemo: () => void
}

const LINKS: { id: PageId; title: string; desc: string }[] = [
  { id: 'testdata', title: '测试数据', desc: '录入恒定功率竭尽试验：时长与平均功率，自动计算做功。' },
  { id: 'analysis', title: 'CP 分析', desc: '拟合临界功率 CP 与无氧做功容量 W′，绘制功率-时长曲线。' },
  { id: '3min', title: '3 分钟测试', desc: '单次 3 分钟全力测试，快速估算 CP 与 W′。' },
  { id: 'methods', title: '测试方法', desc: '临界功率模型的原理、测试方案与结果解读。' },
]

export default function Home({ trials, onNavigate, onLoadDemo }: Props) {
  const fit = fitCP(trials)
  const ratio = fit && fit.cp > 0 ? fit.wPrime / fit.cp : null

  return (
    <div>
      <h1 className="page-title">CP Lab Suite</h1>
      <p className="page-sub">临界功率（Critical Power）与 W′ 无氧做功容量分析工具</p>

      {fit ? (
        <>
          <div className="stat-grid">
            <StatTile label="临界功率 CP" value={fmt(fit.cp)} unit="W" accent="var(--accent)" sub={`n = ${fit.n} 次试验`} />
            <StatTile label="无氧做功容量 W′" value={fmtJoules(fit.wPrime)} accent="var(--accent-2)" sub="高于 CP 的能量储备" />
            <StatTile label="储备时间 W′/CP" value={ratio != null ? fmtSeconds(ratio) : '—'} sub="CP 之上的总可持续时间" />
            <StatTile label="拟合优度 R²" value={fmt(fit.r2 * 100, 1)} unit="%" sub="做功-时间回归" />
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3>模型摘要</h3>
            <p className="muted" style={{ margin: 0 }}>
              基于 {fit.n} 次恒定功率竭尽试验，临界功率约 <strong style={{ color: 'var(--accent)' }}>{fmt(fit.cp)} W</strong>，
              无氧做功容量约 <strong style={{ color: 'var(--accent-2)' }}>{fmtJoules(fit.wPrime)}</strong>。
              功率高于 CP 时，超出部分由 W′ 供给，可持续时间随功率升高而缩短。
            </p>
          </div>
        </>
      ) : (
        <div className="card empty">
          <div className="big">还没有测试数据</div>
          <p className="muted" style={{ margin: '8px 0 20px' }}>
            录入至少 2 次恒定功率竭尽试验（建议 3–5 次，覆盖约 2–20 分钟），即可拟合 CP 与 W′。
          </p>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <button className="btn primary" onClick={onLoadDemo}>
              载入示例数据
            </button>
            <button className="btn" onClick={() => onNavigate('testdata')}>
              去录入数据
            </button>
          </div>
        </div>
      )}

      <div className="link-cards">
        {LINKS.map((l) => (
          <div key={l.id} className="link-card" onClick={() => onNavigate(l.id)}>
            <div className="lc-title">{l.title}</div>
            <div className="lc-desc">{l.desc}</div>
            <div className="lc-go">进入 →</div>
          </div>
        ))}
      </div>
    </div>
  )
}

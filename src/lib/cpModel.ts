import type { CPFit, Trial } from '../types'

export function durationSec(t: Trial): number {
  return t.durationMin * 60
}

export function workJ(t: Trial): number {
  return t.powerW * durationSec(t)
}

function mean(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0) / arr.length
}

/**
 * 拟合临界功率模型。
 * 主模型：总功-时间  W = W′ + CP·t  （斜率 = CP，截距 = W′）
 * 交叉验证：功率-1/t  P = CP + W′·(1/t)
 */
export function fitCP(trials: Trial[]): CPFit | null {
  const usable = trials.filter((t) => t.durationMin > 0 && t.powerW > 0)
  const n = usable.length
  if (n < 2) return null

  const ts = usable.map((t) => durationSec(t))
  const ws = usable.map((t) => workJ(t))
  const tMean = mean(ts)
  const wMean = mean(ws)

  let sTT = 0
  let sWW = 0
  let sTW = 0
  for (let i = 0; i < n; i++) {
    const dt = ts[i] - tMean
    const dw = ws[i] - wMean
    sTT += dt * dt
    sWW += dw * dw
    sTW += dt * dw
  }

  if (sTT === 0) return null

  const cp = sTW / sTT
  const wPrime = wMean - cp * tMean
  const r2 = sTT * sWW > 0 ? (sTW * sTW) / (sTT * sWW) : 0

  let sse = 0
  for (let i = 0; i < n; i++) {
    const resid = ws[i] - (wPrime + cp * ts[i])
    sse += resid * resid
  }
  const dof = n - 2
  const s2 = dof > 0 ? sse / dof : 0
  const seCP = Math.sqrt(s2 / sTT)
  const seWPrime = Math.sqrt(s2 * (1 / n + (tMean * tMean) / sTT))
  const see = Math.sqrt(Math.max(0, s2))

  // 1/t 模型
  const xs = ts.map((t) => 1 / t)
  const ps = usable.map((t) => t.powerW)
  const xMean = mean(xs)
  const pMean = mean(ps)
  let sxx = 0
  let sxp = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - xMean
    const dp = ps[i] - pMean
    sxx += dx * dx
    sxp += dx * dp
  }
  const wPrimeAlt = sxx > 0 ? sxp / sxx : 0
  const cpAlt = pMean - wPrimeAlt * xMean

  return { cp, wPrime, cpAlt, wPrimeAlt, r2, see, seCP, seWPrime, n }
}

/** 给定持续时间（秒）下的预测功率 */
export function powerAt(timeSec: number, cp: number, wPrime: number): number {
  if (timeSec <= 0) return Number.POSITIVE_INFINITY
  return cp + wPrime / timeSec
}

/** 给定功率（W）下的可持续时间（秒）；功率 ≤ CP 时无上限 */
export function timeAt(powerW: number, cp: number, wPrime: number): number | null {
  if (powerW <= cp) return null
  return wPrime / (powerW - cp)
}

export interface TrainingZone {
  name: string
  range: string
  lowPct: number
  highPct: number | null
  note: string
}

export function trainingZones(cp: number): (TrainingZone & { lowW: number; highW: number | null })[] {
  const defs: TrainingZone[] = [
    { name: 'Z1 恢复', range: '< 55% CP', lowPct: 0, highPct: 55, note: '主动恢复、轻松活动' },
    { name: 'Z2 耐力', range: '55–75% CP', lowPct: 55, highPct: 75, note: '有氧基础，长时间可持续' },
    { name: 'Z3 节奏', range: '75–90% CP', lowPct: 75, highPct: 90, note: '甜点区间，效率训练' },
    { name: 'Z4 阈值', range: '90–105% CP', lowPct: 90, highPct: 105, note: '接近 CP，阈值刺激' },
    { name: 'Z5 最大摄氧量', range: '105–120% CP', lowPct: 105, highPct: 120, note: '消耗 W′，可持续数分钟' },
    { name: 'Z6 无氧', range: '> 120% CP', lowPct: 120, highPct: null, note: '短时冲刺，快速耗尽 W′' },
  ]
  return defs.map((d) => ({
    ...d,
    lowW: Math.round((d.lowPct / 100) * cp),
    highW: d.highPct != null ? Math.round((d.highPct / 100) * cp) : null,
  }))
}

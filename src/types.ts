export interface Trial {
  id: string
  protocol: string
  durationMin: number // 时长（分钟）
  powerW: number // 平均功率（瓦）
  date: string // ISO 日期 yyyy-mm-dd
  notes: string
}

export interface CPFit {
  cp: number // 临界功率（W）
  wPrime: number // W′ 无氧做功容量（J）
  cpAlt: number // 1/t 模型交叉验证的 CP
  wPrimeAlt: number // 1/t 模型交叉验证的 W′
  r2: number // 做功-时间回归 R²
  see: number // 残差标准误（J）
  seCP: number // CP 标准误（W）
  seWPrime: number // W′ 标准误（J）
  n: number
}

export type PageId = 'home' | 'testdata' | 'analysis' | '3min' | 'report' | 'methods'

export type Theme = 'dark' | 'light'

import type { Trial } from '../types'
import { workJ } from './cpModel'

function parseDuration(raw: string): number | null {
  const v = raw.trim()
  if (!v) return null
  // mm:ss
  const mmss = v.match(/^(\d+):([0-5]?\d)$/)
  if (mmss) {
    const min = Number(mmss[1]) + Number(mmss[2]) / 60
    return min > 0 ? min : null
  }
  const num = Number(v.replace(',', '.'))
  if (!isFinite(num) || num <= 0) return null
  return num
}

function findCol(headers: string[], candidates: string[]): number {
  const lower = headers.map((h) => h.trim().toLowerCase())
  for (const c of candidates) {
    const i = lower.indexOf(c)
    if (i >= 0) return i
  }
  // 模糊：包含关键词
  for (const c of candidates) {
    const i = lower.findIndex((h) => h.includes(c))
    if (i >= 0) return i
  }
  return -1
}

let counter = 0
function newId(): string {
  counter += 1
  return `csv-${Date.now().toString(36)}-${counter}`
}

/** 解析 CSV 文本，返回 Trial 列表；失败返回 null */
export function parseTrialsCSV(text: string): Trial[] | null {
  const lines = text
    .replace(/\r/g, '')
    .split('\n')
    .filter((l) => l.trim().length > 0)
  if (lines.length < 2) return null

  const split = (line: string) => {
    const out: string[] = []
    let cur = ''
    let inQ = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (inQ) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"'
          i++
        } else if (ch === '"') {
          inQ = false
        } else {
          cur += ch
        }
      } else if (ch === '"') {
        inQ = true
      } else if (ch === ',' || ch === ';' || ch === '\t') {
        out.push(cur)
        cur = ''
      } else {
        cur += ch
      }
    }
    out.push(cur)
    return out
  }

  const headers = split(lines[0])
  const durCol = findCol(headers, ['duration', 'duration_min', 'time', '时长', '时间'])
  const durSecCol = findCol(headers, ['duration_sec', 'duration_seconds', 'seconds', '秒'])
  const powCol = findCol(headers, ['power', 'power_w', 'watts', '功率', 'w'])
  if (powCol < 0) return null
  if (durCol < 0 && durSecCol < 0) return null

  const protoCol = findCol(headers, ['protocol', '方案'])
  const dateCol = findCol(headers, ['date', '日期'])
  const notesCol = findCol(headers, ['notes', 'note', '备注'])

  const trials: Trial[] = []
  for (let i = 1; i < lines.length; i++) {
    const cells = split(lines[i])
    const powerRaw = cells[powCol]?.trim()
    if (powerRaw == null || powerRaw === '') continue
    const powerW = Number(powerRaw)
    if (!isFinite(powerW) || powerW <= 0) continue

    let durationMin: number | null = null
    if (durSecCol >= 0 && cells[durSecCol]?.trim()) {
      const s = Number(cells[durSecCol].trim())
      if (isFinite(s) && s > 0) durationMin = s / 60
    }
    if (durationMin == null && durCol >= 0) {
      durationMin = parseDuration(cells[durCol] ?? '')
    }
    if (durationMin == null) continue

    const t: Trial = {
      id: newId(),
      protocol: protoCol >= 0 ? (cells[protoCol] ?? '').trim() : '',
      durationMin,
      powerW,
      date: dateCol >= 0 ? (cells[dateCol] ?? '').trim() : '',
      notes: notesCol >= 0 ? (cells[notesCol] ?? '').trim() : '',
    }
    trials.push(t)
  }
  return trials
}

export function toCSV(trials: Trial[]): string {
  const header = 'protocol,duration_min,power_w,work_j,date,notes'
  const rows = trials.map((t) => {
    const esc = (s: string) => {
      const str = String(s ?? '')
      return /[",;\n\t]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
    }
    return [
      esc(t.protocol),
      t.durationMin,
      t.powerW,
      Math.round(workJ(t)),
      esc(t.date),
      esc(t.notes),
    ].join(',')
  })
  return [header, ...rows].join('\n')
}

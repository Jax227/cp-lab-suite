export function fmt(v: number, digits = 0): string {
  if (!isFinite(v)) return '—'
  return v.toLocaleString('zh-CN', { maximumFractionDigits: digits, minimumFractionDigits: 0 })
}

/** 焦耳 → 人类可读（kJ / J） */
export function fmtJoules(j: number): string {
  if (!isFinite(j)) return '—'
  if (Math.abs(j) >= 1000) return `${fmt(j / 1000, 1)} kJ`
  return `${fmt(Math.round(j))} J`
}

/** 分钟 → mm:ss（整数分钟显示 x:00） */
export function fmtMinutes(min: number): string {
  if (!isFinite(min) || min < 0) return '—'
  const whole = Math.floor(min)
  const sec = Math.round((min - whole) * 60)
  if (sec === 60) return `${whole + 1}:00`
  return `${whole}:${String(sec).padStart(2, '0')}`
}

/** 秒 → 人类可读（< 60s 显示秒，否则 mm:ss 或 h:mm:ss） */
export function fmtSeconds(s: number): string {
  if (!isFinite(s) || s < 0) return '—'
  if (s < 60) return `${Math.round(s)} s`
  const totalMin = Math.floor(s / 60)
  const sec = Math.round(s % 60)
  if (totalMin < 60) return `${totalMin}:${String(sec).padStart(2, '0')}`
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

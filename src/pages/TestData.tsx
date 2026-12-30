import { useRef } from 'react'
import type { Trial } from '../types'
import { workJ } from '../lib/cpModel'
import { fmt, fmtMinutes } from '../lib/format'
import { parseTrialsCSV, toCSV } from '../lib/csv'
import { demoTrials } from '../data/demo'

interface Props {
  trials: Trial[]
  setTrials: (updater: (prev: Trial[]) => Trial[]) => void
  onLoadDemo: () => void
}

let idCounter = 0
function newId(): string {
  idCounter += 1
  return `t-${Date.now().toString(36)}-${idCounter}`
}

const GUIDANCE = [
  { title: '试验选择', body: '使用 3–5 次试验，时长覆盖约 2–20 分钟。时长差异要明显，以良好定义功率-时长曲线。' },
  { title: '竭尽', body: '每次试验须在恒定功率输出下竭尽至主观力竭，记录时长与平均功率。' },
  { title: '恢复', body: '两次试验之间至少间隔 24 小时，随机安排顺序；标准化热身、营养与环境条件。' },
]

export default function TestData({ trials, setTrials, onLoadDemo }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)

  function update(id: string, patch: Partial<Trial>) {
    setTrials((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }

  function addRow() {
    setTrials((prev) => [
      ...prev,
      { id: newId(), protocol: '', durationMin: 3, powerW: 300, date: today(), notes: '' },
    ])
  }

  function remove(id: string) {
    setTrials((prev) => prev.filter((t) => t.id !== id))
  }

  function clearAll() {
    if (trials.length > 0 && window.confirm('确定清空所有测试记录？')) {
      setTrials(() => [])
    }
  }

  function handleImport(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      const parsed = parseTrialsCSV(String(reader.result ?? ''))
      if (parsed && parsed.length > 0) {
        setTrials((prev) => [...prev, ...parsed])
        window.alert(`已导入 ${parsed.length} 条记录。`)
      } else {
        window.alert('无法解析 CSV。请确认包含 duration（分钟或 mm:ss）与 power（W）列。')
      }
    }
    reader.readAsText(file)
  }

  function exportCSV() {
    if (trials.length === 0) return
    const blob = new Blob(['﻿' + toCSV(trials)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cp-test-data.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <h1 className="page-title">测试数据</h1>
      <p className="page-sub">录入恒定功率竭尽试验，用于 CP / W′ 估算。每条记录需要时长与平均功率输出。</p>

      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: 16 }}>
        {GUIDANCE.map((g) => (
          <div className="card" key={g.title}>
            <h4>{g.title}</h4>
            <p className="small muted" style={{ margin: 0 }}>{g.body}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="btn-row" style={{ marginBottom: 16 }}>
          <button className="btn primary" onClick={addRow}>＋ 添加一行</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>导入 CSV</button>
          <button className="btn" onClick={exportCSV} disabled={trials.length === 0}>导出 CSV</button>
          <button className="btn" onClick={onLoadDemo}>载入示例数据</button>
          <button className="btn danger" onClick={clearAll} disabled={trials.length === 0}>清空</button>
          <span className="hint" style={{ marginLeft: 'auto' }}>测试记录（{trials.length}）</span>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleImport(f)
              e.target.value = ''
            }}
          />
        </div>

        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>方案</th>
                <th>时长（分钟）</th>
                <th>功率（W）</th>
                <th className="num">做功（J）</th>
                <th>日期</th>
                <th>备注</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {trials.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty" style={{ padding: '36px 12px' }}>
                    暂无记录。点击「添加一行」或「载入示例数据」开始。
                  </td>
                </tr>
              )}
              {trials.map((t) => (
                <tr key={t.id}>
                  <td>
                    <input
                      value={t.protocol}
                      placeholder="如 3-Min Test"
                      onChange={(e) => update(t.id, { protocol: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="num-input"
                      type="number"
                      min="0.05"
                      step="0.25"
                      value={t.durationMin}
                      onChange={(e) => update(t.id, { durationMin: Number(e.target.value) })}
                      title={fmtMinutes(t.durationMin)}
                    />
                  </td>
                  <td>
                    <input
                      className="num-input"
                      type="number"
                      min="0"
                      value={t.powerW}
                      onChange={(e) => update(t.id, { powerW: Number(e.target.value) })}
                    />
                  </td>
                  <td className="num">{fmt(workJ(t))}</td>
                  <td>
                    <input
                      type="date"
                      value={t.date}
                      onChange={(e) => update(t.id, { date: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      value={t.notes}
                      placeholder="如 cp-001"
                      onChange={(e) => update(t.id, { notes: e.target.value })}
                    />
                  </td>
                  <td>
                    <button className="btn danger" onClick={() => remove(t.id)} style={{ padding: '4px 8px' }}>
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="hint" style={{ marginTop: 12, marginBottom: 0 }}>
          做功（J）= 功率（W）× 时长（秒），由工具自动计算。时长列显示为 mm:ss，可输入分钟小数（如 3.5 = 3 分 30 秒）。
        </p>
      </div>
    </div>
  )
}

function today(): string {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

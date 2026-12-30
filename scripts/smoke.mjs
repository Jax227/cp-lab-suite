// 运行时冒烟测试：通过 Vite SSR 真实渲染 App 与 CP 分析页，捕获运行时错误。
import { createServer } from 'vite'
import React from 'react'
import { renderToString } from 'react-dom/server'

const demoTrials = [
  { id: 'cp-001', protocol: '3-Min Test', durationMin: 3, powerW: 420, date: '2026-06-15', notes: 'cp-001' },
  { id: 'cp-002', protocol: '6-Min Test', durationMin: 6, powerW: 350, date: '2026-06-17', notes: 'cp_002' },
  { id: 'cp-003', protocol: '12-Min Test', durationMin: 12, powerW: 305, date: '2026-06-10', notes: 'cp_003' },
  { id: 'cp-004', protocol: '20-Min Test', durationMin: 20, powerW: 275, date: '2026-06-21', notes: 'cp_004' },
]

globalThis.localStorage = {
  getItem: (k) => (k === 'cp-lab-suite:trials' ? JSON.stringify(demoTrials) : null),
  setItem: () => {},
  removeItem: () => {},
}

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

try {
  // 1) 完整 App（默认首页，带示例数据）
  const { default: App } = await server.ssrLoadModule('/src/App.tsx')
  const appHtml = renderToString(React.createElement(App))
  for (const c of ['CP Lab Suite', 'Critical Power', '首页', '测试数据', 'CP 分析', '3 分钟测试', '报告', '测试方法', '临界功率']) {
    console.log(appHtml.includes(c) ? `  OK   ${c}` : `  MISS ${c}`)
  }
  console.log('App 渲染通过，长度 =', appHtml.length)

  // 2) CP 分析页（包含两张 SVG 图表）
  const { default: CPAnalysis } = await server.ssrLoadModule('/src/pages/CPAnalysis.tsx')
  const analysisHtml = renderToString(React.createElement(CPAnalysis, { trials: demoTrials }))
  for (const c of ['做功-时间回归', '功率-时长曲线', 'CP ≈', '预测功率', '可持续时间', '<svg']) {
    console.log(analysisHtml.includes(c) ? `  OK   ${c}` : `  MISS ${c}`)
  }
  console.log('CP 分析页渲染通过，长度 =', analysisHtml.length)
} catch (e) {
  console.error('渲染失败:', e)
  process.exit(1)
} finally {
  await server.close()
}

import type { PageId, Theme } from '../types'

const NAV: { id: PageId; label: string; sub: string }[] = [
  { id: 'home', label: '首页', sub: 'Home' },
  { id: 'testdata', label: '测试数据', sub: 'Test Data' },
  { id: 'analysis', label: 'CP 分析', sub: 'CP Analysis' },
  { id: '3min', label: '3 分钟测试', sub: '3-Min Test' },
  { id: 'report', label: '报告', sub: 'Report' },
  { id: 'methods', label: '测试方法', sub: 'Methods' },
]

interface Props {
  page: PageId
  onNavigate: (p: PageId) => void
  theme: Theme
  onToggleTheme: () => void
  children: React.ReactNode
}

export default function Layout({ page, onNavigate, theme, onToggleTheme, children }: Props) {
  return (
    <div className="app">
      <aside className="sidebar no-print">
        <div className="brand">
          <div className="title">CP Lab Suite</div>
          <div className="subtitle">CRITICAL POWER 分析</div>
        </div>
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`nav-item${page === item.id ? ' active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="label">{item.label}</span>
              <span className="sub">{item.sub}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="hint">CP / W′ 估算工具</span>
          <button className="theme-toggle" onClick={onToggleTheme}>
            {theme === 'dark' ? '☀ 浅色' : '☾ 深色'}
          </button>
        </div>
      </aside>
      <main className="main">
        <div className="content">{children}</div>
      </main>
    </div>
  )
}

import { useEffect, useState } from 'react'
import type { PageId, Theme, Trial } from './types'
import { loadTheme, loadTrials, saveTheme, saveTrials } from './lib/storage'
import { demoTrials } from './data/demo'
import Layout from './components/Layout'
import Home from './pages/Home'
import TestData from './pages/TestData'
import CPAnalysis from './pages/CPAnalysis'
import ThreeMinTest from './pages/ThreeMinTest'
import Report from './pages/Report'
import Methods from './pages/Methods'

export default function App() {
  const [page, setPage] = useState<PageId>('home')
  const [theme, setTheme] = useState<Theme>(() => loadTheme())
  const [trials, setTrials] = useState<Trial[]>(() => loadTrials())

  useEffect(() => {
    saveTrials(trials)
  }, [trials])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    saveTheme(theme)
  }, [theme])

  const loadDemo = () => setTrials(demoTrials)

  return (
    <Layout
      page={page}
      onNavigate={setPage}
      theme={theme}
      onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
    >
      {page === 'home' && <Home trials={trials} onNavigate={setPage} onLoadDemo={loadDemo} />}
      {page === 'testdata' && <TestData trials={trials} setTrials={setTrials} onLoadDemo={loadDemo} />}
      {page === 'analysis' && <CPAnalysis trials={trials} />}
      {page === '3min' && <ThreeMinTest trials={trials} />}
      {page === 'report' && <Report trials={trials} />}
      {page === 'methods' && <Methods />}
    </Layout>
  )
}

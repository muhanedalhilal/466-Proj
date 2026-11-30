import React, { useEffect, useState } from 'react'
import Navigation from './components/Navigation'
import TasksInterface from './components/TasksInterface'
import ResourcesInterface from './components/ResourcesInterface'
import AllocationInterface from './components/AllocationInterface'
import TasksReport from './components/reports/TasksReport'
import ResourcesReport from './components/reports/ResourcesReport'
import CombinedReport from './components/reports/CombinedReport'
import CostPerTaskReport from './components/reports/CostPerTaskReport'
import TotalCostReport from './components/reports/TotalCostReport'
import { PAGES } from './pages'
import { loadAll } from './store/dataStore'

export default function App() {
  const [page, setPage]       = useState(PAGES.TASKS)
  // refresh key: increment to force child re-renders after mutations
  const [refresh, setRefresh] = useState(0)
  // 'loading' | 'ready' | error message from the backend
  const [status, setStatus]   = useState('loading')

  async function connect() {
    setStatus('loading')
    try {
      await loadAll()
      setStatus('ready')
    } catch (err) {
      setStatus(err.message || 'Could not reach the backend.')
    }
  }

  useEffect(() => { connect() }, [])

  function navigate(p) {
    setPage(p)
    setRefresh(r => r + 1)
  }

  function onDataChange() {
    setRefresh(r => r + 1)
  }

  const renderPage = () => {
    if (status === 'loading') return <p className="app-status">Loading data…</p>
    if (status !== 'ready') return (
      <div className="app-status app-status--error">
        <p><strong>Can't load data from the backend.</strong> {status}</p>
        <p>Start it from the <code>backend</code> folder with{' '}
          <code>venv\Scripts\python.exe -m uvicorn app.main:app --reload --reload-dir app --port 8001</code>, then retry.</p>
        <button className="btn btn--primary btn--md" onClick={connect}>Retry</button>
      </div>
    )
    switch (page) {
      case PAGES.TASKS:          return <TasksInterface     key={refresh} onDataChange={onDataChange} />
      case PAGES.RESOURCES:      return <ResourcesInterface key={refresh} onDataChange={onDataChange} />
      case PAGES.ALLOCATION:     return <AllocationInterface key={refresh} onDataChange={onDataChange} />
      case PAGES.RPT_TASKS:      return <TasksReport        key={refresh} />
      case PAGES.RPT_RESOURCES:  return <ResourcesReport    key={refresh} />
      case PAGES.RPT_COMBINED:   return <CombinedReport     key={refresh} />
      case PAGES.RPT_COST_TASK:  return <CostPerTaskReport  key={refresh} />
      case PAGES.RPT_TOTAL_COST: return <TotalCostReport    key={refresh} />
      default:                   return null
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <span className="app-logo">📋</span>
          <div>
            <h1 className="app-title">Project Management System</h1>
            <p className="app-subtitle">Tasks · Resources · Allocation · Reports</p>
          </div>
        </div>
      </header>
      <Navigation currentPage={page} onNavigate={navigate} />
      <main className="app-main">
        {renderPage()}
      </main>
    </div>
  )
}

import React, { useState } from 'react'
import Navigation from './components/Navigation'
import TasksInterface from './components/TasksInterface'
import ResourcesInterface from './components/ResourcesInterface'
import AllocationInterface from './components/AllocationInterface'
import TasksReport from './components/reports/TasksReport'
import ResourcesReport from './components/reports/ResourcesReport'
import CombinedReport from './components/reports/CombinedReport'
import CostPerTaskReport from './components/reports/CostPerTaskReport'
import TotalCostReport from './components/reports/TotalCostReport'

export const PAGES = {
  TASKS:            'tasks',
  RESOURCES:        'resources',
  ALLOCATION:       'allocation',
  RPT_TASKS:        'rpt_tasks',
  RPT_RESOURCES:    'rpt_resources',
  RPT_COMBINED:     'rpt_combined',
  RPT_COST_TASK:    'rpt_cost_task',
  RPT_TOTAL_COST:   'rpt_total_cost',
}

export default function App() {
  const [page, setPage]       = useState(PAGES.TASKS)
  // refresh key: increment to force child re-renders after mutations
  const [refresh, setRefresh] = useState(0)

  function navigate(p) {
    setPage(p)
    setRefresh(r => r + 1)
  }

  function onDataChange() {
    setRefresh(r => r + 1)
  }

  const renderPage = () => {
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

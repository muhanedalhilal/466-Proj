import React from 'react'
import { PAGES } from '../pages'

const NAV_ITEMS = [
  {
    group: 'Interfaces',
    items: [
      { page: PAGES.TASKS,      label: '📝 Tasks Interface' },
      { page: PAGES.RESOURCES,  label: '👥 Resources Interface' },
      { page: PAGES.ALLOCATION, label: '🔗 Allocation Interface' },
    ]
  },
  {
    group: 'Reports (Read-Only)',
    items: [
      { page: PAGES.RPT_TASKS,      label: '📄 Tasks Report' },
      { page: PAGES.RPT_RESOURCES,  label: '📄 Resources Report' },
      { page: PAGES.RPT_COMBINED,   label: '📄 Tasks + Resources' },
      { page: PAGES.RPT_COST_TASK,  label: '📄 Cost per Task' },
      { page: PAGES.RPT_TOTAL_COST, label: '📄 Total Project Cost' },
    ]
  }
]

export default function Navigation({ currentPage, onNavigate }) {
  return (
    <nav className="main-nav">
      {NAV_ITEMS.map(group => (
        <div key={group.group} className="nav-group">
          <span className="nav-group-label">{group.group}</span>
          <div className="nav-group-buttons">
            {group.items.map(item => (
              <button
                key={item.page}
                className={`nav-btn${currentPage === item.page ? ' nav-btn--active' : ''}`}
                onClick={() => onNavigate(item.page)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}

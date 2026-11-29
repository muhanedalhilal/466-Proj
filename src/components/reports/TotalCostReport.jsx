import React from 'react'
import {
  getTasks, getResources, getAllocations,
  calcResourceCost, calcProjectCost,
  formatDate, formatCurrency, formatDuration
} from '../../store/dataStore'
import { PageHeader, Card, EmptyState, ReportNotice, Button } from '../ui'

export default function TotalCostReport() {
  const tasks       = getTasks()
  const resources   = getResources()
  const allocations = getAllocations()

  const resMap = Object.fromEntries(resources.map(r => [r.id, r]))
  const grandTotal = calcProjectCost()

  const taskRows = tasks.map(task => {
    const allocatedResources = allocations
      .filter(a => a.taskId === task.id)
      .map(a => resMap[a.resourceId])
      .filter(Boolean)

    const resourceNames = allocatedResources.map(r => r.name)
    const taskTotal = allocatedResources.reduce(
      (sum, r) => sum + calcResourceCost(task, r),
      0
    )
    return { task, resourceNames, taskTotal }
  })

  return (
    <div className="page">
      <PageHeader title="📄 Total Project Cost Report (Task-Wise)" badge={taskRows.length} readOnly>
        <Button variant="secondary" size="sm" onClick={() => window.print()}>🖨 Print</Button>
      </PageHeader>

      <ReportNotice>
        This is a read-only report (Just View). The total cost at the bottom is the sum of all task costs across the project.
      </ReportNotice>

      <div className="grand-total-card">
        <div className="grand-total-label">Total Project Cost</div>
        <div className="grand-total-value">{formatCurrency(grandTotal)}</div>
      </div>

      <Card>
        {tasks.length === 0 ? (
          <EmptyState icon="💰" message="No data to display. Add tasks, resources, and allocations first." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table report-table">
              <thead>
                <tr>
                  <th>Task ID</th>
                  <th>Task Name</th>
                  <th>Duration</th>
                  <th>Start (Date)</th>
                  <th>Finish (Date)</th>
                  <th>Resource Name</th>
                  <th>Total Cost</th>
                </tr>
              </thead>
              <tbody>
                {taskRows.map(({ task, resourceNames, taskTotal }) => (
                  <tr key={task.id}>
                    <td><code>{task.id}</code></td>
                    <td>{task.name}</td>
                    <td>{formatDuration(task.duration)}</td>
                    <td>{formatDate(task.startDate)}</td>
                    <td>{formatDate(task.finishDate)}</td>
                    <td>
                      {resourceNames.length > 0
                        ? resourceNames.join(', ')
                        : <span className="no-data">No resource</span>}
                    </td>
                    <td><strong>{formatCurrency(taskTotal)}</strong></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="grand-total-row">
                  <td colSpan={6} style={{ textAlign: 'left' }}>
                    Total Cost
                  </td>
                  <td>{formatCurrency(grandTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

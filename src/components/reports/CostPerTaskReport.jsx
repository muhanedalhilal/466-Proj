import React from 'react'
import {
  getTasks, getResources, getAllocations,
  calcResourceCost, formatDate, formatCurrency, formatDuration
} from '../../store/dataStore'
import { PageHeader, Card, EmptyState, ReportNotice, Button } from '../ui'

export default function CostPerTaskReport() {
  const tasks       = getTasks()
  const resources   = getResources()
  const allocations = getAllocations()

  const resMap = Object.fromEntries(resources.map(r => [r.id, r]))

  // One row per task with comma-separated resources and total cost for that task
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
      <PageHeader title="📄 Total Cost per Task Report" badge={taskRows.length} readOnly>
        <Button variant="secondary" size="sm" onClick={() => window.print()}>🖨 Print</Button>
      </PageHeader>

      <ReportNotice>
        This is a read-only report (Just View). Cost formula: <strong>Work</strong> = Duration × 8 h × St. Rate + Cost/Use &nbsp;|&nbsp;
        <strong>Material</strong> = St. Rate + Cost/Use &nbsp;|&nbsp;
        <strong>Cost</strong> = Cost/Use only.
      </ReportNotice>

      <Card>
        {tasks.length === 0 ? (
          <EmptyState icon="💰" message="No data to display." />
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
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

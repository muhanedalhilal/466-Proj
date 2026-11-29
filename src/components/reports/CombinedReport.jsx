import React from 'react'
import { getTasks, getResources, getAllocations, formatDate, formatDuration } from '../../store/dataStore'
import { PageHeader, Card, EmptyState, ReportNotice, Button } from '../ui'

export default function CombinedReport() {
  const tasks       = getTasks()
  const resources   = getResources()
  const allocations = getAllocations()

  const resMap = Object.fromEntries(resources.map(r => [r.id, r]))

  // One row per task, with comma-separated allocated resource names
  const rows = tasks.map(task => {
    const resourceNames = allocations
      .filter(a => a.taskId === task.id)
      .map(a => resMap[a.resourceId]?.name)
      .filter(Boolean)
    return { task, resourceNames }
  })

  return (
    <div className="page">
      <PageHeader title="📄 Tasks + Resources Report" badge={rows.length} readOnly>
        <Button variant="secondary" size="sm" onClick={() => window.print()}>🖨 Print</Button>
      </PageHeader>

      <ReportNotice>
        This is a read-only report (Just View) showing all tasks and their allocated resources.
      </ReportNotice>

      <Card>
        {tasks.length === 0 ? (
          <EmptyState icon="🔗" message="No data to display." />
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
                </tr>
              </thead>
              <tbody>
                {rows.map(({ task, resourceNames }) => (
                  <tr key={task.id}>
                    <td><code>{task.id}</code></td>
                    <td>{task.name}</td>
                    <td>{formatDuration(task.duration)}</td>
                    <td>{formatDate(task.startDate)}</td>
                    <td>{formatDate(task.finishDate)}</td>
                    <td>
                      {resourceNames.length > 0
                        ? resourceNames.join(', ')
                        : <span className="no-data">No resource assigned</span>}
                    </td>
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

import React from 'react'
import { getTasks, formatDate, formatDuration } from '../../store/dataStore'
import { PageHeader, Card, EmptyState, ReportNotice, Button } from '../ui'

export default function TasksReport() {
  const tasks = getTasks()

  return (
    <div className="page">
      <PageHeader title="📄 Tasks Report" badge={tasks.length} readOnly>
        <Button variant="secondary" size="sm" onClick={() => window.print()}>🖨 Print</Button>
      </PageHeader>

      <ReportNotice>
        This is a read-only report (Just View). To add, edit, or delete tasks, go to the <strong>Tasks Interface</strong>.
      </ReportNotice>

      <Card>
        {tasks.length === 0 ? (
          <EmptyState icon="📋" message="No tasks to display. Add tasks in the Tasks Interface." />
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
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id}>
                    <td><code>{task.id}</code></td>
                    <td>{task.name}</td>
                    <td>{formatDuration(task.duration)}</td>
                    <td>{formatDate(task.startDate)}</td>
                    <td>{formatDate(task.finishDate)}</td>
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

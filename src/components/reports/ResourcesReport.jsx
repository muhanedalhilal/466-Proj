import React from 'react'
import { getResources, formatCurrency, formatRate } from '../../store/dataStore'
import { PageHeader, Card, EmptyState, ReportNotice, Button } from '../ui'

export default function ResourcesReport() {
  const resources = getResources()

  const typePill = t =>
    t === 'Work' ? 'pill pill--work' : t === 'Cost' ? 'pill pill--cost' : 'pill pill--material'

  return (
    <div className="page">
      <PageHeader title="📄 Resources Report" badge={resources.length} readOnly>
        <Button variant="secondary" size="sm" onClick={() => window.print()}>🖨 Print</Button>
      </PageHeader>

      <ReportNotice>
        This is a read-only report (Just View). To manage resources, go to the <strong>Resources Interface</strong>.
      </ReportNotice>

      <Card>
        {resources.length === 0 ? (
          <EmptyState icon="👤" message="No resources to display. Add resources in the Resources Interface." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table report-table">
              <thead>
                <tr>
                  <th>Resource Name</th>
                  <th>Type (List)</th>
                  <th>St. Rate</th>
                  <th>Cost/Use</th>
                </tr>
              </thead>
              <tbody>
                {resources.map(res => (
                  <tr key={res.id}>
                    <td>{res.name}</td>
                    <td><span className={typePill(res.type)}>{res.type}</span></td>
                    <td>{formatRate(res)}</td>
                    <td>{res.costUse ? formatCurrency(res.costUse) : '—'}</td>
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

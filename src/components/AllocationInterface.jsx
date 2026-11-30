import React, { useState } from 'react'
import {
  getTasks, getResources, getAllocations,
  addAllocation, deleteAllocation,
  formatDate, formatDuration
} from '../store/dataStore'
import { PageHeader, Card, EmptyState, Button, FormField, Toast } from './ui'

export default function AllocationInterface({ onDataChange }) {
  const [tasks,       setTasks]       = useState(() => getTasks())
  const [resources,   setResources]   = useState(() => getResources())
  const [allocations, setAllocations] = useState(() => getAllocations())
  const [selectedTaskId,   setSelectedTaskId]   = useState(null)
  const [selectedResource, setSelectedResource] = useState('')
  const [toast,            setToast]            = useState(null)

  function reload() {
    setTasks(getTasks())
    setResources(getResources())
    setAllocations(getAllocations())
    onDataChange()
  }

  function showToast(message, type = 'success') { setToast({ message, type }) }

  const selectedTask = tasks.find(t => t.id === selectedTaskId) || null

  // Resources already assigned to the selected task
  const assignedResourceIds = allocations
    .filter(a => a.taskId === selectedTaskId)
    .map(a => a.resourceId)

  // Available resources for the dropdown (not yet assigned to this task)
  const availableResources = resources.filter(r => !assignedResourceIds.includes(r.id))

  async function handleAssign() {
    if (!selectedTaskId)   { showToast('Please select a task first.', 'error'); return }
    if (!selectedResource) { showToast('Please select a resource.', 'error'); return }
    try {
      await addAllocation({ taskId: selectedTaskId, resourceId: selectedResource })
    } catch (err) {
      showToast(err.message, 'error')
      return
    }
    showToast('Resource assigned successfully.')
    setSelectedResource('')
    reload()
  }

  async function handleRemove(alloc) {
    const res  = resources.find(r => r.id === alloc.resourceId)
    const task = tasks.find(t => t.id === alloc.taskId)
    if (!window.confirm(`Remove "${res?.name ?? alloc.resourceId}" from task "${task?.name ?? alloc.taskId}"?`)) return
    try {
      await deleteAllocation(alloc.id)
    } catch (err) {
      showToast(err.message, 'error')
      return
    }
    showToast('Allocation removed.', 'info')
    reload()
  }

  // Build task-grouped allocation rows (matching Section 3 table structure)
  const resMap = Object.fromEntries(resources.map(r => [r.id, r]))
  const groupedAllocations = tasks
    .map(task => {
      const taskAllocs = allocations
        .filter(a => a.taskId === task.id)
        .map(a => ({ ...a, resource: resMap[a.resourceId] }))
        .filter(a => a.resource)
      return { task, allocs: taskAllocs }
    })
    .filter(g => g.allocs.length > 0)

  const typePill = t =>
    t === 'Work' ? 'pill pill--work' : t === 'Cost' ? 'pill pill--cost' : 'pill pill--material'

  return (
    <div className="page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <PageHeader title="🔗 Task & Resource Allocation Interface" />

      {/* ── Step 1: Select task ── */}
      <Card title="Step 1 — Select a Task">
        {tasks.length === 0 ? (
          <EmptyState icon="📋" message="No tasks available. Add tasks in the Tasks Interface first." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Task ID</th>
                  <th>Task Name</th>
                  <th>Duration (days)</th>
                  <th>Start Date</th>
                  <th>Finish Date</th>
                  <th>Assigned Resources</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => {
                  const count = allocations.filter(a => a.taskId === task.id).length
                  const isSelected = task.id === selectedTaskId
                  return (
                    <tr
                      key={task.id}
                      className={`task-row${isSelected ? ' task-row--selected' : ''}`}
                      onClick={() => { setSelectedTaskId(task.id); setSelectedResource('') }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <input type="radio" readOnly checked={isSelected} onChange={() => {}} />
                      </td>
                      <td><code>{task.id}</code></td>
                      <td>{task.name}</td>
                      <td>{task.duration}</td>
                      <td>{formatDate(task.startDate)}</td>
                      <td>{formatDate(task.finishDate)}</td>
                      <td>
                        <span className={`count-badge${count > 0 ? ' count-badge--active' : ''}`}>
                          {count}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* ── Step 2: Assign resource ── */}
      <Card title={selectedTask ? `Step 2 — Assign Resource to: "${selectedTask.name}"` : 'Step 2 — Assign Resource'}>
        {!selectedTask ? (
          <p className="hint-text">⬆️ Select a task above first.</p>
        ) : (
          <>
            <div className="allocation-task-info">
              <span><strong>Task ID:</strong> {selectedTask.id}</span>
              <span><strong>Duration:</strong> {selectedTask.duration} day(s)</span>
              <span><strong>Start:</strong> {formatDate(selectedTask.startDate)}</span>
              <span><strong>Finish:</strong> {formatDate(selectedTask.finishDate)}</span>
            </div>
            {resources.length === 0 ? (
              <p className="hint-text">No resources defined. Add resources in the Resources Interface first.</p>
            ) : availableResources.length === 0 ? (
              <p className="hint-text">✅ All available resources have already been assigned to this task.</p>
            ) : (
              <div className="assign-row">
                <FormField label="Resource to Assign">
                  <select
                    className="form-input"
                    value={selectedResource}
                    onChange={e => setSelectedResource(e.target.value)}
                  >
                    <option value="">— Select Resource —</option>
                    {availableResources.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.type})
                      </option>
                    ))}
                  </select>
                </FormField>
                <Button variant="success" onClick={handleAssign}>✔ Assign Resource</Button>
              </div>
            )}
          </>
        )}
      </Card>

      {/* ── Current allocations table ── */}
      <Card title="Current Allocations">
        {groupedAllocations.length === 0 ? (
          <EmptyState icon="🔗" message="No allocations yet. Select a task and assign resources." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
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
                {groupedAllocations.map(({ task, allocs }) => (
                  <tr key={task.id}>
                    <td><code>{task.id}</code></td>
                    <td>{task.name}</td>
                    <td>{formatDuration(task.duration)}</td>
                    <td>{formatDate(task.startDate)}</td>
                    <td>{formatDate(task.finishDate)}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                        {allocs.map(a => (
                          <span key={a.id} className={typePill(a.resource.type)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            {a.resource.name}
                            <button
                              type="button"
                              onClick={() => handleRemove(a)}
                              title={`Remove ${a.resource.name}`}
                              style={{
                                background: 'none', border: 'none', color: 'inherit',
                                cursor: 'pointer', fontWeight: 'bold', padding: 0, lineHeight: 1
                              }}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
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

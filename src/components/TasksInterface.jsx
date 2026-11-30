import React, { useState } from 'react'
import { getTasks, addTask, updateTask, deleteTask, formatDate, formatDuration } from '../store/dataStore'
import { PageHeader, Card, EmptyState, Button, FormField, Toast } from './ui'

const EMPTY_FORM = { name: '', duration: '', startDate: '', finishDate: '' }

export default function TasksInterface({ onDataChange }) {
  const [tasks,       setTasks]       = useState(() => getTasks())
  const [form,        setForm]        = useState(EMPTY_FORM)
  const [editingId,   setEditingId]   = useState(null)   // null = adding new
  const [toast,       setToast]       = useState(null)
  const [errors,      setErrors]      = useState({})

  function reload() {
    setTasks(getTasks())
    onDataChange()
  }

  function showToast(message, type = 'success') {
    setToast({ message, type })
  }

  function validate() {
    const errs = {}
    if (!form.name.trim())    errs.name     = 'Task name is required.'
    if (!form.duration || isNaN(form.duration) || Number(form.duration) <= 0)
                              errs.duration = 'Duration must be a positive number.'
    if (!form.startDate)      errs.startDate  = 'Start date is required.'
    if (!form.finishDate)     errs.finishDate = 'Finish date is required.'
    if (form.startDate && form.finishDate && form.finishDate < form.startDate)
                              errs.finishDate = 'Finish date must be on or after start date.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      name:       form.name.trim(),
      duration:   form.duration,
      startDate:  form.startDate,
      finishDate: form.finishDate,
    }

    try {
      if (editingId) {
        await updateTask({ id: editingId, ...payload })
        showToast(`Task "${payload.name}" updated.`)
        setEditingId(null)
      } else {
        await addTask(payload)
        showToast(`Task "${payload.name}" added.`)
      }
    } catch (err) {
      showToast(err.message, 'error')
      return
    }

    setForm(EMPTY_FORM)
    setErrors({})
    reload()
  }

  function handleEdit(task) {
    setEditingId(task.id)
    setForm({ name: task.name, duration: String(task.duration), startDate: task.startDate, finishDate: task.finishDate })
    setErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete task "${task.name}"? All its allocations will also be removed.`)) return
    try {
      await deleteTask(task.id)
    } catch (err) {
      showToast(err.message, 'error')
      return
    }
    if (editingId === task.id) {
      setEditingId(null)
      setForm(EMPTY_FORM)
    }
    showToast(`Task "${task.name}" deleted.`, 'info')
    reload()
  }

  function handleCancel() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setErrors({})
  }

  function handleChange(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: undefined }))
  }

  return (
    <div className="page">
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <PageHeader title="📝 Tasks Interface" badge={tasks.length}>
        {editingId && (
          <Button variant="secondary" size="sm" onClick={handleCancel}>✕ Cancel Edit</Button>
        )}
      </PageHeader>

      {/* ── Form ── */}
      <Card title={editingId ? `✏️ Editing Task: ${tasks.find(t=>t.id===editingId)?.name ?? ''}` : '➕ Add New Task'}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid form-grid--5">

            {editingId && (
              <FormField label="Task ID">
                <input className="form-input" value={editingId} readOnly />
              </FormField>
            )}

            <FormField label="Task Name" required>
              <input
                className={`form-input${errors.name ? ' form-input--error' : ''}`}
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                placeholder="e.g. Requirements Analysis"
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </FormField>

            <FormField label="Duration (days)" required>
              <input
                className={`form-input${errors.duration ? ' form-input--error' : ''}`}
                type="number"
                min="0.01"
                step="0.01"
                value={form.duration}
                onChange={e => handleChange('duration', e.target.value)}
                placeholder="e.g. 5"
              />
              {errors.duration && <span className="field-error">{errors.duration}</span>}
            </FormField>

            <FormField label="Start Date" required>
              <input
                className={`form-input${errors.startDate ? ' form-input--error' : ''}`}
                type="date"
                value={form.startDate}
                onChange={e => handleChange('startDate', e.target.value)}
              />
              {errors.startDate && <span className="field-error">{errors.startDate}</span>}
            </FormField>

            <FormField label="Finish Date" required>
              <input
                className={`form-input${errors.finishDate ? ' form-input--error' : ''}`}
                type="date"
                value={form.finishDate}
                onChange={e => handleChange('finishDate', e.target.value)}
              />
              {errors.finishDate && <span className="field-error">{errors.finishDate}</span>}
            </FormField>
          </div>

          <div className="form-actions">
            <Button type="submit" variant="primary">
              {editingId ? '💾 Save Changes' : '✔ Add Task'}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={handleCancel}>✕ Cancel</Button>
            )}
          </div>
        </form>
      </Card>

      {/* ── Table ── */}
      <Card title="Task List">
        {tasks.length === 0 ? (
          <EmptyState icon="📋" message="No tasks yet. Use the form above to add your first task." />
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id} className={editingId === task.id ? 'row--editing' : ''}>
                    <td><code>{task.id}</code></td>
                    <td>{task.name}</td>
                    <td>{formatDuration(task.duration)}</td>
                    <td>{formatDate(task.startDate)}</td>
                    <td>{formatDate(task.finishDate)}</td>
                    <td>
                      <div className="action-buttons">
                        <Button variant="warning" size="sm" onClick={() => handleEdit(task)}>✏️ Edit</Button>
                        <Button variant="danger"  size="sm" onClick={() => handleDelete(task)}>🗑 Delete</Button>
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

function formatDisplay(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

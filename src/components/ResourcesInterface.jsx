import React, { useState } from 'react'
import { getResources, addResource, updateResource, deleteResource, formatRate, formatCurrency } from '../store/dataStore'
import { PageHeader, Card, EmptyState, Button, FormField, Toast } from './ui'

const RESOURCE_TYPES = ['Work', 'Material', 'Cost']
const EMPTY_FORM = { name: '', type: '', rate: '', costUse: '' }

export default function ResourcesInterface({ onDataChange }) {
  const [resources,  setResources]  = useState(() => getResources())
  const [form,       setForm]       = useState(EMPTY_FORM)
  const [editingId,  setEditingId]  = useState(null)
  const [toast,      setToast]      = useState(null)
  const [errors,     setErrors]     = useState({})

  function reload() {
    setResources(getResources())
    onDataChange()
  }

  function showToast(message, type = 'success') { setToast({ message, type }) }

  function validate() {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Resource name is required.'
    if (!form.type)        errs.type = 'Resource type is required.'
    if (form.rate    && isNaN(form.rate))    errs.rate    = 'Standard rate must be a number.'
    if (form.costUse && isNaN(form.costUse)) errs.costUse = 'Cost/Use must be a number.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      name:    form.name.trim(),
      type:    form.type,
      rate:    form.rate    || 0,
      costUse: form.costUse || 0,
    }

    try {
      if (editingId) {
        await updateResource({ id: editingId, ...payload })
        showToast(`Resource "${payload.name}" updated.`)
        setEditingId(null)
      } else {
        await addResource(payload)
        showToast(`Resource "${payload.name}" added.`)
      }
    } catch (err) {
      showToast(err.message, 'error')
      return
    }

    setForm(EMPTY_FORM)
    setErrors({})
    reload()
  }

  function handleEdit(res) {
    setEditingId(res.id)
    setForm({ name: res.name, type: res.type, rate: String(res.rate || ''), costUse: String(res.costUse || '') })
    setErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(res) {
    if (!window.confirm(`Delete resource "${res.name}"? All its allocations will also be removed.`)) return
    try {
      await deleteResource(res.id)
    } catch (err) {
      showToast(err.message, 'error')
      return
    }
    if (editingId === res.id) { setEditingId(null); setForm(EMPTY_FORM) }
    showToast(`Resource "${res.name}" deleted.`, 'info')
    reload()
  }

  function handleCancel() { setEditingId(null); setForm(EMPTY_FORM); setErrors({}) }

  function handleChange(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: undefined }))
  }

  const typePillClass = t =>
    t === 'Work' ? 'pill pill--work' : t === 'Cost' ? 'pill pill--cost' : 'pill pill--material'

  return (
    <div className="page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <PageHeader title="👥 Resource Identification Interface" badge={resources.length}>
        {editingId && (
          <Button variant="secondary" size="sm" onClick={handleCancel}>✕ Cancel Edit</Button>
        )}
      </PageHeader>

      {/* ── Form ── */}
      <Card title={editingId ? `✏️ Editing Resource: ${resources.find(r=>r.id===editingId)?.name ?? ''}` : '➕ Add New Resource'}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid form-grid--4">

            {editingId && (
              <FormField label="Resource ID">
                <input className="form-input" value={editingId} readOnly />
              </FormField>
            )}

            <FormField label="Resource Name" required>
              <input
                className={`form-input${errors.name ? ' form-input--error' : ''}`}
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                placeholder="e.g. Developer"
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </FormField>

            <FormField label="Type" required>
              <select
                className={`form-input${errors.type ? ' form-input--error' : ''}`}
                value={form.type}
                onChange={e => handleChange('type', e.target.value)}
              >
                <option value="">— Select Type —</option>
                {RESOURCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.type && <span className="field-error">{errors.type}</span>}
            </FormField>

            <FormField label="St. Rate ($/hr)">
              <input
                className={`form-input${errors.rate ? ' form-input--error' : ''}`}
                type="number"
                min="0"
                step="0.01"
                value={form.rate}
                onChange={e => handleChange('rate', e.target.value)}
                placeholder="e.g. 50.00"
              />
              {errors.rate && <span className="field-error">{errors.rate}</span>}
            </FormField>

            <FormField label="Cost/Use ($)">
              <input
                className={`form-input${errors.costUse ? ' form-input--error' : ''}`}
                type="number"
                min="0"
                step="0.01"
                value={form.costUse}
                onChange={e => handleChange('costUse', e.target.value)}
                placeholder="e.g. 200.00"
              />
              {errors.costUse && <span className="field-error">{errors.costUse}</span>}
            </FormField>
          </div>

          <div className="hint-box">
            <strong>Rate hint:</strong>&nbsp;
            <em>Work</em>: St. Rate × Duration × 8 h + Cost/Use&nbsp;|&nbsp;
            <em>Material</em>: St. Rate + Cost/Use&nbsp;|&nbsp;
            <em>Cost</em>: Cost/Use only
          </div>

          <div className="form-actions">
            <Button type="submit" variant="primary">
              {editingId ? '💾 Save Changes' : '✔ Add Resource'}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={handleCancel}>✕ Cancel</Button>
            )}
          </div>
        </form>
      </Card>

      {/* ── Table ── */}
      <Card title="Resource List">
        {resources.length === 0 ? (
          <EmptyState icon="👤" message="No resources yet. Use the form above to add your first resource." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Resource Name</th>
                  <th>Type (List)</th>
                  <th>St. Rate</th>
                  <th>Cost/Use</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {resources.map(res => (
                  <tr key={res.id} className={editingId === res.id ? 'row--editing' : ''}>
                    <td>{res.name}</td>
                    <td><span className={typePillClass(res.type)}>{res.type}</span></td>
                    <td>{formatRate(res)}</td>
                    <td>{res.costUse ? formatCurrency(res.costUse) : '—'}</td>
                    <td>
                      <div className="action-buttons">
                        <Button variant="warning" size="sm" onClick={() => handleEdit(res)}>✏️ Edit</Button>
                        <Button variant="danger"  size="sm" onClick={() => handleDelete(res)}>🗑 Delete</Button>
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

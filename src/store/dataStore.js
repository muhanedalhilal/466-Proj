/**
 * dataStore.js
 * Central data store backed by localStorage.
 * All state is persisted so data survives page refresh.
 *
 * Entities:
 *   tasks       : [{ id, name, duration, startDate, finishDate }]
 *   resources   : [{ id, name, type, rate, costUse }]
 *   allocations : [{ id, taskId, resourceId }]
 *
 * Cost calculation rules (matching the specification & MS-Project conventions):
 *   Work     → Duration(days) × 8 hrs/day × rate($/hr)  +  costUse($)
 *   Material → rate($)                                   +  costUse($)
 *   Cost     → costUse($) only  (flat one-time fee)
 */

const KEYS = {
  tasks:       'pms_tasks',
  resources:   'pms_resources',
  allocations: 'pms_allocations',
  taskSeq:     'pms_task_seq',
  resSeq:      'pms_res_seq',
  allocSeq:    'pms_alloc_seq',
}

// ── helpers ──────────────────────────────────────────────────────────────────
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function nextId(seqKey, prefix) {
  const n = load(seqKey, 1)
  save(seqKey, n + 1)
  return prefix ? `${prefix}${String(n).padStart(3, '0')}` : String(n)
}

// ── tasks ─────────────────────────────────────────────────────────────────────
export function getTasks() { return load(KEYS.tasks, []) }

export function addTask({ name, duration, startDate, finishDate }) {
  const tasks = getTasks()
  const task  = { id: nextId(KEYS.taskSeq, ''), name, duration: Number(duration), startDate, finishDate }
  tasks.push(task)
  save(KEYS.tasks, tasks)
  return task
}

export function updateTask({ id, name, duration, startDate, finishDate }) {
  const tasks = getTasks().map(t =>
    t.id === id ? { ...t, name, duration: Number(duration), startDate, finishDate } : t
  )
  save(KEYS.tasks, tasks)
}

export function deleteTask(id) {
  save(KEYS.tasks, getTasks().filter(t => t.id !== id))
  // also remove allocations
  save(KEYS.allocations, getAllocations().filter(a => a.taskId !== id))
}

// ── resources ─────────────────────────────────────────────────────────────────
export function getResources() { return load(KEYS.resources, []) }

export function addResource({ name, type, rate, costUse }) {
  const resources = getResources()
  const res = {
    id: nextId(KEYS.resSeq, 'R'),
    name,
    type,
    rate:    Number(rate    || 0),
    costUse: Number(costUse || 0),
  }
  resources.push(res)
  save(KEYS.resources, resources)
  return res
}

export function updateResource({ id, name, type, rate, costUse }) {
  const resources = getResources().map(r =>
    r.id === id
      ? { ...r, name, type, rate: Number(rate || 0), costUse: Number(costUse || 0) }
      : r
  )
  save(KEYS.resources, resources)
}

export function deleteResource(id) {
  save(KEYS.resources, getResources().filter(r => r.id !== id))
  save(KEYS.allocations, getAllocations().filter(a => a.resourceId !== id))
}

// ── allocations ───────────────────────────────────────────────────────────────
export function getAllocations() { return load(KEYS.allocations, []) }

export function addAllocation({ taskId, resourceId }) {
  const allocations = getAllocations()
  if (allocations.find(a => a.taskId === taskId && a.resourceId === resourceId)) {
    return { error: 'This resource is already assigned to this task.' }
  }
  const alloc = { id: nextId(KEYS.allocSeq, 'A'), taskId, resourceId }
  allocations.push(alloc)
  save(KEYS.allocations, allocations)
  return alloc
}

export function deleteAllocation(id) {
  save(KEYS.allocations, getAllocations().filter(a => a.id !== id))
}

// ── cost calculations ─────────────────────────────────────────────────────────
export function calcResourceCost(task, resource) {
  if (!task || !resource) return 0
  const dur  = Number(task.duration)       || 0
  const rate = Number(resource.rate)       || 0
  const cu   = Number(resource.costUse)    || 0
  switch (resource.type) {
    case 'Work':     return (dur * 8 * rate) + cu
    case 'Material': return rate + cu
    case 'Cost':     return cu
    default:         return cu
  }
}

export function calcTaskCost(taskId) {
  const task  = getTasks().find(t => t.id === taskId)
  const resMap = Object.fromEntries(getResources().map(r => [r.id, r]))
  return getAllocations()
    .filter(a => a.taskId === taskId)
    .reduce((sum, a) => sum + calcResourceCost(task, resMap[a.resourceId]), 0)
}

export function calcProjectCost() {
  return getTasks().reduce((sum, t) => sum + calcTaskCost(t.id), 0)
}

// ── utilities ─────────────────────────────────────────────────────────────────
export function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export function formatCurrency(n) {
  return Number(n || 0).toLocaleString('en-US', {
    style: 'currency', currency: 'USD', minimumFractionDigits: 2
  })
}

export function formatDuration(d) {
  const n = Number(d || 0)
  return `${n} ${n === 1 ? 'day' : 'days'}`
}

export function formatRate(res) {
  if (!res || !res.rate) return '—'
  const formatted = formatCurrency(res.rate)
  return res.type === 'Work' ? `${formatted}/hr` : formatted
}

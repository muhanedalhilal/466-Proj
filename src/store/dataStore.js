/**
 * dataStore.js
 * Client for the FastAPI backend (backend/), which stores everything in SQLite.
 *
 * The store keeps an in-memory copy of the data so the pages can read it
 * synchronously (getTasks(), calcTaskCost(), …). Call loadAll() once at start-up;
 * every add/update/delete sends the change to the API and then reloads the copy.
 *
 * Entities (ids are integers assigned by the database):
 *   tasks       : [{ id, name, duration, startDate, finishDate }]
 *   resources   : [{ id, name, type, rate, costUse }]
 *   allocations : [{ id, taskId, resourceId }]
 *
 * Costs are calculated by the backend (backend/app/costs.py), including the rule
 * that a Cost-type resource is charged only once per project.
 */

const cache = {
  tasks:       [],
  resources:   [],
  allocations: [],
  taskCosts:   {},  // taskId -> cost
  totalCost:   0,
}

// ── API helpers ──────────────────────────────────────────────────────────────
async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body:    body ? JSON.stringify(body) : undefined,
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(errorMessage(data) || `Request failed (${res.status}).`)
  return data
}

// FastAPI errors are either { detail: "text" } or { detail: [{ msg }, …] }.
function errorMessage(data) {
  const d = data?.detail
  if (typeof d === 'string') return d
  if (Array.isArray(d)) return d.map(e => String(e.msg).replace(/^Value error, /, '')).join(' ')
  return null
}

export async function loadAll() {
  const [tasks, resources, allocations, costs] = await Promise.all([
    api('/tasks'), api('/resources'), api('/allocations'), api('/reports/costs'),
  ])
  cache.tasks       = tasks
  cache.resources   = resources
  cache.allocations = allocations
  cache.taskCosts   = Object.fromEntries(costs.tasks.map(c => [c.taskId, c.cost]))
  cache.totalCost   = costs.total
}

async function mutate(path, options) {
  const result = await api(path, options)
  await loadAll()
  return result
}

// ── tasks ─────────────────────────────────────────────────────────────────────
export function getTasks() { return cache.tasks }

function taskBody({ name, duration, startDate, finishDate }) {
  return { name, duration: Number(duration), startDate, finishDate }
}

export function addTask(task)        { return mutate('/tasks', { method: 'POST', body: taskBody(task) }) }
export function updateTask(task)     { return mutate(`/tasks/${task.id}`, { method: 'PUT', body: taskBody(task) }) }
export function deleteTask(id)       { return mutate(`/tasks/${id}`, { method: 'DELETE' }) }  // also removes its allocations

// ── resources ─────────────────────────────────────────────────────────────────
export function getResources() { return cache.resources }

function resourceBody({ name, type, rate, costUse }) {
  return { name, type, rate: Number(rate || 0), costUse: Number(costUse || 0) }
}

export function addResource(res)     { return mutate('/resources', { method: 'POST', body: resourceBody(res) }) }
export function updateResource(res)  { return mutate(`/resources/${res.id}`, { method: 'PUT', body: resourceBody(res) }) }
export function deleteResource(id)   { return mutate(`/resources/${id}`, { method: 'DELETE' }) }  // also removes its allocations

// ── allocations ───────────────────────────────────────────────────────────────
export function getAllocations() { return cache.allocations }

export function addAllocation({ taskId, resourceId }) {
  return mutate('/allocations', {
    method: 'POST',
    body:   { taskId: Number(taskId), resourceId: Number(resourceId) },
  })
}

export function deleteAllocation(id) { return mutate(`/allocations/${id}`, { method: 'DELETE' }) }

// ── costs (calculated by the backend) ─────────────────────────────────────────
export function calcTaskCost(taskId) { return cache.taskCosts[taskId] ?? 0 }
export function calcProjectCost()    { return cache.totalCost }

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

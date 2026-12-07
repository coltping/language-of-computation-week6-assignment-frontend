// Every call to the backend goes through here.
// The backend runs on http://localhost:8000 (see the backend README).
// To point at another address, create .env.local with VITE_API_URL=http://...
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(path, API_URL)
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value)
  }
  let res
  try {
    res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error(`Cannot reach the backend at ${API_URL}. Is it running?`)
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const detail = data?.detail
    const message = Array.isArray(detail)
      ? detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join('; ')
      : detail ?? `${res.status} ${res.statusText}`
    throw new Error(message)
  }
  return data
}

export const api = {
  health: () => request('/health'),
  stats: () => request('/stats'),

  // books: { q, available, sort, limit, offset } -> { items, total, limit, offset }
  listBooks: (params) => request('/books', { params }),
  getBook: (id) => request(`/books/${id}`),

  // members: { q } -> [member]
  listMembers: (params) => request('/members', { params }),
  getMember: (id) => request(`/members/${id}`),
  createMember: (body) => request('/members', { method: 'POST', body }),
  updateMember: (id, body) => request(`/members/${id}`, { method: 'PATCH', body }),
  deleteMember: (id) => request(`/members/${id}`, { method: 'DELETE' }),

  // loans: { status: all|active|returned|overdue, member_id, book_id } -> [loan]
  listLoans: (params) => request('/loans', { params }),
  createLoan: (body) => request('/loans', { method: 'POST', body }),
  returnLoan: (id) => request(`/loans/${id}/return`, { method: 'POST' }),
}

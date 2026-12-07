import { useEffect, useState } from 'react'
import { api } from '../api.js'

// Lend one book to a member: POST /loans { book_id, member_id, days }
export default function LendDialog({ book, onClose, onLent }) {
  const [members, setMembers] = useState([])
  const [memberId, setMemberId] = useState('')
  const [days, setDays] = useState(14)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api
      .listMembers()
      .then((list) => {
        setMembers(list)
        if (list.length) setMemberId(String(list[0].id))
      })
      .catch((e) => setError(e.message))
  }, [])

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const loan = await api.createLoan({ book_id: book.id, member_id: Number(memberId), days: Number(days) })
      onLent(loan)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Lend “{book.title}”</h2>
        <label>
          Member
          <select value={memberId} onChange={(e) => setMemberId(e.target.value)} required>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
        </label>
        {members.length === 0 && !error && <p className="muted">No members yet — add one on the Members tab.</p>}
        <label>
          Loan length (days)
          <input type="number" min="1" max="90" value={days} onChange={(e) => setDays(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary" disabled={saving || !memberId}>
            {saving ? 'Lending…' : 'Lend book'}
          </button>
        </div>
      </form>
    </div>
  )
}

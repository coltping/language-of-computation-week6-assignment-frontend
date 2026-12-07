import { useEffect, useState } from 'react'
import { api } from '../api.js'

const FILTERS = [
  { id: 'active', label: 'Active' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'returned', label: 'Returned' },
  { id: 'all', label: 'All' },
]

const fmt = (iso) => new Date(iso).toLocaleDateString()

export default function LoansPage({ onChange }) {
  const [status, setStatus] = useState('active')
  const [loans, setLoans] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    api
      .listLoans({ status })
      .then((list) => {
        if (!cancelled) {
          setLoans(list)
          setError('')
        }
      })
      .catch((e) => !cancelled && setError(e.message))
    return () => {
      cancelled = true
    }
  }, [status, reload])

  async function giveBack(loan) {
    setBusy(loan.id)
    try {
      await api.returnLoan(loan.id)
      setMessage(`${loan.member.name} returned “${loan.book.title}”.`)
      setError('')
      setReload((n) => n + 1)
      onChange?.()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <section>
      <div className="toolbar">
        <div className="segmented">
          {FILTERS.map((f) => (
            <button key={f.id} className={f.id === status ? 'active' : ''} onClick={() => setStatus(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <span className="muted">Lend a book from the Books tab.</span>
      </div>

      {message && <p className="success banner">{message}</p>}
      {error && <p className="error banner">{error}</p>}

      {loans && (
        <table>
          <thead>
            <tr>
              <th>Book</th>
              <th>Member</th>
              <th>Lent</th>
              <th>Due</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loans.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  No {status === 'all' ? '' : status} loans.
                </td>
              </tr>
            )}
            {loans.map((l) => (
              <tr key={l.id}>
                <td>
                  <div className="loan-book">
                    {l.book.small_image_url && !l.book.small_image_url.includes('nophoto') && (
                      <img src={l.book.small_image_url} alt="" />
                    )}
                    <div>
                      <strong>{l.book.title}</strong>
                      <div className="muted small">{l.book.authors}</div>
                    </div>
                  </div>
                </td>
                <td>
                  {l.member.name}
                  <div className="muted small">{l.member.email}</div>
                </td>
                <td>{fmt(l.loaned_at)}</td>
                <td>{fmt(l.due_at)}</td>
                <td>
                  {l.returned_at ? (
                    <span className="badge neutral">Returned {fmt(l.returned_at)}</span>
                  ) : l.overdue ? (
                    <span className="badge bad">Overdue</span>
                  ) : (
                    <span className="badge good">On loan</span>
                  )}
                </td>
                <td className="row-actions">
                  {!l.returned_at && (
                    <button className="btn small" disabled={busy === l.id} onClick={() => giveBack(l)}>
                      {busy === l.id ? 'Returning…' : 'Return'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

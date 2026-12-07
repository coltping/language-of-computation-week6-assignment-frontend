import { Fragment, useEffect, useState } from 'react'
import { api } from '../api.js'

// Add or edit a member. member = null means "new member".
function MemberDialog({ member, onClose, onSaved }) {
  const [name, setName] = useState(member?.name ?? '')
  const [email, setEmail] = useState(member?.email ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const saved = member
        ? await api.updateMember(member.id, { name, email })
        : await api.createMember({ name, email })
      onSaved(saved, !member)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{member ? 'Edit member' : 'New member'}</h2>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={200} autoFocus />
        </label>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  )
}

// One member's loans, shown under their row.
function MemberLoans({ memberId }) {
  const [loans, setLoans] = useState(null)
  useEffect(() => {
    api.listLoans({ member_id: memberId }).then(setLoans).catch(() => setLoans([]))
  }, [memberId])
  if (!loans) return <p className="muted">Loading…</p>
  if (!loans.length) return <p className="muted">No loans yet.</p>
  return (
    <ul className="member-loans">
      {loans.map((l) => (
        <li key={l.id}>
          {l.book.title}{' '}
          <span className="muted">— {new Date(l.loaned_at).toLocaleDateString()}</span>{' '}
          {l.returned_at ? (
            <span className="badge neutral">Returned</span>
          ) : l.overdue ? (
            <span className="badge bad">Overdue</span>
          ) : (
            <span className="badge good">Due {new Date(l.due_at).toLocaleDateString()}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function MembersPage({ onChange }) {
  const [query, setQuery] = useState('')
  const [members, setMembers] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(undefined) // undefined: closed, null: new, object: edit
  const [open, setOpen] = useState(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    const t = setTimeout(() => {
      api
        .listMembers({ q: query })
        .then((list) => {
          if (!cancelled) {
            setMembers(list)
            setError('')
          }
        })
        .catch((e) => !cancelled && setError(e.message))
    }, 200)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [query, reload])

  function saved(member, isNew) {
    setEditing(undefined)
    setMessage(isNew ? `Added ${member.name}.` : `Saved ${member.name}.`)
    setReload((n) => n + 1)
    onChange?.()
  }

  async function remove(member) {
    if (!window.confirm(`Delete ${member.name}?`)) return
    try {
      await api.deleteMember(member.id)
      setMessage(`Deleted ${member.name}.`)
      setError('')
      setReload((n) => n + 1)
      onChange?.()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <section>
      <div className="toolbar">
        <input type="search" placeholder="Search by name or email…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="btn primary" onClick={() => setEditing(null)}>
          + New member
        </button>
      </div>

      {message && <p className="success banner">{message}</p>}
      {error && <p className="error banner">{error}</p>}

      {members && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Joined</th>
              <th>On loan</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 && (
              <tr>
                <td colSpan={5} className="muted">
                  No members match.
                </td>
              </tr>
            )}
            {members.map((m) => (
              <Fragment key={m.id}>
                <tr>
                  <td>
                    <button className="link" onClick={() => setOpen(open === m.id ? null : m.id)}>
                      {open === m.id ? '▾' : '▸'} {m.name}
                    </button>
                  </td>
                  <td>{m.email}</td>
                  <td>{new Date(m.joined_at).toLocaleDateString()}</td>
                  <td>{m.active_loans}</td>
                  <td className="row-actions">
                    <button className="btn small" onClick={() => setEditing(m)}>
                      Edit
                    </button>
                    <button className="btn small danger" onClick={() => remove(m)}>
                      Delete
                    </button>
                  </td>
                </tr>
                {open === m.id && (
                  <tr>
                    <td colSpan={5} className="expanded">
                      <MemberLoans memberId={m.id} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}

      {editing !== undefined && <MemberDialog member={editing} onClose={() => setEditing(undefined)} onSaved={saved} />}
    </section>
  )
}

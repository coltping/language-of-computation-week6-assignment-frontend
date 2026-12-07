import { useEffect, useState } from 'react'
import { api } from '../api.js'
import LendDialog from '../components/LendDialog.jsx'

const PAGE_SIZE = 24

export default function BooksPage({ onChange }) {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [available, setAvailable] = useState('')
  const [sort, setSort] = useState('popularity')
  const [offset, setOffset] = useState(0)
  const [page, setPage] = useState(null)
  const [error, setError] = useState('')
  const [lending, setLending] = useState(null)
  const [message, setMessage] = useState('')
  const [reload, setReload] = useState(0)

  // Wait until the user stops typing before searching.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query)
      setOffset(0)
    }, 300)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    let cancelled = false
    api
      .listBooks({ q: search, available, sort, limit: PAGE_SIZE, offset })
      .then((p) => {
        if (!cancelled) {
          setPage(p)
          setError('')
        }
      })
      .catch((e) => !cancelled && setError(e.message))
    return () => {
      cancelled = true
    }
  }, [search, available, sort, offset, reload])

  function lent(loan) {
    setLending(null)
    setMessage(`Lent “${loan.book.title}” to ${loan.member.name}, due ${new Date(loan.due_at).toLocaleDateString()}.`)
    setReload((n) => n + 1)
    onChange?.()
  }

  const total = page?.total ?? 0
  const from = total ? offset + 1 : 0
  const to = Math.min(offset + PAGE_SIZE, total)

  return (
    <section>
      <div className="toolbar">
        <input
          type="search"
          placeholder="Search by title or author…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          value={available}
          onChange={(e) => {
            setAvailable(e.target.value)
            setOffset(0)
          }}
        >
          <option value="">All books</option>
          <option value="true">Available</option>
          <option value="false">On loan</option>
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value)
            setOffset(0)
          }}
        >
          <option value="popularity">Most rated</option>
          <option value="rating">Highest rating</option>
          <option value="title">Title A–Z</option>
          <option value="authors">Author A–Z</option>
          <option value="year">Newest</option>
        </select>
      </div>

      {message && <p className="success banner">{message}</p>}
      {error && <p className="error banner">{error}</p>}

      {page && (
        <>
          <p className="muted">
            {total ? `${from.toLocaleString()}–${to.toLocaleString()} of ${total.toLocaleString()} books` : 'No books match.'}
          </p>
          <div className="book-grid">
            {page.items.map((book) => (
              <article key={book.id} className="book-card">
                {book.image_url && !book.image_url.includes('nophoto') ? (
                  <img src={book.image_url} alt="" loading="lazy" />
                ) : (
                  <div className="no-cover">{book.title.slice(0, 1)}</div>
                )}
                <div className="book-info">
                  <h3 title={book.title}>{book.title}</h3>
                  <p className="muted">{book.authors}</p>
                  <p className="meta">
                    {book.average_rating != null && <span>★ {book.average_rating.toFixed(2)}</span>}
                    {book.original_publication_year != null && <span>{book.original_publication_year}</span>}
                  </p>
                  <div className="book-actions">
                    {book.available ? (
                      <span className="badge good">Available</span>
                    ) : (
                      <span className="badge bad">On loan</span>
                    )}
                    <button className="btn small" disabled={!book.available} onClick={() => setLending(book)}>
                      Lend
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {total > PAGE_SIZE && (
            <div className="pager">
              <button className="btn" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>
                ← Previous
              </button>
              <span className="muted">
                Page {Math.floor(offset / PAGE_SIZE) + 1} of {Math.ceil(total / PAGE_SIZE)}
              </span>
              <button className="btn" disabled={to >= total} onClick={() => setOffset(offset + PAGE_SIZE)}>
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {lending && <LendDialog book={lending} onClose={() => setLending(null)} onLent={lent} />}
    </section>
  )
}

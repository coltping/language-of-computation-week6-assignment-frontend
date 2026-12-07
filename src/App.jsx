import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import BooksPage from './pages/BooksPage.jsx'
import MembersPage from './pages/MembersPage.jsx'
import LoansPage from './pages/LoansPage.jsx'

const TABS = [
  { id: 'books', label: 'Books', Page: BooksPage },
  { id: 'members', label: 'Members', Page: MembersPage },
  { id: 'loans', label: 'Loans', Page: LoansPage },
]

export default function App() {
  const [tab, setTab] = useState('books')
  const [stats, setStats] = useState(null)
  const [offline, setOffline] = useState(false)

  // Pages call this after they change something, so the counts stay right.
  const refreshStats = useCallback(() => {
    api
      .stats()
      .then((s) => {
        setStats(s)
        setOffline(false)
      })
      .catch(() => setOffline(true))
  }, [])

  useEffect(refreshStats, [refreshStats])

  const { Page } = TABS.find((t) => t.id === tab)

  return (
    <div className="app">
      <header className="topbar">
        <h1>📚 Library</h1>
        <nav>
          {TABS.map((t) => (
            <button
              key={t.id}
              className={t.id === tab ? 'tab active' : 'tab'}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
        {stats && (
          <div className="stats">
            <span>{stats.books.toLocaleString()} books</span>
            <span>{stats.members} members</span>
            <span>{stats.active_loans} on loan</span>
            {stats.overdue_loans > 0 && <span className="bad">{stats.overdue_loans} overdue</span>}
          </div>
        )}
      </header>

      {offline && (
        <p className="error banner">
          Cannot reach the backend at http://localhost:8000. Start it with{' '}
          <code>docker compose up --build -d</code> in the backend folder.
        </p>
      )}

      <main>
        <Page onChange={refreshStats} />
      </main>
    </div>
  )
}

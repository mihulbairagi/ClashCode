import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'

const DIFFICULTY_COLOR = {
  Easy: 'var(--success)',
  Medium: 'var(--warning)',
  Hard: 'var(--error)',
}

export default function Problems() {
  const [problems, setProblems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/problems')
      .then((res) => setProblems(res.data))
      .catch(() => setError('Could not load problems.'))
  }, [])

  return (
    <div className="container problems-page">
      <div className="page-header">
        <h1>Problems</h1>
        <p className="subtitle">Pick one. Clash with the judge.</p>
      </div>

      {error && <p className="error-text">{error}</p>}

      {!problems && !error && <p className="subtitle">Loading…</p>}

      {problems && problems.length === 0 && <p className="subtitle">No problems yet.</p>}

      {problems && problems.length > 0 && (
        <div className="card problems-table">
          <div className="row row-head">
            <span>Title</span>
            <span>Difficulty</span>
            <span>Tags</span>
            <span>Points</span>
          </div>
          {problems.map((p) => (
            <Link to={`/problems/${p.slug}`} key={p.slug} className="row">
              <span className="title">{p.title}</span>
              <span style={{ color: DIFFICULTY_COLOR[p.difficulty] || 'var(--text-muted)' }}>
                {p.difficulty}
              </span>
              <span className="tags">{p.tags?.join(', ')}</span>
              <span className="points">{p.ratingPoints}</span>
            </Link>
          ))}
        </div>
      )}

      <style>{`
        .problems-page {
          padding: 40px 24px;
        }
        .page-header {
          margin-bottom: 24px;
        }
        .page-header h1 {
          font-size: 28px;
        }
        .subtitle {
          color: var(--text-muted);
          font-size: 14px;
          margin: 6px 0 0;
        }
        .problems-table {
          overflow: hidden;
        }
        .row {
          display: grid;
          grid-template-columns: 2fr 1fr 2fr 0.6fr;
          padding: 14px 20px;
          border-bottom: 1px solid var(--border);
          font-size: 14px;
          align-items: center;
        }
        .row:last-child {
          border-bottom: none;
        }
        .row-head {
          color: var(--text-muted);
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        a.row:hover {
          background: var(--panel-raised);
        }
        .title {
          font-weight: 600;
        }
        .tags {
          color: var(--text-muted);
          font-family: var(--font-mono);
          font-size: 12px;
        }
        .points {
          font-family: var(--font-mono);
          color: var(--accent);
        }
      `}</style>
    </div>
  )
}

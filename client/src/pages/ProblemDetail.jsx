import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import { api } from '../api/client.js'
import { getSocket } from '../api/socket.js'
import VerdictPill from '../components/VerdictPill.jsx'

const MONACO_LANGUAGE = {
  python: 'python',
  cpp: 'cpp',
  javascript: 'javascript',
  java: 'java',
}

const STARTER_CODE = {
  python: '# your code here\n',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // your code here\n    return 0;\n}\n',
  javascript: '// your code here\n',
  java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // your code here\n    }\n}\n',
}

export default function ProblemDetail() {
  const { slug } = useParams()
  const [problem, setProblem] = useState(null)
  const [error, setError] = useState('')
  const [language, setLanguage] = useState('python')
  const [code, setCode] = useState(STARTER_CODE.python)
  const [submission, setSubmission] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const socketRef = useRef(null)

  useEffect(() => {
    setProblem(null)
    setSubmission(null)
    api
      .get(`/problems/${slug}`)
      .then((res) => setProblem(res.data))
      .catch(() => setError('Could not load this problem.'))
  }, [slug])

  useEffect(() => {
    const socket = getSocket()
    socketRef.current = socket
    socket.connect()

    function handleUpdate(payload) {
      setSubmission((prev) => {
        if (!prev || prev.submissionId !== payload.submissionId) return prev
        return { ...prev, ...payload }
      })
    }

    socket.on('submissionUpdate', handleUpdate)

    return () => {
      socket.off('submissionUpdate', handleUpdate)
    }
  }, [])

  function handleLanguageChange(newLang) {
    setLanguage(newLang)
    setCode(STARTER_CODE[newLang])
  }

  async function handleSubmit() {
    setSubmitting(true)
    setSubmission({ submissionId: null, status: 'Queued' })
    try {
      const { data } = await api.post('/submissions', {
        problemSlug: slug,
        language,
        code,
      })
      setSubmission({ submissionId: data.submissionId, status: data.status })
      socketRef.current.emit('joinSubmission', data.submissionId)
    } catch (err) {
      setSubmission(null)
      setError(err.response?.data?.error || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (error && !problem) {
    return (
      <div className="container">
        <p className="error-text">{error}</p>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="container">
        <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
      </div>
    )
  }

  return (
    <div className="problem-detail">
      <div className="panel-left card">
        <h1>{problem.title}</h1>
        <span className="difficulty">{problem.difficulty}</span>
        <p className="description">{problem.description}</p>

        {problem.sampleTestCases?.length > 0 && (
          <div className="samples">
            <h3>Sample Test Cases</h3>
            {problem.sampleTestCases.map((tc, i) => (
              <div key={i} className="sample">
                <div>
                  <span className="sample-label">Input</span>
                  <pre>{tc.input}</pre>
                </div>
                <div>
                  <span className="sample-label">Output</span>
                  <pre>{tc.expectedOutput}</pre>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel-right">
        <div className="editor-toolbar card">
          <select value={language} onChange={(e) => handleLanguageChange(e.target.value)}>
            {Object.keys(MONACO_LANGUAGE).map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <div className="toolbar-right">
            {submission && <VerdictPill status={submission.status} />}
            <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
          </div>
        </div>

        <div className="editor-wrap card">
          <Editor
            height="100%"
            language={MONACO_LANGUAGE[language]}
            value={code}
            onChange={(value) => setCode(value ?? '')}
            theme="vs-dark"
            options={{ fontSize: 14, minimap: { enabled: false }, fontFamily: 'JetBrains Mono' }}
          />
        </div>

        {error && <p className="error-text">{error}</p>}
      </div>

      <style>{`
        .problem-detail {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          padding: 24px;
          height: calc(100vh - 60px);
        }
        .panel-left {
          padding: 28px;
          overflow-y: auto;
        }
        .panel-left h1 {
          font-size: 24px;
        }
        .difficulty {
          display: inline-block;
          margin-top: 8px;
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--accent);
        }
        .description {
          white-space: pre-line;
          line-height: 1.6;
          color: var(--text);
          margin-top: 20px;
          font-size: 14px;
        }
        .samples h3 {
          font-size: 14px;
          margin-top: 28px;
          margin-bottom: 12px;
          color: var(--text-muted);
        }
        .sample {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 12px;
        }
        .sample-label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
        }
        .sample pre {
          background: var(--panel-raised);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 8px 10px;
          margin: 4px 0 0;
          font-size: 13px;
          overflow-x: auto;
        }
        .panel-right {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-height: 0;
        }
        .editor-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 16px;
        }
        .editor-toolbar select {
          background: var(--panel-raised);
          color: var(--text);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 8px 10px;
          font-family: var(--font-mono);
          font-size: 13px;
        }
        .toolbar-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .editor-wrap {
          flex: 1;
          overflow: hidden;
          padding: 4px;
        }

        @media (max-width: 900px) {
          .problem-detail {
            grid-template-columns: 1fr;
            height: auto;
          }
          .editor-wrap {
            height: 420px;
          }
        }
      `}</style>
    </div>
  )
}

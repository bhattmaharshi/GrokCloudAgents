import { useEffect, useMemo, useState } from 'react'
import type { Agent } from '../shared/types.ts'
import { createAgent, fetchAgents, fetchModels, stopAgent } from './api.ts'

function StatusBadge({ status }: { status: Agent['status'] }) {
  return <span className={`badge badge--${status}`}>{status}</span>
}

export default function App() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [models, setModels] = useState<string[]>([])
  const [name, setName] = useState('')
  const [task, setTask] = useState('')
  const [model, setModel] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([fetchAgents(), fetchModels()])
      .then(([agentList, modelList]) => {
        setAgents(agentList)
        setModels(modelList)
        setModel(modelList[0] ?? '')
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }, [])

  const running = useMemo(() => agents.filter((a) => a.status === 'running').length, [agents])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const agent = await createAgent({ name, task, model })
      setAgents((prev) => [agent, ...prev])
      setName('')
      setTask('')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStop(id: string) {
    try {
      const updated = await stopAgent(id)
      setAgents((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="hero__mark">◆</div>
        <div>
          <h1>Grok Cloud Agents</h1>
          <p>Launch and monitor autonomous coding agents in the cloud.</p>
        </div>
        <div className="hero__stats">
          <div>
            <strong>{agents.length}</strong>
            <span>total</span>
          </div>
          <div>
            <strong>{running}</strong>
            <span>running</span>
          </div>
        </div>
      </header>

      <main className="layout">
        <section className="card">
          <h2>Deploy an agent</h2>
          <form onSubmit={handleSubmit} className="form">
            <label>
              Name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="nightly-refactor"
                required
              />
            </label>
            <label>
              Task
              <textarea
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="Describe what the agent should do…"
                rows={3}
                required
              />
            </label>
            <label>
              Model
              <select value={model} onChange={(e) => setModel(e.target.value)}>
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" disabled={submitting}>
              {submitting ? 'Deploying…' : 'Deploy agent'}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
        </section>

        <section className="card">
          <h2>Agents</h2>
          {loading ? (
            <p className="muted">Loading agents…</p>
          ) : agents.length === 0 ? (
            <p className="muted">No agents yet. Deploy your first one.</p>
          ) : (
            <ul className="agents">
              {agents.map((agent) => (
                <li key={agent.id} className="agent">
                  <div className="agent__head">
                    <span className="agent__name">{agent.name}</span>
                    <StatusBadge status={agent.status} />
                  </div>
                  <p className="agent__task">{agent.task}</p>
                  <div className="agent__meta">
                    <span className="chip">{agent.model}</span>
                    {agent.status === 'running' && (
                      <button className="link" onClick={() => handleStop(agent.id)}>
                        Stop
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}

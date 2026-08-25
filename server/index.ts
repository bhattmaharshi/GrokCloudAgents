import { randomUUID } from 'node:crypto'
import cors from 'cors'
import express from 'express'
import type { Agent, AgentStatus, CreateAgentInput } from '../shared/types.ts'

const app = express()
app.use(cors())
app.use(express.json())

const MODELS = ['grok-code', 'grok-4', 'claude-opus', 'gpt-5'] as const

const agents = new Map<string, Agent>()

function seed(name: string, task: string, model: string, status: AgentStatus) {
  const id = randomUUID()
  agents.set(id, {
    id,
    name,
    task,
    model,
    status,
    createdAt: new Date().toISOString(),
  })
}

seed('nightly-refactor', 'Refactor auth module to use async handlers', 'grok-code', 'completed')
seed('dep-upgrader', 'Bump all minor dependencies and run the test suite', 'grok-4', 'running')

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() })
})

app.get('/api/models', (_req, res) => {
  res.json({ models: MODELS })
})

app.get('/api/agents', (_req, res) => {
  const list = [...agents.values()].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  )
  res.json({ agents: list })
})

app.post('/api/agents', (req, res) => {
  const body = req.body as Partial<CreateAgentInput>

  if (!isNonEmptyString(body.name) || !isNonEmptyString(body.task)) {
    res.status(400).json({ error: 'Both "name" and "task" are required.' })
    return
  }

  const model = isNonEmptyString(body.model) ? body.model : MODELS[0]
  if (!MODELS.includes(model as (typeof MODELS)[number])) {
    res.status(400).json({ error: `Unknown model "${model}".` })
    return
  }

  const id = randomUUID()
  const agent: Agent = {
    id,
    name: body.name.trim(),
    task: body.task.trim(),
    model,
    status: 'running',
    createdAt: new Date().toISOString(),
  }
  agents.set(id, agent)
  res.status(201).json({ agent })
})

app.post('/api/agents/:id/stop', (req, res) => {
  const agent = agents.get(req.params.id)
  if (!agent) {
    res.status(404).json({ error: 'Agent not found.' })
    return
  }
  agent.status = 'completed'
  res.json({ agent })
})

const PORT = Number(process.env.API_PORT ?? 5177)
app.listen(PORT, () => {
  console.log(`[grok-cloud-agents] API listening on http://localhost:${PORT}`)
})

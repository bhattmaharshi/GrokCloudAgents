import type { Agent, CreateAgentInput } from '../shared/types.ts'

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export async function fetchAgents(): Promise<Agent[]> {
  const data = await handle<{ agents: Agent[] }>(await fetch('/api/agents'))
  return data.agents
}

export async function fetchModels(): Promise<string[]> {
  const data = await handle<{ models: string[] }>(await fetch('/api/models'))
  return data.models
}

export async function createAgent(input: CreateAgentInput): Promise<Agent> {
  const data = await handle<{ agent: Agent }>(
    await fetch('/api/agents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
  )
  return data.agent
}

export async function stopAgent(id: string): Promise<Agent> {
  const data = await handle<{ agent: Agent }>(
    await fetch(`/api/agents/${id}/stop`, { method: 'POST' }),
  )
  return data.agent
}

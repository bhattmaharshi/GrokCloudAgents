export type AgentStatus = 'idle' | 'running' | 'completed' | 'failed'

export interface Agent {
  id: string
  name: string
  task: string
  model: string
  status: AgentStatus
  createdAt: string
}

export interface CreateAgentInput {
  name: string
  task: string
  model: string
}

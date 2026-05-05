// lib/api.ts
import { useUserStore } from './store/user'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

class APIClient {
  private getHeaders(): HeadersInit {
    const token = useUserStore.getState().token
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    }
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${BASE_URL}${path}`)
    if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
    const res = await fetch(url.toString(), { headers: this.getHeaders() })
    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`)
    return res.json()
  }

  async post<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`)
    return res.json()
  }

  async put<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`)
    return res.json()
  }

// Intelligence endpoints
  intel = {
    getHeatmap: (state?: string, days = 30) =>
      this.get('/api/v1/intel/heatmap', { ...(state ? { state } : {}), days: String(days) }),

    ragQuery: (query: string, lang = 'en', turbo = false) =>
      this.post('/api/v1/intel/rag', { query, lang, turbo }),

    getGraphNeighbors: (entityId: string, hops = 2) =>
      this.get('/api/v1/intel/graph/neighbors', { entity_id: entityId, hops: String(hops) }),

    predictRegion: (district: string, state: string, daysAhead = 30) =>
      this.get('/api/v1/intel/predict/region', { district, state, days_ahead: String(daysAhead) }),

    getAlerts: (severity?: string, region?: string, limit = 50) =>
      this.get('/api/v1/intel/alerts', {
        ...(severity ? { severity } : {}),
        ...(region ? { region } : {}),
        limit: String(limit)
      }),

    getTimeline: (region?: string, startDate?: string, endDate?: string) =>
      this.get('/api/v1/intel/timeline', {
        ...(region ? { region } : {}),
        ...(startDate ? { start_date: startDate } : {}),
        ...(endDate ? { end_date: endDate } : {}),
      }),

    runWhatIf: (scenario: Record<string, unknown>) =>
      this.post('/api/v1/intel/whatif', scenario),
  }

// Governance endpoints
governance = {
  getComplaints: (status?: string, priority?: number) =>
    this.get('/api/v1/governance/complaints', {
      ...(status ? { status } : {}),
      ...(priority ? { priority: String(priority) } : {})
    }),
  submitComplaint: (complaint: Record<string, unknown>) =>
    this.post('/api/v1/governance/complaints', complaint),
  updateComplaint: (id: string, update: Record<string, unknown>) =>
    this.put(`/api/v1/governance/complaints/${id}`, update),
  getSchemes: (state?: string) =>
    this.get('/api/v1/governance/schemes', { ...(state ? { state } : {}) }),
    getSentiment: (region?: string, topic?: string) =>
      this.get('/api/v1/governance/sentiment', {
        ...(region ? { region } : {}),
        ...(topic ? { topic } : {})
      }),
  getWorkers: (area?: string) =>
    this.get('/api/v1/governance/workers', { ...(area ? { area } : {}) }),
}

// Auth
auth = {
  login: (email: string, password: string) =>
    this.post<{ access_token: string; refresh_token: string; user: unknown }>(
      '/api/v1/auth/login', { email, password }
    ),
  refresh: (refreshToken: string) =>
    this.post('/api/v1/auth/refresh', { refresh_token: refreshToken }),
}

// Quantum
  quantum = {
    analyze: (region: string, mode: 'kernel_svm' | 'grover', features: Record<string, number>) =>
      this.post('/api/v1/quantum/analyze', { region, mode, features }),
  }
}

export const api = new APIClient()
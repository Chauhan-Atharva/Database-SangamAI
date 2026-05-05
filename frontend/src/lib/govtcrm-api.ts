import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

interface LoginRequest {
  email: string
  password: string
}

interface TokenResponse {
  access_token: string
  refresh_token: string
  user: {
    id: string
    email: string
    name: string
    tier: number
  }
}

export const govtCRMApi = {
  login: async (credentials: LoginRequest): Promise<TokenResponse> => {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials)
    return response.data
  },

  getComplaints: async (token: string) => {
    const response = await axios.get(`${API_BASE_URL}/governance/complaints`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },

  getSchemes: async (token: string) => {
    const response = await axios.get(`${API_BASE_URL}/governance/schemes`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },

  getAlerts: async (token: string) => {
    const response = await axios.get(`${API_BASE_URL}/intel/alerts`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },

  getHeatmap: async (token: string, state?: string) => {
    const response = await axios.get(`${API_BASE_URL}/intel/heatmap`, {
      params: { state },
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },

  getGraphNeighbors: async (token: string, entityId: string, hops: number = 2) => {
    const response = await axios.get(`${API_BASE_URL}/intel/graph/neighbors`, {
      params: { entity_id: entityId, hops },
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },

  predictRegion: async (token: string, district: string, state: string) => {
    const response = await axios.get(`${API_BASE_URL}/intel/predict/region`, {
      params: { district, state, days_ahead: 30 },
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },

  ragQuery: async (token: string, query: string, lang: string = 'en') => {
    const response = await axios.post(`${API_BASE_URL}/intel/rag`, {
      query,
      lang,
      turbo: false,
    }, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },
}

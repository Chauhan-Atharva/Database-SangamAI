import { create } from 'zustand'

export interface GovtUser {
  id: string
  email: string
  name: string
  tier: number
  role?: string
  department?: string
}

export interface GovtCRMState {
  user: GovtUser | null
  token: string | null
  isAuthenticated: boolean
  selectedEntity: string | null
  setUser: (user: GovtUser | null) => void
  setToken: (token: string | null) => void
  setAuthenticated: (auth: boolean) => void
  setSelectedEntity: (entity: string | null) => void
  logout: () => void
}

export const useGovtCRMStore = create<GovtCRMState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  selectedEntity: null,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setAuthenticated: (auth) => set({ isAuthenticated: auth }),
  setSelectedEntity: (entity) => set({ selectedEntity: entity }),
  logout: () => set({ user: null, token: null, isAuthenticated: false, selectedEntity: null }),
}))

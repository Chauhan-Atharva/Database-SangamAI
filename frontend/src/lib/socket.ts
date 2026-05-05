// src/lib/socket.ts
import { io, Socket } from 'socket.io-client'
import { useIntelligenceStore, Alert } from './store/intelligence'

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:8000'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io(WS_URL, {
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,
    })

    socket.on('connect', () => {
      console.log('✅ BharatSangam AI: Socket.IO connected')
    })

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected — will reconnect')
    })

    // Real-time alert events
    socket.on('alert:new', (alert: Alert) => {
      useIntelligenceStore.getState().addAlert(alert)
    })

    // Graph update events
    socket.on('graph:update', (update: unknown) => {
      console.log('Graph updated:', update)
      // Optionally trigger graph re-fetch
    })

    // Sentiment update events
    socket.on('sentiment:update', (data: unknown) => {
      console.log('Sentiment update:', data)
    })
  }
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

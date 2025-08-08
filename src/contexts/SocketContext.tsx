import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'
import { ConnectionStatus } from '../types'

interface SocketContextType {
  socket: Socket | null
  connectionStatus: ConnectionStatus
  emit: (event: string, data?: any) => void
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

interface SocketProviderProps {
  children: ReactNode
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isConnected: false,
    reconnecting: false
  })
  
  const { user, isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('[SOCKET] Connecting as guest user:', user.username)
      
      const serverUrl = window.location.origin
      const newSocket = io(serverUrl, {
        auth: {
          username: user.username,
          sessionId: user.sessionId,
          isGuest: true
        },
        transports: ['websocket', 'polling']
      })

      // Connection event handlers
      newSocket.on('connect', () => {
        console.log('[SOCKET] Connected with ID:', newSocket.id)
        setConnectionStatus({
          isConnected: true,
          reconnecting: false,
          lastConnected: new Date().toISOString()
        })
      })

      newSocket.on('disconnect', (reason) => {
        console.log('[SOCKET] Disconnected:', reason)
        setConnectionStatus(prev => ({
          ...prev,
          isConnected: false
        }))
      })

      newSocket.on('connect_error', (error) => {
        console.error('[SOCKET] Connection error:', error)
        setConnectionStatus(prev => ({
          ...prev,
          isConnected: false,
          reconnecting: true
        }))
      })

      newSocket.on('reconnect_attempt', () => {
        console.log('[SOCKET] Attempting to reconnect...')
        setConnectionStatus(prev => ({
          ...prev,
          reconnecting: true
        }))
      })

      newSocket.on('reconnect', () => {
        console.log('[SOCKET] Reconnected successfully')
        setConnectionStatus({
          isConnected: true,
          reconnecting: false,
          lastConnected: new Date().toISOString()
        })
      })

      // Guest-specific events
      newSocket.on('guest_session_expired', () => {
        console.log('[SOCKET] Guest session expired')
        // Handle session expiry
      })

      newSocket.on('guest_limitations', (limitations) => {
        console.log('[SOCKET] Guest limitations received:', limitations)
      })

      setSocket(newSocket)

      return () => {
        console.log('[SOCKET] Cleaning up socket connection')
        newSocket.disconnect()
        setSocket(null)
        setConnectionStatus({
          isConnected: false,
          reconnecting: false
        })
      }
    } else {
      // Clean up socket when not authenticated
      if (socket) {
        socket.disconnect()
        setSocket(null)
        setConnectionStatus({
          isConnected: false,
          reconnecting: false
        })
      }
    }
  }, [isAuthenticated, user])

  const emit = (event: string, data?: any) => {
    if (socket && connectionStatus.isConnected) {
      console.log(`[SOCKET] Emitting ${event}:`, data)
      socket.emit(event, data)
    } else {
      console.warn(`[SOCKET] Cannot emit ${event}: socket not connected`)
    }
  }

  const value: SocketContextType = {
    socket,
    connectionStatus,
    emit
  }

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  )
}
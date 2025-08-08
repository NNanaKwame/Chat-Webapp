import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useSocket } from './SocketContext'
import { useAuth } from './AuthContext'

export interface OnlineUser {
  username: string
  status: string
  isGuest: boolean
  isPaired: boolean
}

export interface PairingRequest {
  requestId: string
  requesterUsername: string
  message: string
  pairingCode?: string
  expiresAt: string
}

interface PairingContextType {
  onlineUsers: OnlineUser[]
  pendingRequests: PairingRequest[]
  activePairingRequest: PairingRequest | null
  
  sendPairingRequest: (targetUsername: string, message?: string) => Promise<void>
  respondToPairingRequest: (requestId: string, approved: boolean, message?: string) => Promise<void>
  refreshOnlineUsers: () => Promise<void>
  dismissPairingRequest: () => void
  
  isLoading: boolean
  error: string | null
}

const PairingContext = createContext<PairingContextType | undefined>(undefined)

export const usePairing = () => {
  const context = useContext(PairingContext)
  if (context === undefined) {
    throw new Error('usePairing must be used within a PairingProvider')
  }
  return context
}

interface PairingProviderProps {
  children: ReactNode
}

export const PairingProvider: React.FC<PairingProviderProps> = ({ children }) => {
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])
  const [pendingRequests, setPendingRequests] = useState<PairingRequest[]>([])
  const [activePairingRequest, setActivePairingRequest] = useState<PairingRequest | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const { socket } = useSocket()
  const { user, isAuthenticated } = useAuth()

  // Load online users when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      refreshOnlineUsers()
    }
  }, [isAuthenticated, user])

  // Socket event handlers for pairing
  useEffect(() => {
    if (!socket || !user) return

    const handlePairingRequest = (request: PairingRequest) => {
      console.log('[PAIRING] Received pairing request:', request)
      setActivePairingRequest(request)
      setPendingRequests(prev => [...prev, request])
    }

    const handlePairingApproved = (data: { requestId: string, approverUsername: string, message?: string }) => {
      console.log('[PAIRING] Pairing approved:', data)
      setPendingRequests(prev => prev.filter(req => req.requestId !== data.requestId))
      setActivePairingRequest(prev => prev && prev.requestId === data.requestId ? null : prev)
      // Refresh online users to update pairing status
      refreshOnlineUsers()
    }

    const handlePairingRejected = (data: { requestId: string, rejectorUsername: string, message?: string }) => {
      console.log('[PAIRING] Pairing rejected:', data)
      setPendingRequests(prev => prev.filter(req => req.requestId !== data.requestId))
      setActivePairingRequest(prev => prev && prev.requestId === data.requestId ? null : prev)
    }

    const handleUserList = (users: OnlineUser[]) => {
      console.log('[PAIRING] User list updated:', users)
      setOnlineUsers(users.filter(u => u.username !== user.username))
    }

    // Register event listeners
    socket.on('pairing_request', handlePairingRequest)
    socket.on('pairing_approved', handlePairingApproved)
    socket.on('pairing_rejected', handlePairingRejected)
    socket.on('user_list', handleUserList)

    return () => {
      socket.off('pairing_request', handlePairingRequest)
      socket.off('pairing_approved', handlePairingApproved)
      socket.off('pairing_rejected', handlePairingRejected)
      socket.off('user_list', handleUserList)
    }
  }, [socket, user])

  const refreshOnlineUsers = async () => {
    if (!user) return
    
    setIsLoading(true)
    setError(null)
    
    try {
      const token = localStorage.getItem('session_token')
      const response = await fetch('/api/nearby-users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setOnlineUsers(data.users)
      } else {
        throw new Error('Failed to load online users')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load online users'
      setError(errorMessage)
      console.error('Error loading online users:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const sendPairingRequest = async (targetUsername: string, message = "Would like to connect") => {
    if (!user) return
    
    setIsLoading(true)
    setError(null)
    
    try {
      const token = localStorage.getItem('session_token')
      const response = await fetch('/api/pairing-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          targetUsername,
          message
        })
      })
      
      const data = await response.json()
      if (!data.success) {
        throw new Error(data.error || 'Failed to send pairing request')
      }
      
      // Refresh online users to update status
      await refreshOnlineUsers()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send pairing request'
      setError(errorMessage)
      console.error('Error sending pairing request:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const respondToPairingRequest = async (requestId: string, approved: boolean, message?: string) => {
    if (!user) return
    
    setIsLoading(true)
    setError(null)
    
    try {
      const token = localStorage.getItem('session_token')
      const response = await fetch('/api/pairing-response', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          requestId,
          approved,
          message
        })
      })
      
      const data = await response.json()
      if (!data.success) {
        throw new Error('Failed to respond to pairing request')
      }
      
      // Remove from pending requests and clear active request if it matches
      setPendingRequests(prev => prev.filter(req => req.requestId !== requestId))
      setActivePairingRequest(prev => prev && prev.requestId === requestId ? null : prev)
      
      // Refresh online users to update status
      if (approved) {
        await refreshOnlineUsers()
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to respond to pairing request'
      setError(errorMessage)
      console.error('Error responding to pairing request:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const dismissPairingRequest = () => {
    setActivePairingRequest(null)
  }

  const value: PairingContextType = {
    onlineUsers,
    pendingRequests,
    activePairingRequest,
    sendPairingRequest,
    respondToPairingRequest,
    refreshOnlineUsers,
    dismissPairingRequest,
    isLoading,
    error
  }

  return (
    <PairingContext.Provider value={value}>
      {children}
    </PairingContext.Provider>
  )
}
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { GuestUser, GuestLimitations, GuestAuthResponse } from '../types'

interface AuthContextType {
  user: GuestUser | null
  limitations: GuestLimitations | null
  isAuthenticated: boolean
  isLoading: boolean
  loginAsGuest: (displayName?: string) => Promise<void>
  logout: () => void
  error: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<GuestUser | null>(null)
  const [limitations, setLimitations] = useState<GuestLimitations | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const generateGuestUsername = (): string => {
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    return `Guest_${randomNum}`
  }

  const loginAsGuest = async (displayName?: string): Promise<void> => {
    setIsLoading(true)
    setError(null)
    
    try {
      // Generate guest username - use custom name if provided, otherwise auto-generate
      let guestUsername: string
      if (displayName?.trim()) {
        const customName = displayName.trim()
        // Add Guest_ prefix if not already present
        guestUsername = customName.startsWith('Guest_') ? customName : `Guest_${customName}`
      } else {
        guestUsername = generateGuestUsername()
      }
      
      const sessionId = crypto.randomUUID()
      
      // Call backend to create guest session
      const response = await fetch('/api/guest-auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: guestUsername,
          displayName: displayName || `Guest User`,
          sessionId
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data: GuestAuthResponse = await response.json()

      if (data.success && data.guestUser && data.sessionToken) {
        const guestUser: GuestUser = {
          ...data.guestUser,
          isGuest: true,
        }
        
        // Store session data
        localStorage.setItem('guest_user', JSON.stringify(guestUser))
        localStorage.setItem('session_token', data.sessionToken)
        localStorage.setItem('session_start', new Date().toISOString())
        
        setUser(guestUser)
        setLimitations(data.limitations || {
          maxFileUploadSize: 10 * 1024 * 1024, // 10MB
          canCreateGroups: false,
          sessionDuration: 24 * 60 * 60 * 1000, // 24 hours
          canAddContacts: false,
          messageHistoryRetention: 24 * 60 * 60 * 1000 // 1 day
        })
      } else {
        throw new Error(data.error || 'Failed to create guest session')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to login as guest'
      setError(errorMessage)
      console.error('Guest login error:', err)
      throw err // Re-throw the error so the component knows the login failed
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    // Perform async cleanup in background without blocking UI
    const performCleanup = async () => {
      try {
        // Call backend to cleanup guest session and paired connections
        const token = localStorage.getItem('session_token')
        if (token && user) {
          await fetch('/api/guest-logout', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }).catch(err => console.warn('Failed to notify backend of logout:', err))
        }
      } catch (error) {
        console.warn('Error during logout cleanup:', error)
      }
    }
    
    // Immediately clear frontend state and localStorage
    localStorage.removeItem('guest_user')
    localStorage.removeItem('session_token')
    localStorage.removeItem('session_start')
    localStorage.removeItem('chat_messages')
    localStorage.removeItem('chat_list')
    localStorage.removeItem('group_list')
    localStorage.removeItem('group_messages')
    localStorage.removeItem('unread_counts')
    localStorage.removeItem('pairing_requests')
    localStorage.removeItem('paired_connections')
    localStorage.removeItem('online_users')
    
    // Clear all localStorage keys that might contain guest data
    const keysToRemove = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && (key.startsWith('guest_') || key.startsWith('chat_') || key.startsWith('pair_'))) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key))
    
    setUser(null)
    setLimitations(null)
    setError(null)
    
    // Perform backend cleanup asynchronously
    performCleanup()
  }

  const checkSessionValidity = (): boolean => {
    const sessionStart = localStorage.getItem('session_start')
    const storedUser = localStorage.getItem('guest_user')
    const sessionToken = localStorage.getItem('session_token')
    
    if (!sessionStart || !storedUser || !sessionToken) {
      return false
    }
    
    const startTime = new Date(sessionStart)
    const now = new Date()
    const sessionDuration = limitations?.sessionDuration || 24 * 60 * 60 * 1000 // 24 hours
    
    return (now.getTime() - startTime.getTime()) < sessionDuration
  }

  // Check for existing session on mount
  useEffect(() => {
    const restoreSession = () => {
      try {
        if (checkSessionValidity()) {
          const storedUser = localStorage.getItem('guest_user')
          if (storedUser) {
            const guestUser: GuestUser = JSON.parse(storedUser)
            setUser(guestUser)
            setLimitations({
              maxFileUploadSize: 10 * 1024 * 1024,
              canCreateGroups: false,
              sessionDuration: 24 * 60 * 60 * 1000,
              canAddContacts: false,
              messageHistoryRetention: 24 * 60 * 60 * 1000
            })
          }
        } else {
          // Session expired, clean up
          logout()
        }
      } catch (err) {
        console.error('Error restoring session:', err)
        logout()
      } finally {
        setIsLoading(false)
      }
    }

    restoreSession()
  }, [])

  // Auto-logout when session expires
  useEffect(() => {
    if (user && limitations) {
      const sessionStart = localStorage.getItem('session_start')
      if (sessionStart) {
        const startTime = new Date(sessionStart).getTime()
        const expiryTime = startTime + limitations.sessionDuration
        const currentTime = Date.now()
        const timeUntilExpiry = expiryTime - currentTime
        
        if (timeUntilExpiry > 0) {
          const timeoutId = setTimeout(() => {
            setError('Session expired. Please start a new guest session.')
            logout()
          }, timeUntilExpiry)
          
          return () => clearTimeout(timeoutId)
        }
      }
    }
  }, [user, limitations])

  const value: AuthContextType = {
    user,
    limitations,
    isAuthenticated: !!user,
    isLoading,
    loginAsGuest,
    logout,
    error
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
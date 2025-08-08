import React, { ReactNode } from 'react'
import { useAuth } from '../contexts/AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="unauthorized-container">
        <h2>Session Required</h2>
        <p>Please start a guest session to access UniConnect.</p>
        <a href="/" className="btn-primary">Go to Home</a>
      </div>
    )
  }

  return <>{children}</>
}

export default ProtectedRoute
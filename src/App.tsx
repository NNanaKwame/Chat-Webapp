import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { SocketProvider } from './contexts/SocketContext'
import { ChatProvider } from './contexts/ChatContext'
import ProtectedRoute from './components/ProtectedRoute'
import GuestLanding from './pages/GuestLanding'
import ChatInterface from './pages/ChatInterface'
import CallInterface from './pages/CallInterface'
import './styles/App.css'

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <ChatProvider>
            <div className="app">
            <Routes>
              <Route path="/" element={<GuestLanding />} />
              <Route 
                path="/chat" 
                element={
                  <ProtectedRoute>
                    <ChatInterface />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/call/:username?" 
                element={
                  <ProtectedRoute>
                    <CallInterface />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </div>
        </ChatProvider>
      </SocketProvider>
    </AuthProvider>
  )
}

export default App
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, Users, Upload, Clock, Shield, Zap, Phone, Video } from 'react-feather'
import { useAuth } from '../contexts/AuthContext'

const GuestLanding: React.FC = () => {
  const [displayName, setDisplayName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { user, loginAsGuest, error, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/chat')
    }
  }, [isAuthenticated, navigate])

  const handleGuestLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      await loginAsGuest(displayName || undefined)
      // If we reach this point, login was successful
      navigate('/chat')
    } catch (err) {
      console.error('Guest login failed:', err)
      // Error is already set in the auth context, no need to navigate
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="guest-landing">
      <div className="landing-container">
        <div className="hero-section">
          <h1 className="app-title">UniConnect Web</h1>
          <p className="app-subtitle">
            Real-time chat, voice & video calls - No account required
          </p>
        </div>

        <div className="guest-login-section">
          <div className="login-card">
            <h2>Start Guest Session</h2>
            <p className="guest-info">
              Join conversations instantly as a guest user. Your session will last 24 hours.
            </p>

            <form onSubmit={handleGuestLogin} className="guest-form">
              <div className="input-group">
                <label htmlFor="displayName">Display Name (Optional)</label>
                <input
                  type="text"
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your name (Guest_ will be added automatically)"
                  maxLength={30}
                  disabled={isLoading}
                />
                <small className="input-help">
                  Leave empty to use an auto-generated guest name (e.g. Guest_1234)
                </small>
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                className="guest-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Starting Session...' : 'Start Guest Session'}
              </button>
            </form>

            <div className="guest-limitations">
              <h3>Guest Session Features:</h3>
              <ul>
                <li>Real-time messaging with other users</li>
                <li>Voice and video calling</li>
                <li>File sharing (up to 10MB)</li>
                <li>Join existing group conversations</li>
                <li>24-hour session duration</li>
              </ul>
              
              <h3>Limitations:</h3>
              <ul>
                <li>Cannot create new groups</li>
                <li>No persistent message history</li>
                <li>Cannot add permanent contacts</li>
                <li>Session expires after 24 hours</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="features-section">
          <h2>Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <MessageCircle size={32} strokeWidth={1.5} />
              </div>
              <h3>Instant Messaging</h3>
              <p>Send text messages, files, and media in real-time</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <Phone size={32} strokeWidth={1.5} />
              </div>
              <h3>Voice Calls</h3>
              <p>Crystal clear voice calls with other users</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <Video size={32} strokeWidth={1.5} />
              </div>
              <h3>Video Calls</h3>
              <p>Face-to-face video conversations</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <Users size={32} strokeWidth={1.5} />
              </div>
              <h3>Group Chats</h3>
              <p>Join group conversations and collaborate</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <Shield size={32} strokeWidth={1.5} />
              </div>
              <h3>Secure</h3>
              <p>Encrypted connections for all communications</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <Zap size={32} strokeWidth={1.5} />
              </div>
              <h3>No Download</h3>
              <p>Works directly in your browser</p>
            </div>
          </div>
        </div>

        <footer className="landing-footer">
          <p>&copy; 2025 UniConnect. Guest sessions are temporary and data is not permanently stored.</p>
        </footer>
      </div>

      <style>{`
        .guest-landing {
          min-height: 100vh;
          background: #fafbfc;
          color: #1a1a1a;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        }

        .landing-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 80px 20px;
        }

        .hero-section {
          text-align: center;
          margin-bottom: 100px;
        }

        .app-title {
          font-size: 3.5rem;
          font-weight: 300;
          margin-bottom: 24px;
          color: #1a1a1a;
          letter-spacing: -0.02em;
        }

        .app-subtitle {
          font-size: 1.25rem;
          font-weight: 400;
          color: #6b7280;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }

        .guest-login-section {
          display: flex;
          justify-content: center;
          margin-bottom: 100px;
        }

        .login-card {
          background: white;
          color: #1a1a1a;
          padding: 48px;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
          max-width: 480px;
          width: 100%;
        }

        .login-card h2 {
          color: #1a1a1a;
          margin-bottom: 8px;
          font-size: 1.75rem;
          font-weight: 500;
        }

        .guest-info {
          color: #6b7280;
          margin-bottom: 32px;
          font-size: 1rem;
          line-height: 1.5;
        }

        .guest-form {
          margin-bottom: 32px;
        }

        .input-group {
          margin-bottom: 24px;
          text-align: left;
        }

        .input-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 500;
          color: #374151;
          font-size: 0.875rem;
        }

        .input-group input {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 1rem;
          transition: all 0.2s ease;
          background: white;
          box-sizing: border-box;
        }

        .input-group input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .input-help {
          display: block;
          color: #6b7280;
          font-size: 0.875rem;
          margin-top: 6px;
        }

        .error-message {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #dc2626;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-size: 0.875rem;
        }

        .guest-btn {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 12px 24px;
          font-size: 1rem;
          border-radius: 8px;
          cursor: pointer;
          width: 100%;
          font-weight: 500;
          transition: background-color 0.2s ease;
        }

        .guest-btn:hover {
          background: #2563eb;
        }

        .guest-btn:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .guest-limitations {
          background: #f9fafb;
          padding: 24px;
          border-radius: 8px;
          text-align: left;
          border: 1px solid #e5e7eb;
        }

        .guest-limitations h3 {
          color: #374151;
          margin-bottom: 12px;
          font-size: 1rem;
          font-weight: 500;
        }

        .guest-limitations ul {
          margin: 0 0 20px 0;
          padding-left: 20px;
        }

        .guest-limitations li {
          margin-bottom: 6px;
          color: #6b7280;
          font-size: 0.875rem;
          line-height: 1.4;
        }

        .features-section {
          text-align: center;
          margin-bottom: 80px;
        }

        .features-section h2 {
          font-size: 2rem;
          font-weight: 500;
          margin-bottom: 48px;
          color: #1a1a1a;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 32px;
          margin-top: 48px;
        }

        .feature-card {
          background: white;
          padding: 32px 24px;
          border-radius: 12px;
          border: 1px solid #e5e7eb;
          text-align: center;
          transition: all 0.2s ease;
        }

        .feature-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transform: translateY(-2px);
        }

        .feature-icon {
          color: #3b82f6;
          margin-bottom: 20px;
          display: flex;
          justify-content: center;
        }

        .feature-card h3 {
          font-size: 1.125rem;
          font-weight: 500;
          margin-bottom: 12px;
          color: #1a1a1a;
        }

        .feature-card p {
          color: #6b7280;
          line-height: 1.5;
          font-size: 0.875rem;
        }

        .landing-footer {
          text-align: center;
          color: #6b7280;
          padding: 40px 0;
          border-top: 1px solid #e5e7eb;
          font-size: 0.875rem;
        }

        @media (max-width: 768px) {
          .app-title {
            font-size: 2.5rem;
          }
          
          .app-subtitle {
            font-size: 1.125rem;
          }
          
          .features-grid {
            grid-template-columns: 1fr;
          }
          
          .login-card {
            padding: 32px 24px;
            margin: 0 16px;
          }
          
          .landing-container {
            padding: 60px 16px;
          }
        }

        @media (max-width: 480px) {
          .landing-container {
            padding: 40px 16px;
          }
          
          .app-title {
            font-size: 2rem;
          }
          
          .login-card {
            padding: 24px 20px;
          }
          
          .feature-card {
            padding: 24px 20px;
          }
        }
      `}</style>
    </div>
  )
}

export default GuestLanding
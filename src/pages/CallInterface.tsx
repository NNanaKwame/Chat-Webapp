import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Mic, MicOff, Video, VideoOff, PhoneOff, Volume2 } from 'react-feather'
import { useAuth } from '../contexts/AuthContext'

const CallInterface: React.FC = () => {
  const { username } = useParams<{ username?: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleEndCall = () => {
    navigate('/chat')
  }

  return (
    <div className="call-interface">
      <div className="call-container">
        <div className="call-header">
          <h2>Video Call</h2>
          <span className="call-status">Connecting...</span>
        </div>

        <div className="call-content">
          <div className="video-container">
            <div className="remote-video">
              <div className="video-placeholder">
                <div className="avatar-large">
                  {username ? username.charAt(0).toUpperCase() : '?'}
                </div>
                <p>{username || 'Unknown User'}</p>
                <small>Connecting...</small>
              </div>
            </div>

            <div className="local-video">
              <div className="video-placeholder small">
                <div className="avatar-small">
                  {user?.username.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          </div>

          <div className="call-controls">
            <button className="control-btn mute-btn" title="Mute/Unmute">
              <Mic size={20} />
            </button>
            <button className="control-btn video-btn" title="Camera On/Off">
              <Video size={20} />
            </button>
            <button className="control-btn end-call-btn" onClick={handleEndCall} title="End Call">
              <PhoneOff size={20} />
            </button>
            <button className="control-btn speaker-btn" title="Speaker On/Off">
              <Volume2 size={20} />
            </button>
          </div>
        </div>

        <div className="call-info">
          <p>This is a placeholder for the WebRTC call interface.</p>
          <p>Full video calling functionality would require:</p>
          <ul>
            <li>WebRTC peer connection setup</li>
            <li>Media stream handling</li>
            <li>Signaling server integration</li>
            <li>Camera and microphone access</li>
          </ul>
        </div>
      </div>

      <style>{`
        .call-interface {
          height: 100vh;
          background: #fafbfc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #1a1a1a;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        }

        .call-container {
          max-width: 800px;
          width: 100%;
          padding: 40px 20px;
          text-align: center;
        }

        .call-header {
          margin-bottom: 40px;
        }

        .call-header h2 {
          font-size: 1.75rem;
          font-weight: 500;
          margin-bottom: 12px;
          color: #1a1a1a;
        }

        .call-status {
          color: #059669;
          font-weight: 500;
          font-size: 0.875rem;
        }

        .call-content {
          margin-bottom: 60px;
        }

        .video-container {
          position: relative;
          background: #000;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 40px;
          height: 400px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e5e7eb;
        }

        .remote-video {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
        }

        .local-video {
          position: absolute;
          top: 20px;
          right: 20px;
          width: 150px;
          height: 100px;
          background: #374151;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #e5e7eb;
        }

        .video-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .avatar-large {
          width: 80px;
          height: 80px;
          background: #3b82f6;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          font-weight: 500;
          margin-bottom: 16px;
          color: white;
        }

        .avatar-small {
          width: 40px;
          height: 40px;
          background: #3b82f6;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          font-weight: 500;
          color: white;
        }

        .video-placeholder p {
          color: white;
          font-size: 1.125rem;
          font-weight: 500;
          margin-bottom: 8px;
        }

        .video-placeholder small {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.875rem;
        }

        .call-controls {
          display: flex;
          justify-content: center;
          gap: 24px;
        }

        .control-btn {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          border: 1px solid #e5e7eb;
          cursor: pointer;
          transition: all 0.2s ease;
          background: white;
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .control-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          border-color: #d1d5db;
        }

        .mute-btn:hover {
          background: #fef3c7;
          border-color: #f59e0b;
          color: #d97706;
        }

        .video-btn:hover {
          background: #dbeafe;
          border-color: #3b82f6;
          color: #2563eb;
        }

        .speaker-btn:hover {
          background: #f3e8ff;
          border-color: #8b5cf6;
          color: #7c3aed;
        }

        .end-call-btn {
          background: #ef4444;
          border-color: #ef4444;
          color: white;
        }

        .end-call-btn:hover {
          background: #dc2626;
          border-color: #dc2626;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.25);
        }

        .call-info {
          background: white;
          border: 1px solid #e5e7eb;
          padding: 24px;
          border-radius: 12px;
          text-align: left;
          color: #374151;
        }

        .call-info p {
          margin-bottom: 12px;
          font-size: 0.875rem;
          line-height: 1.5;
        }

        .call-info ul {
          margin: 16px 0 0 0;
          padding-left: 20px;
        }

        .call-info li {
          margin-bottom: 8px;
          font-size: 0.875rem;
          line-height: 1.4;
        }

        @media (max-width: 768px) {
          .call-container {
            padding: 24px 16px;
          }

          .video-container {
            height: 300px;
            margin-bottom: 32px;
          }

          .local-video {
            width: 120px;
            height: 80px;
            top: 16px;
            right: 16px;
          }

          .control-btn {
            width: 50px;
            height: 50px;
          }

          .call-controls {
            gap: 16px;
          }

          .call-header h2 {
            font-size: 1.5rem;
          }

          .avatar-large {
            width: 64px;
            height: 64px;
            font-size: 1.5rem;
          }
        }

        @media (max-width: 480px) {
          .call-container {
            padding: 20px 12px;
          }

          .video-container {
            height: 240px;
          }

          .local-video {
            width: 100px;
            height: 70px;
            top: 12px;
            right: 12px;
          }

          .control-btn {
            width: 44px;
            height: 44px;
          }

          .call-controls {
            gap: 12px;
          }
        }
      `}</style>
    </div>
  )
}

export default CallInterface
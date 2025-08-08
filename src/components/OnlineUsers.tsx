import React, { useState } from 'react'
import { Users, UserPlus, UserCheck, RefreshCw } from 'react-feather'
import { usePairing, OnlineUser } from '../contexts/PairingContext'

const OnlineUsers: React.FC = () => {
  const { onlineUsers, sendPairingRequest, refreshOnlineUsers, isLoading, error } = usePairing()
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const [pairingMessage, setPairingMessage] = useState('')

  const handleSendPairingRequest = async () => {
    if (!selectedUser) return
    
    try {
      await sendPairingRequest(selectedUser, pairingMessage || undefined)
      setSelectedUser(null)
      setPairingMessage('')
    } catch (error) {
      console.error('Failed to send pairing request:', error)
    }
  }

  const getUserStatusIcon = (user: OnlineUser) => {
    if (user.isPaired) {
      return <UserCheck size={16} className="text-success" />
    }
    return <Users size={16} className="text-gray-500" />
  }

  const getUserStatusText = (user: OnlineUser) => {
    if (user.isPaired) return 'Paired'
    return user.status
  }

  return (
    <div className="online-users">
      <div className="online-users-header">
        <div className="header-title">
          <Users size={18} />
          <h3>Online Users ({onlineUsers.length})</h3>
        </div>
        <button
          onClick={refreshOnlineUsers}
          disabled={isLoading}
          className="btn-icon"
          title="Refresh online users"
        >
          <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="users-list">
        {onlineUsers.length === 0 ? (
          <div className="empty-state">
            <p>No other users online</p>
            <button onClick={refreshOnlineUsers} className="btn-secondary">
              Refresh
            </button>
          </div>
        ) : (
          onlineUsers.map((user) => (
            <div
              key={user.username}
              className={`user-item ${selectedUser === user.username ? 'selected' : ''}`}
              onClick={() => setSelectedUser(user.username)}
            >
              <div className="user-avatar">
                {getUserStatusIcon(user)}
              </div>
              <div className="user-info">
                <div className="user-name">
                  {user.username}
                  {user.isGuest && <span className="guest-badge">Guest</span>}
                </div>
                <div className="user-status">
                  {getUserStatusText(user)}
                </div>
              </div>
              {!user.isPaired && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedUser(user.username)
                  }}
                  className="btn-icon pair-btn"
                  title="Send pairing request"
                >
                  <UserPlus size={16} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {selectedUser && !onlineUsers.find(u => u.username === selectedUser)?.isPaired && (
        <div className="pairing-request-form">
          <h4>Send Pairing Request</h4>
          <p>to <strong>{selectedUser}</strong></p>
          
          <textarea
            value={pairingMessage}
            onChange={(e) => setPairingMessage(e.target.value)}
            placeholder="Optional message (e.g., 'Hi, I'd like to connect!')"
            rows={3}
            maxLength={200}
          />
          
          <div className="form-actions">
            <button
              onClick={() => {
                setSelectedUser(null)
                setPairingMessage('')
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleSendPairingRequest}
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .online-users {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e7eb;
          overflow: hidden;
        }

        .online-users-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          border-bottom: 1px solid #e5e7eb;
          background: #f9fafb;
        }

        .header-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #374151;
        }

        .header-title h3 {
          margin: 0;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .users-list {
          max-height: 300px;
          overflow-y: auto;
        }

        .user-item {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          cursor: pointer;
          transition: background-color 0.2s ease;
          border-bottom: 1px solid #f3f4f6;
        }

        .user-item:hover {
          background: #f9fafb;
        }

        .user-item.selected {
          background: #eff6ff;
          border-color: #bfdbfe;
        }

        .user-item:last-child {
          border-bottom: none;
        }

        .user-avatar {
          margin-right: 12px;
          display: flex;
          align-items: center;
        }

        .user-info {
          flex: 1;
          min-width: 0;
        }

        .user-name {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          font-size: 0.875rem;
          color: #1a1a1a;
          margin-bottom: 2px;
        }

        .guest-badge {
          background: #f3f4f6;
          color: #6b7280;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.625rem;
          font-weight: 500;
        }

        .user-status {
          font-size: 0.75rem;
          color: #6b7280;
        }

        .text-success {
          color: #059669;
        }

        .text-gray-500 {
          color: #6b7280;
        }

        .pair-btn {
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        .user-item:hover .pair-btn {
          opacity: 1;
        }

        .pairing-request-form {
          padding: 16px;
          border-top: 1px solid #e5e7eb;
          background: #f9fafb;
        }

        .pairing-request-form h4 {
          margin: 0 0 8px 0;
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
        }

        .pairing-request-form p {
          margin: 0 0 12px 0;
          font-size: 0.75rem;
          color: #6b7280;
        }

        .pairing-request-form textarea {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
          resize: vertical;
          min-height: 60px;
          margin-bottom: 12px;
        }

        .pairing-request-form textarea:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .form-actions {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }

        .empty-state {
          padding: 40px 20px;
          text-align: center;
          color: #6b7280;
        }

        .empty-state p {
          margin: 0 0 16px 0;
          font-size: 0.875rem;
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default OnlineUsers
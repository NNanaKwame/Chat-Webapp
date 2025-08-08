import React from 'react'
import { Users, Check, X, Bluetooth } from 'react-feather'
import { PairingRequest } from '../contexts/PairingContext'

interface PairingNotificationProps {
  request: PairingRequest
  onApprove: (requestId: string, message?: string) => void
  onReject: (requestId: string, message?: string) => void
  isLoading: boolean
}

const PairingNotification: React.FC<PairingNotificationProps> = ({
  request,
  onApprove,
  onReject,
  isLoading
}) => {
  return (
    <div className="pairing-notification">
      <div className="pairing-overlay" />
      <div className="pairing-dialog">
        <div className="pairing-header">
          <div className="bluetooth-icon">
            <Bluetooth size={32} />
          </div>
          <h2>Pairing Request</h2>
        </div>
        
        <div className="pairing-content">
          <div className="user-info">
            <div className="user-avatar">
              <Users size={24} />
            </div>
            <div className="user-details">
              <h3>{request.requesterUsername}</h3>
              <p className="user-type">Guest User</p>
            </div>
          </div>
          
          <div className="pairing-message">
            <p>wants to connect with you</p>
            {request.message && (
              <div className="custom-message">
                <strong>Message:</strong> "{request.message}"
              </div>
            )}
          </div>
          
          {request.pairingCode && (
            <div className="pairing-code">
              <p>Pairing Code:</p>
              <div className="code-display">
                {request.pairingCode}
              </div>
            </div>
          )}
          
          <div className="expiry-info">
            <p>This request will expire soon</p>
          </div>
        </div>
        
        <div className="pairing-actions">
          <button
            onClick={() => onReject(request.requestId, 'Connection declined')}
            disabled={isLoading}
            className="btn-reject"
          >
            <X size={18} />
            Decline
          </button>
          <button
            onClick={() => onApprove(request.requestId, 'Connection accepted')}
            disabled={isLoading}
            className="btn-approve"
          >
            <Check size={18} />
            Accept
          </button>
        </div>
      </div>

      <style jsx>{`
        .pairing-notification {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pairing-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
        }

        .pairing-dialog {
          position: relative;
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
          max-width: 400px;
          width: 90%;
          max-height: 90vh;
          overflow: hidden;
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .pairing-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 24px;
          text-align: center;
        }

        .bluetooth-icon {
          margin-bottom: 12px;
          opacity: 0.9;
        }

        .pairing-header h2 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .pairing-content {
          padding: 24px;
        }

        .user-info {
          display: flex;
          align-items: center;
          margin-bottom: 20px;
        }

        .user-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin-right: 16px;
        }

        .user-details h3 {
          margin: 0 0 4px 0;
          font-size: 1.125rem;
          font-weight: 600;
          color: #1a1a1a;
        }

        .user-type {
          margin: 0;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .pairing-message {
          text-align: center;
          margin-bottom: 20px;
        }

        .pairing-message > p {
          margin: 0 0 12px 0;
          font-size: 1rem;
          color: #374151;
        }

        .custom-message {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 12px;
          font-size: 0.875rem;
          color: #374151;
        }

        .pairing-code {
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-radius: 8px;
          padding: 16px;
          text-align: center;
          margin-bottom: 20px;
        }

        .pairing-code p {
          margin: 0 0 8px 0;
          font-size: 0.875rem;
          color: #1e40af;
          font-weight: 500;
        }

        .code-display {
          font-family: 'Monaco', 'Consolas', monospace;
          font-size: 1.5rem;
          font-weight: bold;
          color: #1e40af;
          letter-spacing: 2px;
        }

        .expiry-info {
          text-align: center;
          margin-bottom: 20px;
        }

        .expiry-info p {
          margin: 0;
          font-size: 0.75rem;
          color: #ef4444;
          font-style: italic;
        }

        .pairing-actions {
          display: flex;
          gap: 12px;
          padding: 0 24px 24px;
        }

        .btn-reject,
        .btn-approve {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 20px;
          border: none;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-reject {
          background: #f3f4f6;
          color: #374151;
          border: 1px solid #d1d5db;
        }

        .btn-reject:hover:not(:disabled) {
          background: #e5e7eb;
          border-color: #9ca3af;
        }

        .btn-approve {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
        }

        .btn-approve:hover:not(:disabled) {
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .btn-reject:disabled,
        .btn-approve:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        @media (max-width: 480px) {
          .pairing-dialog {
            margin: 16px;
            width: auto;
          }
          
          .pairing-actions {
            flex-direction: column;
          }
          
          .btn-reject,
          .btn-approve {
            width: 100%;
          }
        }
      `}</style>
    </div>
  )
}

export default PairingNotification
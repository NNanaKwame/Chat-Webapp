import React, { useState } from 'react'
import { Trash2, AlertTriangle, X } from 'react-feather'

interface DeleteChatConfirmationProps {
  chatName: string
  isGroup: boolean
  onConfirm: (clearMessages: boolean) => void
  onCancel: () => void
}

const DeleteChatConfirmation: React.FC<DeleteChatConfirmationProps> = ({
  chatName,
  isGroup,
  onConfirm,
  onCancel
}) => {
  const [clearMessages, setClearMessages] = useState(false)

  return (
    <div className="delete-confirmation">
      <div className="delete-overlay" onClick={onCancel} />
      <div className="delete-dialog">
        <div className="delete-header">
          <AlertTriangle size={32} className="warning-icon" />
          <h2>Delete {isGroup ? 'Group' : 'Chat'}</h2>
          <button onClick={onCancel} className="close-btn">
            <X size={20} />
          </button>
        </div>
        
        <div className="delete-content">
          <p>
            Are you sure you want to delete the {isGroup ? 'group' : 'chat'} with{' '}
            <strong>{chatName}</strong>?
          </p>
          
          <div className="delete-options">
            <label className="checkbox-option">
              <input
                type="checkbox"
                checked={clearMessages}
                onChange={(e) => setClearMessages(e.target.checked)}
              />
              <span className="checkmark" />
              Also clear all message history
            </label>
            
            <div className="option-description">
              {clearMessages ? (
                <p className="warning-text">
                  <Trash2 size={16} />
                  All messages in this {isGroup ? 'group' : 'chat'} will be permanently deleted
                </p>
              ) : (
                <p className="info-text">
                  The {isGroup ? 'group' : 'chat'} will be removed from your list, but messages will be preserved
                </p>
              )}
            </div>
          </div>
        </div>
        
        <div className="delete-actions">
          <button onClick={onCancel} className="btn-cancel">
            Cancel
          </button>
          <button 
            onClick={() => onConfirm(clearMessages)} 
            className="btn-delete"
          >
            <Trash2 size={16} />
            Delete {isGroup ? 'Group' : 'Chat'}
          </button>
        </div>
      </div>

      <style jsx>{`
        .delete-confirmation {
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

        .delete-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(2px);
        }

        .delete-dialog {
          position: relative;
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
          max-width: 440px;
          width: 90%;
          max-height: 90vh;
          overflow: hidden;
          animation: slideIn 0.2s ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .delete-header {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
        }

        .warning-icon {
          color: rgba(255, 255, 255, 0.9);
        }

        .delete-header h2 {
          margin: 0;
          flex: 1;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .close-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.8);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          transition: background-color 0.2s ease;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .delete-content {
          padding: 24px;
        }

        .delete-content p {
          margin: 0 0 20px 0;
          color: #374151;
          line-height: 1.5;
        }

        .delete-options {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 16px;
        }

        .checkbox-option {
          display: flex;
          align-items: center;
          cursor: pointer;
          font-weight: 500;
          color: #374151;
          margin-bottom: 12px;
        }

        .checkbox-option input {
          display: none;
        }

        .checkmark {
          width: 20px;
          height: 20px;
          border: 2px solid #d1d5db;
          border-radius: 4px;
          margin-right: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .checkbox-option input:checked + .checkmark {
          background: #ef4444;
          border-color: #ef4444;
        }

        .checkbox-option input:checked + .checkmark::after {
          content: '✓';
          color: white;
          font-size: 12px;
          font-weight: bold;
        }

        .option-description {
          font-size: 0.875rem;
          line-height: 1.4;
        }

        .warning-text {
          color: #dc2626;
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
        }

        .info-text {
          color: #6b7280;
          margin: 0;
        }

        .delete-actions {
          display: flex;
          gap: 12px;
          padding: 20px 24px;
          border-top: 1px solid #e5e7eb;
        }

        .btn-cancel,
        .btn-delete {
          flex: 1;
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .btn-cancel {
          background: #f3f4f6;
          color: #374151;
          border: 1px solid #d1d5db;
        }

        .btn-cancel:hover {
          background: #e5e7eb;
        }

        .btn-delete {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
        }

        .btn-delete:hover {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }

        @media (max-width: 480px) {
          .delete-dialog {
            margin: 16px;
            width: auto;
          }
          
          .delete-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  )
}

export default DeleteChatConfirmation
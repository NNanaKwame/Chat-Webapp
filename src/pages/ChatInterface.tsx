import React, { useState, useEffect, useRef } from 'react'
import { User, Users, Send, Paperclip, LogOut, Wifi, WifiOff, Trash2 } from 'react-feather'
import { useAuth } from '../contexts/AuthContext'
import { useChat } from '../contexts/ChatContext'
import { useSocket } from '../contexts/SocketContext'
import DeleteChatConfirmation from '../components/DeleteChatConfirmation'

const ChatInterface: React.FC = () => {
  const [newMessage, setNewMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [selectedRecipient, setSelectedRecipient] = useState('')
  const [newRecipient, setNewRecipient] = useState('')
  const [showFileUpload, setShowFileUpload] = useState(false)
  const [chatToDelete, setChatToDelete] = useState<{ chatId: string; chatName: string; isGroup: boolean } | null>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const { user, limitations, logout } = useAuth()
  const { 
    messages, 
    chats, 
    activeChat, 
    typingUsers, 
    unreadCounts,
    setActiveChat,
    sendMessage,
    sendFile,
    markAsRead,
    startTyping,
    stopTyping,
    deleteChat
  } = useChat()
  const { connectionStatus } = useSocket()

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, activeChat])

  // Mark messages as read when chat is active
  useEffect(() => {
    if (activeChat && unreadCounts[activeChat] > 0) {
      markAsRead(activeChat)
    }
  }, [activeChat, unreadCounts, markAsRead])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !user) return

    if (activeChat) {
      const isGroup = activeChat.startsWith('group_')
      if (isGroup) {
        const groupId = activeChat.replace('group_', '')
        sendMessage(newMessage, undefined, groupId)
      } else {
        sendMessage(newMessage, activeChat)
      }
    } else if (newRecipient.trim()) {
      sendMessage(newMessage, newRecipient.trim())
      setActiveChat(newRecipient.trim())
      setNewRecipient('')
    }

    setNewMessage('')
    handleStopTyping()
  }

  const handleStartTyping = () => {
    if (!activeChat || isTyping) return
    
    setIsTyping(true)
    const isGroup = activeChat.startsWith('group_')
    startTyping(activeChat, isGroup)

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Set timeout to stop typing after 3 seconds
    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping()
    }, 3000)
  }

  const handleStopTyping = () => {
    if (!isTyping || !activeChat) return

    setIsTyping(false)
    const isGroup = activeChat.startsWith('group_')
    stopTyping(activeChat, isGroup)

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = null
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !activeChat) return

    try {
      const isGroup = activeChat.startsWith('group_')
      if (isGroup) {
        const groupId = activeChat.replace('group_', '')
        await sendFile(file, undefined, groupId)
      } else {
        await sendFile(file, activeChat)
      }
    } catch (error) {
      alert(`File upload failed: ${error}`)
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setShowFileUpload(false)
  }

  const formatTime = (timeString: string) => {
    const date = new Date(timeString)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const handleDeleteClick = (chat: any, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent chat selection
    setChatToDelete({
      chatId: chat.chatId,
      chatName: chat.isGroup ? `Group ${chat.chatId.replace('group_', '')}` : chat.peerUsername,
      isGroup: chat.isGroup
    })
  }

  const handleDeleteConfirm = (clearMessages: boolean) => {
    if (chatToDelete) {
      deleteChat(chatToDelete.chatId, clearMessages)
      setChatToDelete(null)
    }
  }

  const getActiveTypingUsers = () => {
    if (!activeChat) return []
    
    const isGroup = activeChat.startsWith('group_')
    return typingUsers.filter(t => {
      if (isGroup) {
        return t.groupId === activeChat && t.username !== user?.username
      } else {
        return t.chatId === activeChat && t.username !== user?.username
      }
    })
  }

  const currentMessages = activeChat ? messages[activeChat] || [] : []
  const activeTypingUsers = getActiveTypingUsers()

  return (
    <div className="chat-interface">
      {/* Header */}
      <div className="chat-header">
        <div className="header-left">
          <h1>UniConnect Web</h1>
          <div className="user-info">
            <span className="username">{user?.username}</span>
            <span className={`status ${connectionStatus.isConnected ? 'online' : 'offline'}`}>
              {connectionStatus.isConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
              {connectionStatus.isConnected ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
        
        <div className="header-right">
          <div className="session-info">
            <span className="guest-badge">Guest Session</span>
            <span className="limitations">
              File limit: {limitations ? `${limitations.maxFileUploadSize / (1024 * 1024)}MB` : 'N/A'}
            </span>
          </div>
          <button onClick={logout} className="btn-secondary">
            <LogOut size={18} style={{ marginRight: '8px' }} />
            End Session
          </button>
        </div>
      </div>

      <div className="chat-body">
        {/* Sidebar */}
        <div className="chat-sidebar">
          <div className="sidebar-section">
            <h3>Start New Chat</h3>
            <div className="new-chat-form">
              <input
                type="text"
                value={newRecipient}
                onChange={(e) => setNewRecipient(e.target.value)}
                placeholder="Enter username"
                className="input-field"
              />
              <button
                onClick={() => {
                  if (newRecipient.trim()) {
                    setActiveChat(newRecipient.trim())
                    setNewRecipient('')
                  }
                }}
                disabled={!newRecipient.trim()}
                className="btn-primary btn-small"
              >
                Start Chat
              </button>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Recent Chats ({chats.length})</h3>
            <div className="chat-list">
              {chats.length === 0 ? (
                <p className="empty-state">No conversations yet</p>
              ) : (
                chats.map((chat) => (
                  <div
                    key={chat.chatId}
                    className={`chat-item ${activeChat === chat.chatId ? 'active' : ''}`}
                    onClick={() => setActiveChat(chat.chatId)}
                  >
                    <div className="chat-avatar">
                      {chat.isGroup ? <Users size={20} /> : <User size={20} />}
                    </div>
                    <div className="chat-info">
                      <div className="chat-name">
                        {chat.isGroup ? `Group ${chat.chatId.replace('group_', '')}` : chat.peerUsername}
                      </div>
                      <div className="chat-preview">
                        {chat.lastMessage}
                      </div>
                    </div>
                    <div className="chat-actions">
                      {unreadCounts[chat.chatId] > 0 && (
                        <div className="unread-badge">
                          {unreadCounts[chat.chatId]}
                        </div>
                      )}
                      <button
                        onClick={(e) => handleDeleteClick(chat, e)}
                        className="delete-chat-btn"
                        title="Delete chat"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
        </div>

        {/* Main Chat Area */}
        <div className="chat-main">
          {activeChat ? (
            <>
              {/* Chat Header */}
              <div className="chat-conversation-header">
                <h2>
                  {activeChat.startsWith('group_') 
                    ? `Group ${activeChat.replace('group_', '')}` 
                    : activeChat}
                </h2>
              </div>

              {/* Messages */}
              <div className="messages-container">
                {currentMessages.length === 0 ? (
                  <div className="empty-messages">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  currentMessages.map((message) => (
                    <div
                      key={message.sid}
                      className={`message ${message.sent ? 'sent' : 'received'}`}
                    >
                      {!message.sent && (
                        <div className="message-sender">{message.username}</div>
                      )}
                      <div className="message-content">
                        {message.text && <p>{message.text}</p>}
                        {message.file && (
                          <div className="file-message">
                            <div className="file-icon">
                              <Paperclip size={16} />
                            </div>
                            <div className="file-info">
                              <div className="file-name">{message.file.original_name}</div>
                              <div className="file-size">
                                {(message.file.size / 1024).toFixed(1)} KB
                              </div>
                            </div>
                            <a 
                              href={message.file.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="file-download"
                            >
                              Download
                            </a>
                          </div>
                        )}
                      </div>
                      <div className="message-time">
                        {formatTime(message.time)}
                      </div>
                    </div>
                  ))
                )}

                {/* Typing Indicators */}
                {activeTypingUsers.length > 0 && (
                  <div className="typing-indicator">
                    {activeTypingUsers.map(t => t.username).join(', ')} {' '}
                    {activeTypingUsers.length === 1 ? 'is' : 'are'} typing...
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="message-input-container">
                <form onSubmit={handleSendMessage} className="message-form">
                  <div className="input-row">
                    <button
                      type="button"
                      onClick={() => setShowFileUpload(!showFileUpload)}
                      className="btn-icon"
                      title="Upload file"
                    >
                      <Paperclip size={18} />
                    </button>
                    
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => {
                        setNewMessage(e.target.value)
                        if (e.target.value && !isTyping) {
                          handleStartTyping()
                        } else if (!e.target.value && isTyping) {
                          handleStopTyping()
                        }
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleSendMessage(e)
                        }
                      }}
                      placeholder="Type a message..."
                      className="message-input"
                      disabled={!connectionStatus.isConnected}
                    />
                    
                    <button
                      type="submit"
                      disabled={!newMessage.trim() || !connectionStatus.isConnected}
                      className="btn-send"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                  
                  {showFileUpload && (
                    <div className="file-upload-section">
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileUpload}
                        className="file-input"
                        accept="*/*"
                      />
                      <p className="file-upload-info">
                        Maximum file size: {limitations?.maxFileUploadSize ? 
                          `${limitations.maxFileUploadSize / (1024 * 1024)}MB` : '10MB'} (Guest limitation)
                      </p>
                    </div>
                  )}
                </form>
              </div>
            </>
          ) : (
            <div className="no-chat-selected">
              <h2>Welcome to UniConnect Web</h2>
              <p>Select a conversation or start a new chat to begin messaging.</p>
              <div className="guest-welcome">
                <h3>You're in a Guest Session</h3>
                <ul>
                  <li>Your session will expire in 24 hours</li>
                  <li>Start conversations by entering a username</li>
                  <li>Join group chats by entering the group ID</li>
                  <li>Share files up to {limitations?.maxFileUploadSize ? 
                    `${limitations.maxFileUploadSize / (1024 * 1024)}MB` : '10MB'}</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .chat-interface {
          height: 100vh;
          display: flex;
          flex-direction: column;
          background: #fafbfc;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        }

        .chat-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-left h1 {
          font-size: 1.5rem;
          font-weight: 500;
          margin: 0 0 4px 0;
          color: #1a1a1a;
        }

        .user-info {
          display: flex;
          gap: 16px;
          align-items: center;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .username {
          font-weight: 500;
          color: #374151;
        }

        .status {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .status.online {
          color: #059669;
        }

        .status.offline {
          color: #dc2626;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .session-info {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          font-size: 0.75rem;
          color: #6b7280;
        }

        .guest-badge {
          background: #f3f4f6;
          color: #374151;
          padding: 4px 8px;
          border-radius: 12px;
          font-weight: 500;
          margin-bottom: 4px;
        }

        .chat-body {
          flex: 1;
          display: flex;
          overflow: hidden;
        }

        .chat-sidebar {
          width: 320px;
          background: white;
          border-right: 1px solid #e5e7eb;
          display: flex;
          flex-direction: column;
        }

        .sidebar-section {
          padding: 20px;
          border-bottom: 1px solid #f3f4f6;
        }

        .sidebar-section h3 {
          color: #374151;
          margin: 0 0 16px 0;
          font-size: 1rem;
          font-weight: 500;
        }

        .new-chat-form {
          display: flex;
          gap: 8px;
          flex-direction: column;
        }

        .input-field {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
          background: white;
        }

        .input-field:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .btn-primary {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .btn-primary:hover:not(:disabled) {
          background: #2563eb;
        }

        .btn-primary:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: white;
          color: #374151;
          border: 1px solid #d1d5db;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
        }

        .btn-secondary:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .chat-list {
          max-height: 400px;
          overflow-y: auto;
        }

        .chat-item {
          display: flex;
          align-items: center;
          padding: 12px 0;
          cursor: pointer;
          transition: background-color 0.2s ease;
          border-radius: 6px;
          margin: 2px 0;
        }

        .chat-item:hover {
          background: #f3f4f6;
          padding: 12px;
        }

        .chat-item.active {
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          padding: 11px;
        }

        .chat-avatar {
          margin-right: 12px;
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chat-info {
          flex: 1;
          min-width: 0;
        }

        .chat-name {
          font-weight: 500;
          margin-bottom: 4px;
          color: #1a1a1a;
          font-size: 0.875rem;
        }

        .chat-preview {
          font-size: 0.75rem;
          color: #6b7280;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chat-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .unread-badge {
          background: #ef4444;
          color: white;
          border-radius: 10px;
          min-width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .delete-chat-btn {
          background: none;
          border: none;
          color: #6b7280;
          cursor: pointer;
          padding: 6px;
          border-radius: 4px;
          opacity: 0;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chat-item:hover .delete-chat-btn {
          opacity: 1;
        }

        .delete-chat-btn:hover {
          background: #fee2e2;
          color: #dc2626;
        }

        .empty-state {
          color: #9ca3af;
          font-style: italic;
          text-align: center;
          padding: 20px 0;
          font-size: 0.875rem;
        }

        .chat-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .chat-conversation-header {
          padding: 16px 24px;
          border-bottom: 1px solid #e5e7eb;
          background: white;
        }

        .chat-conversation-header h2 {
          color: #1a1a1a;
          font-size: 1.125rem;
          font-weight: 500;
          margin: 0;
        }

        .messages-container {
          flex: 1;
          overflow-y: auto;
          padding: 16px 24px;
          background: #fafbfc;
        }

        .empty-messages {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #9ca3af;
          font-size: 0.875rem;
        }

        .message {
          margin-bottom: 16px;
          display: flex;
          flex-direction: column;
        }

        .message.sent {
          align-items: flex-end;
        }

        .message.received {
          align-items: flex-start;
        }

        .message-sender {
          font-size: 0.75rem;
          color: #6b7280;
          margin-bottom: 4px;
          font-weight: 500;
        }

        .message-content {
          background: white;
          padding: 8px 12px;
          border-radius: 12px;
          max-width: 70%;
          border: 1px solid #e5e7eb;
        }

        .message.sent .message-content {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }

        .message-content p {
          margin: 0;
          line-height: 1.4;
          font-size: 0.875rem;
        }

        .file-message {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 0;
        }

        .file-icon {
          color: #6b7280;
        }

        .file-info {
          flex: 1;
          min-width: 0;
        }

        .file-name {
          font-weight: 500;
          font-size: 0.875rem;
          margin-bottom: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .file-size {
          font-size: 0.75rem;
          opacity: 0.7;
        }

        .file-download {
          color: #3b82f6;
          text-decoration: none;
          font-weight: 500;
          font-size: 0.75rem;
        }

        .message.sent .file-download {
          color: white;
        }

        .message-time {
          font-size: 0.625rem;
          color: #9ca3af;
          margin-top: 4px;
        }

        .typing-indicator {
          font-style: italic;
          color: #6b7280;
          padding: 8px 0;
          font-size: 0.875rem;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .message-input-container {
          padding: 16px 24px;
          background: white;
          border-top: 1px solid #e5e7eb;
        }

        .message-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .input-row {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .btn-icon {
          background: white;
          border: 1px solid #d1d5db;
          padding: 8px;
          border-radius: 6px;
          cursor: pointer;
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .btn-icon:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .message-input {
          flex: 1;
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
          background: white;
        }

        .message-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .btn-send {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 8px;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s ease;
        }

        .btn-send:hover:not(:disabled) {
          background: #2563eb;
        }

        .btn-send:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .file-upload-section {
          padding: 12px;
          background: #f9fafb;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
        }

        .file-input {
          margin-bottom: 8px;
          font-size: 0.875rem;
        }

        .file-upload-info {
          font-size: 0.75rem;
          color: #6b7280;
          margin: 0;
        }

        .no-chat-selected {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          text-align: center;
          padding: 40px;
          color: #6b7280;
        }

        .no-chat-selected h2 {
          color: #1a1a1a;
          margin-bottom: 12px;
          font-weight: 500;
          font-size: 1.25rem;
        }

        .guest-welcome {
          background: white;
          padding: 24px;
          border-radius: 8px;
          margin-top: 24px;
          max-width: 400px;
          border: 1px solid #e5e7eb;
          text-align: left;
        }

        .guest-welcome h3 {
          color: #374151;
          margin: 0 0 12px 0;
          font-size: 1rem;
          font-weight: 500;
        }

        .guest-welcome ul {
          margin: 0;
          padding-left: 20px;
          color: #6b7280;
        }

        .guest-welcome li {
          margin-bottom: 6px;
          font-size: 0.875rem;
        }

        @media (max-width: 768px) {
          .chat-body {
            flex-direction: column;
          }
          
          .chat-sidebar {
            width: 100%;
            height: 300px;
            border-right: none;
            border-bottom: 1px solid #e5e7eb;
          }
          
          .header-right {
            flex-direction: column;
            align-items: flex-end;
            gap: 8px;
          }
          
          .session-info {
            font-size: 0.625rem;
          }

          .message-content {
            max-width: 85%;
          }
        }

        @media (max-width: 480px) {
          .chat-header {
            padding: 12px 16px;
          }
          
          .header-left h1 {
            font-size: 1.25rem;
          }
          
          .user-info {
            font-size: 0.75rem;
            gap: 12px;
          }
          
          .messages-container, .message-input-container {
            padding: 12px 16px;
          }
        }
      `}</style>
      
      {/* Delete Chat Confirmation */}
      {chatToDelete && (
        <DeleteChatConfirmation
          chatName={chatToDelete.chatName}
          isGroup={chatToDelete.isGroup}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setChatToDelete(null)}
        />
      )}
    </div>
  )
}

export default ChatInterface
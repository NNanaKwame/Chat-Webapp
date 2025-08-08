import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useSocket } from './SocketContext'
import { useAuth } from './AuthContext'
import { Message, Chat, Group, TypingIndicator } from '../types'

interface ChatContextType {
  messages: { [chatId: string]: Message[] }
  chats: Chat[]
  groups: Group[]
  activeChat: string | null
  typingUsers: TypingIndicator[]
  unreadCounts: { [chatId: string]: number }
  
  setActiveChat: (chatId: string | null) => void
  sendMessage: (content: string, recipientUsername?: string, groupId?: string) => void
  sendFile: (file: File, recipientUsername?: string, groupId?: string) => Promise<void>
  markAsRead: (chatId: string) => void
  startTyping: (chatId: string, isGroup?: boolean) => void
  stopTyping: (chatId: string, isGroup?: boolean) => void
  deleteChat: (chatId: string, clearMessages: boolean) => void
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export const useChat = () => {
  const context = useContext(ChatContext)
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}

interface ChatProviderProps {
  children: ReactNode
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const [messages, setMessages] = useState<{ [chatId: string]: Message[] }>({})
  const [chats, setChats] = useState<Chat[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [activeChat, setActiveChat] = useState<string | null>(null)
  const [typingUsers, setTypingUsers] = useState<TypingIndicator[]>([])
  const [unreadCounts, setUnreadCounts] = useState<{ [chatId: string]: number }>({})
  
  const { socket, emit } = useSocket()
  const { user, limitations } = useAuth()

  // Load persisted data from localStorage
  useEffect(() => {
    const loadPersistedData = () => {
      try {
        const savedMessages = localStorage.getItem('chat_messages')
        const savedChats = localStorage.getItem('chat_list')
        const savedGroups = localStorage.getItem('group_list')
        const savedUnreadCounts = localStorage.getItem('unread_counts')

        if (savedMessages) {
          setMessages(JSON.parse(savedMessages))
        }
        if (savedChats) {
          setChats(JSON.parse(savedChats))
        }
        if (savedGroups) {
          setGroups(JSON.parse(savedGroups))
        }
        if (savedUnreadCounts) {
          setUnreadCounts(JSON.parse(savedUnreadCounts))
        }
      } catch (error) {
        console.error('Error loading persisted chat data:', error)
      }
    }

    if (user) {
      loadPersistedData()
    }
  }, [user])

  // Save data to localStorage when it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('chat_messages', JSON.stringify(messages))
    }
  }, [messages, user])

  useEffect(() => {
    if (user) {
      localStorage.setItem('chat_list', JSON.stringify(chats))
    }
  }, [chats, user])

  useEffect(() => {
    if (user) {
      localStorage.setItem('group_list', JSON.stringify(groups))
    }
  }, [groups, user])

  useEffect(() => {
    if (user) {
      localStorage.setItem('unread_counts', JSON.stringify(unreadCounts))
    }
  }, [unreadCounts, user])

  // Socket event handlers
  useEffect(() => {
    if (!socket || !user) return

    const handleIncomingMessage = (data: any) => {
      console.log('[CHAT] Received message:', data)
      
      // Check if this is a group message or direct message
      const isGroupMessage = data.group_id !== undefined && data.group_id !== null
      let chatId: string
      let message: Message
      
      if (isGroupMessage) {
        // Handle group message
        chatId = `group_${data.group_id}`
        message = {
          sid: data.sid || crypto.randomUUID(),
          sent: data.username === user.username,
          time: data.time || new Date().toISOString(),
          username: data.username,
          text: data.content || data.text,
          file: data.file
        }
      } else {
        // Handle direct message
        chatId = data.username === user.username 
          ? (data.recipient_username || data.username)
          : data.username
        message = {
          sid: data.sid || crypto.randomUUID(),
          sent: data.username === user.username,
          time: data.time || new Date().toISOString(),
          username: data.username,
          text: data.content || data.text,
          file: data.file
        }
      }

      setMessages(prev => {
        const existingMessages = prev[chatId] || []
        
        // Check if message already exists (prevent duplicates)
        const messageExists = existingMessages.some(msg => msg.sid === message.sid)
        if (messageExists) {
          console.log('[CHAT] Duplicate message detected, skipping:', message.sid)
          return prev
        }
        
        return {
          ...prev,
          [chatId]: [...existingMessages, message]
        }
      })

      // Update unread count if not in active chat
      if (activeChat !== chatId) {
        setUnreadCounts(prev => ({
          ...prev,
          [chatId]: (prev[chatId] || 0) + 1
        }))
      }

      // Update or create chat in chat list
      updateChatList(chatId, message.text || '[File]', message.time)
    }


    const handleTypingStart = (data: TypingIndicator) => {
      setTypingUsers(prev => {
        const filtered = prev.filter(t => 
          t.username !== data.username || 
          t.chatId !== data.chatId || 
          t.groupId !== data.groupId
        )
        return [...filtered, { ...data, isTyping: true }]
      })
    }

    const handleTypingStop = (data: TypingIndicator) => {
      setTypingUsers(prev => 
        prev.filter(t => 
          t.username !== data.username || 
          t.chatId !== data.chatId || 
          t.groupId !== data.groupId
        )
      )
    }

    const handleUserOnlineStatus = (data: { username: string, status: string }) => {
      console.log('[CHAT] User status update:', data)
      // Update user status in chats
    }

    // Register event listeners
    socket.on('message', handleIncomingMessage)
    socket.on('typing_start', handleTypingStart)
    socket.on('typing_stop', handleTypingStop)
    socket.on('user_online', handleUserOnlineStatus)
    socket.on('user_offline', handleUserOnlineStatus)

    return () => {
      socket.off('message', handleIncomingMessage)
      socket.off('typing_start', handleTypingStart)
      socket.off('typing_stop', handleTypingStop)
      socket.off('user_online', handleUserOnlineStatus)
      socket.off('user_offline', handleUserOnlineStatus)
    }
  }, [socket, user, activeChat])

  const updateChatList = (chatId: string, lastMessage: string, lastMessageTime: string) => {
    setChats(prev => {
      const existingIndex = prev.findIndex(chat => chat.chatId === chatId)
      const isGroup = chatId.startsWith('group_')
      
      const chatData: Chat = {
        chatId,
        peerUsername: isGroup ? chatId : chatId,
        lastMessage,
        lastMessageTime,
        unreadCount: unreadCounts[chatId] || 0,
        isContact: false, // Guests don't have permanent contacts
        isGroup
      }

      if (existingIndex >= 0) {
        const updated = [...prev]
        updated[existingIndex] = chatData
        return updated
      } else {
        return [chatData, ...prev]
      }
    })
  }

  const sendMessage = (content: string, recipientUsername?: string, groupId?: string) => {
    if (!user || !socket) return

    const messageData = {
      content,
      recipient_username: recipientUsername,
      group_id: groupId,
      username: user.username,
      sid: crypto.randomUUID(),
      time: new Date().toISOString()
    }

    emit('message', messageData)

    // Add to local messages immediately (optimistic update)
    const chatId = groupId ? `group_${groupId}` : recipientUsername!
    const message: Message = {
      sid: messageData.sid,
      sent: true,
      time: messageData.time,
      username: user.username,
      text: content
    }

    setMessages(prev => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), message]
    }))

    updateChatList(chatId, content, messageData.time)
  }

  const sendFile = async (file: File, recipientUsername?: string, groupId?: string): Promise<void> => {
    if (!user || !limitations) return

    // Check file size limit for guests
    if (file.size > limitations.maxFileUploadSize) {
      throw new Error(`File size exceeds limit of ${limitations.maxFileUploadSize / (1024 * 1024)}MB for guest users`)
    }

    const formData = new FormData()
    formData.append('file', file)
    if (recipientUsername) formData.append('recipient_username', recipientUsername)
    if (groupId) formData.append('group_id', groupId)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('session_token')}`
        },
        body: formData
      })

      const result = await response.json()
      if (result.success) {
        // File uploaded, send file message
        const messageData = {
          file: result.file,
          recipient_username: recipientUsername,
          group_id: groupId,
          username: user.username,
          sid: crypto.randomUUID(),
          time: new Date().toISOString()
        }

        emit('message', messageData)

        // Add to local messages
        const chatId = groupId ? `group_${groupId}` : recipientUsername!
        const message: Message = {
          sid: messageData.sid,
          sent: true,
          time: messageData.time,
          username: user.username,
          file: result.file
        }

        setMessages(prev => ({
          ...prev,
          [chatId]: [...(prev[chatId] || []), message]
        }))

        updateChatList(chatId, `[${file.name}]`, messageData.time)
      }
    } catch (error) {
      console.error('File upload error:', error)
      throw error
    }
  }

  const markAsRead = (chatId: string) => {
    setUnreadCounts(prev => ({
      ...prev,
      [chatId]: 0
    }))
  }

  const startTyping = (chatId: string, isGroup = false) => {
    if (!user) return

    const eventData = isGroup 
      ? { group_id: chatId.replace('group_', '') }
      : { recipient_username: chatId }
    emit('typing_start', eventData)
  }

  const stopTyping = (chatId: string, isGroup = false) => {
    if (!user) return

    const eventData = isGroup 
      ? { group_id: chatId.replace('group_', '') }
      : { recipient_username: chatId }
    emit('typing_stop', eventData)
  }

  const deleteChat = (chatId: string, clearMessages: boolean) => {
    // Remove from chat list
    setChats(prev => prev.filter(chat => chat.chatId !== chatId))
    
    // Clear messages if requested
    if (clearMessages) {
      setMessages(prev => {
        const updated = { ...prev }
        delete updated[chatId]
        return updated
      })
    }
    
    // Clear unread counts
    setUnreadCounts(prev => {
      const updated = { ...prev }
      delete updated[chatId]
      return updated
    })
    
    // If this was the active chat, clear active chat
    if (activeChat === chatId) {
      setActiveChat(null)
    }
    
    console.log(`[CHAT] Deleted chat ${chatId}, cleared messages: ${clearMessages}`)
  }

  const value: ChatContextType = {
    messages,
    chats,
    groups,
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
  }

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  )
}
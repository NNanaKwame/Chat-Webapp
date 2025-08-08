// Core Types for UniConnect Web App
export interface GuestUser {
  username: string;
  sessionId: string;
  displayName?: string;
  status: 'online' | 'offline' | 'away';
  isGuest: true;
}

export interface FileData {
  id: string;
  original_name: string;
  size: number;
  url: string;
  mime_type?: string;
}

export interface Message {
  sid: string;
  sent: boolean;
  time: string;
  username?: string;
  text?: string;
  file?: FileData;
  id?: string;
}

export interface GroupMessage extends Message {
  group_id: string;
  username: string;
}

export interface Group {
  id: number;
  name: string;
  description?: string;
  creator_username: string;
  created_at: string;
  memberCount: number;
  isAdmin: boolean;
  members: GroupMember[];
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

export interface GroupMember {
  username: string;
  role: 'admin' | 'member';
}

export interface Chat {
  chatId: string;
  peerUsername: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isContact: boolean;
  isGroup: boolean;
  groupInfo?: {
    id: number;
    memberCount: number;
    description?: string;
  };
}

// WebRTC Call Types
export type CallType = 'audio' | 'video';
export type CallStatus = 'idle' | 'outgoing' | 'incoming' | 'ringing' | 'in_call' | 'ended' | 'busy' | 'rejected';

export interface CallData {
  caller_id: string;
  caller_username: string;
  target_username?: string;
  call_type: CallType;
  status: CallStatus;
  start_time?: string;
  end_time?: string;
  duration?: number;
}

// Socket Events
export interface SocketMessage {
  type: 'text' | 'file' | 'image' | 'video' | 'audio';
  content?: string;
  file?: FileData;
  recipient_username?: string;
  group_id?: string;
  username: string;
  sid: string;
  time: string;
}

export interface IncomingCallEvent {
  caller_id: string;
  caller_username: string;
  callType: CallType;
}

export interface CallAcceptedEvent {
  responder_id: string;
  callType: CallType;
}

export interface WebRTCOfferEvent {
  offer: RTCSessionDescriptionInit;
  callType: CallType;
  caller_id: string;
}

export interface WebRTCAnswerEvent {
  answer: RTCSessionDescriptionInit;
  callType: CallType;
  responder_id: string;
}

export interface WebRTCIceCandidateEvent {
  candidate: RTCIceCandidateInit;
  callType: CallType;
  user_id: string;
}

// Guest-specific limitations
export interface GuestLimitations {
  maxFileUploadSize: number; // 10MB for guests vs 100MB for registered users
  canCreateGroups: false;
  sessionDuration: number; // 24 hours
  canAddContacts: false;
  messageHistoryRetention: number; // 1 day vs permanent for registered users
}

// Storage interface for browser storage
export interface BrowserStorage {
  setItem: (key: string, value: string) => void;
  getItem: (key: string) => string | null;
  removeItem: (key: string) => void;
  clear: () => void;
}

// API Response interfaces
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface GuestAuthResponse {
  success: boolean;
  guestUser?: GuestUser;
  sessionToken?: string;
  limitations?: GuestLimitations;
  error?: string;
}

// File Upload Progress
export interface FileUploadProgress {
  fileId: string;
  progress: number;
  isUploading: boolean;
  error?: string;
}

// Typing Indicator
export interface TypingIndicator {
  username: string;
  isTyping: boolean;
  chatId?: string;
  groupId?: string;
}

// Connection Status
export interface ConnectionStatus {
  isConnected: boolean;
  reconnecting: boolean;
  lastConnected?: string;
}

// Media Viewer
export interface MediaViewerProps {
  visible: boolean;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'audio';
  fileName: string;
  onClose: () => void;
}

// Navigation Types
export interface RouteParams {
  chatId?: string;
  groupId?: string;
  username?: string;
}
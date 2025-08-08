# UniConnect Web App

A React-based web application for UniConnect that provides guest user functionality with real-time messaging and calling features.

## Features

### Guest User Capabilities
- **Instant Access**: No registration required - start chatting immediately
- **Real-time Messaging**: Send and receive messages instantly
- **File Sharing**: Upload and share files (10MB limit for guests)
- **Group Chats**: Join existing group conversations
- **Voice/Video Calls**: WebRTC-based calling (placeholder implementation)
- **Session Management**: 24-hour guest sessions with automatic cleanup

### Technical Features
- **React 18** with TypeScript
- **Socket.IO** for real-time communication
- **React Router** for navigation
- **Context API** for state management
- **Browser Storage** for session persistence
- **Responsive Design** for mobile and desktop

## Architecture

### Directory Structure
```
src/
├── components/          # Reusable UI components
├── contexts/           # React Context providers
├── hooks/              # Custom React hooks
├── pages/              # Main application pages
├── services/           # API and utility services
├── styles/             # CSS styling
├── types/              # TypeScript type definitions
└── utils/              # Helper functions
```

### Key Components

#### Contexts
- **AuthContext**: Manages guest user authentication and session
- **SocketContext**: Handles Socket.IO connection and events  
- **ChatContext**: Manages messages, chats, and real-time updates

#### Pages
- **GuestLanding**: Welcome page with guest login
- **ChatInterface**: Main chat interface with sidebar and messaging
- **CallInterface**: Video/voice call interface (placeholder)

### Guest User Limitations
- **File Upload**: 10MB maximum (vs 100MB for registered users)
- **Group Creation**: Cannot create new groups
- **Contact Management**: Cannot add permanent contacts
- **Message History**: Only retained during 24-hour session
- **Session Duration**: Automatic logout after 24 hours

## Development

### Prerequisites
- Node.js 18+
- npm or yarn
- UniConnect backend server running

### Installation
```bash
cd webapp
npm install
```

### Development Server
```bash
npm run dev
```
Runs on http://localhost:3000 with proxy to backend on port 8000.

### Build for Production
```bash
npm run build
```
Builds to `../webapp-dist/` directory for backend serving.

### Type Checking
```bash
npm run type-check
```

## Backend Integration

### Required Backend Endpoints

#### Guest Authentication
```
POST /api/guest-auth
Body: { username, displayName?, sessionId }
Response: { success, guestUser, sessionToken, limitations }
```

#### File Upload
```
POST /api/upload
Headers: Authorization: Bearer <session_token>
Form Data: file, recipient_username?, group_id?
Response: { success, file: { id, original_name, size, url, mime_type } }
```

#### Static File Serving
The backend should serve the built web app from `webapp-dist/` directory.

### Socket.IO Events

#### Authentication
- Client connects with `auth: { username, sessionId, isGuest: true }`
- Server validates guest session

#### Messaging Events
- `send_message` / `receive_message`: Direct messages
- `send_group_message` / `receive_group_message`: Group messages
- `typing_start` / `typing_stop`: Typing indicators

#### Status Events  
- `user_online` / `user_offline`: User presence
- `guest_session_expired`: Session expiry notification

## Security Considerations

### Guest Session Security
- **Session Tokens**: JWT-based tokens for API authentication
- **Session Expiry**: Automatic cleanup after 24 hours
- **Data Isolation**: Guest data not persisted long-term
- **File Restrictions**: Size and type limitations for uploads

### Browser Storage
- **localStorage**: Session data, cached messages
- **sessionStorage**: Temporary UI state
- **Automatic Cleanup**: Data removed on logout/expiry

## Deployment

### Production Build
1. Build the React app: `npm run build`
2. Backend serves static files from `webapp-dist/`
3. Configure proper CORS and WebSocket settings
4. Set up HTTPS for production deployment

### Environment Configuration
- Backend API URL (auto-detected from browser location)
- Socket.IO connection settings
- File upload limits and allowed types

## Browser Compatibility

- **Modern Browsers**: Chrome 88+, Firefox 85+, Safari 14+, Edge 88+
- **WebRTC Support**: Required for voice/video calling
- **WebSocket Support**: Required for real-time messaging
- **Local Storage**: Required for session management

## Future Enhancements

### Planned Features
- **PWA Support**: Installable web app with offline capabilities
- **Push Notifications**: Browser notifications for messages
- **Screen Sharing**: During video calls
- **File Preview**: In-browser preview for images/documents
- **Message Search**: Search through conversation history
- **Emoji Support**: Rich emoji picker and reactions

### WebRTC Integration
- **Peer Connection**: Direct audio/video connections
- **STUN/TURN Servers**: NAT traversal support
- **Media Controls**: Camera/microphone management
- **Call Quality**: Bandwidth adaptation and quality indicators

## Contributing

1. Follow existing code structure and patterns
2. Use TypeScript for type safety
3. Maintain responsive design principles
4. Test on multiple browsers and devices
5. Update documentation for new features

## License

Same license as the main UniConnect project.
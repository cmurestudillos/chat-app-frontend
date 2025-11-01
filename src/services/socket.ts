import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://chat-app-service-messenger.vercel.app';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket conectado:', this.socket?.id);
    });

    this.socket.on('disconnect', reason => {
      console.log('❌ Socket desconectado:', reason);
    });

    this.socket.on('connect_error', error => {
      console.error('❌ Error de conexión:', error.message);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      console.log('👋 Socket desconectado manualmente');
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  joinRoom(room: string) {
    this.socket?.emit('room:join', room);
  }

  onRoomJoined(callback: (data: { room: string; username: string }) => void) {
    this.socket?.on('room:joined', callback);
  }

  sendMessage(text: string, room: string, replyTo?: string, fileUrl?: string, fileName?: string, fileType?: string) {
    this.socket?.emit('message:send', { text, room, replyTo, fileUrl, fileName, fileType });
  }

  onMessageReceive(callback: (message: any) => void) {
    this.socket?.on('message:receive', callback);
  }

  sendPrivateMessage(text: string, recipientId: string) {
    this.socket?.emit('message:private', { text, recipientId });
  }

  onPrivateMessageReceive(callback: (message: any) => void) {
    this.socket?.on('message:private:receive', callback);
  }

  addReaction(messageId: string, emoji: string) {
    this.socket?.emit('message:reaction', { messageId, emoji });
  }

  onReactionUpdate(callback: (data: { messageId: string; reactions: Record<string, number> }) => void) {
    this.socket?.on('message:reaction:update', callback);
  }

  startTyping(room: string) {
    this.socket?.emit('typing:start', { room });
  }

  stopTyping(room: string) {
    this.socket?.emit('typing:stop', { room });
  }

  onTypingUpdate(callback: (data: { username: string; room: string; isTyping: boolean }) => void) {
    this.socket?.on('typing:update', callback);
  }

  onUsersOnline(callback: (users: any[]) => void) {
    this.socket?.on('users:online', callback);
  }

  onError(callback: (error: { message: string }) => void) {
    this.socket?.on('error', callback);
  }

  removeAllListeners() {
    this.socket?.removeAllListeners();
  }

  deleteMessage(messageId: string) {
    this.socket?.emit('message:delete', { messageId });
  }

  onMessageDeleted(callback: (data: { messageId: string }) => void) {
    this.socket?.on('message:deleted', callback);
  }

  editMessage(messageId: string, text: string) {
    this.socket?.emit('message:edit', { messageId, text });
  }

  onMessageEdited(callback: (message: any) => void) {
    this.socket?.on('message:edited', callback);
  }

  markAsRead(messageId: string) {
    this.socket?.emit('message:read', { messageId });
  }

  onMessageReadUpdate(callback: (data: { messageId: string; readBy: string[] }) => void) {
    this.socket?.on('message:read:update', callback);
  }
}

export default new SocketService();

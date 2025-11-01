export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  isOnline?: boolean;
  lastSeen?: string;
}

export interface Message {
  _id: string;
  text: string;
  user: User;
  room: string;
  isPrivate: boolean;
  recipient?: User;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  replyTo?: Message;
  reactions?: Record<string, number>;
  isDeleted?: boolean;
  isEdited?: boolean;
  readBy?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  _id: string;
  name: string;
  description?: string;
  users: User[];
  createdBy: User;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

export interface SocketContextType {
  socket: any;
  connected: boolean;
  onlineUsers: User[];
  joinRoom: (room: string) => void;
  sendMessage: (text: string, room: string, replyTo?: string, fileData?: FileData) => void;
  sendPrivateMessage: (text: string, recipientId: string) => void;
  addReaction: (messageId: string, emoji: string) => void;
  deleteMessage: (messageId: string) => void;
  editMessage: (messageId: string, text: string) => void;
  markAsRead: (messageId: string) => void;
  startTyping: (room: string) => void;
  stopTyping: (room: string) => void;
}

export interface ChatContextType {
  messages: Message[];
  privateMessages: Map<string, Message[]>;
  currentRoom: string;
  typingUsers: Set<string>;
  replyingTo: Message | null;
  setCurrentRoom: (room: string) => void;
  setReplyingTo: (message: Message | null) => void;
  loadMessages: (room: string) => Promise<void>;
  loadPrivateMessages: (recipientId: string) => Promise<void>;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

export interface FileData {
  url: string;
  filename: string;
  mimetype: string;
}

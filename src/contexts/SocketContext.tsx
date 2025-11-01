import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Socket } from 'socket.io-client';
import socketService from '../services/socket';
import { useAuth } from './AuthContext';
import type { SocketContextType, User, FileData } from '../types';

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket debe ser usado dentro de un SocketProvider');
  }
  return context;
};

interface SocketProviderProps {
  children: ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);

  useEffect(() => {
    if (isAuthenticated && token) {
      const newSocket = socketService.connect(token);
      setSocket(newSocket);

      newSocket.on('connect', () => {
        setConnected(true);
        console.log('✅ Socket conectado en contexto');
      });

      newSocket.on('disconnect', () => {
        setConnected(false);
        console.log('❌ Socket desconectado en contexto');
      });

      socketService.onUsersOnline(users => {
        setOnlineUsers(users);
      });

      return () => {
        socketService.disconnect();
        setSocket(null);
        setConnected(false);
      };
    } else {
      if (socket) {
        socketService.disconnect();
        setSocket(null);
        setConnected(false);
      }
    }
  }, [isAuthenticated, token]);

  const joinRoom = (room: string) => {
    socketService.joinRoom(room);
  };

  const sendMessage = (text: string, room: string, replyTo?: string, fileData?: FileData) => {
    socketService.sendMessage(text, room, replyTo, fileData?.url, fileData?.filename, fileData?.mimetype);
  };

  const sendPrivateMessage = (text: string, recipientId: string) => {
    socketService.sendPrivateMessage(text, recipientId);
  };

  const addReaction = (messageId: string, emoji: string) => {
    socketService.addReaction(messageId, emoji);
  };

  const deleteMessage = (messageId: string) => {
    socketService.deleteMessage(messageId);
  };

  const editMessage = (messageId: string, text: string) => {
    socketService.editMessage(messageId, text);
  };

  const markAsRead = (messageId: string) => {
    socketService.markAsRead(messageId);
  };

  const startTyping = (room: string) => {
    socketService.startTyping(room);
  };

  const stopTyping = (room: string) => {
    socketService.stopTyping(room);
  };

  const value: SocketContextType = {
    socket,
    connected,
    onlineUsers,
    joinRoom,
    sendMessage,
    sendPrivateMessage,
    addReaction,
    deleteMessage,
    editMessage,
    markAsRead,
    startTyping,
    stopTyping,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

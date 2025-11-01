import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import apiClient from '../services/api';
import socketService from '../services/socket';
import { useSocket } from './SocketContext';
import type { ChatContextType, Message } from '../types';

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat debe ser usado dentro de un ChatProvider');
  }
  return context;
};

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const { connected } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [privateMessages, setPrivateMessages] = useState<Map<string, Message[]>>(new Map());
  const [currentRoom, setCurrentRoom] = useState('general');
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);

  useEffect(() => {
    if (connected) {
      loadMessages(currentRoom);

      socketService.onMessageReceive((message: Message) => {
        if (message.room === currentRoom) {
          setMessages(prev => [...prev, message]);
        }
      });

      socketService.onPrivateMessageReceive((message: Message) => {
        const otherUserId = message.user.id === message.recipient?.id ? message.user.id : message.recipient?.id;

        if (otherUserId) {
          setPrivateMessages(prev => {
            const updated = new Map(prev);
            const existing = updated.get(otherUserId) || [];
            updated.set(otherUserId, [...existing, message]);
            return updated;
          });
        }
      });

      socketService.onReactionUpdate(data => {
        setMessages(prev =>
          prev.map(msg => (msg._id === data.messageId ? { ...msg, reactions: data.reactions } : msg))
        );
      });

      // Listener: Mensaje eliminado
      socketService.onMessageDeleted(data => {
        setMessages(prev =>
          prev.map(msg =>
            msg._id === data.messageId ? { ...msg, isDeleted: true, text: 'Este mensaje ha sido eliminado' } : msg
          )
        );
      });

      // Listener: Mensaje editado
      socketService.onMessageEdited((editedMessage: Message) => {
        setMessages(prev => prev.map(msg => (msg._id === editedMessage._id ? editedMessage : msg)));
      });

      // Listener: Mensaje leído
      socketService.onMessageReadUpdate(data => {
        setMessages(prev => prev.map(msg => (msg._id === data.messageId ? { ...msg, readBy: data.readBy } : msg)));
      });

      socketService.onTypingUpdate(data => {
        if (data.room === currentRoom) {
          setTypingUsers(prev => {
            const updated = new Set(prev);
            if (data.isTyping) {
              updated.add(data.username);
            } else {
              updated.delete(data.username);
            }
            return updated;
          });
        }
      });
    }

    return () => {
      socketService.removeAllListeners();
    };
  }, [connected, currentRoom]);

  const loadMessages = async (room: string) => {
    try {
      const response = await apiClient.getMessages(room);
      if (response.success) {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
    }
  };

  const loadPrivateMessages = async (recipientId: string) => {
    try {
      const response = await apiClient.getPrivateMessages(recipientId);
      if (response.success) {
        setPrivateMessages(prev => {
          const updated = new Map(prev);
          updated.set(recipientId, response.data.messages);
          return updated;
        });
      }
    } catch (error) {
      console.error('Error al cargar mensajes privados:', error);
    }
  };

  const value: ChatContextType = {
    messages,
    privateMessages,
    currentRoom,
    typingUsers,
    replyingTo,
    setCurrentRoom,
    setReplyingTo,
    loadMessages,
    loadPrivateMessages,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

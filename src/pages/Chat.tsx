import React, { useState } from 'react';
import { Box } from '@mui/material';
import ChatHeader from '../components/Chat/ChatHeader';
import ChatSidebar from '../components/Chat/ChatSidebar';
import MessageInput from '../components/Chat/MessageInput';
import MessageList from '../components/Chat/MessageList';
import { useChat } from '../contexts/ChatContext';
import { useSocket } from '../contexts/SocketContext';

const Chat: React.FC = () => {
  const { connected } = useSocket();
  const { currentRoom } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Box sx={{ height: '100vh', display: 'flex', width: '100%', overflow: 'hidden' }}>
      {/* Sidebar - 25% del ancho */}
      <Box
        sx={{
          width: { xs: sidebarOpen ? '100%' : '0', sm: '300px', md: '350px' },
          display: { xs: sidebarOpen ? 'block' : 'none', sm: 'block' },
          flexShrink: 0,
          height: '100%',
          borderRight: 1,
          borderColor: 'divider',
        }}>
        <ChatSidebar onClose={() => setSidebarOpen(false)} />
      </Box>

      {/* Main Chat Area - 75% del ancho */}
      <Box
        sx={{
          flexGrow: 1,
          display: { xs: sidebarOpen ? 'none' : 'flex', sm: 'flex' },
          flexDirection: 'column',
          height: '100%',
          width: { xs: '100%', sm: 'calc(100% - 300px)', md: 'calc(100% - 350px)' },
          bgcolor: 'background.default',
        }}>
        {/* Header */}
        <ChatHeader room={currentRoom} connected={connected} onMenuClick={() => setSidebarOpen(true)} />

        {/* Messages - Ocupa el espacio restante */}
        <Box sx={{ flexGrow: 1, overflow: 'hidden', width: '100%' }}>
          <MessageList />
        </Box>

        {/* Input - Siempre al final */}
        <MessageInput />
      </Box>
    </Box>
  );
};

export default Chat;

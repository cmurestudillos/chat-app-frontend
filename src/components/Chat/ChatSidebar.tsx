import React, { useState, useEffect } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Divider,
  IconButton,
  Badge,
  Paper,
  Tabs,
  Tab,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import TagIcon from '@mui/icons-material/Tag';
import PersonIcon from '@mui/icons-material/Person';
import GroupIcon from '@mui/icons-material/Group';
import CodeIcon from '@mui/icons-material/Code';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { useChat } from '../../contexts/ChatContext';
import apiClient from '../../services/api';
import type { User } from '../../types';

interface ChatSidebarProps {
  onClose: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ onClose }) => {
  const { user, logout } = useAuth();
  const { onlineUsers, joinRoom } = useSocket();
  const { setCurrentRoom, currentRoom } = useChat();
  const [tabValue, setTabValue] = useState(0);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedPrivateChat, setSelectedPrivateChat] = useState<string | null>(null);

  const rooms = [
    { id: 'general', name: 'General', icon: <GroupIcon /> },
    { id: 'tech', name: 'Tecnología', icon: <CodeIcon /> },
    { id: 'random', name: 'Random', icon: <SportsEsportsIcon /> },
  ];

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await apiClient.getUsers();
        if (response.success) {
          setAllUsers(response.data.users);
        }
      } catch (error) {
        console.error('Error al cargar usuarios:', error);
      }
    };
    loadUsers();
  }, []);

  const handleRoomClick = (roomId: string) => {
    setCurrentRoom(roomId);
    joinRoom(roomId);
    setSelectedPrivateChat(null);
    onClose();
  };

  const handleUserClick = (userId: string, username: string) => {
    setSelectedPrivateChat(userId);
    setCurrentRoom(`Chat con ${username}`);
    onClose();
    // Aquí puedes cargar mensajes privados si lo deseas
    // loadPrivateMessages(userId);
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <Paper
      elevation={2}
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 0,
        overflow: 'hidden',
      }}>
      {/* User Info */}
      <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              variant="dot"
              sx={{
                '& .MuiBadge-badge': {
                  backgroundColor: '#44b700',
                  color: '#44b700',
                  boxShadow: '0 0 0 2px white',
                },
              }}>
              <Avatar src={user?.avatar} alt={user?.username} sx={{ mr: 2 }} />
            </Badge>
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                {user?.username}
              </Typography>
              <Typography variant="caption">{user?.email}</Typography>
            </Box>
          </Box>
          <IconButton onClick={handleLogout} sx={{ color: 'white' }}>
            <LogoutIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Tabs */}
      <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} variant="fullWidth">
        <Tab icon={<TagIcon />} label="Salas" />
        <Tab icon={<PersonIcon />} label="Usuarios" />
      </Tabs>

      <Divider />

      {/* Content */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {tabValue === 0 ? (
          /* SALAS */
          <List>
            {rooms.map(room => (
              <ListItem key={room.id} disablePadding>
                <ListItemButton
                  selected={currentRoom === room.id && !selectedPrivateChat}
                  onClick={() => handleRoomClick(room.id)}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.light' }}>{room.icon}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography fontWeight={currentRoom === room.id ? 'bold' : 'normal'}>{room.name}</Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        ) : (
          /* USUARIOS */
          <List>
            {/* USUARIOS ONLINE */}
            {onlineUsers.length > 0 && (
              <>
                <ListItem>
                  <Typography variant="caption" color="text.secondary" sx={{ pl: 2, fontWeight: 'bold' }}>
                    ONLINE ({onlineUsers.length})
                  </Typography>
                </ListItem>
                {onlineUsers.map(u => (
                  <ListItem key={`online-${u.id}`} disablePadding>
                    <ListItemButton
                      selected={selectedPrivateChat === u.id}
                      onClick={() => handleUserClick(u.id, u.username)}>
                      <ListItemAvatar>
                        <Badge
                          overlap="circular"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          variant="dot"
                          sx={{
                            '& .MuiBadge-badge': {
                              backgroundColor: '#44b700',
                              color: '#44b700',
                              boxShadow: '0 0 0 2px white',
                            },
                          }}>
                          <Avatar src={u.avatar} alt={u.username} />
                        </Badge>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography fontWeight={selectedPrivateChat === u.id ? 'bold' : 'normal'}>
                            {u.username}
                          </Typography>
                        }
                        secondary="En línea"
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </>
            )}

            {/* TODOS LOS USUARIOS */}
            {allUsers.length > 0 && (
              <>
                <Divider sx={{ my: 1 }} />
                <ListItem>
                  <Typography variant="caption" color="text.secondary" sx={{ pl: 2, fontWeight: 'bold' }}>
                    TODOS LOS USUARIOS ({allUsers.length})
                  </Typography>
                </ListItem>
                {allUsers.map(u => (
                  <ListItem key={`all-${u.id}`} disablePadding>
                    <ListItemButton
                      selected={selectedPrivateChat === u.id}
                      onClick={() => handleUserClick(u.id, u.username)}>
                      <ListItemAvatar>
                        <Badge
                          overlap="circular"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          variant="dot"
                          invisible={!u.isOnline}
                          sx={{
                            '& .MuiBadge-badge': {
                              backgroundColor: '#44b700',
                              color: '#44b700',
                              boxShadow: '0 0 0 2px white',
                            },
                          }}>
                          <Avatar src={u.avatar} alt={u.username} />
                        </Badge>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography fontWeight={selectedPrivateChat === u.id ? 'bold' : 'normal'}>
                            {u.username}
                          </Typography>
                        }
                        secondary={u.isOnline ? 'En línea' : 'Desconectado'}
                        secondaryTypographyProps={{
                          sx: { color: u.isOnline ? 'success.main' : 'text.secondary' },
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </>
            )}
          </List>
        )}
      </Box>
    </Paper>
  );
};

export default ChatSidebar;

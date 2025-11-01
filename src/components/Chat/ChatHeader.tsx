import React from 'react';
import { Box, Typography, IconButton, Chip } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

interface ChatHeaderProps {
  room: string;
  connected: boolean;
  onMenuClick: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ room, connected, onMenuClick }) => {
  return (
    <Box
      sx={{
        p: 2,
        borderBottom: 1,
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        bgcolor: 'background.paper',
        minHeight: '64px',
        flexShrink: 0,
        width: '100%',
      }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton edge="start" onClick={onMenuClick} sx={{ mr: 1, display: { sm: 'none' } }}>
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" fontWeight="bold">
          # {room}
        </Typography>
      </Box>

      <Chip
        icon={<FiberManualRecordIcon sx={{ fontSize: 12 }} />}
        label={connected ? 'Conectado' : 'Desconectado'}
        size="small"
        color={connected ? 'success' : 'error'}
        sx={{ fontWeight: 'bold' }}
      />
    </Box>
  );
};

export default ChatHeader;

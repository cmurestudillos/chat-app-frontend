import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Paper,
  Avatar,
  Typography,
  Chip,
  IconButton,
  Popover,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from '@mui/material';
import AddReactionIcon from '@mui/icons-material/AddReaction';
import ReplyIcon from '@mui/icons-material/Reply';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ImageIcon from '@mui/icons-material/Image';
import AudioFileIcon from '@mui/icons-material/AudioFile';
import DoneIcon from '@mui/icons-material/Done';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import type { Message } from '../../types';

const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏', '🔥', '🎉'];

const MessageList: React.FC = () => {
  const { messages, typingUsers, setReplyingTo } = useChat();
  const { user: currentUser } = useAuth();
  const { addReaction, deleteMessage, editMessage, markAsRead } = useSocket();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [hoveredMessage, setHoveredMessage] = useState<string | null>(null);
  const [reactionAnchor, setReactionAnchor] = useState<{
    element: HTMLElement;
    messageId: string;
  } | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<{
    element: HTMLElement;
    message: Message;
  } | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [editText, setEditText] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingMessage, setDeletingMessage] = useState<Message | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Marcar mensajes como leídos al entrar en la sala
    messages.forEach(message => {
      if (
        message.user.username !== currentUser?.username &&
        !message.isDeleted &&
        (!message.readBy || !message.readBy.includes(currentUser?.id || ''))
      ) {
        markAsRead(message._id);
      }
    });
  }, [messages, currentUser, markAsRead]);

  const formatTime = (date: string) => {
    return format(new Date(date), 'HH:mm', { locale: es });
  };

  const handleReactionClick = (event: React.MouseEvent<HTMLElement>, messageId: string) => {
    setReactionAnchor({ element: event.currentTarget, messageId });
  };

  const handleReactionClose = () => {
    setReactionAnchor(null);
  };

  const handleAddReaction = (messageId: string, emoji: string) => {
    addReaction(messageId, emoji);
    handleReactionClose();
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, message: Message) => {
    setMenuAnchor({ element: event.currentTarget, message });
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleReply = (message: Message) => {
    setReplyingTo(message);
    handleMenuClose();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    handleMenuClose();
  };

  const handleEditOpen = (message: Message) => {
    setEditingMessage(message);
    setEditText(message.text);
    setEditDialogOpen(true);
    handleMenuClose();
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setEditingMessage(null);
    setEditText('');
  };

  const handleEditSubmit = () => {
    if (editingMessage && editText.trim()) {
      editMessage(editingMessage._id, editText.trim());
      handleEditClose();
    }
  };

  const handleDeleteOpen = (message: Message) => {
    setDeletingMessage(message);
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteClose = () => {
    setDeleteDialogOpen(false);
    setDeletingMessage(null);
  };

  const handleDeleteConfirm = () => {
    if (deletingMessage) {
      deleteMessage(deletingMessage._id);
      handleDeleteClose();
    }
  };

  const handleDownload = (fileUrl: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = `http://localhost:3000${fileUrl}`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <InsertDriveFileIcon />;
    if (fileType.startsWith('image/')) return <ImageIcon />;
    if (fileType.startsWith('audio/')) return <AudioFileIcon />;
    return <InsertDriveFileIcon />;
  };

  const getReadIcon = (message: Message) => {
    const isOwn = message.user.username === currentUser?.username;
    if (!isOwn || !message.readBy) return null;

    const readCount = message.readBy.length;
    if (readCount === 0) {
      return <DoneIcon sx={{ fontSize: '0.9rem', ml: 0.5, opacity: 0.7 }} />;
    } else {
      return <DoneAllIcon sx={{ fontSize: '0.9rem', ml: 0.5, color: 'primary.main' }} />;
    }
  };

  const openReaction = Boolean(reactionAnchor);
  const openMenu = Boolean(menuAnchor);

  return (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        overflowY: 'auto',
        p: 2,
        bgcolor: '#f5f5f5',
      }}>
      {messages.length === 0 ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
          }}>
          <Typography variant="body1" color="text.secondary">
            No hay mensajes aún. ¡Sé el primero en escribir! 👋
          </Typography>
        </Box>
      ) : (
        <>
          {messages.map(message => {
            const isOwn = message.user.username === currentUser?.username;
            const reactions = message.reactions || {};
            const hasReactions = Object.keys(reactions).length > 0;
            const isDeleted = message.isDeleted;

            return (
              <Box
                key={message._id}
                onMouseEnter={() => !isDeleted && setHoveredMessage(message._id)}
                onMouseLeave={() => setHoveredMessage(null)}
                sx={{
                  display: 'flex',
                  justifyContent: isOwn ? 'flex-end' : 'flex-start',
                  mb: hasReactions ? 3 : 2,
                  width: '100%',
                  position: 'relative',
                  opacity: isDeleted ? 0.6 : 1,
                }}>
                {isOwn ? (
                  // MENSAJE PROPIO - DERECHA
                  <Box sx={{ maxWidth: '70%', display: 'flex', alignItems: 'flex-end', gap: 1 }}>
                    {/* Acciones Hover */}
                    {hoveredMessage === message._id && !isDeleted && (
                      <Box sx={{ display: 'flex', gap: 0.5, mr: 1 }}>
                        <Tooltip title="Reaccionar">
                          <IconButton
                            size="small"
                            onClick={e => handleReactionClick(e, message._id)}
                            sx={{
                              bgcolor: 'white',
                              boxShadow: 1,
                              '&:hover': { bgcolor: 'grey.100' },
                            }}>
                            <AddReactionIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Responder">
                          <IconButton
                            size="small"
                            onClick={() => handleReply(message)}
                            sx={{
                              bgcolor: 'white',
                              boxShadow: 1,
                              '&:hover': { bgcolor: 'grey.100' },
                            }}>
                            <ReplyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Más">
                          <IconButton
                            size="small"
                            onClick={e => handleMenuOpen(e, message)}
                            sx={{
                              bgcolor: 'white',
                              boxShadow: 1,
                              '&:hover': { bgcolor: 'grey.100' },
                            }}>
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    )}

                    <Box sx={{ position: 'relative' }}>
                      {/* Reply To */}
                      {message.replyTo && (
                        <Box
                          sx={{
                            mb: 0.5,
                            p: 0.5,
                            bgcolor: 'rgba(255,255,255,0.2)',
                            borderRadius: 1,
                            borderLeft: 2,
                            borderColor: 'white',
                          }}>
                          <Typography variant="caption" sx={{ color: 'white', opacity: 0.9 }}>
                            Respondiendo a: {message.replyTo.text}
                          </Typography>
                        </Box>
                      )}

                      <Paper
                        elevation={2}
                        sx={{
                          p: 1.5,
                          bgcolor: isDeleted ? 'grey.400' : '#1976d2',
                          color: 'white',
                          borderRadius: '12px 12px 0 12px',
                        }}>
                        {/* Archivo adjunto */}
                        {message.fileUrl && !isDeleted && (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              mb: message.text ? 1 : 0,
                              p: 1,
                              bgcolor: 'rgba(255,255,255,0.2)',
                              borderRadius: 1,
                              cursor: 'pointer',
                            }}
                            onClick={() => handleDownload(message.fileUrl!, message.fileName || 'archivo')}>
                            {getFileIcon(message.fileType)}
                            <Box sx={{ flexGrow: 1 }}>
                              <Typography variant="body2" noWrap>
                                {message.fileName || 'Archivo'}
                              </Typography>
                            </Box>
                            <IconButton size="small" sx={{ color: 'white' }}>
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        )}

                        {/* Texto */}
                        {message.text && (
                          <Box>
                            <Typography
                              variant="body1"
                              sx={{
                                wordBreak: 'break-word',
                                fontStyle: isDeleted ? 'italic' : 'normal',
                              }}>
                              {message.text}
                            </Typography>
                            {message.isEdited && !isDeleted && (
                              <Typography variant="caption" sx={{ display: 'inline', ml: 0.5, opacity: 0.7 }}>
                                (editado)
                              </Typography>
                            )}
                          </Box>
                        )}

                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mt: 0.5 }}>
                          <Typography
                            variant="caption"
                            sx={{
                              opacity: 0.9,
                              fontSize: '0.7rem',
                            }}>
                            {formatTime(message.createdAt)}
                          </Typography>
                          {getReadIcon(message)}
                        </Box>
                      </Paper>

                      {/* Reacciones */}
                      {hasReactions && !isDeleted && (
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: -20,
                            right: 8,
                            display: 'flex',
                            gap: 0.5,
                          }}>
                          {Object.entries(reactions).map(([emoji, count]) => (
                            <Chip
                              key={emoji}
                              label={`${emoji} ${count}`}
                              size="small"
                              onClick={() => handleAddReaction(message._id, emoji)}
                              sx={{
                                height: 24,
                                fontSize: '0.75rem',
                                bgcolor: 'white',
                                border: '1px solid',
                                borderColor: 'divider',
                                '&:hover': { bgcolor: 'grey.100', cursor: 'pointer' },
                              }}
                            />
                          ))}
                        </Box>
                      )}
                    </Box>

                    <Avatar src={message.user.avatar} alt={message.user.username} sx={{ width: 32, height: 32 }} />
                  </Box>
                ) : (
                  // MENSAJE DE OTRO - IZQUIERDA
                  <Box sx={{ maxWidth: '70%', display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <Avatar
                      src={message.user.avatar}
                      alt={message.user.username}
                      sx={{ width: 32, height: 32, mt: 0.5 }}
                    />
                    <Box sx={{ position: 'relative' }}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ ml: 1, fontWeight: 'bold', display: 'block', mb: 0.3 }}>
                        {message.user.username}
                      </Typography>

                      {/* Reply To */}
                      {message.replyTo && (
                        <Box
                          sx={{
                            mb: 0.5,
                            p: 0.5,
                            bgcolor: 'grey.100',
                            borderRadius: 1,
                            borderLeft: 2,
                            borderColor: 'primary.main',
                          }}>
                          <Typography variant="caption" color="text.secondary">
                            Respondiendo a: {message.replyTo.text}
                          </Typography>
                        </Box>
                      )}

                      <Paper
                        elevation={2}
                        sx={{
                          p: 1.5,
                          bgcolor: isDeleted ? 'grey.300' : 'white',
                          borderRadius: '12px 12px 12px 0',
                        }}>
                        {/* Archivo adjunto */}
                        {message.fileUrl && !isDeleted && (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              mb: message.text ? 1 : 0,
                              p: 1,
                              bgcolor: 'grey.100',
                              borderRadius: 1,
                              cursor: 'pointer',
                            }}
                            onClick={() => handleDownload(message.fileUrl!, message.fileName || 'archivo')}>
                            {getFileIcon(message.fileType)}
                            <Box sx={{ flexGrow: 1 }}>
                              <Typography variant="body2" noWrap>
                                {message.fileName || 'Archivo'}
                              </Typography>
                            </Box>
                            <IconButton size="small">
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        )}

                        {/* Texto */}
                        {message.text && (
                          <Box>
                            <Typography
                              variant="body1"
                              sx={{
                                wordBreak: 'break-word',
                                fontStyle: isDeleted ? 'italic' : 'normal',
                                color: isDeleted ? 'text.secondary' : 'text.primary',
                              }}>
                              {message.text}
                            </Typography>
                            {message.isEdited && !isDeleted && (
                              <Typography
                                variant="caption"
                                sx={{ display: 'inline', ml: 0.5, opacity: 0.7, color: 'text.secondary' }}>
                                (editado)
                              </Typography>
                            )}
                          </Box>
                        )}

                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            mt: 0.5,
                            opacity: 0.7,
                            fontSize: '0.7rem',
                            textAlign: 'right',
                            color: 'text.secondary',
                          }}>
                          {formatTime(message.createdAt)}
                        </Typography>
                      </Paper>

                      {/* Reacciones */}
                      {hasReactions && !isDeleted && (
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: -20,
                            left: 8,
                            display: 'flex',
                            gap: 0.5,
                          }}>
                          {Object.entries(reactions).map(([emoji, count]) => (
                            <Chip
                              key={emoji}
                              label={`${emoji} ${count}`}
                              size="small"
                              onClick={() => handleAddReaction(message._id, emoji)}
                              sx={{
                                height: 24,
                                fontSize: '0.75rem',
                                bgcolor: 'white',
                                border: '1px solid',
                                borderColor: 'divider',
                                '&:hover': { bgcolor: 'grey.100', cursor: 'pointer' },
                              }}
                            />
                          ))}
                        </Box>
                      )}
                    </Box>

                    {/* Acciones Hover */}
                    {hoveredMessage === message._id && !isDeleted && (
                      <Box sx={{ display: 'flex', gap: 0.5, ml: 1 }}>
                        <Tooltip title="Reaccionar">
                          <IconButton
                            size="small"
                            onClick={e => handleReactionClick(e, message._id)}
                            sx={{
                              bgcolor: 'white',
                              boxShadow: 1,
                              '&:hover': { bgcolor: 'grey.100' },
                            }}>
                            <AddReactionIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Responder">
                          <IconButton
                            size="small"
                            onClick={() => handleReply(message)}
                            sx={{
                              bgcolor: 'white',
                              boxShadow: 1,
                              '&:hover': { bgcolor: 'grey.100' },
                            }}>
                            <ReplyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Más">
                          <IconButton
                            size="small"
                            onClick={e => handleMenuOpen(e, message)}
                            sx={{
                              bgcolor: 'white',
                              boxShadow: 1,
                              '&:hover': { bgcolor: 'grey.100' },
                            }}>
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    )}
                  </Box>
                )}
              </Box>
            );
          })}

          {/* Popover Reacciones */}
          <Popover
            open={openReaction}
            anchorEl={reactionAnchor?.element}
            onClose={handleReactionClose}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'center',
            }}
            transformOrigin={{
              vertical: 'bottom',
              horizontal: 'center',
            }}>
            <Box sx={{ p: 1, display: 'flex', gap: 1 }}>
              {REACTION_EMOJIS.map(emoji => (
                <IconButton
                  key={emoji}
                  onClick={() => reactionAnchor && handleAddReaction(reactionAnchor.messageId, emoji)}
                  sx={{
                    fontSize: '1.5rem',
                    '&:hover': { transform: 'scale(1.3)', transition: 'transform 0.2s' },
                  }}>
                  {emoji}
                </IconButton>
              ))}
            </Box>
          </Popover>

          {/* Menu Más Opciones */}
          <Menu
            anchorEl={menuAnchor?.element}
            open={openMenu}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'left',
            }}>
            <MenuItem onClick={() => menuAnchor && handleReply(menuAnchor.message)}>
              <ListItemIcon>
                <ReplyIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Responder</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => menuAnchor && handleCopy(menuAnchor.message.text)}>
              <ListItemIcon>
                <ContentCopyIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Copiar texto</ListItemText>
            </MenuItem>
            {menuAnchor?.message.user.username === currentUser?.username && !menuAnchor?.message.isDeleted && (
              <>
                <MenuItem onClick={() => menuAnchor && handleEditOpen(menuAnchor.message)}>
                  <ListItemIcon>
                    <EditIcon fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText>Editar</ListItemText>
                </MenuItem>
                <MenuItem onClick={() => menuAnchor && handleDeleteOpen(menuAnchor.message)}>
                  <ListItemIcon>
                    <DeleteIcon fontSize="small" color="error" />
                  </ListItemIcon>
                  <ListItemText sx={{ color: 'error.main' }}>Eliminar</ListItemText>
                </MenuItem>
              </>
            )}
          </Menu>

          {/* Dialog Editar Mensaje */}
          <Dialog open={editDialogOpen} onClose={handleEditClose} maxWidth="sm" fullWidth>
            <DialogTitle>Editar Mensaje</DialogTitle>
            <DialogContent>
              <TextField
                autoFocus
                fullWidth
                multiline
                rows={3}
                value={editText}
                onChange={e => setEditText(e.target.value)}
                placeholder="Escribe tu mensaje..."
                sx={{ mt: 2 }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleEditClose}>Cancelar</Button>
              <Button onClick={handleEditSubmit} variant="contained" disabled={!editText.trim()}>
                Guardar
              </Button>
            </DialogActions>
          </Dialog>

          {/* Dialog Eliminar Mensaje */}
          <Dialog open={deleteDialogOpen} onClose={handleDeleteClose} maxWidth="xs" fullWidth>
            <DialogTitle>¿Eliminar mensaje?</DialogTitle>
            <DialogContent>
              <Typography variant="body2">
                Este mensaje será eliminado para todos. Esta acción no se puede deshacer.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDeleteClose}>Cancelar</Button>
              <Button onClick={handleDeleteConfirm} variant="contained" color="error">
                Eliminar
              </Button>
            </DialogActions>
          </Dialog>

          {/* Typing Indicator */}
          {typingUsers.size > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', ml: 5, mt: 1 }}>
              <Chip
                label={`${Array.from(typingUsers).join(', ')} está escribiendo...`}
                size="small"
                sx={{ bgcolor: 'grey.200' }}
              />
            </Box>
          )}

          <div ref={messagesEndRef} />
        </>
      )}
    </Box>
  );
};

export default MessageList;

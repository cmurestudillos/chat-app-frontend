import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  TextField,
  IconButton,
  Paper,
  Popover,
  CircularProgress,
  Alert,
  Snackbar,
  Typography,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import ImageIcon from '@mui/icons-material/Image';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';
import CloseIcon from '@mui/icons-material/Close';
import EmojiPicker, { type EmojiClickData } from 'emoji-picker-react';
import { useSocket } from '../../contexts/SocketContext';
import { useChat } from '../../contexts/ChatContext';
import apiClient from '../../services/api';

const MessageInput: React.FC = () => {
  const { sendMessage, startTyping, stopTyping } = useSocket();
  const { currentRoom, replyingTo, setReplyingTo } = useChat();
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [emojiAnchor, setEmojiAnchor] = useState<null | HTMLElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<any>(null);
  const [error, setError] = useState('');
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      startTyping(currentRoom);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      stopTyping(currentRoom);
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim() && !uploadedFile) return;

    try {
      const fileData = uploadedFile
        ? {
            url: uploadedFile.url,
            filename: uploadedFile.filename,
            mimetype: uploadedFile.mimetype,
          }
        : undefined;

      sendMessage(
        message.trim() || (uploadedFile ? uploadedFile.originalname : ''),
        currentRoom,
        replyingTo?._id,
        fileData
      );

      setMessage('');
      setUploadedFile(null);
      setReplyingTo(null);

      if (isTyping) {
        setIsTyping(false);
        stopTyping(currentRoom);
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      setError('Error al enviar mensaje');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
    handleTyping();
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setMessage(prev => prev + emojiData.emoji);
    setEmojiAnchor(null);
    inputRef.current?.focus();
  };

  const handleEmojiOpen = (event: React.MouseEvent<HTMLElement>) => {
    setEmojiAnchor(event.currentTarget);
  };

  const handleEmojiClose = () => {
    setEmojiAnchor(null);
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tamaño (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('El archivo no puede superar los 10MB');
      return;
    }

    setIsUploading(true);
    try {
      const response = await apiClient.uploadFile(file);
      if (response.success) {
        setUploadedFile(response.data);
      }
    } catch (error: any) {
      console.error('Error al subir archivo:', error);
      setError(error.response?.data?.message || 'Error al subir archivo');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioFile = new File([audioBlob], 'audio-recording.wav', { type: 'audio/wav' });

        setIsUploading(true);
        try {
          const response = await apiClient.uploadFile(audioFile);
          if (response.success) {
            setUploadedFile(response.data);
            setMessage('🎤 Mensaje de voz');
          }
        } catch (error) {
          console.error('Error al subir audio:', error);
          setError('Error al subir audio');
        } finally {
          setIsUploading(false);
        }

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error al acceder al micrófono:', error);
      setError('No se pudo acceder al micrófono');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const openEmoji = Boolean(emojiAnchor);

  return (
    <Paper
      component="form"
      onSubmit={handleSubmit}
      elevation={3}
      sx={{
        p: 2,
        borderTop: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        width: '100%',
        flexShrink: 0,
        bgcolor: 'background.paper',
      }}>
      {/* Reply Preview */}
      {replyingTo && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1,
            bgcolor: 'action.hover',
            borderRadius: 1,
            borderLeft: 3,
            borderColor: 'primary.main',
          }}>
          <Box>
            <Typography variant="caption" color="primary" fontWeight="bold">
              Respondiendo a {replyingTo.user.username}
            </Typography>
            <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
              {replyingTo.text}
            </Typography>
          </Box>
          <IconButton size="small" onClick={() => setReplyingTo(null)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {/* File Preview */}
      {uploadedFile && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1,
            bgcolor: 'success.light',
            borderRadius: 1,
          }}>
          <Typography variant="body2" sx={{ color: 'success.dark' }}>
            📎 {uploadedFile.originalname}
          </Typography>
          <IconButton size="small" onClick={handleRemoveFile}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {/* Input Area */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {/* Botón Emoji */}
        <IconButton
          color="primary"
          size="small"
          onClick={handleEmojiOpen}
          disabled={isUploading}
          sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
          <EmojiEmotionsIcon />
        </IconButton>

        {/* Popover Emoji */}
        <Popover
          open={openEmoji}
          anchorEl={emojiAnchor}
          onClose={handleEmojiClose}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}>
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            width={350}
            height={400}
            searchPlaceholder="Buscar emoji..."
            previewConfig={{ showPreview: false }}
          />
        </Popover>

        {/* Botón Adjuntar */}
        <IconButton
          color="primary"
          size="small"
          onClick={handleFileClick}
          disabled={isUploading}
          sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
          <AttachFileIcon />
        </IconButton>
        <input ref={fileInputRef} type="file" hidden onChange={handleFileChange} accept=".pdf,.doc,.docx,.txt,.zip" />

        {/* Botón Imagen */}
        <IconButton
          color="primary"
          size="small"
          onClick={handleImageClick}
          disabled={isUploading}
          sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
          <ImageIcon />
        </IconButton>
        <input ref={imageInputRef} type="file" hidden onChange={handleFileChange} accept="image/*" />

        {/* Input Texto */}
        <TextField
          inputRef={inputRef}
          fullWidth
          placeholder={isRecording ? 'Grabando...' : 'Escribe un mensaje...'}
          value={message}
          onChange={handleChange}
          variant="outlined"
          size="small"
          autoComplete="off"
          multiline
          maxRows={4}
          disabled={isUploading || isRecording}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              bgcolor: 'background.default',
            },
          }}
        />

        {/* Botón Enviar, Micrófono o Stop */}
        {isUploading ? (
          <CircularProgress size={24} />
        ) : isRecording ? (
          <IconButton
            onClick={handleStopRecording}
            sx={{
              bgcolor: 'error.main',
              color: 'white',
              '&:hover': { bgcolor: 'error.dark' },
            }}>
            <StopIcon />
          </IconButton>
        ) : message.trim() || uploadedFile ? (
          <IconButton
            type="submit"
            color="primary"
            sx={{
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': { bgcolor: 'primary.dark' },
            }}>
            <SendIcon />
          </IconButton>
        ) : (
          <IconButton color="primary" onClick={handleStartRecording} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
            <MicIcon />
          </IconButton>
        )}
      </Box>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={() => setError('')} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Paper>
  );
};

export default MessageInput;

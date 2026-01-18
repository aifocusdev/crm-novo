'use client';

import { useRef, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  onSendMessage: (content: string) => void;
  disabled?: boolean;
};

export function ChatMessageInput({ onSendMessage, disabled = false }: Props) {
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleChangeMessage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(event.target.value);
  }, []);

  const handleSendMessage = useCallback(() => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage || disabled) return;

    onSendMessage(trimmedMessage);
    setMessage('');
  }, [message, disabled, onSendMessage]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      // Send on Enter, new line on Shift+Enter
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );

  const handleAttach = useCallback(() => {
    if (fileRef.current) {
      fileRef.current.click();
    }
  }, []);

  return (
    <Box
      sx={{
        p: 2,
        borderTop: (theme) => `solid 1px ${theme.palette.divider}`,
        bgcolor: 'background.paper',
      }}
    >
      <Stack direction="row" spacing={1} alignItems="flex-end">
        <TextField
          fullWidth
          multiline
          maxRows={4}
          value={message}
          onChange={handleChangeMessage}
          onKeyDown={handleKeyDown}
          placeholder="Digite sua mensagem..."
          disabled={disabled}
          size="small"
          sx={{
            '& .MuiInputBase-root': {
              borderRadius: 2,
            },
          }}
        />

        <Stack direction="row" spacing={0.5}>
          <IconButton
            size="small"
            onClick={handleAttach}
            disabled={disabled}
            sx={{ color: 'text.secondary' }}
          >
            <Iconify icon={'solar:paperclip-bold' as any} width={20} />
          </IconButton>

          <IconButton
            size="small"
            color="primary"
            onClick={handleSendMessage}
            disabled={disabled || !message.trim()}
            sx={{
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': {
                bgcolor: 'primary.dark',
              },
              '&.Mui-disabled': {
                bgcolor: 'action.disabledBackground',
              },
            }}
          >
            <Iconify icon={'solar:plain-2-bold' as any} width={20} />
          </IconButton>
        </Stack>
      </Stack>

      <input type="file" ref={fileRef} style={{ display: 'none' }} />
    </Box>
  );
}

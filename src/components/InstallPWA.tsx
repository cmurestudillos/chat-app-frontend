import React from 'react';
import { Button, Snackbar, Alert, Box } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { usePWA } from '../hooks/usePWA';

const InstallPWA: React.FC = () => {
  const { isInstallable, isInstalled, installApp } = usePWA();
  const [showPrompt, setShowPrompt] = React.useState(true);

  if (isInstalled || !isInstallable) {
    return null;
  }

  return (
    <Snackbar
      open={showPrompt}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      onClose={() => setShowPrompt(false)}>
      <Alert
        severity="info"
        action={
          <Box>
            <Button color="inherit" size="small" startIcon={<DownloadIcon />} onClick={installApp}>
              Instalar
            </Button>
            <Button color="inherit" size="small" onClick={() => setShowPrompt(false)}>
              Después
            </Button>
          </Box>
        }>
        ¡Instala Chat App para una mejor experiencia!
      </Alert>
    </Snackbar>
  );
};

export default InstallPWA;

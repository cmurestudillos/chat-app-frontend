import React, { useEffect, useState } from 'react';
import { Snackbar, Button, Alert } from '@mui/material';
import { useRegisterSW } from 'virtual:pwa-register/react';

const UpdatePrompt: React.FC = () => {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW registrado:', r);
    },
    onRegisterError(error) {
      console.error('Error registrando SW:', error);
    },
  });

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  return (
    <>
      {offlineReady && (
        <Snackbar open autoHideDuration={6000} onClose={close}>
          <Alert onClose={close} severity="success">
            App lista para funcionar offline
          </Alert>
        </Snackbar>
      )}

      {needRefresh && (
        <Snackbar open onClose={close}>
          <Alert
            severity="info"
            action={
              <>
                <Button color="inherit" size="small" onClick={() => updateServiceWorker(true)}>
                  Actualizar
                </Button>
                <Button color="inherit" size="small" onClick={close}>
                  Después
                </Button>
              </>
            }>
            Nueva versión disponible
          </Alert>
        </Snackbar>
      )}
    </>
  );
};

export default UpdatePrompt;

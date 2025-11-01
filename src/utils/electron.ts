export const isElectron = () => {
  return !!window.electronAPI;
};

export const showNotification = (title: string, body: string) => {
  if (isElectron()) {
    window.electronAPI?.showNotification(title, body);
  } else {
    // Usar Web Notifications API
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  }
};

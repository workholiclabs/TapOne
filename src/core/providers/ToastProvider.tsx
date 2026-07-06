import React, { useEffect, ReactNode } from 'react';
import Toast from 'react-native-toast-message';
import { useUIStore } from '../../store/uiStore';

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const { toastMessage, toastType, hideToast } = useUIStore();

  useEffect(() => {
    if (toastMessage) {
      Toast.show({
        type: toastType,
        text1: toastType === 'success' ? 'Success' : toastType === 'error' ? 'Error' : 'Info',
        text2: toastMessage,
        onHide: hideToast,
      });
    }
  }, [toastMessage, toastType, hideToast]);

  return (
    <>
      {children}
      <Toast />
    </>
  );
};
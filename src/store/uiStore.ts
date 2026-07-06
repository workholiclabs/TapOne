import { create } from 'zustand';

interface UIState {
  isBottomSheetOpen: boolean;
  activeModal: string | null;
  toastMessage: string | null;
  toastType: 'success' | 'error' | 'info';
  setBottomSheetOpen: (isOpen: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isBottomSheetOpen: false,
  activeModal: null,
  toastMessage: null,
  toastType: 'info',
  setBottomSheetOpen: (isOpen) => set({ isBottomSheetOpen: isOpen }),
  openModal: (modalId) => set({ activeModal: modalId }),
  closeModal: () => set({ activeModal: null }),
  showToast: (message, type = 'info') =>
    set({ toastMessage: message, toastType: type }),
  hideToast: () => set({ toastMessage: null }),
}));

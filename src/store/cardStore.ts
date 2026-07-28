import { create } from 'zustand';
import { Card } from '../types/card';

interface CardState {
  selectedCardId: string | null;
  setSelectedCardId: (id: string | null) => void;
}

export const useCardStore = create<CardState>((set) => ({
  selectedCardId: null,
  setSelectedCardId: (id) => set({ selectedCardId: id }),
}));

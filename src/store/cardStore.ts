import { create } from 'zustand';
import { Card } from '../types/card';

interface CardState {
  cards: Card[];
  selectedCard: Card | null;
  isLoading: boolean;
  setCards: (cards: Card[]) => void;
  addCard: (card: Card) => void;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  removeCard: (cardId: string) => void;
  setSelectedCard: (card: Card | null) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useCardStore = create<CardState>((set) => ({
  cards: [],
  selectedCard: null,
  isLoading: false,
  setCards: (cards) => set({ cards }),
  addCard: (card) => set((state) => ({ cards: [...state.cards, card] })),
  updateCard: (cardId, updates) =>
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === cardId ? { ...card, ...updates } : card
      ),
      selectedCard:
        state.selectedCard?.id === cardId
          ? { ...state.selectedCard, ...updates }
          : state.selectedCard,
    })),
  removeCard: (cardId) =>
    set((state) => ({
      cards: state.cards.filter((card) => card.id !== cardId),
      selectedCard:
        state.selectedCard?.id === cardId ? null : state.selectedCard,
    })),
  setSelectedCard: (card) => set({ selectedCard: card }),
  setLoading: (isLoading) => set({ isLoading }),
}));

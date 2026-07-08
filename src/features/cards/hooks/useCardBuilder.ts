import { useCardEditorStore } from "../../../store/cardEditorStore";

export const useCardBuilder = () => {
  const store = useCardEditorStore();

  const isValid = () => {
    return (
      store.name.trim().length > 0 &&
      store.designation.trim().length > 0 &&
      store.company.trim().length > 0
    );
  };

  return {
    ...store,
    isValid,
  };
};

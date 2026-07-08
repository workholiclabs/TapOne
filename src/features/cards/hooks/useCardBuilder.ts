import { useCardEditorStore } from "../../../store/cardEditorStore";

export const useCardBuilder = () => {

  const store = useCardEditorStore();

  const reset = () => {

    store.setName("");
    store.setDesignation("");
    store.setCompany("");
    store.setPhone("");
    store.setEmail("");

  };

  const isValid = () => {

    return (
      store.name.trim().length > 0 &&
      store.designation.trim().length > 0 &&
      store.company.trim().length > 0
    );

  };

  return {

    ...store,

    reset,

    isValid,

  };

};
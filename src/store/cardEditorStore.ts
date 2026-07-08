import { create } from "zustand";

interface CardEditorState {
  name: string;
  designation: string;
  company: string;
  phone: string;
  email: string;

  setName: (value: string) => void;
  setDesignation: (value: string) => void;
  setCompany: (value: string) => void;
  setPhone: (value: string) => void;
  setEmail: (value: string) => void;
}

export const useCardEditorStore =
  create<CardEditorState>((set) => ({

    name: "Arjun Mehta",
    designation: "Product Designer",
    company: "TapOne Technologies",
    phone: "+91 9876543210",
    email: "arjun@tapone.app",

    setName: (name) => set({ name }),
    setDesignation: (designation) =>
      set({ designation }),
    setCompany: (company) =>
      set({ company }),
    setPhone: (phone) =>
      set({ phone }),
    setEmail: (email) =>
      set({ email }),

}));
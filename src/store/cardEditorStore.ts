import { create } from "zustand";

export interface CardLink {
  id: string;
  type: string;
  url: string;
}

export interface CardSocial {
  platform: string;
  url: string;
}

interface CardEditorState {
  name: string;
  designation: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  location: string;
  bio: string;
  avatar: string;

  templateId: string;
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  cardStyle: string;

  links: CardLink[];
  socials: CardSocial[];
  enableNFC: boolean;

  setName: (value: string) => void;
  setDesignation: (value: string) => void;
  setCompany: (value: string) => void;
  setPhone: (value: string) => void;
  setEmail: (value: string) => void;
  setWebsite: (value: string) => void;
  setLocation: (value: string) => void;
  setBio: (value: string) => void;
  setAvatar: (value: string) => void;

  setTemplateId: (value: string) => void;
  setPrimaryColor: (value: string) => void;
  setBackgroundColor: (value: string) => void;
  setTextColor: (value: string) => void;
  setFontFamily: (value: string) => void;
  setCardStyle: (value: string) => void;

  addLink: (type: string, url: string) => void;
  updateLink: (id: string, url: string) => void;
  removeLink: (id: string) => void;

  setSocial: (platform: string, url: string) => void;
  removeSocial: (platform: string) => void;

  setEnableNFC: (value: boolean) => void;

  applyTemplate: (template: {
    id: string;
    theme: {
      primaryColor: string;
      backgroundColor: string;
      textColor: string;
      fontFamily: string;
      style: string;
    };
  }) => void;

  reset: () => void;
  loadCard: (card: {
    name?: string;
    designation?: string;
    company?: string;
    phone?: string;
    email?: string;
    website?: string;
    location?: string;
    bio?: string;
    avatar?: string;
    templateId?: string;
    primaryColor?: string;
    fontFamily?: string;
    cardStyle?: string;
    links?: CardLink[];
    socials?: CardSocial[];
    enableNFC?: boolean;
  }) => void;
}

const initialState = {
  name: "",
  designation: "",
  company: "",
  phone: "",
  email: "",
  website: "",
  location: "",
  bio: "",
  avatar: "",

  templateId: "modern",
  primaryColor: "#632CCE",
  backgroundColor: "#FFFFFF",
  textColor: "#1A1A1A",
  fontFamily: "Inter",
  cardStyle: "rounded",

  links: [] as CardLink[],
  socials: [] as CardSocial[],
  enableNFC: true,
};

let linkIdCounter = 0;

export const useCardEditorStore = create<CardEditorState>((set) => ({
  ...initialState,

  setName: (name) => set({ name }),
  setDesignation: (designation) => set({ designation }),
  setCompany: (company) => set({ company }),
  setPhone: (phone) => set({ phone }),
  setEmail: (email) => set({ email }),
  setWebsite: (website) => set({ website }),
  setLocation: (location) => set({ location }),
  setBio: (bio) => set({ bio }),
  setAvatar: (avatar) => set({ avatar }),

  setTemplateId: (templateId) => set({ templateId }),
  setPrimaryColor: (primaryColor) => set({ primaryColor }),
  setBackgroundColor: (backgroundColor) => set({ backgroundColor }),
  setTextColor: (textColor) => set({ textColor }),
  setFontFamily: (fontFamily) => set({ fontFamily }),
  setCardStyle: (cardStyle) => set({ cardStyle }),

  addLink: (type, url) =>
    set((state) => ({
      links: [...state.links, { id: `link-${++linkIdCounter}`, type, url }],
    })),
  updateLink: (id, url) =>
    set((state) => ({
      links: state.links.map((l) => (l.id === id ? { ...l, url } : l)),
    })),
  removeLink: (id) =>
    set((state) => ({
      links: state.links.filter((l) => l.id !== id),
    })),

  setSocial: (platform, url) =>
    set((state) => {
      const existing = state.socials.find((s) => s.platform === platform);
      if (existing) {
        return {
          socials: state.socials.map((s) =>
            s.platform === platform ? { ...s, url } : s
          ),
        };
      }
      return { socials: [...state.socials, { platform, url }] };
    }),
  removeSocial: (platform) =>
    set((state) => ({
      socials: state.socials.filter((s) => s.platform !== platform),
    })),

  setEnableNFC: (enableNFC) => set({ enableNFC }),

  applyTemplate: (template) =>
    set({
      templateId: template.id,
      primaryColor: template.theme.primaryColor,
      backgroundColor: template.theme.backgroundColor,
      textColor: template.theme.textColor,
      fontFamily: template.theme.fontFamily,
      cardStyle: template.theme.style,
    }),

  reset: () => set({ ...initialState }),

  loadCard: (card) =>
    set({
      name: card.name || "",
      designation: card.designation || "",
      company: card.company || "",
      phone: card.phone || "",
      email: card.email || "",
      website: card.website || "",
      location: card.location || "",
      bio: card.bio || "",
      avatar: card.avatar || "",
      templateId: card.templateId || "modern",
      primaryColor: card.primaryColor || "#632CCE",
      fontFamily: card.fontFamily || "Inter",
      cardStyle: card.cardStyle || "rounded",
      links: card.links || [],
      socials: card.socials || [],
      enableNFC: card.enableNFC ?? true,
    }),
}));

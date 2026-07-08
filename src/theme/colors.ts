export const colors = {
  primary: "#632CCE",
  primaryLight: "#966EE0",
  primaryDark: "#4A1FA3",
  accent: "#A78BFA",

  background: "#FDFCFD",
  surface: "#FFFFFF",

  lavender: "#F1EDF8",
  lavenderDark: "#E2DAF0",

  border: "#EDE8F4",
  borderLight: "#F5F2F9",

  textPrimary: "#1A1A1A",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  textInverse: "#FFFFFF",

  success: "#22C55E",
  successLight: "#DCFCE7",
  warning: "#84CC16",
  warningLight: "#FEF9C3",
  error: "#EF4444",
  errorLight: "#FEE2E2",

  shadow: "rgba(99,44,206,0.08)",
  shadowDark: "rgba(99,44,206,0.16)",

  overlay: "rgba(0,0,0,0.5)",

  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",
} as const;

export type ColorKey = keyof typeof colors;

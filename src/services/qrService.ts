export interface QROptions {
  value: string;
  size?: number;
  color?: string;
  backgroundColor?: string;
  logo?: string;
  logoSize?: number;
  logoBorderRadius?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  quietZone?: number;
}

export interface QRTheme {
  dark: { fg: string; bg: string };
  light: { fg: string; bg: string };
  brand: { fg: string; bg: string };
  neon: { fg: string; bg: string };
}

export const QR_THEMES: QRTheme = {
  dark: { fg: '#FFFFFF', bg: '#1A1A2E' },
  light: { fg: '#1A1A2E', bg: '#FFFFFF' },
  brand: { fg: '#632CCE', bg: '#FFFFFF' },
  neon: { fg: '#00FF88', bg: '#0D0D0D' },
};

export function generateQRValue(slug: string): string {
  return `https://tapone.app/card/${slug}`;
}

export function getRecommendedSize(screenWidth: number): number {
  if (screenWidth < 360) return 160;
  if (screenWidth < 400) return 200;
  return 240;
}

export function getErrorCorrectionWithLogo(baseLevel: 'L' | 'M' | 'Q' | 'H'): 'L' | 'M' | 'Q' | 'H' {
  const upgradeMap: Record<string, string> = {
    L: 'M',
    M: 'Q',
    Q: 'H',
    H: 'H',
  };
  return (upgradeMap[baseLevel] || 'H') as 'L' | 'M' | 'Q' | 'H';
}

export type AccessibilityRole = 'none' | 'button' | 'header' | 'image' | 'link' | 'list' | 'listitem' | 'text' | 'search' | 'combobox' | 'adjustable' | 'summary' | 'alert' | 'checkbox' | 'radio' | 'menu' | 'menubar' | 'menuitem' | 'progressbar' | 'tab' | 'tabpanel' | 'toolbar' | 'timer' | 'status';

export interface AccessibilityProps {
  accessible?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: {
    disabled?: boolean;
    selected?: boolean;
    checked?: boolean | 'mixed';
    busy?: boolean;
    expanded?: boolean;
  };
  accessibilityActions?: Array<{
    name: string;
    label?: string;
  }>;
  onAccessibilityAction?: (event: { nativeEvent: { actionName: string } }) => void;
  importantForAccessibility?: 'auto' | 'yes' | 'no' | 'no-hide-descendants';
  accessibilityElementsHidden?: boolean;
  accessibilityViewIsModal?: boolean;
}

export interface ColorContrastResult {
  ratio: number;
  passes: {
    aa: boolean;
    aaa: boolean;
    aaLarge: boolean;
    aaaLarge: boolean;
  };
}

export function getAccessibilityProps(config: {
  label?: string;
  hint?: string;
  role?: AccessibilityRole;
  disabled?: boolean;
  selected?: boolean;
  checked?: boolean;
  expanded?: boolean;
}): AccessibilityProps {
  const props: AccessibilityProps = {
    accessible: true,
  };

  if (config.label) props.accessibilityLabel = config.label;
  if (config.hint) props.accessibilityHint = config.hint;
  if (config.role) props.accessibilityRole = config.role;

  if (config.disabled !== undefined || config.selected !== undefined || config.checked !== undefined || config.expanded !== undefined) {
    props.accessibilityState = {
      disabled: config.disabled,
      selected: config.selected,
      checked: config.checked,
      expanded: config.expanded,
    };
  }

  return props;
}

export function getButtonAccessibilityProps(label: string, disabled: boolean = false): AccessibilityProps {
  return getAccessibilityProps({
    label,
    role: 'button',
    disabled,
  });
}

export function getImageAccessibilityProps(label: string, decorative: boolean = false): AccessibilityProps {
  return {
    accessible: !decorative,
    accessibilityLabel: decorative ? undefined : label,
    accessibilityRole: 'image',
    importantForAccessibility: decorative ? 'no' : 'yes',
  };
}

export function getTextInputAccessibilityProps(label: string, value?: string, error?: string): AccessibilityProps {
  return {
    accessible: true,
    accessibilityLabel: `${label}${error ? `, Error: ${error}` : ''}`,
    accessibilityHint: error ? `Error: ${error}` : undefined,
    accessibilityRole: 'text',
  };
}

export function getListItemAccessibilityProps(index: number, total: number, label: string): AccessibilityProps {
  return getAccessibilityProps({
    label: `${label}, ${index + 1} of ${total}`,
    role: 'listitem',
  });
}

export function getTabAccessibilityProps(label: string, selected: boolean, index: number, total: number): AccessibilityProps {
  return getAccessibilityProps({
    label: `${label}, tab ${index + 1} of ${total}`,
    role: 'tab',
    selected,
  });
}

export function getAlertAccessibilityProps(message: string, type: 'info' | 'success' | 'warning' | 'error'): AccessibilityProps {
  return getAccessibilityProps({
    label: `${type}: ${message}`,
    role: 'alert',
  });
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r / 255, g / 255, b / 255].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function getContrastRatio(foreground: string, background: string): ColorContrastResult {
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);

  const fgLuminance = getLuminance(fg.r, fg.g, fg.b);
  const bgLuminance = getLuminance(bg.r, bg.g, bg.b);

  const lighter = Math.max(fgLuminance, bgLuminance);
  const darker = Math.min(fgLuminance, bgLuminance);

  const ratio = (lighter + 0.05) / (darker + 0.05);

  return {
    ratio: Math.round(ratio * 100) / 100,
    passes: {
      aa: ratio >= 4.5,
      aaa: ratio >= 7,
      aaLarge: ratio >= 3,
      aaaLarge: ratio >= 4.5,
    },
  };
}

export function getSuggestedTextColor(background: string): string {
  const bgRgb = hexToRgb(background);
  const luminance = getLuminance(bgRgb.r, bgRgb.g, bgRgb.b);

  return luminance > 0.179 ? '#000000' : '#FFFFFF';
}

export function getMinimumTouchTargetSize(): { width: number; height: number } {
  return { width: 44, height: 44 };
}

export function scaleFontSize(baseSize: number, scaleFactor: number): number {
  return Math.round(baseSize * scaleFactor);
}

export function getFontSizeForAccessibility(baseSize: number, scale: 'small' | 'medium' | 'large' | 'extra-large'): number {
  const scales: Record<string, number> = {
    small: 0.85,
    medium: 1,
    large: 1.15,
    'extra-large': 1.3,
  };
  return Math.round(baseSize * (scales[scale] || 1));
}

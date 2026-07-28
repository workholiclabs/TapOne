import { Linking, Share } from 'react-native';
import { trackCardShare } from './analyticsService';

export type SharePlatform = 'whatsapp' | 'linkedin' | 'twitter' | 'instagram' | 'email' | 'sms' | 'copy' | 'generic';

export interface ShareResult {
  success: boolean;
  platform: SharePlatform;
  error?: string;
}

function getWhatsAppUrl(url: string, message?: string): string {
  const text = message || `Check out my profile: ${url}`;
  return `whatsapp://send?text=${encodeURIComponent(text)}`;
}

function getLinkedInUrl(url: string): string {
  return `linkedin://shareArticle?mini=true&url=${encodeURIComponent(url)}`;
}

function getTwitterUrl(url: string, text?: string): string {
  const tweet = text || `Check out my profile: ${url}`;
  return `twitter://post?message=${encodeURIComponent(tweet)}`;
}

function getInstagramUrl(): string {
  return 'instagram://';
}

function getEmailUrl(url: string, subject?: string): string {
  const body = `Check out my profile: ${url}`;
  const sub = subject || 'My TapOne Card';
  return `mailto:?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
}

function getSmsUrl(url: string): string {
  const body = `Check out my profile: ${url}`;
  return `sms:&body=${encodeURIComponent(body)}`;
}

export async function shareToSocial(
  platform: SharePlatform,
  url: string,
  cardId: string,
  userId: string,
  options?: { message?: string; subject?: string }
): Promise<ShareResult> {
  try {
    let deepUrl: string;

    switch (platform) {
      case 'whatsapp':
        deepUrl = getWhatsAppUrl(url, options?.message);
        break;
      case 'linkedin':
        deepUrl = getLinkedInUrl(url);
        break;
      case 'twitter':
        deepUrl = getTwitterUrl(url, options?.message);
        break;
      case 'instagram':
        deepUrl = getInstagramUrl();
        break;
      case 'email':
        deepUrl = getEmailUrl(url, options?.subject);
        break;
      case 'sms':
        deepUrl = getSmsUrl(url);
        break;
      case 'copy':
        return { success: true, platform };
      default:
        deepUrl = '';
    }

    if (deepUrl) {
      const canOpen = await Linking.canOpenURL(deepUrl);
      if (canOpen) {
        await Linking.openURL(deepUrl);
      } else {
        await Share.share({
          message: options?.message || `Check out my profile: ${url}`,
          url,
        });
      }
    } else {
      await Share.share({
        message: options?.message || `Check out my profile: ${url}`,
        url,
      });
    }

    trackCardShare({ cardId, userId, method: 'link' }).catch(() => {});

    return { success: true, platform };
  } catch (error: unknown) {
    return { success: false, platform, error: error instanceof Error ? error.message : 'Failed to share' };
  }
}

export async function shareCard(
  url: string,
  cardId: string,
  userId: string,
  options?: { message?: string; subject?: string }
): Promise<ShareResult> {
  try {
    await Share.share({
      message: options?.message || `Check out my profile: ${url}`,
      url,
      title: options?.subject || 'My TapOne Card',
    });
    trackCardShare({ cardId, userId, method: 'link' }).catch(() => {});
    return { success: true, platform: 'generic' };
  } catch (error: unknown) {
    return { success: false, platform: 'generic', error: error instanceof Error ? error.message : 'Failed to share' };
  }
}

export function getPlatformIcon(platform: SharePlatform): string {
  const icons: Record<SharePlatform, string> = {
    whatsapp: 'logo-whatsapp',
    linkedin: 'logo-linkedin',
    twitter: 'logo-twitter',
    instagram: 'logo-instagram',
    email: 'mail-outline',
    sms: 'chatbubble-outline',
    copy: 'copy-outline',
    generic: 'share-outline',
  };
  return icons[platform];
}

export function getPlatformColor(platform: SharePlatform): string {
  const colors: Record<SharePlatform, string> = {
    whatsapp: '#25D366',
    linkedin: '#0A66C2',
    twitter: '#1DA1F2',
    instagram: '#E4405F',
    email: '#F59E0B',
    sms: '#EC4899',
    copy: '#6366F1',
    generic: '#6B7280',
  };
  return colors[platform];
}

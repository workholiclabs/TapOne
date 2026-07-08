export interface SocialPlatform {
  id: string;
  name: string;
  icon: string;
  color: string;
  placeholder: string;
  prefix: string;
  isRequired: boolean;
}

export const socialPlatforms: SocialPlatform[] = [
  { id: 'linkedin', name: 'LinkedIn', icon: 'logo-linkedin', color: '#0A66C2', placeholder: 'LinkedIn profile URL', prefix: 'https://linkedin.com/in/', isRequired: false },
  { id: 'twitter', name: 'Twitter / X', icon: 'logo-twitter', color: '#1DA1F2', placeholder: 'Twitter profile URL', prefix: 'https://twitter.com/', isRequired: false },
  { id: 'instagram', name: 'Instagram', icon: 'logo-instagram', color: '#E4405F', placeholder: 'Instagram profile URL', prefix: 'https://instagram.com/', isRequired: false },
  { id: 'github', name: 'GitHub', icon: 'logo-github', color: '#333333', placeholder: 'GitHub profile URL', prefix: 'https://github.com/', isRequired: false },
  { id: 'youtube', name: 'YouTube', icon: 'logo-youtube', color: '#FF0000', placeholder: 'YouTube channel URL', prefix: 'https://youtube.com/@', isRequired: false },
  { id: 'tiktok', name: 'TikTok', icon: 'logo-tiktok', color: '#000000', placeholder: 'TikTok profile URL', prefix: 'https://tiktok.com/@', isRequired: false },
];

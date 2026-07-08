export interface LinkType {
  id: string;
  label: string;
  icon: string;
  placeholder: string;
  prefix: string;
}

export const linkTypes: LinkType[] = [
  { id: 'website', label: 'Website', icon: 'globe-outline', placeholder: 'https://yourwebsite.com', prefix: 'https://' },
  { id: 'portfolio', label: 'Portfolio', icon: 'briefcase-outline', placeholder: 'https://yourportfolio.com', prefix: 'https://' },
  { id: 'calendly', label: 'Calendly', icon: 'calendar-outline', placeholder: 'https://calendly.com/yourname', prefix: 'https://' },
  { id: 'blog', label: 'Blog', icon: 'document-text-outline', placeholder: 'https://yourblog.com', prefix: 'https://' },
  { id: 'resume', label: 'Resume', icon: 'document-outline', placeholder: 'https://yourresume.com', prefix: 'https://' },
];

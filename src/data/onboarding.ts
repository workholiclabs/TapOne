export interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  image: string;
}

export const onboardingSlides: OnboardingSlide[] = [
  {
    id: '1',
    title: 'Create Your Digital Card',
    description: 'Design a stunning digital business card that represents your personal brand in seconds.',
    image: 'onboarding_create',
  },
  {
    id: '2',
    title: 'Share Anywhere',
    description: 'Share your card via QR codes, NFC smart cards, or a simple link.',
    image: 'onboarding_share',
  },
  {
    id: '3',
    title: 'Track Analytics',
    description: 'See who viewed your card, where they came from, and how they interacted.',
    image: 'onboarding_analytics',
  },
];

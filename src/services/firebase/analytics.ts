// Firebase Analytics removed - using console.log
// To enable Firebase, uncomment the code below:

/*
import { logEvent, setUserId, setUserProperties } from 'firebase/analytics';
import { analytics } from './config';

export const firebaseAnalytics = {
  logEvent: (eventName: string, params?: Record<string, string | number | boolean>) => {
    if (analytics) logEvent(analytics, eventName, params);
  },
  setUserId: (userId: string) => {
    if (analytics) setUserId(analytics, userId);
  },
  setUserProperties: (properties: Record<string, string>) => {
    if (analytics) setUserProperties(analytics, properties);
  },
};
*/

// Mock exports
export const firebaseAnalytics = {
  logEvent: (eventName: string, params?: Record<string, string | number | boolean>) => {
    console.log('[Analytics]', eventName, params);
  },
  setUserId: (userId: string) => {
    console.log('[Analytics] Set userId:', userId);
  },
  setUserProperties: (properties: Record<string, string>) => {
    console.log('[Analytics] Set user properties:', properties);
  },
  track: {
    cardViewed: (cardId: string) => console.log('[Analytics] card_viewed:', cardId),
    cardCreated: (cardId: string) => console.log('[Analytics] card_created:', cardId),
    cardShared: (cardId: string, type: string) => console.log('[Analytics] card_shared:', cardId, type),
    qrScanned: (cardId: string) => console.log('[Analytics] qr_scanned:', cardId),
    linkClicked: (cardId: string, url: string) => console.log('[Analytics] link_clicked:', cardId, url),
    profileUpdated: () => console.log('[Analytics] profile_updated'),
    subscriptionChanged: (plan: string) => console.log('[Analytics] subscription_changed:', plan),
  },
};

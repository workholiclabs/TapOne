function log(_eventName: string, _params?: Record<string, string | number | boolean>): void {
  if (__DEV__) {
    console.log(`[Analytics] ${_eventName}`, _params ?? '');
  }
}

function setUserId(_userId: string): void {
  if (__DEV__) {
    console.log(`[Analytics] Set userId: ${_userId}`);
  }
}

function setUserProperties(_properties: Record<string, string | null>): void {
  if (__DEV__) {
    console.log(`[Analytics] Set user properties:`, _properties);
  }
}

export const firebaseAnalytics = {
  logEvent: log,
  setUserId,
  setUserProperties,
  track: {
    cardViewed: (cardId: string) =>
      log('card_viewed', { card_id: cardId }),

    cardCreated: (cardId: string) =>
      log('card_created', { card_id: cardId }),

    cardUpdated: (cardId: string) =>
      log('card_updated', { card_id: cardId }),

    cardDeleted: (cardId: string) =>
      log('card_deleted', { card_id: cardId }),

    cardShared: (cardId: string, type: string) =>
      log('card_shared', { card_id: cardId, share_type: type }),

    qrScanned: (cardId: string) =>
      log('qr_scanned', { card_id: cardId }),

    nfcTapped: (cardId: string) =>
      log('nfc_tapped', { card_id: cardId }),

    linkClicked: (cardId: string, url: string) =>
      log('link_clicked', { card_id: cardId, url }),

    profileUpdated: () =>
      log('profile_updated'),

    onboardingCompleted: () =>
      log('onboarding_completed'),

    subscriptionChanged: (plan: string) =>
      log('subscription_changed', { plan }),

    screenView: (screenName: string) =>
      log('screen_view', { screen_name: screenName }),

    search: (query: string) =>
      log('search', { search_term: query }),
  },
};

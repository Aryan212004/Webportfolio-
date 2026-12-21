export function trackSignUp() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'sign_up' });
  }
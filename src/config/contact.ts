export const CONTACT_INFO = {
  brandName: 'Floraxen Labs',
  email: 'floraxenlabs@gmail.com',
  facebookUrl: 'https://facebook.com/floraxenlabs',
  instagramUrl: 'https://www.instagram.com/floraxenlabs/',
  whatsappDisplay: '+8801902646475',
  whatsappIntl: '8801902646475',
  whatsappUrl: 'https://wa.me/8801902646475',
  websiteUrl: 'https://floraxen-labs.vercel.app',
} as const;

export function buildWhatsAppUrl(prefilledMessage?: string): string {
  if (!prefilledMessage || !prefilledMessage.trim()) {
    return CONTACT_INFO.whatsappUrl;
  }
  return `${CONTACT_INFO.whatsappUrl}?text=${encodeURIComponent(prefilledMessage.trim())}`;
}

export function buildMailtoUrl(subject?: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject?.trim()) params.set('subject', subject.trim());
  if (body?.trim()) params.set('body', body.trim());
  const query = params.toString().replace(/\+/g, '%20');
  return query ? `mailto:${CONTACT_INFO.email}?${query}` : `mailto:${CONTACT_INFO.email}`;
}

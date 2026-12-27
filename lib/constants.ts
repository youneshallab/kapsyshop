export const SITE_CONFIG = {
  brandName: 'KAPSY',
  email: 'kapsyshop@gmail.com',
  whatsappNumber: '212655778278',
  whatsappDisplay: '+212 6 55 77 82 78',
  instagramHandle: '@kapsy_shop',
  instagramUrl: 'https://www.instagram.com/kapsy_shop',
  facebookUrl: 'https://www.facebook.com/kapsy_shop',
  authorName: 'Younes Hallab',
  authorUrl: 'https://github.com/youneshallab',
  currency: 'MAD',
  bankBeneficiary: 'KAPSY',
  bankRib: 'RIB123456789123456789',
} as const;

export const INFO_NAV_SLUGS = [
  'about',
  'contactus',
  'privacy',
  'terms',
  'shipping',
  'payment',
] as const;

export type InfoPageSlug = (typeof INFO_NAV_SLUGS)[number];

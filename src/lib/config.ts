// Central configuration. Read environment variables here only.

export const siteConfig = {
  name: 'N-Tech',
  description: 'Learn web development step by step, practise in the browser, and build with other developers.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
} as const;

export const featureFlags = {
  // Advertising stays off unless explicitly enabled. Even then, ads need consent.
  adsEnabled: process.env.NEXT_PUBLIC_ADS_ENABLED === 'true',
} as const;

export const limits = {
  postTitle: 120,
  postBody: 1000,
  postCode: 3000,
  commentBody: 500,
  projectTitle: 120,
  projectSummary: 800,
  projectStackItems: 12,
  joinMessage: 500,
  reportReason: 500,
  avatarBytes: 2 * 1024 * 1024,
  avatarTypes: ['image/png', 'image/jpeg', 'image/webp'] as const,
  pageSize: 20,
} as const;

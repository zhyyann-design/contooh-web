/**
 * Centralized Business Configuration — SENORUPA DIGITAL
 * Edit these values in one place to update contact links, social channels, and brand details across the entire site.
 */

export const WHATSAPP_NUMBER = '083143012680';

export const BUSINESS_CONFIG = {
  brandName: 'SENORUPA DIGITAL',
  brandShortName: 'SENORUPA',
  logoSrc: '/assets/aistudio/gl_20261205_004031_0000_3d9f99f3.png',
  whatsappNumber: WHATSAPP_NUMBER,
  countryCode: '62',
  studioTaglineId: 'Undangan digital yang dirancang penuh rasa untuk setiap momen bermakna.',
  studioLocationLabel: 'Indonesia · Studio Undangan Digital',
  copyrightYear: 2026,
  /**
   * Editable social links: leave `url` as null until official accounts are ready.
   * When `url` is null, the UI clearly indicates the channel is being prepared rather than linking to a fake profile.
   */
  socialLinks: [
    { id: 'instagram', label: 'Instagram', url: null as string | null, handlePlaceholder: 'Segera Hadir' },
    { id: 'pinterest', label: 'Pinterest', url: null as string | null, handlePlaceholder: 'Segera Hadir' },
    { id: 'tiktok', label: 'TikTok', url: null as string | null, handlePlaceholder: 'Segera Hadir' },
  ],
} as const;

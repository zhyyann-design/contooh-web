import { BUSINESS_CONFIG, WHATSAPP_NUMBER } from '../config/business';

export interface WhatsAppLinkResult {
  configured: boolean;
  href: string | null;
  formattedDisplayNumber: string | null;
  message: string;
}

/**
 * Normalizes a local Indonesian or international phone number string into
 * digits suitable for https://wa.me/<digits>.
 * Returns null if the number is empty or invalid.
 */
export function normalizeWhatsAppNumber(
  rawNumber: string | null | undefined,
  defaultCountryCode: string = BUSINESS_CONFIG.countryCode,
): string | null {
  if (!rawNumber) return null;
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 8) return null;

  if (digits.startsWith('0')) {
    return `${defaultCountryCode}${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Formats the configured phone number for human-readable display (e.g. 0831-4301-2680).
 */
export function formatDisplayPhoneNumber(rawNumber: string | null | undefined): string | null {
  if (!rawNumber) return null;
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 8) return null;
  return digits.replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3');
}

export function buildGeneralWhatsAppMessage(): string {
  return 'Hello SENORUPA DIGITAL, I would like to ask about your digital invitation services.';
}

export function buildInvitationWhatsAppMessage(invitationName: string): string {
  const cleanName = invitationName.trim();
  if (!cleanName) {
    return buildGeneralWhatsAppMessage();
  }
  return `Hello SENORUPA DIGITAL, I am interested in the ${cleanName} design. Could you share more information?`;
}

export function buildServiceWhatsAppMessage(serviceName: string): string {
  const cleanService = serviceName.trim();
  if (!cleanService) {
    return buildGeneralWhatsAppMessage();
  }
  return `Hello SENORUPA DIGITAL, I would like to discuss ${cleanService} for my upcoming celebration.`;
}

export function createWhatsAppLink(
  message: string = buildGeneralWhatsAppMessage(),
  overrideNumber: string | null | undefined = WHATSAPP_NUMBER,
): WhatsAppLinkResult {
  const normalized = normalizeWhatsAppNumber(overrideNumber);
  if (!normalized) {
    return {
      configured: false,
      href: null,
      formattedDisplayNumber: null,
      message,
    };
  }

  const encodedText = encodeURIComponent(message);
  return {
    configured: true,
    href: `https://wa.me/${normalized}?text=${encodedText}`,
    formattedDisplayNumber: formatDisplayPhoneNumber(overrideNumber),
    message,
  };
}

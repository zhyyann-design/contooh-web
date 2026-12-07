import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGeneralWhatsAppMessage,
  buildInvitationWhatsAppMessage,
  buildServiceWhatsAppMessage,
  createWhatsAppLink,
  formatDisplayPhoneNumber,
  normalizeWhatsAppNumber,
} from './whatsapp';
import { filterByCategory, formatStatValue } from './studioLogic';
import { INVITATION_COLLECTION, STUDIO_STATISTICS } from '../data/studioData';
import { WHATSAPP_NUMBER } from '../config/business';

test('normalizes configured Indonesian WHATSAPP_NUMBER into wa.me international digits', () => {
  assert.equal(WHATSAPP_NUMBER, '083143012680');
  assert.equal(normalizeWhatsAppNumber(WHATSAPP_NUMBER), '6283143012680');
  assert.equal(normalizeWhatsAppNumber('62 831-4301-2680'), '6283143012680');
  assert.equal(formatDisplayPhoneNumber(WHATSAPP_NUMBER), '0831-4301-2680');
});

test('isolates missing or invalid WhatsApp number configuration gracefully', () => {
  const unconfigured = createWhatsAppLink(buildGeneralWhatsAppMessage(), '');
  assert.equal(unconfigured.configured, false);
  assert.equal(unconfigured.href, null);

  const shortNumber = createWhatsAppLink(buildGeneralWhatsAppMessage(), '1234');
  assert.equal(shortNumber.configured, false);
  assert.equal(shortNumber.href, null);
});

test('builds URL-encoded general and invitation-specific wa.me links', () => {
  const general = createWhatsAppLink();
  assert.equal(general.configured, true);
  assert.ok(general.href?.startsWith('https://wa.me/6283143012680?text='));
  assert.ok(general.href?.includes(encodeURIComponent('SENORUPA DIGITAL')));

  const specificMessage = buildInvitationWhatsAppMessage('Seri Linen Botani');
  assert.equal(
    specificMessage,
    'Hello SENORUPA DIGITAL, I am interested in the Seri Linen Botani design. Could you share more information?',
  );
  const specific = createWhatsAppLink(specificMessage);
  assert.ok(specific.href?.includes(encodeURIComponent('Seri Linen Botani')));

  const serviceMsg = buildServiceWhatsAppMessage('Undangan Pernikahan Digital');
  assert.ok(serviceMsg.includes('Undangan Pernikahan Digital'));
});

test('renders honest placeholder statistics until real numbers are supplied, and interpolates numeric values cleanly', () => {
  for (const stat of STUDIO_STATISTICS) {
    assert.equal(stat.value, null);
    assert.equal(formatStatValue(stat, 0), '—');
    assert.equal(formatStatValue(stat, 1), '—');
  }

  const realMetric = { value: 120, suffix: '+', placeholderDisplay: '—' };
  assert.equal(formatStatValue(realMetric, 0), '0+');
  assert.equal(formatStatValue(realMetric, 0.5), '105+');
  assert.equal(formatStatValue(realMetric, 1), '120+');
});

test('filters invitation collection accurately by category', () => {
  const all = filterByCategory(INVITATION_COLLECTION, 'all');
  assert.equal(all.length, INVITATION_COLLECTION.length);

  const weddings = filterByCategory(INVITATION_COLLECTION, 'wedding');
  assert.ok(weddings.length >= 2);
  assert.ok(weddings.every((item) => item.categoryId === 'wedding'));
});

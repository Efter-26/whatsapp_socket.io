/**
 * Unit tests for message validation logic.
 */
const {
  isValidPhone,
  isValidMessage,
  MESSAGE_MAX_LENGTH,
  PHONE_REGEX,
} = require('../src/validators/message.validator');

describe('Message validation', () => {
  describe('isValidPhone', () => {
    it('accepts 10–15 digit strings', () => {
      expect(isValidPhone('1234567890')).toBe(true);
      expect(isValidPhone('12345678901')).toBe(true);
      expect(isValidPhone('123456789012345')).toBe(true);
    });

    it('accepts trimmed strings', () => {
      expect(isValidPhone('  1234567890  ')).toBe(true);
    });

    it('rejects non-strings', () => {
      expect(isValidPhone(1234567890)).toBe(false);
      expect(isValidPhone(null)).toBe(false);
      expect(isValidPhone(undefined)).toBe(false);
    });

    it('rejects too short or too long', () => {
      expect(isValidPhone('123456789')).toBe(false);
      expect(isValidPhone('1234567890123456')).toBe(false);
    });

    it('rejects non-digits', () => {
      expect(isValidPhone('+1234567890')).toBe(false);
      expect(isValidPhone('12-345-6789')).toBe(false);
      expect(isValidPhone('abc')).toBe(false);
    });
  });

  describe('isValidMessage', () => {
    it('accepts non-empty string within max length', () => {
      expect(isValidMessage('Hello')).toBe(true);
      expect(isValidMessage('a'.repeat(MESSAGE_MAX_LENGTH))).toBe(true);
    });

    it('accepts trimmed non-empty', () => {
      expect(isValidMessage('  hi  ')).toBe(true);
    });

    it('rejects empty or whitespace-only', () => {
      expect(isValidMessage('')).toBe(false);
      expect(isValidMessage('   ')).toBe(false);
    });

    it('rejects over max length', () => {
      expect(isValidMessage('a'.repeat(MESSAGE_MAX_LENGTH + 1))).toBe(false);
    });

    it('rejects non-strings', () => {
      expect(isValidMessage(123)).toBe(false);
      expect(isValidMessage(null)).toBe(false);
    });
  });

  describe('constants', () => {
    it('PHONE_REGEX matches valid phones', () => {
      expect('1234567890'.match(PHONE_REGEX)).toBeTruthy();
      expect('+123'.match(PHONE_REGEX)).toBeFalsy();
    });
    it('MESSAGE_MAX_LENGTH is 4096', () => {
      expect(MESSAGE_MAX_LENGTH).toBe(4096);
    });
  });
});

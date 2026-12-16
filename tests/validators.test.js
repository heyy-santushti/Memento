import { email, phone, required, minLen, validate, passwordStrength } from '../src/utils/validators';

describe('validation utilities (unit)', () => {
  test('accepts a valid email and rejects an invalid one', () => {
    expect(email('shyna@example.com')).toBe('');
    expect(email('not-an-email')).toMatch(/valid email/i);
  });
  test('validates required, minimum length and phone fields together', () => {
    const errors = validate(
      { name: 'A', phone: '123' },
      { name: [required('Name'), minLen(3, 'Name')], phone }
    );
    expect(errors.name).toBe('Name must be at least 3 characters.');
    expect(errors.phone).toMatch(/10-digit/);
  });
  test('reports password strength', () => {
    expect(passwordStrength('abc').label).toBe('Too short');
    expect(passwordStrength('StrongPass1!').score).toBe(4);
  });
});

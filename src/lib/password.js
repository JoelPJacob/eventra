/*
 * Password hashing for staff accounts created in Admin → Team (PBKDF2-SHA256, 120k rounds,
 * random 16-byte salt). Passwords are never stored in plain text.
 *
 * Phase 1 caveat: hashes are stored in the browser, so this only protects against casual
 * reading of localStorage. Move accounts and hashing to the server in Phase 2 (argon2/bcrypt).
 */
const ITERATIONS = 120000;
const enc = new TextEncoder();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export function newSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

export async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ITERATIONS }, key, 256);
  return toHex(bits);
}

/** Constant-time-ish comparison of two hex strings. */
export function safeEqual(a = '', b = '') {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Returns an error message, or '' when the password is strong enough. */
export function passwordProblem(pw) {
  if (pw.length < 8) return 'Use at least 8 characters';
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return 'Use letters and at least one number';
  return '';
}

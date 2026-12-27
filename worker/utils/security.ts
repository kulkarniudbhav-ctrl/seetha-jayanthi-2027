const BLOCKED_TERMS = ['<script', 'javascript:', 'onerror=', 'onload='];

export function generateShareToken(byteLength = 18): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function isValidShareToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{16,64}$/.test(token);
}

export function sanitizeText(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

export function validateSenderName(raw: string): { valid: boolean; value: string; error?: string } {
  const value = sanitizeText(raw).replace(/\s+/g, ' ');
  if (!value) {
    return { valid: false, value: '', error: 'Sender name is required.' };
  }
  if (value.length < 2 || value.length > 80) {
    return { valid: false, value, error: 'Sender name must be between 2 and 80 characters.' };
  }
  const lower = value.toLowerCase();
  if (BLOCKED_TERMS.some((term) => lower.includes(term))) {
    return { valid: false, value, error: 'Sender name contains invalid characters.' };
  }
  if (/^[\p{P}\p{S}\d\s]+$/u.test(value)) {
    return { valid: false, value, error: 'Please enter a valid name.' };
  }
  return { valid: true, value };
}

export function validateGreetingMessage(raw: string): { valid: boolean; value: string; error?: string } {
  const value = sanitizeText(raw);
  if (!value) {
    return { valid: false, value: '', error: 'Greeting message is required.' };
  }
  if (value.length < 4 || value.length > 500) {
    return { valid: false, value, error: 'Greeting message must be between 4 and 500 characters.' };
  }
  const lower = value.toLowerCase();
  if (BLOCKED_TERMS.some((term) => lower.includes(term))) {
    return { valid: false, value, error: 'Greeting message contains invalid characters.' };
  }
  return { valid: true, value };
}

export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeCsvCell(value: string | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  const needsQuotes = /[",\n\r]/.test(str);
  // Prevent CSV formula injection
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (needsQuotes || safe !== str) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function signAdminToken(payload: { sub: string; exp: number }, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  const sigBytes = new Uint8Array(sigBuffer);
  let binary = '';
  for (let i = 0; i < sigBytes.length; i++) {
    binary += String.fromCharCode(sigBytes[i]);
  }
  const sig = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${data}.${sig}`;
}

export async function verifyAdminToken(token: string, secret: string): Promise<{ sub: string; exp: number } | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [data, sig] = parts;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const sigBase64 = sig.replace(/-/g, '+').replace(/_/g, '/');
    const sigBinary = atob(sigBase64);
    const sigBytes = new Uint8Array(sigBinary.length);
    for (let i = 0; i < sigBinary.length; i++) {
      sigBytes[i] = sigBinary.charCodeAt(i);
    }
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(data));
    if (!valid) return null;
    const payloadJson = atob(data.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(payloadJson) as { sub: string; exp: number };
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

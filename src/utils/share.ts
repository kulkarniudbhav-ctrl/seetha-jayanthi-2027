export function buildShareMessage(template: string, senderName: string, shareUrl: string): string {
  return template.replace('{name}', senderName.trim()).replace('{url}', shareUrl);
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/**
 * Builds an SMS URI compatible with both iOS (`&body=`) and Android (`?body=`).
 */
export function buildSmsShareUrl(message: string, userAgent?: string): string {
  const ua = userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const isIOS = /iPad|iPhone|iPod/i.test(ua);
  const separator = isIOS ? '&' : '?';
  return `sms:${separator}body=${encodeURIComponent(message)}`;
}

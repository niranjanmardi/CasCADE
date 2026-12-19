import { SITE_CONFIG } from '@/data/siteConfig';

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function getWhatsAppShareUrl(url = SITE_CONFIG.siteUrl): string {
  const text = `Check out CasCade – Music. Mood. Movement. Download the official Android app: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function getTelegramShareUrl(url = SITE_CONFIG.siteUrl): string {
  const text = 'CasCade – Discover Music, Artists & Videos on Android';
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export async function shareNative(url = SITE_CONFIG.siteUrl): Promise<'shared' | 'copied' | 'unsupported'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: 'CasCade – Discover Music, Artists & Videos',
        text: 'Download CasCade v1.5.0 for Android — personalized Bento home feed, Artists, Videos & CasCade Wrapped.',
        url,
      });
      return 'shared';
    } catch {
      return 'unsupported';
    }
  }
  const copied = await copyToClipboard(url);
  return copied ? 'copied' : 'unsupported';
}

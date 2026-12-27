import { useState } from 'react';
import { Check, Copy, MessageCircle, MessageSquare, Share2 } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { buildShareMessage, buildSmsShareUrl, buildWhatsAppShareUrl } from '../../utils/share';
import type { ShareMethod } from '../../types/greeting';

interface SharePanelProps {
  shareToken: string;
  senderName: string;
  shareUrl: string;
}

export function SharePanel({ shareToken, senderName, shareUrl }: SharePanelProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const shareText = buildShareMessage(t.create.successStep.shareMessageTemplate, senderName, shareUrl);
  const whatsappUrl = buildWhatsAppShareUrl(shareText);
  const smsUrl = buildSmsShareUrl(shareText);
  const canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const recordShare = (method: ShareMethod) => {
    fetch(`/api/greetings/${encodeURIComponent(shareToken)}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shareMethod: method }),
    }).catch(() => undefined);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      recordShare('copy_link');
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback copy
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      recordShare('copy_link');
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleWebShare = async () => {
    if (!canWebShare) return;
    try {
      await navigator.share({
        title: t.brand.name,
        text: shareText,
        url: shareUrl,
      });
      recordShare('web_share');
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <div className="space-y-5">
      {/* Unique Link Box */}
      <div className="rounded-2xl bg-[#FDF9F0] border border-[#C5A15B]/60 p-4 space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#541C2A]">
          {t.create.successStep.linkLabel}
        </span>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label={t.create.successStep.linkLabel}
            onFocus={(e) => e.target.select()}
            className="flex-1 rounded-xl border border-[#C5A15B]/50 bg-white px-3.5 py-2.5 text-sm text-[#493326] font-mono min-h-[44px]"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-5 py-2.5 text-sm font-semibold min-h-[44px] transition-colors shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#F5D799]" aria-hidden="true" />
                <span>{t.create.successStep.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>{t.create.successStep.copyButton}</span>
              </>
            )}
          </button>
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          {copied ? t.create.successStep.copied : ''}
        </div>
      </div>

      {/* User-Initiated Share Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => recordShare('whatsapp')}
          className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1E6B43] hover:bg-[#175535] text-white px-6 py-3.5 text-sm sm:text-base font-semibold shadow-sm transition-colors min-h-[50px]"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
          <span>{t.create.successStep.whatsappButton}</span>
        </a>

        <a
          href={smsUrl}
          onClick={() => recordShare('sms')}
          className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#D58A24] hover:bg-[#C0781B] text-[#FFF4DF] px-6 py-3.5 text-sm sm:text-base font-semibold shadow-sm transition-colors min-h-[50px]"
        >
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
          <span>{t.create.successStep.smsButton}</span>
        </a>
      </div>

      {canWebShare && (
        <button
          type="button"
          onClick={handleWebShare}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#541C2A]/35 bg-white hover:bg-[#541C2A]/5 text-[#541C2A] px-6 py-3 text-sm font-semibold min-h-[48px] transition-colors"
        >
          <Share2 className="w-4 h-4" aria-hidden="true" />
          <span>{t.create.successStep.webShareButton}</span>
        </button>
      )}

      <p className="text-xs text-center text-[#493326]/75">{t.create.successStep.shareNote}</p>
    </div>
  );
}

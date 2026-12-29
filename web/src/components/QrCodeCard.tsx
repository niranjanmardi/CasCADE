import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeCardProps {
  url: string;
  label?: string;
}

export function QrCodeCard({ url, label = 'Scan with Android phone' }: QrCodeCardProps) {
  const [svgMarkup, setSvgMarkup] = useState('');

  useEffect(() => {
    let active = true;
    QRCode.toString(url, {
      type: 'svg',
      margin: 1,
      width: 148,
      color: {
        dark: '#1C1C1E',
        light: '#FFFFFF',
      },
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {
        if (active) setSvgMarkup('');
      });
    return () => {
      active = false;
    };
  }, [url]);

  return (
    <div className="liquid-glass-strong liquid-sheen inline-flex flex-col items-center gap-2.5 rounded-[22px] p-3.5 transition-transform duration-300 hover:scale-[1.02]">
      <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/95 p-1.5 shadow-sm">
        {svgMarkup ? (
          <div
            className="h-[132px] w-[132px] [&>svg]:h-full [&>svg]:w-full"
            aria-label={label}
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : (
          <div className="flex h-[132px] w-[132px] items-center justify-center text-xs text-zinc-500">
            QR ready
          </div>
        )}
      </div>
      <span className="text-[11px] font-semibold text-[#4A4A52]">{label}</span>
    </div>
  );
}

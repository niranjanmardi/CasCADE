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
      width: 152,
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
    <div className="inline-flex flex-col items-center gap-2 rounded-2xl border border-orange-200/70 bg-white/95 p-3 shadow-sm">
      {svgMarkup ? (
        <div
          className="h-[144px] w-[144px] [&>svg]:h-full [&>svg]:w-full"
          aria-label={label}
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : (
        <div className="flex h-[144px] w-[144px] items-center justify-center rounded-xl bg-orange-50 text-xs text-zinc-500">
          QR ready
        </div>
      )}
      <span className="text-[11px] font-medium text-zinc-600">{label}</span>
    </div>
  );
}

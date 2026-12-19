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
        dark: '#09090D',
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
    <div className="inline-flex flex-col items-center gap-2.5 rounded-2xl border border-white/10 bg-zinc-900/90 p-3.5">
      <div className="overflow-hidden rounded-xl bg-white p-2">
        {svgMarkup ? (
          <div
            className="h-[136px] w-[136px] [&>svg]:h-full [&>svg]:w-full"
            aria-label={label}
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : (
          <div className="flex h-[136px] w-[136px] items-center justify-center text-xs text-zinc-500">
            QR ready
          </div>
        )}
      </div>
      <span className="text-[11px] font-medium text-zinc-400">{label}</span>
    </div>
  );
}

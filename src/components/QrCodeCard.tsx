import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeCardProps {
  url: string;
  alt: string;
  sizeClassName?: string;
}

export function QrCodeCard({ url, alt, sizeClassName = 'w-32 h-32' }: QrCodeCardProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, {
      width: 240,
      margin: 2,
      color: {
        dark: '#060d18',
        light: '#f8fafc',
      },
    })
      .then((src) => {
        if (active) setDataUrl(src);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [url]);

  if (!dataUrl) {
    return (
      <div
        className={`${sizeClassName} rounded-lg bg-slate-800/80 border border-white/10 flex items-center justify-center text-[10px] text-slate-400 shrink-0`}
      >
        QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`${sizeClassName} rounded-lg bg-slate-50 p-1 shadow-md shrink-0`}
    />
  );
}

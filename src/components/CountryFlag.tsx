import { Flag } from 'lucide-react';

interface CountryFlagProps {
  code: string;
  alt: string;
  className?: string;
}

export function CountryFlag({ code, alt, className = '' }: CountryFlagProps) {
  const cleaned = code.trim().toLowerCase();

  if (!cleaned || !/^[a-z]{2}$/.test(cleaned)) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-slate-800/70 border border-white/10 text-slate-500 ${className}`}
      >
        <Flag className="w-1/3 h-1/3" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <span
      role="img"
      aria-label={alt}
      className={`relative inline-block overflow-hidden bg-slate-900 shadow-lg ring-1 ring-white/15 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`fi fi-${cleaned} flag-box block !w-full !h-full !bg-cover !bg-center`}
      />
    </span>
  );
}

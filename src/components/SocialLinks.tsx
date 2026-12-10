import { Facebook, Instagram, Linkedin } from 'lucide-react';
import type { SiteContent } from '../types';

type SocialLinksProps = {
  company: Pick<SiteContent['company'], 'instagram' | 'instagramLabel' | 'facebook' | 'tiktok' | 'linkedin'>;
  className: string;
};

function TikTokMark({ size = 19 }: { size?: number | string }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="18"
      viewBox="70 34 205 246"
      width={size}
    >
      <path d="M178 41 H218 V57 C218 78 238 92 267 92 V131 C248 131 231 126 218 119 V214 C218 250 190 273 155 273 C119 273 77 247 77 214 C77 176 108 145 149 141 V180 C129 183 116 197 116 214 C116 231 130 244 148 244 C166 244 178 231 178 214 Z" />
    </svg>
  );
}

export function SocialLinks({ company, className }: SocialLinksProps) {
  const links = [
    { label: 'Instagram', href: company.instagram, icon: Instagram },
    { label: 'Facebook', href: company.facebook, icon: Facebook },
    { label: 'TikTok', href: company.tiktok, icon: TikTokMark },
    { label: 'LinkedIn', href: company.linkedin, icon: Linkedin },
  ].filter((link) => link.href.trim() !== '');

  if (!links.length) return null;

  return (
    <div className={className} aria-label="Redes sociales">
      {links.map(({ label, href, icon: Icon }) => (
        <a
          aria-label={label === 'Instagram' && company.instagramLabel ? `${label} ${company.instagramLabel}` : label}
          href={href}
          key={label}
          rel="noopener noreferrer"
          target="_blank"
          title={label}
        >
          <Icon aria-hidden="true" size={19} />
        </a>
      ))}
    </div>
  );
}

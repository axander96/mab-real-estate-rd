import { Facebook, Instagram, Linkedin } from 'lucide-react';
import type { SiteContent } from '../types';

type SocialLinksProps = {
  company: Pick<SiteContent['company'], 'instagram' | 'instagramLabel' | 'facebook' | 'tiktok' | 'linkedin'>;
  className: string;
};

function TikTokMark() {
  return (
    <svg aria-hidden="true" fill="currentColor" height="19" viewBox="0 0 24 24" width="19">
      <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.07V2h-3.54v13.67a2.896 2.896 0 0 1-2.9 2.9 2.9 2.9 0 1 1 2.9-2.9v-3.54a6.44 6.44 0 1 0 6.44 6.44V9.6a8.26 8.26 0 0 0 4.84 1.56V7.62a4.8 4.8 0 0 1-3.97-.934Z" />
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

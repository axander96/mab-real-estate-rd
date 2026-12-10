import { Facebook, Instagram, Linkedin } from 'lucide-react';
import type { SiteContent } from '../types';

type SocialLinksProps = {
  company: Pick<SiteContent['company'], 'instagram' | 'instagramLabel' | 'facebook' | 'tiktok' | 'linkedin'>;
  className: string;
};

const tikTokIcon = 'https://img.icons8.com/ios/50/tiktok--v1.png';

function TikTokMark({ size = 19 }: { size?: number | string }) {
  return <img alt="" aria-hidden="true" className="social-tiktok-icon" height={size} src={tikTokIcon} width={size} />;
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

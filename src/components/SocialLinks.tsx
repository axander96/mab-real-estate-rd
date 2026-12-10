import { Facebook, Instagram, Linkedin } from 'lucide-react';
import type { SiteContent } from '../types';

type SocialLinksProps = {
  company: Pick<SiteContent['company'], 'instagram' | 'instagramLabel' | 'facebook' | 'tiktok' | 'linkedin'>;
  className: string;
};

const tikTokIcon = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAYAAAAeP4ixAAAACXBIWXMAAAsTAAALEwEAmpwYAAADFElEQVR4nO2aXYiNQRjHf47Fsliu7C5LW7ZordwRKa6PQkrulAuXSj5iXVoKuZGS0iYuXHDlRqlVy0pprQtWrM8QV5L9sGutfTX6T03TOfZ9OWffeev8azrnmed5533+Z56ZeWbmQAUVVPCv2AJ0AkNAlHIZlC/5pCTaA3A+KlKOJ+kJ88AocBCoJ33Uy5dR+RarZ+7I2DwYGg7LNxNmk2JQxnWEhzr5NhDH2MZiqIji+lcOIrcLDNpuIJc1IsNFZqCWrBH5rjbnSD4p+UDWiawGJoD3QE0Wicx26q6r7lrCsRKlSWSkAJFFwDvV3wQaskSk2qtvBvqlMzndVWAv0BgqEZtazCqgmweccRbiCHgVKpEfHhGzrtwVCYv5wC6nd4ImMtN7xy1grmNXEzqRMbU5w3uHKS+AHUBVCESWAkeALuCjeuBGDCK9zvevwIO0iJjp9KwzmP1i8VNylfcOQ2wf8MZ77u1UEjEp9UPZTijedwNrCrQxLnn6X95h8q5twB5g+VQRMalGj/PrbZykjThE4qKkRM7L5qWzAavS9Hm5QBu/JOdCItKswWvivlV1jd7ANeVz6ETapb/khFmfM5WaGF/rbZUnpJ8WEpHH0m+WvF9yn5Om+wiSyKD0dh/RJXlngjZTJ1ItnclmLfon2bbmpDfjBM1ckWayVHtkSHobRt2StxexXyW92Q3awzYjf0rmf+mJPJF+g+Q2yT1OCoLz63dKf0F1ecn34jhTTiKnpD8nuRb44JDZCqxUD9mV/wuwRPZXVHc0bSItim8zTppU1+qQiQqsJ+scu3HlZsvSJmLQIZtHzuxleuYYcB94rdAxYbdQ+gXAcz1nEk1CIFILPHPI2J4phhWOfY93CJEUUamz3ybHuRGNmfWOk+ZzE3DR2Y/0JjgtmTIitmc6nFzKFv+Wa0yJZrGVP3Ui7lpxGnjqHMYNK505oUSzVIjKScRH0mPQJIji+jcgwxCu3Hwslm/fiAG7Eh8i41dveRmPisz/zjKlQINIJLoMRVfAUdavpy3y6kL3TDZzfxiooIIK+IPfupUke82dgmkAAAAASUVORK5CYII=';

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

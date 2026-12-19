'use client';

import { portfolioService } from '@/core/services/PortfolioService';
import { Github, Linkedin, Mail } from 'lucide-react';

const TikTokIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

const socialIcons: Record<string, React.ElementType> = {
  github: Github,
  linkedin: Linkedin,
  tiktok: TikTokIcon,
  mail: Mail,
};

export default function Footer() {
  const { name, personalInfo, socialLinks } = portfolioService.getRawData();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-border/40 bg-card/30 backdrop-blur-md relative z-20 transition-colors py-8">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-muted-foreground">
        <p className="text-center sm:text-left">
          © {currentYear} <span className="text-foreground font-semibold">{name}</span> ({personalInfo?.fullname || 'Võ Anh Khải'}). All rights reserved.
        </p>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            {socialLinks.map((link) => {
              const Icon = socialIcons[link.platform.toLowerCase()] || Github;
              return (
                <a
                  key={link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary/80 rounded-lg transition-colors"
                  aria-label={link.label || link.platform}
                  title={link.label || link.platform}
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}
          </div>
          <span className="text-border/60 hidden sm:inline">|</span>
          <span className="text-xs text-muted-foreground/80 hidden sm:inline">
            Built with Next.js &amp; Tailwind CSS
          </span>
        </div>
      </div>
    </footer>
  );
}

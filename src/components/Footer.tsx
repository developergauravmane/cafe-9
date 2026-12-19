import { Phone, Instagram, Navigation, Sparkles } from 'lucide-react';
import { CafeCrest } from './CafeCrest';
import {
  CAFE_INSTAGRAM_URL,
  CAFE_MAPS_URL,
  CAFE_OWNER,
  CAFE_PHONE_NUMBER,
  CAFE_PHONE_URL,
} from '../data/cafeData';

interface FooterProps {
  extraBottomPadding?: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateMenu: () => void;
  onReplayIntro: () => void;
}

export function Footer({
  extraBottomPadding = false,
  onNavigateHome,
  onNavigateMenu,
  onReplayIntro,
}: FooterProps) {
  return (
    <footer
      className={`bg-surface-container-low border-t border-outline-variant pt-10 ${
        extraBottomPadding ? 'pb-28' : 'pb-10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <CafeCrest className="w-10 h-10 shrink-0" />
            <div>
              <p className="font-title text-lg font-semibold text-on-surface-container">
                CAFE #9
              </p>
              <p className="font-label text-xs font-medium text-primary tracking-wide">
                CAFE #9 IS ALWAYS FINE.
              </p>
            </div>
          </div>
          <p className="font-body text-sm text-on-surface-variant max-w-md leading-relaxed">
            Your favourite café in Umarkhed for delicious food, refreshing
            coffee, warm ambience, and memorable celebrations.
          </p>
          <p className="font-body text-sm text-on-surface-variant">
            Owner: {CAFE_OWNER} · Umarkhed, Maharashtra
          </p>
        </div>

        <div className="md:col-span-4 flex flex-col gap-3">
          <h3 className="font-title text-base font-semibold text-on-surface-container">
            Explore
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateHome('home')}
              className="text-left font-body text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigateHome('about')}
              className="text-left font-body text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={onNavigateMenu}
              className="text-left font-body text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => onNavigateHome('celebrations')}
              className="text-left font-body text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Celebrations
            </button>
            <button
              type="button"
              onClick={() => onNavigateHome('gallery')}
              className="text-left font-body text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => onNavigateHome('facilities')}
              className="text-left font-body text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Facilities
            </button>
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col gap-3">
          <h3 className="font-title text-base font-semibold text-on-surface-container">
            Connect
          </h3>
          <a
            href={CAFE_PHONE_URL}
            className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            <Phone className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>Call Us: {CAFE_PHONE_NUMBER}</span>
          </a>
          <a
            href={CAFE_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            <Instagram className="w-4 h-4 text-rose-500 shrink-0" aria-hidden="true" />
            <span>Instagram: @cafe9_umarkhed</span>
          </a>
          <a
            href={CAFE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Google Maps Directions</span>
          </a>
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-2 text-left font-body text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Replay 3D Intro</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-8 pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="font-body text-sm text-on-surface-variant">
          © 2026 Cafe #9. All Rights Reserved.
        </p>
        <p className="font-label text-xs font-medium text-primary tracking-wide">
          CAFE #9 IS ALWAYS FINE.
        </p>
      </div>
    </footer>
  );
}

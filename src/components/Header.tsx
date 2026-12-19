import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { CafeCrest } from './CafeCrest';

export type AppView = 'home' | 'menu';

interface HeaderProps {
  activeView: AppView;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateMenu: () => void;
  onOpenMobileNav: () => void;
}

const NAV_ITEMS: { label: string; sectionId?: string; isMenu?: boolean }[] = [
  { label: 'Home', sectionId: 'home' },
  { label: 'About Us', sectionId: 'about' },
  { label: 'Menu', isMenu: true },
  { label: 'Celebrations', sectionId: 'celebrations' },
  { label: 'Gallery', sectionId: 'gallery' },
  { label: 'Facilities', sectionId: 'facilities' },
  { label: 'Contact', sectionId: 'contact' },
];

export function Header({
  activeView,
  onNavigateHome,
  onNavigateMenu,
  onOpenMobileNav,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showBarSurface = activeView === 'menu' || scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        showBarSurface
          ? 'bg-surface/95 border-b border-outline-variant shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigateHome('home')}
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg cursor-pointer"
        >
          <CafeCrest className="w-10 h-10 shrink-0" />
          <span className="font-title text-xl font-semibold text-on-surface-container tracking-wide whitespace-nowrap">
            CAFE #9
          </span>
        </button>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.isMenu
              ? activeView === 'menu'
              : activeView === 'home' && item.sectionId === 'home';

            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  item.isMenu
                    ? onNavigateMenu()
                    : onNavigateHome(item.sectionId)
                }
                className={`group relative py-1 font-label text-sm font-medium tracking-wide transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer hover:text-primary ${
                  isActive ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 bg-primary origin-left transition-transform duration-200 ${
                    isActive
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateHome('contact')}
            className="hidden sm:inline-flex items-center justify-center px-6 py-2 rounded-full bg-primary text-on-primary font-label text-sm font-semibold transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Visit Us
          </button>
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container border border-outline-variant text-on-surface hover:border-primary hover:text-primary cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

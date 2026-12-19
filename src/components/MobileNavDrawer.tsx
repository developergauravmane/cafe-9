import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { AppView } from './Header';

interface MobileNavDrawerProps {
  open: boolean;
  activeView: AppView;
  onClose: () => void;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateMenu: () => void;
}

const LINKS: { label: string; sectionId?: string; isMenu?: boolean }[] = [
  { label: 'Home', sectionId: 'home' },
  { label: 'About Us', sectionId: 'about' },
  { label: 'Menu', isMenu: true },
  { label: 'Celebrations', sectionId: 'celebrations' },
  { label: 'Gallery', sectionId: 'gallery' },
  { label: 'Facilities', sectionId: 'facilities' },
  { label: 'Contact', sectionId: 'contact' },
];

export function MobileNavDrawer({
  open,
  activeView,
  onClose,
  onNavigateHome,
  onNavigateMenu,
}: MobileNavDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-nav-title"
      onClick={onClose}
    >
      <div
        className="rounded-xl bg-surface-container text-on-surface border border-outline-variant p-6 w-80 max-w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2
            id="mobile-nav-title"
            className="font-title text-xl font-semibold text-primary"
          >
            CAFE #9
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:text-primary cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex flex-col gap-1.5">
          {LINKS.map((link) => {
            const isActive = link.isMenu && activeView === 'menu';
            return (
              <button
                key={link.label}
                type="button"
                onClick={() => {
                  onClose();
                  if (link.isMenu) {
                    onNavigateMenu();
                  } else {
                    onNavigateHome(link.sectionId);
                  }
                }}
                className={`text-left px-4 py-2.5 rounded-lg font-label text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-primary bg-surface-container-high'
                    : 'text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

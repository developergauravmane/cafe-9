import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Header, type AppView } from './components/Header';
import { Footer } from './components/Footer';
import { MobileNavDrawer } from './components/MobileNavDrawer';
import { IntroOverlay } from './components/IntroOverlay';
import { HomePage } from './components/HomePage';
import { DigitalMenuPage } from './components/DigitalMenuPage';
import { CustomCursor, ScrollProgressBar } from './components/InteractiveChrome';
import type { MenuCategoryId } from './data/cafeData';

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'home';
  return window.location.hash.startsWith('#/menu') ? 'menu' : 'home';
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialView);
  const [menuCategory, setMenuCategory] = useState<MenuCategoryId | 'all'>('all');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [introReplayKey, setIntroReplayKey] = useState(0);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash.startsWith('#/menu')) {
        setActiveView('menu');
      } else {
        setActiveView('home');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.title =
      activeView === 'menu'
        ? 'Digital Menu | Cafe #9 Umarkhed'
        : 'Cafe #9 Umarkhed | Good Food, Great Vibes.';
  }, [activeView]);

  const handleNavigateHome = (sectionId?: string) => {
    const wasMenu = activeView === 'menu';
    setActiveView('home');
    if (window.location.hash.startsWith('#/menu')) {
      window.history.replaceState(null, '', sectionId ? `#${sectionId}` : '#home');
    }

    if (sectionId) {
      window.setTimeout(
        () => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        },
        wasMenu ? 60 : 0
      );
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateMenu = (initialCategory: MenuCategoryId | 'all' = 'all') => {
    setMenuCategory(initialCategory);
    setActiveView('menu');
    window.history.replaceState(null, '', '#/menu');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroReplayKey((prev) => prev + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-surface text-on-surface flex flex-col">
        <ScrollProgressBar />
        <CustomCursor />

        <IntroOverlay forceOpenKey={introReplayKey} />

        <Header
          activeView={activeView}
          onNavigateHome={handleNavigateHome}
          onNavigateMenu={() => handleNavigateMenu('all')}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <div className="flex-1">
          {activeView === 'home' ? (
            <HomePage onOpenDigitalMenu={handleNavigateMenu} />
          ) : (
            <DigitalMenuPage initialCategory={menuCategory} />
          )}
        </div>

        <Footer
          extraBottomPadding={activeView === 'menu'}
          onNavigateHome={handleNavigateHome}
          onNavigateMenu={() => handleNavigateMenu('all')}
          onReplayIntro={handleReplayIntro}
        />

        <MobileNavDrawer
          open={mobileNavOpen}
          activeView={activeView}
          onClose={() => setMobileNavOpen(false)}
          onNavigateHome={handleNavigateHome}
          onNavigateMenu={() => handleNavigateMenu('all')}
        />
      </div>
    </MotionConfig>
  );
}

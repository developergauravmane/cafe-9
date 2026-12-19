import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, UtensilsCrossed } from 'lucide-react';
import {
  CAFE9_MENU_DATA,
  type MenuCategoryId,
  type MenuItem,
} from '../data/cafeData';
import { SafeImage } from './SafeImage';
import { TiltCard } from './TiltCard';
import { CategoryIcon } from './CategoryIcon';

interface DigitalMenuPageProps {
  initialCategory?: MenuCategoryId | 'all';
}

const ORDERED_FILTERS: (MenuCategoryId | 'all')[] = [
  'all',
  ...CAFE9_MENU_DATA.map((c) => c.id),
];

export function DigitalMenuPage({
  initialCategory = 'all',
}: DigitalMenuPageProps) {
  const [activeCatId, setActiveCatId] = useState<MenuCategoryId | 'all'>(
    initialCategory
  );
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActiveCatId(initialCategory);
  }, [initialCategory]);

  const selectCategory = (catId: MenuCategoryId | 'all', scroll: boolean) => {
    setActiveCatId(catId);
    if (scroll) {
      const target = document.getElementById('menu-items-section');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) < 55) return;
    const currentIdx = ORDERED_FILTERS.indexOf(activeCatId);
    if (currentIdx === -1) return;

    if (deltaX < 0) {
      const nextIdx = (currentIdx + 1) % ORDERED_FILTERS.length;
      setActiveCatId(ORDERED_FILTERS[nextIdx]);
    } else {
      const prevIdx =
        (currentIdx - 1 + ORDERED_FILTERS.length) % ORDERED_FILTERS.length;
      setActiveCatId(ORDERED_FILTERS[prevIdx]);
    }
  };

  const selectedCategory =
    activeCatId === 'all'
      ? null
      : CAFE9_MENU_DATA.find((c) => c.id === activeCatId) || null;

  const displayedItems: { catLabel: string; item: MenuItem }[] = [];
  if (selectedCategory) {
    selectedCategory.items.forEach((item) => {
      displayedItems.push({ catLabel: selectedCategory.label, item });
    });
  } else {
    CAFE9_MENU_DATA.forEach((cat) => {
      cat.items.forEach((item) => {
        displayedItems.push({ catLabel: cat.label, item });
      });
    });
  }

  return (
    <main className="pt-20">
      {/* DIGITAL MENU HERO */}
      <section className="py-16 bg-surface-container-low border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-4">
          <div className="inline-flex items-center gap-2 self-start text-primary font-label text-xs font-medium tracking-[0.14em] uppercase">
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Cafe #9 Digital Menu · Suggested Highlights</span>
          </div>

          <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-on-surface-container leading-[1.08] max-w-4xl">
            CRAFTED FOR EVERY CRAVING.
          </h1>

          <p className="font-body text-base text-on-surface-variant max-w-prose leading-relaxed">
            Browse our 7 signature food and beverage categories—from wood-fired
            style pizzas and crispy burgers to thick cold coffee and warm
            brownies. Final availability is confirmed at the counter.
          </p>
        </div>
      </section>

      {/* CATEGORY CARDS OVERVIEW */}
      <section
        id="menu-categories"
        className="py-16 bg-surface border-b border-outline-variant scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
                Select a Category
              </span>
              <h2 className="font-headline text-3xl md:text-4xl font-semibold text-on-surface-container">
                Menu Categories
              </h2>
            </div>

            <button
              type="button"
              onClick={() => selectCategory('all', true)}
              className="self-start sm:self-auto px-6 py-2.5 rounded-full bg-surface-container border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-label text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              View All Items
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {CAFE9_MENU_DATA.map((cat, idx) => {
              const isSelected = activeCatId === cat.id;
              return (
                <TiltCard
                  key={cat.id}
                  style={{ animationDelay: `${idx * 0.45}s` }}
                  className={`float-card group relative rounded-xl overflow-hidden border aspect-[4/3] bg-surface-container shadow-lg ${
                    isSelected
                      ? 'border-primary ring-1 ring-primary'
                      : 'border-outline-variant hover:border-secondary'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectCategory(cat.id, true)}
                    className="relative w-full h-full text-left flex flex-col justify-end p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                  >
                    <SafeImage
                      src={cat.coverImage}
                      alt={cat.label}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-deep-black/75 to-deep-black/20" />
                    <div className="relative z-10 flex flex-col gap-1">
                      <span className="inline-flex items-center gap-1.5 font-label text-xs font-medium text-primary tabular-nums">
                        <CategoryIcon
                          categoryId={cat.id}
                          className="w-3.5 h-3.5 shrink-0"
                        />
                        <span>{cat.items.length} Items</span>
                      </span>
                      <h3 className="font-title text-lg font-semibold text-on-surface-container group-hover:text-primary transition-colors">
                        {cat.label}
                      </h3>
                      <p className="font-body text-xs text-on-surface leading-snug">
                        {cat.tagline}
                      </p>
                    </div>
                  </button>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE MENU BOOKLET ITEMS (NO PRICES) */}
      <section
        id="menu-items-section"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="py-16 bg-surface-container-low scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
                {selectedCategory
                  ? selectedCategory.tagline
                  : 'Suggested Selection · Swipe or Tap to Filter'}
              </span>
              <h2 className="font-headline text-3xl md:text-4xl font-semibold text-on-surface-container">
                {selectedCategory
                  ? selectedCategory.label
                  : 'All Menu Categories'}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter menu categories"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCatId === 'all'}
                onClick={() => selectCategory('all', false)}
                className={`px-4 py-2 rounded-full font-label text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  activeCatId === 'all'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                All
              </button>
              {CAFE9_MENU_DATA.map((cat) => {
                const isSelected = activeCatId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectCategory(cat.id, false)}
                    className={`px-4 py-2 rounded-full font-label text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCatId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
            >
              {displayedItems.map(({ catLabel, item }, idx) => (
                <TiltCard
                  key={`${catLabel}-${item.name}`}
                  style={{ animationDelay: `${(idx % 6) * 0.4}s` }}
                  className="float-card group flex flex-col rounded-xl bg-surface-container border border-outline-variant overflow-hidden shadow-lg hover:border-primary hover:shadow-[0_0_24px_rgba(245,196,0,0.12)]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-surface-container-low">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex flex-col gap-2 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-title text-lg font-semibold text-on-surface-container">
                        {item.name}
                      </h3>
                      <span className="font-label text-xs font-medium text-primary shrink-0 pt-1">
                        {item.badge}
                      </span>
                    </div>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {item.desc}
                    </p>
                    <div className="mt-auto pt-2">
                      <span className="font-label text-xs font-medium text-secondary tracking-wide">
                        {catLabel}
                      </span>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* FLOATING STICKY CATEGORY DOCK */}
      <div className="fixed bottom-4 sm:bottom-6 inset-x-0 z-30 flex justify-center px-3 sm:px-4 pointer-events-none">
        <nav
          aria-label="Floating menu category dock"
          className="pointer-events-auto max-w-full overflow-x-auto no-scrollbar flex items-center gap-1 p-1.5 rounded-full bg-deep-black/95 border border-outline-variant shadow-2xl"
        >
          <button
            type="button"
            onClick={() => selectCategory('all', true)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              activeCatId === 'all'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>All</span>
          </button>

          {CAFE9_MENU_DATA.map((cat) => {
            const isSelected = activeCatId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategory(cat.id, true)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <CategoryIcon
                  categoryId={cat.id}
                  className="w-3.5 h-3.5 shrink-0"
                />
                <span>{cat.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </main>
  );
}

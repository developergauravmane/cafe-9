import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UtensilsCrossed,
  Sparkles,
  PartyPopper,
  Armchair,
  Users,
  Utensils,
  ShoppingBag,
  Wifi,
  MessageCircle,
  ExternalLink,
  Store,
  MapPin,
  AtSign,
  Navigation,
  Map,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import {
  CAFE9_MENU_DATA,
  CAFE_IMAGES,
  CAFE_LOCATION,
  CAFE_MAPS_URL,
  CAFE_OWNER,
  CAFE_WHATSAPP_DISPLAY,
  CAFE_WHATSAPP_URL,
  CELEBRATION_CARDS,
  FACILITIES,
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  WHATSAPP_TILES,
  SIGNATURE_HIGHLIGHTS,
  type GalleryCategory,
  type MenuCategoryId,
} from '../data/cafeData';
import { SafeImage } from './SafeImage';
import { TiltCard } from './TiltCard';
import { CategoryIcon } from './CategoryIcon';
import { MagneticButton } from './InteractiveChrome';
import { CelebrationEnquiryModal } from './CelebrationEnquiryModal';
import { ContactFormCard } from './ContactFormCard';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onOpenDigitalMenu: (initialCategory?: MenuCategoryId | 'all') => void;
}

const FACILITY_ICONS = {
  seating: Armchair,
  decor: PartyPopper,
  groups: Users,
  dinein: Utensils,
  takeaway: ShoppingBag,
  wifi: Wifi,
};

type CelebrationOption =
  | 'Birthday'
  | 'Anniversary'
  | 'Friends & Family Get-Together'
  | 'Special Party'
  | 'Other';

function mapCelebrationTitle(title: string): CelebrationOption {
  if (title.includes('Birthday')) return 'Birthday';
  if (title.includes('Anniversary')) return 'Anniversary';
  if (title.includes('Get-Together')) return 'Friends & Family Get-Together';
  if (title.includes('Special')) return 'Special Party';
  return 'Other';
}

export function HomePage({ onOpenDigitalMenu }: HomePageProps) {
  const mainRef = useRef<HTMLElement>(null);
  const [activeMenuCatId, setActiveMenuCatId] =
    useState<MenuCategoryId>('pizza');
  const [activeGalleryCat, setActiveGalleryCat] =
    useState<GalleryCategory>('All');
  const [celebrationModalOpen, setCelebrationModalOpen] = useState(false);
  const [selectedCelebrationType, setSelectedCelebrationType] =
    useState<CelebrationOption>('Birthday');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activeMenuCategory =
    CAFE9_MENU_DATA.find((c) => c.id === activeMenuCatId) || CAFE9_MENU_DATA[0];

  const filteredGallery =
    activeGalleryCat === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeGalleryCat);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredGallery[lightboxIndex] : null;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = mainRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.story-reveal').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.parallax-frame').forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -18 : 18,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (filteredGallery.length > 1) {
        if (e.key === 'ArrowRight') {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % filteredGallery.length
          );
        } else if (e.key === 'ArrowLeft') {
          setLightboxIndex((prev) =>
            prev === null
              ? null
              : (prev - 1 + filteredGallery.length) % filteredGallery.length
          );
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredGallery.length]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openCelebrationEnquiry = (type: CelebrationOption = 'Birthday') => {
    setSelectedCelebrationType(type);
    setCelebrationModalOpen(true);
  };

  return (
    <main ref={mainRef}>
      {/* HERO SECTION */}
      <section
        id="home"
        className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-surface"
      >
        <div className="absolute inset-0 z-0">
          <SafeImage
            src={CAFE_IMAGES.heroInterior}
            alt="Warm evening ambience inside Cafe #9 in Umarkhed"
            loading="eager"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-deep-black/85 via-deep-black/60 to-surface" />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 md:px-8 py-16 w-full">
          <div className="max-w-2xl flex flex-col gap-6">
            <p className="font-label text-xs font-medium text-primary tracking-[0.14em] uppercase hero-reveal">
              CAFE #9 · UMARKHED, MAHARASHTRA
            </p>

            <h1
              className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold text-on-surface-container leading-[1.08] tracking-tight text-balance hero-reveal"
              style={{ animationDelay: '60ms' }}
            >
              GOOD FOOD. GREAT VIBES. UNFORGETTABLE MOMENTS.
            </h1>

            <p
              className="font-title text-lg md:text-xl font-semibold text-primary tracking-wide hero-reveal"
              style={{ animationDelay: '120ms' }}
            >
              CAFE #9 — IS ALWAYS FINE.
            </p>

            <p
              className="font-body text-base text-on-surface max-w-prose leading-relaxed hero-reveal"
              style={{ animationDelay: '180ms' }}
            >
              Your favourite place to enjoy delicious food, refreshing
              beverages, and unforgettable moments with friends and family.
            </p>

            <div
              className="flex flex-wrap items-center gap-4 pt-2 hero-reveal"
              style={{ animationDelay: '240ms' }}
            >
              <MagneticButton
                type="button"
                onClick={() => onOpenDigitalMenu('all')}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:shadow-[0_0_28px_rgba(245,196,0,0.35)] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>EXPLORE OUR MENU</span>
              </MagneticButton>

              <MagneticButton
                type="button"
                onClick={() => scrollToSection('about')}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-surface-container/90 border border-outline-variant text-on-surface font-label text-sm font-semibold hover:border-primary hover:text-primary cursor-pointer whitespace-nowrap"
              >
                <span>EXPERIENCE CAFE #9</span>
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT CAFE #9 */}
      <section
        id="about"
        className="py-20 md:py-24 bg-surface-container-low border-t border-outline-variant scroll-mt-20 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6 story-reveal">
            <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
              Our Story &amp; Ambience
            </span>
            <h2 className="font-headline text-3xl md:text-5xl font-bold text-on-surface-container leading-tight">
              MORE THAN JUST A CAFE.
            </h2>
            <p className="font-body text-base text-on-surface leading-relaxed max-w-prose">
              Welcome to Cafe #9, a place where good food meets great vibes.
              Whether you are catching up with friends, enjoying your favourite
              coffee, or celebrating a special occasion, Cafe #9 is a place to
              create beautiful memories.
            </p>
            <div className="p-6 rounded-xl bg-surface-container border border-outline-variant flex items-center gap-4 hover:border-secondary transition-colors">
              <Sparkles
                className="w-6 h-6 text-primary shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col">
                <span className="font-title text-base font-semibold text-on-surface-container">
                  Created with passion – {CAFE_OWNER}
                </span>
                <span className="font-body text-sm text-on-surface-variant">
                  {CAFE_LOCATION} · WhatsApp Owner: {CAFE_WHATSAPP_DISPLAY}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <TiltCard className="parallax-frame rounded-xl overflow-hidden border border-outline-variant aspect-[4/3] bg-surface-container group hover:border-primary">
              <SafeImage
                src={CAFE_IMAGES.counterWarm}
                alt="Warm lighting and espresso counter at Cafe #9"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </TiltCard>
            <TiltCard className="parallax-frame rounded-xl overflow-hidden border border-outline-variant aspect-[4/3] bg-surface-container sm:mt-10 group hover:border-primary">
              <SafeImage
                src={CAFE_IMAGES.heroInterior}
                alt="Cozy booth seating and warm ambience at Cafe #9"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </TiltCard>
          </div>
        </div>
      </section>

      {/* DIGITAL MENU PREVIEW (NO PRICES) */}
      <section
        id="menu"
        className="py-20 md:py-24 bg-surface border-t border-outline-variant scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 story-reveal">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
                Digital Menu Catalogue · Suggested Highlights
              </span>
              <h2 className="font-headline text-3xl md:text-5xl font-bold text-on-surface-container leading-tight">
                CRAFTED FOR EVERY CRAVING.
              </h2>
              <p className="font-body text-sm md:text-base text-on-surface-variant leading-relaxed">
                Explore our curated café categories—from hand-stretched pizzas
                and grilled sandwiches to rich cold coffee and warm brownies.
                Final seasonal availability is confirmed at the counter.
              </p>
            </div>

            <MagneticButton
              type="button"
              onClick={() => onOpenDigitalMenu(activeMenuCatId)}
              className="self-start md:self-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface-container border border-primary text-primary hover:bg-primary hover:text-on-primary font-label text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Full Digital Menu</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </MagneticButton>
          </div>

          <div className="w-full">
            <div
              role="tablist"
              aria-label="Menu categories"
              className="flex flex-wrap items-center gap-2 mb-8"
            >
              {CAFE9_MENU_DATA.map((cat) => {
                const isSelected = cat.id === activeMenuCatId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveMenuCatId(cat.id)}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-label text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-secondary'
                    }`}
                  >
                    <CategoryIcon categoryId={cat.id} className="w-4 h-4 shrink-0" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeMenuCatId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                role="tabpanel"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
              >
                {activeMenuCategory.items.map((item) => (
                  <TiltCard
                    key={item.name}
                    className="group flex flex-col rounded-xl bg-surface-container border border-outline-variant overflow-hidden hover:border-primary hover:shadow-[0_0_24px_rgba(245,196,0,0.12)]"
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
                        <span className="font-label text-xs font-medium text-primary tracking-wide shrink-0 pt-1">
                          {item.badge}
                        </span>
                      </div>
                      <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </TiltCard>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* SIGNATURE FOOD & DRINKS */}
      <section
        id="signatures"
        className="py-20 md:py-24 bg-surface-container-low border-t border-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl story-reveal">
            <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
              Crowd Favourites
            </span>
            <h2 className="font-headline text-3xl md:text-5xl font-bold text-on-surface-container leading-tight">
              MADE TO MAKE YOU CRAVE.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch story-reveal">
            {SIGNATURE_HIGHLIGHTS.map((sig, idx) => (
              <TiltCard
                key={sig.title}
                style={{ animationDelay: `${idx * 0.5}s` }}
                className="float-card group rounded-xl bg-surface-container border border-outline-variant overflow-hidden flex flex-col hover:border-primary hover:shadow-[0_0_28px_rgba(245,196,0,0.14)]"
              >
                <button
                  type="button"
                  onClick={() => onOpenDigitalMenu(sig.id)}
                  className="flex flex-col h-full text-left cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-surface-container-high">
                    <SafeImage
                      src={sig.image}
                      alt={sig.alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex flex-col gap-2 flex-1">
                    <span className="font-label text-xs font-medium text-primary tracking-wide">
                      {sig.eyebrow}
                    </span>
                    <h3 className="font-headline text-2xl font-semibold text-on-surface-container">
                      {sig.title}
                    </h3>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {sig.description}
                    </p>
                  </div>
                </button>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* CELEBRATION & PARTY SECTION */}
      <section
        id="celebrations"
        className="py-20 md:py-24 bg-surface border-t border-outline-variant scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 story-reveal">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
                Celebrations at Cafe #9
              </span>
              <h2 className="font-headline text-3xl md:text-5xl font-bold text-on-surface-container leading-tight">
                MAKE EVERY MOMENT SPECIAL.
              </h2>
              <p className="font-body text-base text-on-surface-variant leading-relaxed">
                From birthdays to anniversaries and fun get-togethers, celebrate
                your special moments with us.
              </p>
            </div>

            <MagneticButton
              type="button"
              onClick={() => openCelebrationEnquiry('Birthday')}
              className="self-start md:self-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:shadow-[0_0_28px_rgba(245,196,0,0.35)] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
            >
              <PartyPopper className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>PLAN YOUR CELEBRATION</span>
            </MagneticButton>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch story-reveal">
            {CELEBRATION_CARDS.map((card) => (
              <TiltCard
                key={card.title}
                className="group relative rounded-xl overflow-hidden border border-outline-variant aspect-[3/4] bg-surface-container hover:border-primary"
              >
                <button
                  type="button"
                  onClick={() =>
                    openCelebrationEnquiry(mapCelebrationTitle(card.title))
                  }
                  className="relative w-full h-full text-left cursor-pointer"
                >
                  <SafeImage
                    src={card.image}
                    alt={card.alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-deep-black/45 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col gap-1.5">
                    <h3 className="font-title text-lg font-semibold text-on-surface-container group-hover:text-primary transition-colors">
                      {card.title}
                    </h3>
                    <p className="font-body text-sm text-on-surface leading-snug">
                      {card.description}
                    </p>
                  </div>
                </button>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* IMMERSIVE PHOTO GALLERY (MASONRY + LIGHTBOX) */}
      <section
        id="gallery"
        className="py-20 md:py-24 bg-surface-container-low border-t border-outline-variant scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 story-reveal">
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
                Visual Moments
              </span>
              <h2 className="font-headline text-3xl md:text-5xl font-bold text-on-surface-container leading-tight">
                THE CAFE #9 EXPERIENCE.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Gallery categories"
              className="flex flex-wrap items-center gap-2"
            >
              {GALLERY_CATEGORIES.map((cat) => {
                const isActive = cat === activeGalleryCat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveGalleryCat(cat);
                      setLightboxIndex(null);
                    }}
                    className={`px-4 py-2 rounded-full font-label text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {filteredGallery.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`group relative block w-full break-inside-avoid rounded-xl overflow-hidden border border-outline-variant bg-surface-container text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary hover:border-primary transition-colors cursor-pointer ${
                  idx % 3 === 0
                    ? 'aspect-[4/5]'
                    : idx % 3 === 1
                    ? 'aspect-[4/3]'
                    : 'aspect-square'
                }`}
              >
                <SafeImage
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between gap-2">
                  <span className="font-title text-base font-semibold text-on-surface-container">
                    {item.title}
                  </span>
                  <span className="font-label text-xs font-medium text-primary shrink-0">
                    {item.category}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CAFE FACILITIES */}
      <section
        id="facilities"
        className="py-20 md:py-24 bg-surface border-t border-outline-variant scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl story-reveal">
            <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
              Hospitality &amp; Comfort
            </span>
            <h2 className="font-headline text-3xl md:text-5xl font-bold text-on-surface-container leading-tight">
              DESIGNED FOR YOUR COMFORT.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch story-reveal">
            {FACILITIES.map((facility) => {
              const Icon = FACILITY_ICONS[facility.id];
              return (
                <TiltCard
                  key={facility.id}
                  className="group p-6 rounded-xl bg-surface-container border border-outline-variant hover:border-primary hover:shadow-[0_0_20px_rgba(245,196,0,0.1)] flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-lg bg-surface-container-high border border-outline-variant group-hover:border-primary flex items-center justify-center shrink-0 transition-colors">
                    <Icon
                      className="w-5 h-5 text-primary transition-transform duration-200 group-hover:scale-110"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-base font-semibold text-on-surface-container">
                      {facility.title}
                    </h3>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {facility.description}
                    </p>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* LOCATION, DIRECTIONS & CONTACT FORM */}
      <section
        id="contact"
        className="py-20 md:py-24 bg-surface border-t border-outline-variant scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch story-reveal">
            <div className="lg:col-span-5 flex flex-col justify-between gap-6 p-8 rounded-xl bg-surface-container border border-outline-variant">
              <div className="flex flex-col gap-3">
                <span className="font-label text-xs font-medium text-secondary tracking-[0.14em] uppercase">
                  Visit Us in Umarkhed
                </span>
                <h2 className="font-headline text-2xl md:text-4xl font-semibold text-on-surface-container leading-tight">
                  COME FIND YOUR HAPPY PLACE.
                </h2>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  Drop by for coffee, food, or message owner Amol Deosarkar
                  directly on WhatsApp at {CAFE_WHATSAPP_DISPLAY}.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <Store
                    className="w-5 h-5 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-title text-base font-semibold text-on-surface-container">
                      Cafe #9
                    </p>
                    <p className="font-body text-sm text-on-surface-variant">
                      Owner: {CAFE_OWNER}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-5 h-5 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-title text-base font-semibold text-on-surface-container">
                      {CAFE_LOCATION}
                    </p>
                    <p className="font-body text-sm text-on-surface-variant">
                      Open Google Maps for exact directions to Cafe #9.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle
                    className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-title text-base font-semibold text-on-surface-container">
                      WhatsApp Contact
                    </p>
                    <a
                      href={CAFE_WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-body text-sm text-emerald-400 hover:underline font-medium"
                    >
                      {CAFE_WHATSAPP_DISPLAY} ({CAFE_OWNER})
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={CAFE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
                <a
                  href={CAFE_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-label text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 fill-current" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactFormCard />
            </div>
          </div>
        </div>
      </section>

      {/* CELEBRATION ENQUIRY MODAL */}
      <CelebrationEnquiryModal
        open={celebrationModalOpen}
        onClose={() => setCelebrationModalOpen(false)}
        defaultType={selectedCelebrationType}
      />

      {/* GALLERY LIGHTBOX MODAL */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-black/90 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="rounded-xl bg-surface-container text-on-surface border border-outline-variant p-6 max-w-3xl w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2
                  id="lightbox-title"
                  className="font-title text-lg font-semibold text-on-surface-container"
                >
                  {activeLightboxItem.title}
                </h2>
                <p className="font-label text-xs text-primary">
                  {activeLightboxItem.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:text-primary shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative rounded-lg overflow-hidden bg-surface-container-low aspect-[4/3]">
              <SafeImage
                src={activeLightboxItem.src}
                alt={activeLightboxItem.title}
                className="w-full h-full object-cover"
              />
              {filteredGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredGallery.length) %
                          filteredGallery.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-deep-black/75 border border-outline-variant text-on-surface hover:border-primary hover:text-primary cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex + 1) % filteredGallery.length
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-deep-black/75 border border-outline-variant text-on-surface hover:border-primary hover:text-primary cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <p className="font-body text-sm text-on-surface-variant mt-4">
              {activeLightboxItem.title} — {activeLightboxItem.category}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

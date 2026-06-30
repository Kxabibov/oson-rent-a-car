import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight } from 'lucide-react';

const IMAGES = [
  { 
    src: '/car1.svg', 
    bg: '#F4845F', 
    panel: '#F79B7F',
    name_ru: 'Chevrolet Malibu 2', 
    name_uz: 'Chevrolet Malibu 2', 
    name_eng: 'Chevrolet Malibu 2',
    desc_ru: 'Премиальный седан бизнес-класса с высоким уровнем комфорта, отличной шумоизоляцией и динамичным характером.',
    desc_uz: 'Yuqori darajadagi qulaylik, shovqinsiz salon va dinamik xususiyatlarga ega premium biznes-klass sedani.',
    desc_eng: 'Premium business-class sedan with a high level of comfort, excellent soundproofing, and dynamic character.'
  },
  { 
    src: '/car2.svg', 
    bg: '#6BBF7A', 
    panel: '#85CC92',
    name_ru: 'Chevrolet Captiva 5', 
    name_uz: 'Chevrolet Captiva 5', 
    name_eng: 'Chevrolet Captiva 5',
    desc_ru: 'Стильный, вместительный и технологичный 7-местный кроссовер для комфортных городских и загородных поездок.',
    desc_uz: 'Shahar va shahar tashqarisidagi qulay sayohatlar uchun zamonaviy, keng va texnologik 7 o‘rinli krossover.',
    desc_eng: 'Stylish, spacious, and technological 7-seater crossover for comfortable city and country trips.'
  },
  { 
    src: '/car3.svg', 
    bg: '#E882B4', 
    panel: '#ED9DC4',
    name_ru: 'Toyota Land Cruiser 300', 
    name_uz: 'Toyota Land Cruiser 300', 
    name_eng: 'Toyota Land Cruiser 300',
    desc_ru: 'Легендарный рамный внедорожник 4x4, сочетающий бескомпромиссную проходимость и роскошный комфорт.',
    desc_uz: 'Murosasiz o‘tuvchanlik va hashamatli qulaylikni birlashtirgan afsonaviy ramali 4x4 yo‘ltanlamas avtomobili.',
    desc_eng: 'Legendary body-on-frame 4x4 SUV, combining uncompromising off-road capability and luxurious comfort.'
  },
  { 
    src: '/car4.svg', 
    bg: '#6EB5FF', 
    panel: '#8DC4FF',
    name_ru: 'Kia Carnival', 
    name_uz: 'Kia Carnival', 
    name_eng: 'Kia Carnival',
    desc_ru: 'Комфортабельный минивэн бизнес-класса с просторным салоном и современными системами безопасности.',
    desc_uz: 'Keng salon va zamonaviy xavfsizlik tizimlariga ega bo‘lgan qulay biznes-klass miniveni.',
    desc_eng: 'Comfortable business-class minivan with a spacious interior and modern safety systems.'
  },
  { 
    src: '/car5.svg', 
    bg: '#F2C94C', 
    panel: '#F5D770',
    name_ru: 'BYD Song Plus', 
    name_uz: 'BYD Song Plus', 
    name_eng: 'BYD Song Plus',
    desc_ru: 'Инновационный электрический/гибридный кроссовер с футуристичным дизайном и передовыми технологиями.',
    desc_uz: 'Futuristik dizayn va ilg‘or texnologiyalarga ega innovatsion elektr/gibrid krossover.',
    desc_eng: 'Innovative electric/hybrid crossover with a futuristic design and advanced technologies.'
  },
  { 
    src: '/car6.svg', 
    bg: '#9B51E0', 
    panel: '#B77AE6',
    name_ru: 'Hyundai Elantra', 
    name_uz: 'Hyundai Elantra', 
    name_eng: 'Hyundai Elantra',
    desc_ru: 'Элегантный и динамичный городской седан с современными системами помощи водителю и отличной эргономикой.',
    desc_uz: 'Zamonaviy haydovchiga yordam tizimlari va mukammal ergonomikaga ega oqlangan va dinamik shahar sedani.',
    desc_eng: 'Elegant and dynamic city sedan with modern driver assistance systems and excellent ergonomics.'
  },
  { 
    src: '/car7.svg', 
    bg: '#EB5757', 
    panel: '#EF7878',
    name_ru: 'Kia K5', 
    name_uz: 'Kia K5', 
    name_eng: 'Kia K5',
    desc_ru: 'Эффектный седан бизнес-класса с выразительным спортивным силуэтом и высокотехнологичным интерьером.',
    desc_uz: 'Sport dizayniga ega bo‘lgan va yuqori texnologiyali interyerli ajoyib biznes-klass sedani.',
    desc_eng: 'Stunning business-class sedan with an expressive sporty silhouette and high-tech interior.'
  }
];

interface HeroProps {
  onCarSelect?: (carName: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onCarSelect }) => {
  const { language, t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Swipe refs
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Preload all 7 images on mount
  useEffect(() => {
    IMAGES.forEach((item) => {
      const img = new Image();
      img.src = item.src;
    });

    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navigate = (direction: 'next' | 'prev') => {
    if (isAnimating) return;
    setIsAnimating(true);
    
    if (direction === 'next') {
      setActiveIndex((prev) => (prev + 1) % 7);
    } else {
      setActiveIndex((prev) => (prev + 6) % 7);
    }

    setTimeout(() => {
      setIsAnimating(false);
    }, 650);
  };

  // Swipe Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diffX = touchStartX.current - touchEndX.current;
    const swipeThreshold = 40; // sensitive swipe

    if (diffX > swipeThreshold) {
      navigate('next');
    } else if (diffX < -swipeThreshold) {
      navigate('prev');
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  // Roles derived from activeIndex
  const getRole = (idx: number): 'center' | 'left' | 'right' | 'back' => {
    if (idx === activeIndex) return 'center';
    if (idx === (activeIndex - 1 + 7) % 7) return 'left';
    if (idx === (activeIndex + 1) % 7) return 'right';
    return 'back';
  };

  // Get style per role
  const getRoleStyles = (role: 'center' | 'left' | 'right' | 'back'): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: 'absolute',
      aspectRatio: '1.7 / 1',
      transition: 'transform 750ms cubic-bezier(0.25, 1, 0.5, 1), filter 750ms cubic-bezier(0.25, 1, 0.5, 1), opacity 750ms cubic-bezier(0.25, 1, 0.5, 1), left 750ms cubic-bezier(0.25, 1, 0.5, 1)',
      willChange: 'transform, filter, opacity',
    };

    if (isMobile) {
      switch (role) {
        case 'center':
          return {
            ...base,
            transform: 'translateX(-50%) scale(1.15)',
            filter: 'blur(0px)',
            opacity: 1,
            zIndex: 20,
            left: '50%',
            width: '85%',
            bottom: '42%',
          };
        case 'left':
          return {
            ...base,
            transform: 'translateX(-50%) scale(0.8)',
            filter: 'blur(1px)',
            opacity: 0.5,
            zIndex: 10,
            left: '5%',
            width: '50%',
            bottom: '45%',
          };
        case 'right':
          return {
            ...base,
            transform: 'translateX(-50%) scale(0.8)',
            filter: 'blur(1px)',
            opacity: 0.5,
            zIndex: 10,
            left: '95%',
            width: '50%',
            bottom: '45%',
          };
        case 'back':
          return {
            ...base,
            transform: 'translateX(-50%) scale(0.6)',
            filter: 'blur(2px)',
            opacity: 0,
            zIndex: 5,
            left: '50%',
            width: '40%',
            bottom: '45%',
            pointerEvents: 'none',
          };
      }
    } else {
      switch (role) {
        case 'center':
          return {
            ...base,
            transform: 'translateX(-50%) scale(1.6)',
            filter: 'blur(0px)',
            opacity: 1,
            zIndex: 20,
            left: '50%',
            height: '56%',
            bottom: '20%',
          };
        case 'left':
          return {
            ...base,
            transform: 'translateX(-50%) scale(0.8)',
            filter: 'blur(1.5px)',
            opacity: 0.75,
            zIndex: 10,
            left: '18%',
            height: '26%',
            bottom: '30%',
          };
        case 'right':
          return {
            ...base,
            transform: 'translateX(-50%) scale(0.8)',
            filter: 'blur(1.5px)',
            opacity: 0.75,
            zIndex: 10,
            left: '82%',
            height: '26%',
            bottom: '30%',
          };
        case 'back':
          return {
            ...base,
            transform: 'translateX(-50%) scale(0.8)',
            filter: 'blur(4px)',
            opacity: 0,
            zIndex: 5,
            left: '50%',
            height: '14%',
            bottom: '40%',
            pointerEvents: 'none',
          };
      }
    }
  };

  const activeCar = IMAGES[activeIndex];
  const activeCarName = language === 'ru' ? activeCar.name_ru : language === 'uz' ? activeCar.name_uz : activeCar.name_eng;
  const activeCarDesc = language === 'ru' ? activeCar.desc_ru : language === 'uz' ? activeCar.desc_uz : activeCar.desc_eng;

  return (
    <div 
      className="relative w-full overflow-hidden select-none bg-[#010a26]"
      style={{ 
        fontFamily: "'Plus Jakarta Sans', sans-serif"
      }}
    >
      <div 
        className="relative w-full bg-white/[0.04]" 
        style={{ height: isMobile ? '520px' : 'calc(100vh - 4.5rem)', overflow: 'hidden' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        
        {/* 1. Grain overlay */}
        <div 
          className="absolute inset-0 pointer-events-none z-50 opacity-[0.4]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0.08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            backgroundSize: '200px 200px',
            backgroundRepeat: 'repeat'
          }}
        />

        {/* 2. Custom Background SVG bghero.svg - Make it thin (7-10% visible) */}
        <div className="absolute inset-0 z-1 pointer-events-none select-none opacity-[0.07] mix-blend-overlay">
          <img 
            src="/bghero.svg" 
            alt="Hero Background Accent" 
            className="w-full h-full object-cover"
          />
        </div>

        {/* 3. Giant ghost text "OSON CARS" - Make it thin (7% visible) */}
        <div className="absolute inset-x-0 flex items-center justify-center pointer-events-none select-none z-2 top-[25%]">
          <span 
            className="font-display font-black text-white uppercase tracking-tighter whitespace-nowrap"
            style={{
              fontSize: 'clamp(60px, 18vw, 260px)',
              opacity: 0.07,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              fontFamily: "'Outfit', sans-serif"
            }}
          >
            OSON CARS
          </span>
        </div>

        {/* 4. Top-left brand label */}
        <div className="absolute top-6 left-4 sm:left-8 z-[60]">
          <span className="text-[10px] sm:text-xs font-semibold uppercase text-white tracking-[0.18em] opacity-90">
            {t('brandName')}
          </span>
        </div>

        {/* 5. Figurine Carousel */}
        <div className="absolute inset-0 z-3">
          {IMAGES.map((car, idx) => {
            const role = getRole(idx);
            return (
              <div 
                key={idx} 
                style={getRoleStyles(role)}
                className={`flex items-end justify-center transition-all duration-300 ${
                  role === 'center' || role === 'left' || role === 'right' ? 'cursor-pointer pointer-events-auto hover:brightness-110' : 'pointer-events-none'
                }`}
                onClick={() => {
                  if (role === 'left') navigate('prev');
                  if (role === 'right') navigate('next');
                  if (role === 'center' && onCarSelect) {
                    onCarSelect(car.name_eng);
                  }
                }}
              >
                <img 
                  src={car.src} 
                  alt={car.name_eng}
                  className="w-full h-full object-contain object-bottom pointer-events-none select-none"
                  draggable={false}
                />
              </div>
            );
          })}
        </div>

        {/* 6. Info text panel - Glassmorphic box on both mobile and laptop/desktop */}
        <div className="absolute bottom-6 left-4 right-4 sm:right-auto sm:left-12 sm:bottom-12 z-[60] max-w-sm sm:max-w-[300px] select-none text-left bg-white/[0.04] backdrop-blur-md border border-white/[0.08] p-4 sm:p-5 rounded-2xl shadow-xl flex flex-col gap-2">
          <div>
            <p className="font-display font-bold uppercase text-white tracking-wider text-sm sm:text-lg mb-1 opacity-95">
              {activeCarName}
            </p>
            <p className="text-[11px] sm:text-xs text-white/80 leading-relaxed font-light font-sans">
              {activeCarDesc}
            </p>
          </div>
          
          {/* On mobile, render the Discover/Catalog link inside the glass box to save space */}
          <div className="flex sm:hidden justify-end mt-1">
            <a
              href="#cars"
              className="flex items-center gap-1.5 font-display text-white uppercase tracking-wider text-xs no-underline hover:opacity-85 transition-opacity"
            >
              <span>{t('discover')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#829dc3]" strokeWidth={2.5} />
            </a>
          </div>
        </div>

        {/* 7. Bottom-right link "DISCOVER IT" - Parallel to description box on the right */}
        <div className="hidden sm:flex absolute right-12 bottom-12 z-[60] select-none items-center justify-end">
          <a
            href="#cars"
            className="flex items-center gap-2 font-display text-white uppercase tracking-wider no-underline hover:opacity-85 transition-opacity duration-200"
            style={{
              fontSize: 'clamp(14px, 1.8vw, 18px)',
              fontWeight: 700,
              opacity: 0.95,
              lineHeight: 1,
              fontFamily: "'Outfit', sans-serif"
            }}
          >
            <span>{t('discover')}</span>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-[#829dc3]" strokeWidth={2.5} />
          </a>
        </div>

      </div>
    </div>
  );
};

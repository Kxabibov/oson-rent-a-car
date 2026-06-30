import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { MapPin, Clock, Phone, Globe, ChevronDown } from 'lucide-react';
import type { Language } from '../utils/translations';

interface HeaderProps {
  onAdminClick: () => void;
  isAdminLoggedIn: boolean;
  onLogoClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onAdminClick, isAdminLoggedIn, onLogoClick }) => {
  const { language, setLanguage, t } = useLanguage();
  const [langOpen, setLangOpen] = React.useState(false);

  const languages: { code: Language; label: string }[] = [
    { code: 'ru', label: 'Русский' },
    { code: 'uz', label: 'O\'zbekcha' },
    { code: 'eng', label: 'English' }
  ];

  const handleLangSelect = (code: Language) => {
    setLanguage(code);
    setLangOpen(false);
  };

  return (
    <header className="sticky top-0 w-full z-[100] backdrop-blur-md bg-[#011544]/90 border-b border-white/10 text-white transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-24 flex items-center justify-between">
        {/* Brand Logo / Name */}
        <a 
          href="#" 
          onClick={(e) => {
            if (onLogoClick) {
              e.preventDefault();
              onLogoClick();
            }
          }}
          className="flex items-center gap-3 sm:gap-4 group"
        >
          {/* Try to load logo, fallback to clean text logo */}
          <img 
            src="/oson-logo.svg" 
            onError={(e) => {
              // If public SVG logo is missing, display CSS fallback logo
              e.currentTarget.style.display = 'none';
              const sibling = e.currentTarget.nextElementSibling as HTMLElement;
              if (sibling) sibling.style.display = 'flex';
            }}
            alt="Oson logo" 
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain transition-all duration-300"
          />
          <div className="hidden w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#011544] items-center justify-center font-display text-2xl font-bold tracking-tight text-white">
            O
          </div>
          <span className="font-display text-xl sm:text-3xl font-bold tracking-wider bg-gradient-to-r from-white to-[#829dc3] bg-clip-text text-transparent group-hover:to-white transition-all duration-300">
            OSON
          </span>
        </a>

        {/* Desktop View: Full Info */}
        <div className="hidden lg:flex items-center gap-8 text-sm font-medium">
          {/* Location */}
          <a 
            href="https://yandex.com/maps/?text=Sadriddin+Ayni+230V+Samarkand" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex items-center gap-2 hover:text-[#829dc3] transition-colors duration-200"
          >
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
              <MapPin size={16} className="text-[#829dc3]" />
            </div>
            <div className="text-left">
              <p className="text-xs text-white/50">{t('address')}</p>
              <p className="text-white">Самарканд</p>
            </div>
          </a>

          {/* Working Hours */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
              <Clock size={16} className="text-[#829dc3]" />
            </div>
            <div className="text-left">
              <p className="text-xs text-white/50">Рабочие часы</p>
              <p className="text-white">9:00 - 18:00</p>
            </div>
          </div>

          {/* Phone */}
          <a 
            href={`tel:${t('phone').replace(/\s+/g, '')}`} 
            className="flex items-center gap-2 hover:text-[#829dc3] transition-colors duration-200"
          >
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
              <Phone size={16} className="text-[#829dc3]" />
            </div>
            <div className="text-left">
              <p className="text-xs text-white/50">Звоните нам</p>
              <p className="text-white">{t('phone')}</p>
            </div>
          </a>
        </div>

        {/* Language & Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Mobile view Action Icons (hidden on desktop) */}
          <div className="flex lg:hidden items-center gap-2 mr-2">
            {/* Phone Icon */}
            <a 
              href={`tel:${t('phone').replace(/\s+/g, '')}`} 
              title={t('phone')}
              className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center active:bg-white/10 hover:text-[#829dc3]"
            >
              <Phone size={18} />
            </a>
            {/* Location Icon */}
            <a 
              href="https://yandex.com/maps/?text=Sadriddin+Ayni+230V+Samarkand" 
              target="_blank" 
              rel="noopener noreferrer" 
              title={t('address')}
              className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center active:bg-white/10 hover:text-[#829dc3]"
            >
              <MapPin size={18} />
            </a>
          </div>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-xs sm:text-sm font-semibold uppercase tracking-wider"
            >
              <Globe size={16} className="text-[#829dc3]" />
              <span>{language}</span>
              <ChevronDown size={14} className={`transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`} />
            </button>

            {langOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)}></div>
                <div className="absolute right-0 mt-2 w-36 rounded-xl bg-[#011544] border border-white/10 shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLangSelect(lang.code)}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-white/10 transition-colors flex items-center justify-between ${language === lang.code ? 'text-[#829dc3] font-semibold' : 'text-white'}`}
                    >
                      <span>{lang.label}</span>
                      <span className="text-xs opacity-40 uppercase">{lang.code}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Admin Panel Button */}
          <button
            onClick={onAdminClick}
            className={`hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase border border-white/15 transition-all ${
              isAdminLoggedIn 
                ? 'bg-red-500/20 text-red-300 border-red-500/35 hover:bg-red-500/30' 
                : 'bg-white/5 hover:bg-white/10'
            }`}
          >
            {isAdminLoggedIn ? t('logout') : t('navAdmin')}
          </button>
        </div>
      </div>
    </header>
  );
};

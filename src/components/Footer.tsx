import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Phone, MapPin, Clock, Send, MessageSquare, Shield } from 'lucide-react';

interface FooterProps {
  onAdminClick: () => void;
  isAdminLoggedIn: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onAdminClick, isAdminLoggedIn }) => {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#011544] text-white border-t border-white/10 py-5 sm:py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main stretched row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4 border-b border-white/10">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-2">
            <img 
              src="/oson-logo.svg" 
              alt="Oson logo" 
              className="w-8 h-8 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span className="font-display text-lg font-bold tracking-wider bg-gradient-to-r from-white to-[#829dc3] bg-clip-text text-transparent">
              OSON
            </span>
          </div>

          {/* Quick Links (Hidden on phone, horizontal on laptop) */}
          <div className="hidden md:flex items-center gap-6 text-xs text-white/70">
            <a href="#" className="hover:text-white transition-colors">{t('navHome')}</a>
            <a href="#cars" className="hover:text-white transition-colors">{t('navCars')}</a>
            <a href="#why-us" className="hover:text-white transition-colors">{t('navWhyUs')}</a>
            <a href="#faq" className="hover:text-white transition-colors">{t('navFaq')}</a>
          </div>

          {/* Stretched Contacts (Horizontal list) */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-xs text-white/80">
            <a 
              href="https://yandex.com/maps/?text=Sadriddin+Ayni+230V+Samarkand" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1 hover:text-[#829dc3] transition-colors"
            >
              <MapPin size={13} className="text-[#829dc3]" />
              <span>Самарканд</span>
            </a>
            <div className="flex items-center gap-1">
              <Clock size={13} className="text-[#829dc3]" />
              <span>9:00 - 18:00</span>
            </div>
            <a 
              href={`tel:${t('phone').replace(/\s+/g, '')}`} 
              className="flex items-center gap-1 hover:text-[#829dc3] transition-colors font-bold"
            >
              <Phone size={13} className="text-[#829dc3]" />
              <span>{t('phone')}</span>
            </a>
          </div>

          {/* Social media icons */}
          <div className="flex items-center gap-2">
            <a 
              href="https://wa.me/998701057700" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all text-emerald-400"
            >
              <MessageSquare size={14} />
            </a>
            <a 
              href="https://t.me/osonrentcar" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all text-sky-400"
            >
              <Send size={14} />
            </a>
          </div>
        </div>

        {/* Footer Bottom bar (stretched and clean) */}
        <div className="pt-3 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] text-white/50">
          <p>© {new Date().getFullYear()} Oson Rent a Car. Все права защищены.</p>
          
          <div className="flex items-center gap-4">
            {/* Secret key for Admin Panel trigger */}
            <button 
              onClick={onAdminClick}
              className={`p-1.5 rounded-lg hover:bg-white/5 hover:text-white flex items-center gap-1 transition-colors ${
                isAdminLoggedIn ? 'text-red-400' : 'text-white/30'
              }`}
              title="Панель администратора"
            >
              <Shield size={11} />
              <span className="text-[8px] font-bold uppercase tracking-wider">Панель управления</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};

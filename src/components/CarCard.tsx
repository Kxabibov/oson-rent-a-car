import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Send, MessageSquare, Settings, Users, Zap } from 'lucide-react';

export interface Car {
  id: string;
  name: string;
  type: string; // e.g. Budget-friendlies, Sedan, etc.
  images: string[];
  transmission_ru: string;
  transmission_uz: string;
  transmission_eng: string;
  seats: string;
  hp: string;
  pricePerDay: number; // in UZS
  deposit: number; // in UZS
  
  // Optional details for modal
  features: string[]; // checklist values like 'Air conditioning', etc.
  fuel: string;
  doors: string;
  luggageLarge: string;
  luggageSmall: string;
  experience: string;
  dailyLimit: string;
  rates: { period: string; price: number }[]; // custom rates
}

interface CarCardProps {
  car: Car;
  onCardClick: () => void;
  onBookClick: (e: React.MouseEvent) => void;
}

export const CarCard: React.FC<CarCardProps> = ({ car, onCardClick, onBookClick }) => {
  const { language, t } = useLanguage();

  const activeTransmission = 
    language === 'ru' ? car.transmission_ru : 
    language === 'uz' ? car.transmission_uz : 
    car.transmission_eng;

  const formattedPrice = new Intl.NumberFormat(language === 'ru' ? 'ru-RU' : 'en-US').format(car.pricePerDay);
  const formattedDeposit = new Intl.NumberFormat(language === 'ru' ? 'ru-RU' : 'en-US').format(car.deposit);

  // Social link helpers
  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const message = encodeURIComponent(`Здравствуйте! Я хочу арендовать автомобиль ${car.name}.`);
    window.open(`https://wa.me/998701057700?text=${message}`, '_blank');
  };

  const handleTelegram = (e: React.MouseEvent) => {
    e.stopPropagation();
    const message = encodeURIComponent(`Здравствуйте! Я хочу арендовать автомобиль ${car.name}.`);
    window.open(`https://t.me/osonrentcar?text=${message}`, '_blank');
  };

  const mainImage = car.images && car.images.length > 0 ? car.images[0] : '/car1.svg';

  return (
    <div 
      onClick={onCardClick}
      className="bg-white rounded-3xl border border-slate-100 hover:border-[#829dc3]/35 shadow-sm hover:shadow-2xl hover:shadow-[#011544]/10 transition-all duration-300 cursor-pointer overflow-hidden group flex flex-col h-full"
    >
      {/* ================= DESKTOP & TABLET VIEW ================= */}
      <div className="hidden sm:flex flex-col h-full">
        {/* Car Image Container */}
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-b from-slate-50/50 to-white flex items-center justify-center p-6 border-b border-slate-50">
          <img 
            src={mainImage} 
            alt={car.name}
            className="max-h-full max-w-full object-contain transform group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.src = '/car1.svg';
            }}
          />
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#011544]/5 text-[#011544] text-[10px] font-bold uppercase tracking-wider">
            {car.type}
          </div>
        </div>

        {/* Info Area */}
        <div className="p-6 flex flex-col flex-grow">
          {/* Name */}
          <h3 className="font-display font-bold text-lg text-slate-800 mb-3 group-hover:text-[#011544] transition-colors leading-tight">
            {car.name}
          </h3>

          {/* 3 Specifications (Transmission, Seats, HP) */}
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-slate-500 text-xs mb-4">
            <div className="flex flex-col items-center justify-center text-center gap-1 p-1 rounded-xl bg-slate-50/60 border border-slate-100/50">
              <Settings size={13} className="text-[#829dc3]" />
              <span className="font-semibold text-[9px] text-slate-400 uppercase tracking-wider">{t('transmission')}</span>
              <span className="font-bold text-slate-700 truncate max-w-full text-[10px]">{activeTransmission}</span>
            </div>
            <div className="flex flex-col items-center justify-center text-center gap-1 p-1 rounded-xl bg-slate-50/60 border border-slate-100/50">
              <Users size={13} className="text-[#829dc3]" />
              <span className="font-semibold text-[9px] text-slate-400 uppercase tracking-wider">{t('seats')}</span>
              <span className="font-bold text-slate-700 text-[10px]">{car.seats}</span>
            </div>
            <div className="flex flex-col items-center justify-center text-center gap-1 p-1 rounded-xl bg-slate-50/60 border border-slate-100/50">
              <Zap size={13} className="text-[#829dc3]" />
              <span className="font-semibold text-[9px] text-slate-400 uppercase tracking-wider">{t('hp')}</span>
              <span className="font-bold text-slate-700 text-[10px]">{car.hp}</span>
            </div>
          </div>

          {/* Pricing Block */}
          <div className="flex items-center justify-between mt-auto mb-5">
            <div className="text-left">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t('perDay')}</p>
              <p className="font-display text-lg font-bold text-[#011544] leading-tight">
                {formattedPrice} <span className="text-[10px] font-sans font-medium text-slate-500">UZS</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t('deposit')}</p>
              <p className="font-sans text-xs font-bold text-slate-600">
                {formattedDeposit} <span className="text-[10px] font-medium text-slate-500">UZS</span>
              </p>
            </div>
          </div>

          {/* WhatsApp, Telegram, Book Now Row */}
          <div className="grid grid-cols-4 gap-2">
            <button 
              onClick={handleWhatsApp}
              className="col-span-1 py-3 rounded-xl border border-emerald-500/20 hover:border-emerald-500 text-emerald-500 bg-emerald-50/50 hover:bg-emerald-50 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              title="WhatsApp"
            >
              <MessageSquare size={16} />
            </button>
            <button 
              onClick={handleTelegram}
              className="col-span-1 py-3 rounded-xl border border-sky-500/20 hover:border-sky-500 text-sky-500 bg-sky-50/50 hover:bg-sky-50 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              title="Telegram"
            >
              <Send size={16} />
            </button>
            <button 
              onClick={onBookClick}
              className="col-span-2 py-3 rounded-xl bg-gradient-to-r from-[#011544] to-[#1e3a8a] text-white font-semibold text-xs uppercase tracking-wider hover:opacity-95 active:scale-95 shadow-md shadow-[#011544]/15 transition-all cursor-pointer"
            >
              {t('bookNow')}
            </button>
          </div>
        </div>
      </div>

      {/* ================= MOBILE VIEW ================= */}
      <div className="flex sm:hidden flex-row p-4 gap-4 h-full items-stretch">
        
        {/* Left Side: Image + Price */}
        <div className="w-2/5 flex flex-col justify-between items-center border-r border-slate-100 pr-3">
          <div className="flex-grow flex items-center justify-center py-2">
            <img 
              src={mainImage} 
              alt={car.name}
              className="max-h-20 object-contain"
              onError={(e) => {
                e.currentTarget.src = '/car1.svg';
              }}
            />
          </div>
          
          <div className="text-center w-full pt-2 border-t border-slate-50">
            <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">{t('perDay')}</span>
            <span className="block font-display text-xs font-bold text-[#011544]">
              {formattedPrice}
            </span>
            <span className="text-[8px] font-semibold text-slate-500 uppercase">UZS</span>
          </div>
        </div>

        {/* Right Side: Name, Specs, Deposit, and Buttons */}
        <div className="w-3/5 flex flex-col justify-between pl-1">
          <div>
            <span className="inline-block px-2 py-0.5 rounded bg-[#011544]/5 text-[#011544] text-[8px] font-semibold uppercase tracking-wider mb-1">
              {car.type}
            </span>
            <h3 className="font-display font-semibold text-xs text-slate-800 line-clamp-1 mb-1.5">
              {car.name}
            </h3>

            {/* Compact Specs Grid */}
            <div className="grid grid-cols-3 gap-1 py-1 border-y border-slate-100 text-[8px] text-slate-500 mb-2">
              <div className="flex flex-col items-center">
                <Settings size={9} className="text-[#829dc3] mb-0.5" />
                <span className="font-bold text-slate-700 truncate max-w-full text-[8px]">{activeTransmission}</span>
              </div>
              <div className="flex flex-col items-center">
                <Users size={9} className="text-[#829dc3] mb-0.5" />
                <span className="font-bold text-slate-700 text-[8px]">{car.seats}</span>
              </div>
              <div className="flex flex-col items-center">
                <Zap size={9} className="text-[#829dc3] mb-0.5" />
                <span className="font-bold text-slate-700 text-[8px]">{car.hp}</span>
              </div>
            </div>

            {/* Deposit Info */}
            <div className="flex items-center justify-between text-[8px] mb-2">
              <span className="font-bold text-slate-400 uppercase">{t('deposit')}:</span>
              <span className="font-bold text-slate-600">{formattedDeposit} UZS</span>
            </div>
          </div>

          {/* Social and Book Buttons */}
          <div className="grid grid-cols-4 gap-1 mt-auto">
            <button 
              onClick={handleWhatsApp}
              className="py-2.5 rounded-lg border border-emerald-500/20 text-emerald-500 bg-emerald-50/50 flex items-center justify-center active:scale-95"
            >
              <MessageSquare size={13} />
            </button>
            <button 
              onClick={handleTelegram}
              className="py-2.5 rounded-lg border border-sky-500/20 text-sky-500 bg-sky-50/50 flex items-center justify-center active:scale-95"
            >
              <Send size={13} />
            </button>
            <button 
              onClick={onBookClick}
              className="col-span-2 py-2.5 rounded-lg bg-[#011544] text-white font-semibold text-[8px] uppercase tracking-wider flex items-center justify-center active:scale-95"
            >
              {t('bookNow')}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

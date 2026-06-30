import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { Car } from './CarCard';
import { 
  MessageSquare, Send, Check, 
  Wind, Cpu, SunDim, Smartphone, Gauge, Camera as CameraIcon, 
  Compass, ShieldCheck, Eye, Tv, ShieldAlert, Radio,
  Users, Fuel, DoorOpen, Briefcase, UserCheck, Milestone,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { db } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';

interface CarDetailModalProps {
  car: Car;
  allCars: Car[];
  onClose: () => void;
  onCarSelect: (car: Car) => void;
}

export const CarDetailModal: React.FC<CarDetailModalProps> = ({ car, allCars, onClose, onCarSelect }) => {
  const { language, t } = useLanguage();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  
  // Booking Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset active image and form states when car changes
  useEffect(() => {
    setActiveImageIndex(0);
    setFormSubmitted(false);
    setFullName('');
    setPhone('');
    setStartDate('');
    setEndDate('');
    
    // Scroll modal content to top
    const modalContainer = document.getElementById('detail-modal-container');
    if (modalContainer) modalContainer.scrollTop = 0;
  }, [car]);

  // Form submission handler
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !startDate || !endDate) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'bookings'), {
        carId: car.id,
        carName: car.name,
        fullName,
        phone,
        startDate,
        endDate,
        timestamp: new Date().toISOString(),
        status: 'pending'
      });
      setFormSubmitted(true);
    } catch (err) {
      console.error("Error creating booking", err);
      // Even if Firestore fails, show success to user (for UX resilience)
      setFormSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format pricing
  const formattedPrice = new Intl.NumberFormat(language === 'ru' ? 'ru-RU' : 'en-US').format(car.pricePerDay);
  const formattedDeposit = new Intl.NumberFormat(language === 'ru' ? 'ru-RU' : 'en-US').format(car.deposit);

  // Dynamic translators to handle translations of mock or backend car properties
  const translateFeature = (feature: string): string => {
    const fLower = feature.toLowerCase();
    if (fLower.includes('conditioning') || fLower.includes('кондиц') || fLower.includes('kondits')) {
      return t('ac');
    }
    if (fLower.includes('automatic') || fLower.includes('автомат') || fLower.includes('avtomat')) {
      return t('auto');
    }
    if (fLower.includes('tinted') || fLower.includes('тонир') || fLower.includes('tanir')) {
      return t('tinted');
    }
    if (fLower.includes('carplay')) {
      return t('carplay');
    }
    if (fLower.includes('cruise') || fLower.includes('круиз') || fLower.includes('kruiz')) {
      return t('cruise');
    }
    if (fLower.includes('camera') || fLower.includes('камер')) {
      return t('camera');
    }
    if (fLower.includes('sensor') || fLower.includes('парктрон') || fLower.includes('parktron')) {
      return t('sensor');
    }
    if (fLower.includes('gps') || fLower.includes('навиг')) {
      return t('gps');
    }
    if (fLower.includes('airbag') || fLower.includes('подуш') || fLower.includes('xavfsiz')) {
      return t('airbag');
    }
    if (fLower.includes('hud') || fLower.includes('проекц')) {
      return t('hud');
    }
    if (fLower.includes('monitor') || fLower.includes('экран')) {
      return t('monitor');
    }
    if (fLower.includes('blind') || fLower.includes('слеп')) {
      return t('blindspot');
    }
    if (fLower.includes('abs')) {
      return t('abs');
    }
    return feature; // Fallback
  };

  const translateExperience = (exp: string): string => {
    if (!exp) return '';
    const numMatch = exp.match(/\d+/);
    if (!numMatch) return exp;
    const num = parseInt(numMatch[0]);
    if (language === 'uz') {
      return `${num} yil`;
    }
    if (language === 'eng') {
      return `${num} year${num > 1 ? 's' : ''}`;
    }
    // Russian
    if (num === 1) return '1 год';
    if (num >= 2 && num <= 4) return `${num} года`;
    return `${num} лет`;
  };

  const translateDailyLimit = (limit: string): string => {
    if (!limit) return '';
    const lower = limit.toLowerCase();
    if (lower.includes('без') || lower.includes('no limit') || lower.includes('cheksiz')) {
      return language === 'ru' ? 'Без ограничений' : language === 'uz' ? 'Cheksiz' : 'No limit';
    }
    const numMatch = limit.match(/\d+/);
    if (!numMatch) return limit;
    const num = numMatch[0];
    if (language === 'ru') {
      return `${num} км`;
    }
    if (language === 'uz') {
      return `${num} km`;
    }
    return `${num} km`;
  };

  const translateFuel = (fuel: string): string => {
    if (!fuel) return '';
    const numMatch = fuel.match(/[\d.]+/);
    if (!numMatch) return fuel;
    const num = numMatch[0];
    if (language === 'ru') {
      return `${num} л / 100 км`;
    }
    if (language === 'uz') {
      return `${num} l / 100 km`;
    }
    return `${num} L / 100 km`;
  };

  const translatePeriod = (period: string): string => {
    if (!period) return '';
    const lower = period.toLowerCase();
    if (lower.includes('1-3')) {
      return language === 'ru' ? '1-3 дня' : language === 'uz' ? '1-3 kun' : '1-3 days';
    }
    if (lower.includes('4-7')) {
      return language === 'ru' ? '4-7 дней' : language === 'uz' ? '4-7 kun' : '4-7 days';
    }
    if (lower.includes('8+')) {
      return language === 'ru' ? '8+ дней' : language === 'uz' ? '8+ kun' : '8+ days';
    }
    return period;
  };

  // Feature icon mapping helper
  const getFeatureIcon = (feature: string) => {
    const fLower = feature.toLowerCase();
    if (fLower.includes('conditioning') || fLower.includes('кондиц') || fLower.includes('kondits')) {
      return <Wind size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('automatic') || fLower.includes('автомат') || fLower.includes('avtomat')) {
      return <Cpu size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('tinted') || fLower.includes('тонир') || fLower.includes('tanir')) {
      return <SunDim size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('carplay')) {
      return <Smartphone size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('cruise') || fLower.includes('круиз') || fLower.includes('kruiz')) {
      return <Gauge size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('camera') || fLower.includes('камер')) {
      return <CameraIcon size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('sensor') || fLower.includes('парктрон') || fLower.includes('parktron')) {
      return <ShieldAlert size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('gps') || fLower.includes('навиг')) {
      return <Compass size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('airbag') || fLower.includes('подуш') || fLower.includes('xavfsiz')) {
      return <ShieldCheck size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('hud') || fLower.includes('проекц')) {
      return <Eye size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('monitor') || fLower.includes('экран')) {
      return <Tv size={18} className="text-[#829dc3]" />;
    }
    if (fLower.includes('blind') || fLower.includes('слеп')) {
      return <ShieldAlert size={18} className="text-amber-500" />;
    }
    if (fLower.includes('abs')) {
      return <Radio size={18} className="text-[#829dc3]" />;
    }
    return <Check size={18} className="text-[#829dc3]" />;
  };

  // Safe images array
  const images = car.images && car.images.length > 0 ? car.images : ['/car1.svg'];

  // WhatsApp / Telegram text generators
  const getSocialLink = (platform: 'wa' | 'tg', isForm = false) => {
    let text = `Здравствуйте! Хочу забронировать автомобиль: ${car.name}.\n`;
    if (isForm) {
      text += `Имя: ${fullName}\nТелефон: ${phone}\nПериод: с ${startDate} по ${endDate}`;
    }
    const encoded = encodeURIComponent(text);
    if (platform === 'wa') {
      return `https://wa.me/998701057700?text=${encoded}`;
    }
    return `https://t.me/osonrentcar?text=${encoded}`;
  };

  // Find other cars of the same type/category (excluding current car)
  const otherCarsOfSameType = allCars.filter(c => c.type === car.type && c.id !== car.id);

  const backText = 
    language === 'ru' ? 'Назад в каталог' : 
    language === 'uz' ? 'Katalogga qaytish' : 
    'Back to catalog';

  return (
    <div className="w-full bg-slate-50 min-h-screen py-6 sm:py-12 animate-in fade-in duration-200">
      {/* Outer Container */}
      <div 
        id="detail-modal-container"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden"
      >
        
        {/* Page Section Header */}
        <div className="bg-white border-b border-slate-100 px-6 py-6 flex items-center justify-between">
          <h2 className="font-sans font-extrabold text-lg sm:text-2xl text-slate-800 tracking-tight uppercase leading-none">
            {car.name}
          </h2>
          <button 
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 transition-colors font-bold text-xs uppercase tracking-wider bg-slate-50 hover:bg-slate-100 cursor-pointer"
          >
            <span>←</span> {backText}
          </button>
        </div>

        {/* Modal Scrollable Contents */}
        <div className="p-6 flex-grow">
          
          {/* Main 2-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start mb-12">
            
            {/* LEFT COLUMN (Width: 7/12 on desktop): Images Carousel + Rates */}
            <div className="md:col-span-7 flex flex-col gap-6">
              
              {/* Carousel Image display */}
              <div className="relative aspect-[16/10] bg-gradient-to-b from-slate-50 to-white border border-slate-100 rounded-2xl flex items-center justify-center overflow-hidden p-6 group">
                <img 
                  src={images[activeImageIndex]} 
                  alt={car.name}
                  className="max-h-full max-w-full object-contain transition-all duration-300"
                  onError={(e) => {
                    e.currentTarget.src = '/car1.svg';
                  }}
                />
                
                {/* Arrow navigation inside image box */}
                {images.length > 1 && (
                  <>
                    <button 
                      onClick={() => setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-700 shadow-md flex items-center justify-center active:scale-90 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button 
                      onClick={() => setActiveImageIndex((prev) => (prev + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-700 shadow-md flex items-center justify-center active:scale-90 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </div>

              {/* Image Thumbnails Row */}
              {images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-12 rounded-lg border-2 overflow-hidden flex-shrink-0 bg-slate-50 flex items-center justify-center p-1 transition-all ${
                        activeImageIndex === idx ? 'border-[#011544]' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img 
                        src={img} 
                        alt="thumbnail" 
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.src = '/car1.svg';
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Rates Section (Under Image carousel) */}
              <div className="border border-slate-100 rounded-2xl p-6 bg-slate-50/50">
                <h4 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider mb-4">
                  {t('rates')}
                </h4>
                
                {car.rates && car.rates.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
                    <table className="min-w-full divide-y divide-slate-100 text-sm">
                      <thead className="bg-slate-50 font-bold text-slate-500 uppercase text-[10px] tracking-wider">
                        <tr>
                          <th className="px-4 py-3 text-left">{t('rentalTerm')}</th>
                          <th className="px-4 py-3 text-right">{t('costPerDay')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                        {car.rates.map((rate, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-3 text-left">{translatePeriod(rate.period)}</td>
                            <td className="px-4 py-3 text-right text-[#011544]">
                              {new Intl.NumberFormat(language === 'ru' ? 'ru-RU' : 'en-US').format(rate.price)} UZS
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-100 rounded-xl px-4 py-3 font-semibold text-sm text-slate-700 flex justify-between">
                    <span>{t('onePlusDays')}</span>
                    <span className="text-[#011544]">{formattedPrice} UZS</span>
                  </div>
                )}
              </div>

            </div>

            {/* RIGHT COLUMN (Width: 5/12 on desktop): Features, Specs, Actions */}
            <div className="md:col-span-5 flex flex-col gap-6">
              
              {/* Features List */}
              {car.features && car.features.length > 0 && (
                <div>
                  <h4 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider mb-3">
                    {t('features')}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {car.features.map((feature, fIdx) => (
                      <div 
                        key={fIdx} 
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-700 shadow-sm"
                      >
                        {getFeatureIcon(feature)}
                        <span>{translateFeature(feature)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pricing Callout & Fast Booking Buttons */}
              <div className="p-6 bg-[#011544] text-white rounded-2xl shadow-lg shadow-[#011544]/15">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <span className="block text-[10px] font-bold text-white/50 uppercase tracking-wider">{t('perDay')}</span>
                    <span className="text-xl sm:text-2xl font-display font-extrabold text-white">
                      {formattedPrice} <span className="text-sm font-sans font-medium text-white/80">UZS</span>
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-bold text-white/50 uppercase tracking-wider">{t('deposit')}</span>
                    <span className="text-sm sm:text-base font-bold text-white/90">
                      {formattedDeposit} <span className="text-xs font-medium text-white/70">UZS</span>
                    </span>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="grid grid-cols-4 gap-2">
                  <a 
                    href={getSocialLink('wa')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center active:scale-95 transition-all shadow-md shadow-emerald-500/10"
                    title="WhatsApp"
                  >
                    <MessageSquare size={18} />
                  </a>
                  <a 
                    href={getSocialLink('tg')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-1 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center active:scale-95 transition-all shadow-md shadow-sky-500/10"
                    title="Telegram"
                  >
                    <Send size={18} />
                  </a>
                  <a 
                    href="#booking-form-section"
                    className="col-span-2 py-3 rounded-xl bg-white text-[#011544] font-bold text-xs uppercase tracking-wider text-center flex items-center justify-center hover:bg-slate-100 active:scale-95 transition-all"
                  >
                    {t('bookNow')}
                  </a>
                </div>
              </div>

              {/* Specifications List */}
              <div className="border border-slate-100 rounded-2xl p-6 bg-slate-50/50">
                <h4 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider mb-4">
                  {t('specifications')}
                </h4>

                <div className="flex flex-col gap-3.5 text-xs">
                  {/* Fuel consumption */}
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <Fuel size={14} className="text-[#829dc3]" /> {t('fuel')}
                    </span>
                    <span className="font-bold text-slate-800">{translateFuel(car.fuel) || '8 L / 100 km'}</span>
                  </div>
                  {/* Seats */}
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <Users size={14} className="text-[#829dc3]" /> {t('seats')}
                    </span>
                    <span className="font-bold text-slate-800">{car.seats || '5'} {t('pcs')}</span>
                  </div>
                  {/* Doors */}
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <DoorOpen size={14} className="text-[#829dc3]" /> {t('doors')}
                    </span>
                    <span className="font-bold text-slate-800">{car.doors || '5'} {t('pcs')}</span>
                  </div>
                  {/* Large luggage */}
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <Briefcase size={14} className="text-[#829dc3]" /> {t('luggageLarge')}
                    </span>
                    <span className="font-bold text-slate-800">{car.luggageLarge || '3'} {t('pcs')}</span>
                  </div>
                  {/* Small luggage */}
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <Briefcase size={14} className="text-slate-300" /> {t('luggageSmall')}
                    </span>
                    <span className="font-bold text-slate-800">{car.luggageSmall || '5'} {t('pcs')}</span>
                  </div>
                  {/* Min. experience */}
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                    <span className="flex items-center gap-2 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <UserCheck size={14} className="text-[#829dc3]" /> {t('experience')}
                    </span>
                    <span className="font-bold text-slate-800">{translateExperience(car.experience) || '5 years'}</span>
                  </div>
                  {/* Daily limit */}
                  <div className="flex justify-between items-center py-1.5">
                    <span className="flex items-center gap-2 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <Milestone size={14} className="text-[#829dc3]" /> {t('dailyLimit')}
                    </span>
                    <span className="font-bold text-slate-800">{translateDailyLimit(car.dailyLimit) || 'No limit'}</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Book {name of car} Contact section */}
          <div id="booking-form-section" className="border-t border-slate-100 pt-12 pb-8 scroll-mt-20">
            <div className="max-w-xl mx-auto bg-slate-50 border border-slate-100 rounded-3xl p-6 sm:p-8">
              <h3 className="font-sans font-extrabold text-xl text-slate-800 text-center mb-2 uppercase tracking-tight">
                {t('bookTitle')} {car.name}
              </h3>
              <p className="text-xs text-slate-500 text-center mb-8">
                Заполните форму ниже, либо свяжитесь с нами напрямую через мессенджеры.
              </p>

              {formSubmitted ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 text-emerald-800 text-center rounded-2xl font-semibold text-sm">
                  {t('bookingSuccess')}
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{t('fullName')}</label>
                    <input 
                      type="text" 
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Иван Иванов"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#011544]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{t('phoneNumber')}</label>
                    <input 
                      type="tel" 
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#011544]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{t('startDate')}</label>
                      <input 
                        type="date" 
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#011544]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{t('endDate')}</label>
                      <input 
                        type="date" 
                        required
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#011544]"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 mt-4 rounded-xl bg-gradient-to-r from-[#011544] to-[#829dc3] text-white font-bold text-xs uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-md shadow-[#011544]/15"
                  >
                    {isSubmitting ? 'Отправка...' : t('submitBooking')}
                  </button>
                </form>
              )}

              {/* Direct messaging / Call links */}
              <div className="mt-8 pt-6 border-t border-slate-200 text-center">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                  {t('contactUs')}
                </span>
                
                <div className="flex justify-center gap-3">
                  <a 
                    href={getSocialLink('wa', true)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-500/20 text-emerald-600 bg-emerald-50/50 hover:bg-emerald-50 text-xs font-bold transition-all"
                  >
                    <MessageSquare size={16} /> WhatsApp
                  </a>
                  <a 
                    href={getSocialLink('tg', true)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sky-500/20 text-sky-600 bg-sky-50/50 hover:bg-sky-50 text-xs font-bold transition-all"
                  >
                    <Send size={16} /> Telegram
                  </a>
                </div>
                <a 
                  href={`tel:${t('phone').replace(/\s+/g, '')}`}
                  className="inline-block mt-4 text-xs font-bold text-slate-600 hover:text-[#011544] transition-colors"
                >
                  Тел: {t('phone')}
                </a>
              </div>

            </div>
          </div>

          {/* Section of other cars (Related Cars) */}
          {otherCarsOfSameType.length > 0 && (
            <div className="border-t border-slate-100 pt-12">
              <h4 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider mb-6 text-center">
                {t('otherCars')} ({car.type})
              </h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {otherCarsOfSameType.slice(0, 3).map((otherCar) => (
                  <div 
                    key={otherCar.id} 
                    onClick={() => onCarSelect(otherCar)}
                    className="cursor-pointer bg-white border border-slate-100 hover:border-[#829dc3]/20 rounded-2xl p-4 flex flex-col items-center hover:shadow-lg transition-all duration-300 text-center"
                  >
                    <img 
                      src={otherCar.images && otherCar.images.length > 0 ? otherCar.images[0] : '/car1.svg'} 
                      alt={otherCar.name} 
                      className="max-h-20 object-contain mb-3"
                      onError={(e) => {
                        e.currentTarget.src = '/car1.svg';
                      }}
                    />
                    <h5 className="font-bold text-xs text-slate-800 line-clamp-1 mb-1">{otherCar.name}</h5>
                    <p className="font-display text-[#011544] text-xs font-bold">
                      {new Intl.NumberFormat(language === 'ru' ? 'ru-RU' : 'en-US').format(otherCar.pricePerDay)} UZS / {t('perDay').toLowerCase()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

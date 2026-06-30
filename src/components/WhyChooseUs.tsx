import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Sparkles, Key, Navigation, HeartHandshake } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const { t } = useLanguage();

  const reasons = [
    {
      icon: <Sparkles size={24} className="text-[#829dc3]" />,
      title: t('reason1Title'),
      desc: t('reason1Desc'),
    },
    {
      icon: <Key size={24} className="text-[#829dc3]" />,
      title: t('reason2Title'),
      desc: t('reason2Desc'),
    },
    {
      icon: <Navigation size={24} className="text-[#829dc3]" />,
      title: t('reason3Title'),
      desc: t('reason3Desc'),
    },
    {
      icon: <HeartHandshake size={24} className="text-[#829dc3]" />,
      title: t('reason4Title'),
      desc: t('reason4Desc'),
    },
  ];

  return (
    <section id="why-us" className="py-12 sm:py-24 bg-white relative overflow-hidden">
      {/* Subtle decorative background circles */}
      <div className="absolute top-1/2 left-0 w-96 h-96 rounded-full bg-slate-50 -translate-y-1/2 -translate-x-1/2 pointer-events-none z-0"></div>
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-slate-50 -translate-y-1/4 translate-x-1/4 pointer-events-none z-0"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-16">
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-slate-900 mb-4 tracking-tight uppercase">
            {t('whyChooseUs')}
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-[#011544] to-[#829dc3] mx-auto rounded-full"></div>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
          {reasons.map((reason, idx) => (
            <div 
              key={idx}
              className="group bg-slate-50 border border-slate-100 hover:border-[#829dc3]/20 hover:bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 flex flex-col items-start hover:shadow-xl transition-all duration-300 h-full"
            >
              {/* Icon Container */}
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white group-hover:bg-[#011544] flex items-center justify-center shadow-sm group-hover:shadow-md border border-slate-100 group-hover:border-transparent transition-all duration-300 mb-4 sm:mb-6">
                <div className="group-hover:text-white transition-colors duration-300">
                  {reason.icon}
                </div>
              </div>

              {/* Text info */}
              <h3 className="font-display font-bold text-sm sm:text-lg text-slate-800 mb-2 group-hover:text-[#011544] transition-colors leading-tight">
                {reason.title}
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-500 leading-relaxed font-sans">
                {reason.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

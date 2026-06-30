import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { defaultFAQs } from '../utils/translations';
import { db } from '../firebase/config';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { Plus, Minus } from 'lucide-react';

export interface FAQItem {
  id: string;
  question_ru: string;
  question_uz: string;
  question_eng: string;
  answer_ru: string;
  answer_uz: string;
  answer_eng: string;
}

export const FAQ: React.FC = () => {
  const { language, t } = useLanguage();
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  // Fetch FAQ from Firestore, fallback to defaultFAQs
  useEffect(() => {
    try {
      const q = query(collection(db, 'faq'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const faqList: FAQItem[] = [];
        snapshot.forEach((doc) => {
          faqList.push({ id: doc.id, ...doc.data() } as FAQItem);
        });
        if (faqList.length > 0) {
          setFaqs(faqList);
        } else {
          setFaqs(defaultFAQs as FAQItem[]);
        }
      }, (error) => {
        console.warn("Firestore FAQ collection not available yet, using pre-seeded questions.", error);
        setFaqs(defaultFAQs as FAQItem[]);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn("Firebase not configured correctly, using default pre-seeded FAQs.", e);
      setFaqs(defaultFAQs as FAQItem[]);
    }
  }, []);

  const toggleFAQ = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const getQuestion = (faq: FAQItem) => {
    return language === 'ru' ? faq.question_ru : language === 'uz' ? faq.question_uz : faq.question_eng;
  };

  const getAnswer = (faq: FAQItem) => {
    return language === 'ru' ? faq.answer_ru : language === 'uz' ? faq.answer_uz : faq.answer_eng;
  };

  return (
    <section id="faq" className="py-12 sm:py-24 bg-slate-50 relative scroll-mt-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-8 sm:mb-16">
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-slate-900 mb-4 tracking-tight uppercase">
            {t('faqTitle')}
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-[#004074] to-[#829dc3] mx-auto rounded-full"></div>
        </div>

        {/* Collapsible Accordion Grid */}
        <div className="space-y-4">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            const qText = getQuestion(faq);
            const aText = getAnswer(faq);

            return (
              <div 
                key={faq.id}
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
              >
                {/* Header Button */}
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left font-sans font-bold text-sm sm:text-base text-slate-800 hover:text-[#004074] transition-colors"
                >
                  <span className="pr-4">{qText}</span>
                  <div className={`w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 transition-all ${isOpen ? 'bg-[#004074]/10 text-[#004074] rotate-180' : ''}`}>
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </div>
                </button>

                {/* Answer Content Panel */}
                <div 
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    isOpen ? 'max-h-[500px] border-t border-slate-50 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="px-6 py-5 text-xs sm:text-sm text-slate-500 leading-relaxed font-sans bg-slate-50/30 whitespace-pre-line">
                    {aText}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

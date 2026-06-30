import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { CarCard } from './CarCard';
import type { Car } from './CarCard';
import { db } from '../firebase/config';
import { collection, onSnapshot, query } from 'firebase/firestore';

interface CarGridProps {
  onCarSelect: (car: Car) => void;
  onBookSelect: (car: Car) => void;
}

// Sleek fallback mock data in case Firebase Firestore is not loaded/empty on first run
export const MOCK_CARS: Car[] = [
  {
    id: 'mock-1',
    name: 'Chevrolet Malibu 2',
    type: 'Sedan',
    images: ['/car1.svg'],
    transmission_ru: 'Автомат',
    transmission_uz: 'Avtomat',
    transmission_eng: 'Automatic',
    seats: '5',
    hp: '250',
    pricePerDay: 800000,
    deposit: 3000000,
    features: ['Air conditioning', 'Automatic', 'Apple CarPlay', 'Tinted windows', 'Camera', 'Parking sensor', 'ABS'],
    fuel: '9.5 L / 100 km',
    doors: '4',
    luggageLarge: '2',
    luggageSmall: '2',
    experience: '3 года',
    dailyLimit: '200 км',
    rates: [
      { period: '1-3 дня', price: 800000 },
      { period: '4-7 дней', price: 750000 },
      { period: '8+ дней', price: 700000 }
    ]
  },
  {
    id: 'mock-2',
    name: 'Chevrolet Captiva 5',
    type: 'Crossovers',
    images: ['/car2.svg'],
    transmission_ru: 'Автомат',
    transmission_uz: 'Avtomat',
    transmission_eng: 'Automatic',
    seats: '7',
    hp: '147',
    pricePerDay: 1100000,
    deposit: 4000000,
    features: ['Air conditioning', 'Automatic', 'Cruise control', 'Camera', 'Parking sensor', 'GPS', 'Airbag', 'ABS'],
    fuel: '8.4 L / 100 km',
    doors: '5',
    luggageLarge: '3',
    luggageSmall: '4',
    experience: '5 лет',
    dailyLimit: 'Без ограничений',
    rates: [
      { period: '1-3 дня', price: 1100000 },
      { period: '4-7 дней', price: 1000000 },
      { period: '8+ дней', price: 900000 }
    ]
  },
  {
    id: 'mock-3',
    name: 'Kia Carnival',
    type: 'Minivens',
    images: ['/car4.svg'],
    transmission_ru: 'Автомат',
    transmission_uz: 'Avtomat',
    transmission_eng: 'Automatic',
    seats: '8',
    hp: '294',
    pricePerDay: 1800000,
    deposit: 5000000,
    features: ['Air conditioning', 'Automatic', 'Apple CarPlay', 'Cruise control', 'Camera', 'GPS', 'Monitor', 'Airbag', 'ABS'],
    fuel: '10.2 L / 100 km',
    doors: '5',
    luggageLarge: '4',
    luggageSmall: '6',
    experience: '5 лет',
    dailyLimit: '250 км',
    rates: [
      { period: '1-3 дня', price: 1800000 },
      { period: '4-7 дней', price: 1650000 },
      { period: '8+ дней', price: 1500000 }
    ]
  },
  {
    id: 'mock-4',
    name: 'Chevrolet Cobalt',
    type: 'Budget-friendlies',
    images: ['/car1.svg'],
    transmission_ru: 'Автомат',
    transmission_uz: 'Avtomat',
    transmission_eng: 'Automatic',
    seats: '5',
    hp: '106',
    pricePerDay: 400000,
    deposit: 2000000,
    features: ['Air conditioning', 'Automatic', 'Airbag', 'ABS'],
    fuel: '7.6 L / 100 km',
    doors: '4',
    luggageLarge: '2',
    luggageSmall: '3',
    experience: '2 года',
    dailyLimit: '300 км',
    rates: [
      { period: '1-3 дня', price: 400000 },
      { period: '4-7 дней', price: 370000 },
      { period: '8+ дней', price: 340000 }
    ]
  },
  {
    id: 'mock-5',
    name: 'Toyota Land Cruiser 300',
    type: 'SUVs',
    images: ['/car3.svg'],
    transmission_ru: 'Автомат',
    transmission_uz: 'Avtomat',
    transmission_eng: 'Automatic',
    seats: '7',
    hp: '415',
    pricePerDay: 3500000,
    deposit: 8000000,
    features: ['Air conditioning', 'Automatic', 'Tinted windows', 'Apple CarPlay', 'Cruise control', 'Camera', 'Parking sensor', 'GPS', 'Airbag', 'HUD display', 'Monitor', 'Blind spot', 'ABS'],
    fuel: '12.1 L / 100 km',
    doors: '5',
    luggageLarge: '5',
    luggageSmall: '6',
    experience: '5 лет',
    dailyLimit: 'Без ограничений',
    rates: [
      { period: '1-3 дня', price: 3500000 },
      { period: '4-7 дней', price: 3200000 },
      { period: '8+ дней', price: 3000000 }
    ]
  }
];

export const CarGrid: React.FC<CarGridProps> = ({ onCarSelect, onBookSelect }) => {
  const { language, t } = useLanguage();
  const [cars, setCars] = useState<Car[]>([]);
  const [activeTab, setActiveTab] = useState<string>('Все');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { key: 'Все', label: t('all') },
    { key: 'Budget-friendlies', label: t('budget') },
    { key: 'Sedan', label: t('sedan') },
    { key: 'Crossovers', label: t('crossover') },
    { key: 'SUVs', label: t('suv') },
    { key: 'Minivens', label: t('minivan') },
    { key: 'Pick Ups', label: t('pickup') }
  ];

  // Fetch cars from Firestore, fallback to MOCK_CARS
  useEffect(() => {
    try {
      const q = query(collection(db, 'cars'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const carsData: Car[] = [];
        snapshot.forEach((doc) => {
          carsData.push({ id: doc.id, ...doc.data() } as Car);
        });
        if (carsData.length > 0) {
          setCars(carsData);
        } else {
          setCars(MOCK_CARS);
        }
      }, (error) => {
        console.warn("Firestore collection not available yet, using mock data.", error);
        setCars(MOCK_CARS);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn("Firebase not configured correctly, using mock data.", e);
      setCars(MOCK_CARS);
    }
  }, []);

  // Filter cars based on tab selection and search input
  const filteredCars = cars.filter((car) => {
    const matchesTab = activeTab === 'Все' || car.type.toLowerCase() === activeTab.toLowerCase();
    const matchesSearch = car.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <section id="cars" className="py-10 sm:py-20 bg-slate-50 relative scroll-mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center mb-6 sm:mb-12">
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-slate-900 mb-4 tracking-tight uppercase">
            {t('ourCars')}
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-[#011544] to-[#829dc3] mx-auto rounded-full"></div>
        </div>

        {/* Categories Tabs & Search bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6 sm:mb-10">
          {/* Scrollable Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto no-scrollbar py-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {categories.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition-all duration-200 cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-[#011544] border-[#011544] text-white shadow-md shadow-[#011544]/15'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="w-full md:w-72">
            <input
              type="text"
              placeholder={language === 'ru' ? 'Поиск автомобиля...' : language === 'uz' ? 'Avtomobil izlash...' : 'Search car...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-5 py-2.5 rounded-full border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#011544] focus:ring-1 focus:ring-[#011544] shadow-sm transition-all"
            />
          </div>
        </div>

        {/* Cars Grid */}
        {filteredCars.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
            {filteredCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onCardClick={() => onCarSelect(car)}
                onBookClick={(e) => {
                  e.stopPropagation();
                  onBookSelect(car);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <p className="text-slate-500 font-medium">{t('noCars')}</p>
          </div>
        )}

      </div>
    </section>
  );
};

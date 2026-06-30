import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { Car } from './CarCard';
import type { FAQItem } from './FAQ';
import { auth, db, storage } from '../firebase/config';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { 
  Plus, Edit2, Trash2, LogOut, Check, X, 
  Car as CarIcon, HelpCircle, FileText, Upload, PlusCircle, Trash
} from 'lucide-react';

interface BookingItem {
  id: string;
  carName: string;
  fullName: string;
  phone: string;
  startDate: string;
  endDate: string;
  timestamp: string;
  status: string;
}

export const AdminPanel: React.FC = () => {
  const { language, t } = useLanguage();
  
  // Auth state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Tab State
  const [activeTab, setActiveTab] = useState<'cars' | 'faq' | 'bookings'>('cars');

  // Lists
  const [cars, setCars] = useState<Car[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);

  // Car Form States
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [showCarForm, setShowCarForm] = useState(false);
  const [carName, setCarName] = useState('');
  const [carType, setCarType] = useState('Sedan');
  const [carImages, setCarImages] = useState<string[]>([]);
  const [carTransRU, setCarTransRU] = useState('Автомат');
  const [carTransUZ, setCarTransUZ] = useState('Avtomat');
  const [carTransENG, setCarTransENG] = useState('Automatic');
  const [carSeats, setCarSeats] = useState('5');
  const [carHP, setCarHP] = useState('150');
  const [carPrice, setCarPrice] = useState(0);
  const [carDeposit, setCarDeposit] = useState(0);
  const [carFuel, setCarFuel] = useState('8 L / 100 km');
  const [carDoors, setCarDoors] = useState('5');
  const [carLuggageL, setCarLuggageL] = useState('3');
  const [carLuggageS, setCarLuggageS] = useState('5');
  const [carExperience, setCarExperience] = useState('5 years');
  const [carLimit, setCarLimit] = useState('No limit');
  const [carRates, setCarRates] = useState<{ period: string; price: number }[]>([]);
  const [carFeatures, setCarFeatures] = useState<string[]>([]);

  // Car Form helpers for new rates
  const [newRatePeriod, setNewRatePeriod] = useState('');
  const [newRatePrice, setNewRatePrice] = useState(0);

  // FAQ Form States
  const [editingFaq, setEditingFaq] = useState<FAQItem | null>(null);
  const [showFaqForm, setShowFaqForm] = useState(false);
  const [faqQRu, setFaqQRu] = useState('');
  const [faqQUz, setFaqQUz] = useState('');
  const [faqQEng, setFaqQEng] = useState('');
  const [faqARu, setFaqARu] = useState('');
  const [faqAUz, setFaqAUz] = useState('');
  const [faqAEng, setFaqAEng] = useState('');

  // Feature Options List
  const featureOptions = [
    'Air conditioning',
    'Automatic',
    'Tinted windows',
    'Apple CarPlay',
    'Cruise control',
    'Camera',
    'Parking sensor',
    'GPS',
    'Airbag',
    'HUD display',
    'Monitor',
    'Blind spot',
    'ABS'
  ];

  // Auth observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch collections when user is authenticated
  useEffect(() => {
    if (!user) return;

    // Cars snapshot
    const unsubCars = onSnapshot(collection(db, 'cars'), (snapshot) => {
      const list: Car[] = [];
      snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() } as Car));
      setCars(list);
    });

    // FAQs snapshot
    const unsubFaqs = onSnapshot(collection(db, 'faq'), (snapshot) => {
      const list: FAQItem[] = [];
      snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() } as FAQItem));
      setFaqs(list);
    });

    // Bookings snapshot
    const unsubBookings = onSnapshot(collection(db, 'bookings'), (snapshot) => {
      const list: BookingItem[] = [];
      snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() } as BookingItem));
      // Sort bookings by timestamp descending
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setBookings(list);
    });

    return () => {
      unsubCars();
      unsubFaqs();
      unsubBookings();
    };
  }, [user]);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError(language === 'ru' ? 'Неверный логин или пароль.' : 'Email yoki parol xato.');
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error(err);
    }
  };

  // Image Upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);

    for (const file of files) {
      try {
        // Option 1: Standard Firebase Storage Upload
        const storageRef = ref(storage, `cars/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const url = await getDownloadURL(snapshot.ref);
        setCarImages((prev) => [...prev, url]);
      } catch (err) {
        console.warn("Storage upload failed, falling back to base64", err);
        // Option 2: Fallback conversion to base64 Data URL (resilient for developer setup)
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            setCarImages((prev) => [...prev, reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Features check toggle
  const handleFeatureToggle = (feature: string) => {
    setCarFeatures((prev) => 
      prev.includes(feature) 
        ? prev.filter(f => f !== feature) 
        : [...prev, feature]
    );
  };

  // Rates add/remove helpers
  const handleAddRate = () => {
    if (!newRatePeriod || newRatePrice <= 0) return;
    setCarRates((prev) => [...prev, { period: newRatePeriod, price: newRatePrice }]);
    setNewRatePeriod('');
    setNewRatePrice(0);
  };

  const handleRemoveRate = (index: number) => {
    setCarRates((prev) => prev.filter((_, i) => i !== index));
  };

  // Car Save handler
  const handleSaveCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const carData = {
      name: carName,
      type: carType,
      images: carImages,
      transmission_ru: carTransRU,
      transmission_uz: carTransUZ,
      transmission_eng: carTransENG,
      seats: carSeats,
      hp: carHP,
      pricePerDay: Number(carPrice),
      deposit: Number(carDeposit),
      fuel: carFuel,
      doors: carDoors,
      luggageLarge: carLuggageL,
      luggageSmall: carLuggageS,
      experience: carExperience,
      dailyLimit: carLimit,
      rates: carRates,
      features: carFeatures,
    };

    try {
      if (editingCar) {
        await updateDoc(doc(db, 'cars', editingCar.id), carData);
      } else {
        await addDoc(collection(db, 'cars'), carData);
      }
      resetCarForm();
    } catch (err) {
      setError('Ошибка при сохранении автомобиля в базу.');
    }
  };

  // FAQ Save handler
  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const faqData = {
      question_ru: faqQRu,
      question_uz: faqQUz,
      question_eng: faqQEng,
      answer_ru: faqARu,
      answer_uz: faqAUz,
      answer_eng: faqAEng
    };

    try {
      if (editingFaq) {
        await updateDoc(doc(db, 'faq', editingFaq.id), faqData);
      } else {
        await addDoc(collection(db, 'faq'), faqData);
      }
      resetFaqForm();
    } catch (err) {
      setError('Ошибка при сохранении FAQ.');
    }
  };

  // Delete handlers
  const handleDeleteCar = async (id: string) => {
    if (!window.confirm('Вы действительно хотите удалить этот автомобиль?')) return;
    try {
      await deleteDoc(doc(db, 'cars', id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteFaq = async (id: string) => {
    if (!window.confirm('Вы действительно хотите удалить этот вопрос?')) return;
    try {
      await deleteDoc(doc(db, 'faq', id));
    } catch (err) {
      console.error(err);
    }
  };

  // Reset helpers
  const resetCarForm = () => {
    setEditingCar(null);
    setShowCarForm(false);
    setCarName('');
    setCarType('Sedan');
    setCarImages([]);
    setCarTransRU('Автомат');
    setCarTransUZ('Avtomat');
    setCarTransENG('Automatic');
    setCarSeats('5');
    setCarHP('150');
    setCarPrice(0);
    setCarDeposit(0);
    setCarFuel('8 L / 100 km');
    setCarDoors('5');
    setCarLuggageL('3');
    setCarLuggageS('5');
    setCarExperience('5 years');
    setCarLimit('No limit');
    setCarRates([]);
    setCarFeatures([]);
  };

  const resetFaqForm = () => {
    setEditingFaq(null);
    setShowFaqForm(false);
    setFaqQRu('');
    setFaqQUz('');
    setFaqQEng('');
    setFaqARu('');
    setFaqAUz('');
    setFaqAEng('');
  };

  // Edit triggers
  const triggerEditCar = (car: Car) => {
    setEditingCar(car);
    setCarName(car.name);
    setCarType(car.type);
    setCarImages(car.images || []);
    setCarTransRU(car.transmission_ru || 'Автомат');
    setCarTransUZ(car.transmission_uz || 'Avtomat');
    setCarTransENG(car.transmission_eng || 'Automatic');
    setCarSeats(car.seats || '5');
    setCarHP(car.hp || '150');
    setCarPrice(car.pricePerDay || 0);
    setCarDeposit(car.deposit || 0);
    setCarFuel(car.fuel || '8 L / 100 km');
    setCarDoors(car.doors || '5');
    setCarLuggageL(car.luggageLarge || '3');
    setCarLuggageS(car.luggageSmall || '5');
    setCarExperience(car.experience || '5 years');
    setCarLimit(car.dailyLimit || 'No limit');
    setCarRates(car.rates || []);
    setCarFeatures(car.features || []);
    setShowCarForm(true);
  };

  const triggerEditFaq = (faq: FAQItem) => {
    setEditingFaq(faq);
    setFaqQRu(faq.question_ru);
    setFaqQUz(faq.question_uz);
    setFaqQEng(faq.question_eng);
    setFaqARu(faq.answer_ru);
    setFaqAUz(faq.answer_uz);
    setFaqAEng(faq.answer_eng);
    setShowFaqForm(true);
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-[#004074] animate-spin"></div>
      </div>
    );
  }

  // ================= LOGIN SCREEN =================
  if (!user) {
    return (
      <section className="py-20 flex items-center justify-center bg-slate-50 min-h-[70vh]">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-100 shadow-xl">
          <h2 className="font-sans font-extrabold text-2xl text-slate-800 text-center mb-8 uppercase tracking-tight">
            {t('adminTitle')}
          </h2>

          {error && (
            <div className="p-4 mb-6 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{t('email')}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@osonrentcar.uz"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#004074]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{t('password')}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#004074]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 mt-2 rounded-xl bg-gradient-to-r from-[#004074] to-[#829dc3] text-white font-bold text-xs uppercase tracking-wider hover:opacity-95 active:scale-95 transition-all shadow-md shadow-[#004074]/15"
            >
              {t('login')}
            </button>
          </form>
        </div>
      </section>
    );
  }

  // ================= ADMIN DASHBOARD =================
  return (
    <section className="py-12 bg-slate-50 min-h-[90vh] text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 mb-8 gap-4">
          <div>
            <h2 className="font-sans font-extrabold text-2xl sm:text-3xl text-slate-900 uppercase">
              {t('adminTitle')}
            </h2>
            <p className="text-xs text-slate-500 font-medium">Панель администратора Oson Rent a Car</p>
          </div>
          
          <button
            onClick={handleLogout}
            className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 hover:border-red-300 text-red-600 bg-red-50 hover:bg-red-100/50 text-xs font-bold transition-all"
          >
            <LogOut size={16} />
            <span>{t('logout')}</span>
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 gap-6 mb-8">
          <button
            onClick={() => setActiveTab('cars')}
            className={`pb-4 flex items-center gap-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'cars' 
                ? 'border-[#004074] text-[#004074]' 
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <CarIcon size={18} />
            <span>Автомобили</span>
          </button>
          <button
            onClick={() => setActiveTab('faq')}
            className={`pb-4 flex items-center gap-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'faq' 
                ? 'border-[#004074] text-[#004074]' 
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <HelpCircle size={18} />
            <span>Вопросы (FAQ)</span>
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`pb-4 flex items-center gap-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'bookings' 
                ? 'border-[#004074] text-[#004074]' 
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <FileText size={18} />
            <span>Заявки</span>
            {bookings.filter(b => b.status === 'pending').length > 0 && (
              <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                {bookings.filter(b => b.status === 'pending').length}
              </span>
            )}
          </button>
        </div>

        {/* ================= TAB 1: VEHICLES CRUD ================= */}
        {activeTab === 'cars' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-sans font-bold text-lg text-slate-800">Список автомобилей ({cars.length})</h3>
              {!showCarForm && (
                <button
                  onClick={() => setShowCarForm(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004074] hover:bg-[#004074]/90 text-white text-xs font-bold transition-all shadow-md"
                >
                  <Plus size={16} />
                  <span>{t('addCar')}</span>
                </button>
              )}
            </div>

            {/* Car Form Overlay Modal */}
            {showCarForm && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 mb-8 shadow-xl">
                <div className="flex justify-between items-center pb-4 mb-6 border-b border-slate-100">
                  <h4 className="font-sans font-bold text-base text-slate-800 uppercase">
                    {editingCar ? 'Редактировать автомобиль' : t('addCar')}
                  </h4>
                  <button onClick={resetCarForm} className="text-slate-400 hover:text-slate-700">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSaveCar} className="space-y-6">
                  {/* Basic rows */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Название авто</label>
                      <input
                        type="text" required value={carName} onChange={(e) => setCarName(e.target.value)}
                        placeholder="Chevrolet Tahoe"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Категория</label>
                      <select
                        value={carType} onChange={(e) => setCarType(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none"
                      >
                        <option value="Budget-friendlies">Budget-friendlies</option>
                        <option value="Sedan">Sedan</option>
                        <option value="Crossovers">Crossovers</option>
                        <option value="SUVs">SUVs</option>
                        <option value="Minivens">Minivens</option>
                        <option value="Pick Ups">Pick Ups</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Стоимость за сутки (UZS)</label>
                      <input
                        type="number" required value={carPrice} onChange={(e) => setCarPrice(Number(e.target.value))}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Transmissions & specs */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Трансмиссия (RU)</label>
                      <input
                        type="text" required value={carTransRU} onChange={(e) => setCarTransRU(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Трансмиссия (UZ)</label>
                      <input
                        type="text" required value={carTransUZ} onChange={(e) => setCarTransUZ(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Трансмиссия (ENG)</label>
                      <input
                        type="text" required value={carTransENG} onChange={(e) => setCarTransENG(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Депозит (UZS)</label>
                      <input
                        type="number" required value={carDeposit} onChange={(e) => setCarDeposit(Number(e.target.value))}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Мест</label>
                      <input
                        type="text" required value={carSeats} onChange={(e) => setCarSeats(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Мощность (HP)</label>
                      <input
                        type="text" required value={carHP} onChange={(e) => setCarHP(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Дверей</label>
                      <input
                        type="text" required value={carDoors} onChange={(e) => setCarDoors(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Расход топлива</label>
                      <input
                        type="text" required value={carFuel} onChange={(e) => setCarFuel(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Мин. опыт (стаж)</label>
                      <input
                        type="text" required value={carExperience} onChange={(e) => setCarExperience(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Большой багаж (шт)</label>
                      <input
                        type="text" required value={carLuggageL} onChange={(e) => setCarLuggageL(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Малый багаж (шт)</label>
                      <input
                        type="text" required value={carLuggageS} onChange={(e) => setCarLuggageS(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Дневной лимит пробега</label>
                      <input
                        type="text" required value={carLimit} onChange={(e) => setCarLimit(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  {/* Multi Rates Config */}
                  <div className="border border-slate-100 rounded-2xl p-6 bg-slate-50">
                    <h5 className="font-sans font-bold text-xs text-slate-700 uppercase tracking-wider mb-4">Настройка тарифов (Rates)</h5>
                    <div className="flex flex-col sm:flex-row gap-4 mb-4 items-end">
                      <div className="flex-1">
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Срок (например, 4-7 дней)</label>
                        <input
                          type="text" value={newRatePeriod} onChange={(e) => setNewRatePeriod(e.target.value)}
                          placeholder="4-7 дней"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Цена / день (UZS)</label>
                        <input
                          type="number" value={newRatePrice} onChange={(e) => setNewRatePrice(Number(e.target.value))}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                        />
                      </div>
                      <button
                        type="button" onClick={handleAddRate}
                        className="px-4 py-3 rounded-xl bg-slate-700 text-white font-bold text-xs uppercase tracking-wider hover:bg-slate-800 flex items-center gap-1.5"
                      >
                        <PlusCircle size={14} />
                        <span>Добавить</span>
                      </button>
                    </div>

                    {carRates.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {carRates.map((rate, idx) => (
                          <div key={idx} className="flex items-center gap-2 bg-white px-3.5 py-2 border border-slate-100 rounded-xl text-xs font-semibold shadow-sm">
                            <span className="text-slate-500">{rate.period}:</span>
                            <span className="text-[#004074]">{new Intl.NumberFormat().format(rate.price)} UZS</span>
                            <button type="button" onClick={() => handleRemoveRate(idx)} className="text-red-400 hover:text-red-600 ml-1">
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Features checklist */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-3">Оснащение автомобиля</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      {featureOptions.map((option) => {
                        const checked = carFeatures.includes(option);
                        return (
                          <button
                            type="button"
                            key={option}
                            onClick={() => handleFeatureToggle(option)}
                            className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                              checked 
                                ? 'bg-white border-[#004074] text-[#004074] shadow-sm' 
                                : 'bg-white/50 border-slate-200 text-slate-500 hover:border-slate-300'
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${checked ? 'bg-[#004074] border-[#004074] text-white' : 'border-slate-300'}`}>
                              {checked && <Check size={12} />}
                            </div>
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Image upload row */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Изображения автомобиля</label>
                    <div className="flex flex-col sm:flex-row gap-6 items-start">
                      <label className="cursor-pointer flex flex-col items-center justify-center w-36 h-36 border-2 border-dashed border-slate-300 rounded-2xl hover:border-[#004074] hover:bg-slate-50/50 transition-all">
                        <Upload size={24} className="text-slate-400 mb-2" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase text-center px-2">Загрузить</span>
                        <input
                          type="file" multiple accept="image/*" onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>

                      {/* Uploaded images display */}
                      {carImages.length > 0 && (
                        <div className="flex flex-wrap gap-3">
                          {carImages.map((url, idx) => (
                            <div key={idx} className="relative w-36 h-36 rounded-2xl border border-slate-200 p-2 bg-slate-50 flex items-center justify-center overflow-hidden">
                              <img src={url} alt="upload preview" className="max-h-full max-w-full object-contain" />
                              <button
                                type="button"
                                onClick={() => setCarImages((prev) => prev.filter((_, i) => i !== idx))}
                                className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer actions */}
                  <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                    <button
                      type="button" onClick={resetCarForm}
                      className="px-6 py-3.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-wider hover:bg-slate-50"
                    >
                      {t('cancel')}
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3.5 rounded-xl bg-[#004074] hover:bg-[#004074]/90 text-white font-bold text-xs uppercase tracking-wider shadow-md"
                    >
                      {t('save')}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Cars List Table */}
            <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50 font-bold text-slate-500 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-4 text-left">Фото</th>
                    <th className="px-6 py-4 text-left">Название</th>
                    <th className="px-6 py-4 text-left">Тип</th>
                    <th className="px-6 py-4 text-right">Стоимость / день</th>
                    <th className="px-6 py-4 text-right">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
                  {cars.map((car) => (
                    <tr key={car.id} className="hover:bg-slate-50/30">
                      <td className="px-6 py-3">
                        <img 
                          src={car.images && car.images.length > 0 ? car.images[0] : '/car1.svg'} 
                          alt={car.name} 
                          className="h-10 w-16 object-contain"
                          onError={(e) => {
                            e.currentTarget.src = '/car1.svg';
                          }}
                        />
                      </td>
                      <td className="px-6 py-3 font-bold text-slate-800">{car.name}</td>
                      <td className="px-6 py-3 text-xs text-slate-500 uppercase">{car.type}</td>
                      <td className="px-6 py-3 text-right text-[#004074]">
                        {new Intl.NumberFormat().format(car.pricePerDay)} UZS
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => triggerEditCar(car)}
                            className="p-2.5 rounded-lg border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteCar(car.id)}
                            className="p-2.5 rounded-lg border border-red-100 text-red-600 hover:border-red-200 hover:bg-red-50/50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 2: FAQ CRUD ================= */}
        {activeTab === 'faq' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-sans font-bold text-lg text-slate-800">Вопросы и Ответы (FAQ) ({faqs.length})</h3>
              {!showFaqForm && (
                <button
                  onClick={() => setShowFaqForm(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004074] hover:bg-[#004074]/90 text-white text-xs font-bold transition-all shadow-md"
                >
                  <Plus size={16} />
                  <span>{t('addFaq')}</span>
                </button>
              )}
            </div>

            {/* FAQ Form */}
            {showFaqForm && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 mb-8 shadow-xl">
                <div className="flex justify-between items-center pb-4 mb-6 border-b border-slate-100">
                  <h4 className="font-sans font-bold text-base text-slate-800 uppercase">
                    {editingFaq ? t('editFaq') : t('addFaq')}
                  </h4>
                  <button onClick={resetFaqForm} className="text-slate-400 hover:text-slate-700">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSaveFaq} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {/* Questions */}
                    <div className="space-y-4">
                      <h5 className="font-sans font-bold text-xs text-slate-700 uppercase">Русский (RU)</h5>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Вопрос</label>
                        <input
                          type="text" required value={faqQRu} onChange={(e) => setFaqQRu(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Ответ</label>
                        <textarea
                          rows={3} required value={faqARu} onChange={(e) => setFaqARu(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                    </div>

                    {/* Uzbek */}
                    <div className="space-y-4">
                      <h5 className="font-sans font-bold text-xs text-slate-700 uppercase">O'zbekcha (UZ)</h5>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Savol</label>
                        <input
                          type="text" required value={faqQUz} onChange={(e) => setFaqQUz(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Javob</label>
                        <textarea
                          rows={3} required value={faqAUz} onChange={(e) => setFaqAUz(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                    </div>

                    {/* English */}
                    <div className="space-y-4">
                      <h5 className="font-sans font-bold text-xs text-slate-700 uppercase">English (ENG)</h5>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Question</label>
                        <input
                          type="text" required value={faqQEng} onChange={(e) => setFaqQEng(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Answer</label>
                        <textarea
                          rows={3} required value={faqAEng} onChange={(e) => setFaqAEng(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                    <button
                      type="button" onClick={resetFaqForm}
                      className="px-6 py-3.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-wider hover:bg-slate-50"
                    >
                      {t('cancel')}
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3.5 rounded-xl bg-[#004074] hover:bg-[#004074]/90 text-white font-bold text-xs uppercase tracking-wider shadow-md"
                    >
                      {t('save')}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* FAQ List Table */}
            <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50 font-bold text-slate-500 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-4 text-left">Вопрос (RU)</th>
                    <th className="px-6 py-4 text-left">Ответ (RU)</th>
                    <th className="px-6 py-4 text-right">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
                  {faqs.map((faq) => (
                    <tr key={faq.id} className="hover:bg-slate-50/30">
                      <td className="px-6 py-4 font-bold text-slate-800 max-w-xs truncate">{faq.question_ru}</td>
                      <td className="px-6 py-4 text-xs text-slate-500 max-w-sm truncate">{faq.answer_ru}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => triggerEditFaq(faq)}
                            className="p-2.5 rounded-lg border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteFaq(faq.id)}
                            className="p-2.5 rounded-lg border border-red-100 text-red-600 hover:border-red-200 hover:bg-red-50/50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 3: BOOKINGS MANAGEMENT ================= */}
        {activeTab === 'bookings' && (
          <div>
            <h3 className="font-sans font-bold text-lg text-slate-800 mb-6">Заявки от пользователей ({bookings.length})</h3>

            <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50 font-bold text-slate-500 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-4 text-left">Дата подачи</th>
                    <th className="px-6 py-4 text-left">Автомобиль</th>
                    <th className="px-6 py-4 text-left">Клиент</th>
                    <th className="px-6 py-4 text-left">Контакты</th>
                    <th className="px-6 py-4 text-left">Даты аренды</th>
                    <th className="px-6 py-4 text-right">Управление</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
                  {bookings.map((booking) => (
                    <tr 
                      key={booking.id} 
                      className={`hover:bg-slate-50/30 transition-all ${
                        booking.status === 'confirmed' 
                          ? 'bg-emerald-50/20' 
                          : booking.status === 'cancelled' 
                          ? 'bg-slate-50/40 text-slate-400' 
                          : 'bg-amber-50/20'
                      }`}
                    >
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {new Date(booking.timestamp).toLocaleString('ru-RU')}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">{booking.carName}</td>
                      <td className="px-6 py-4">{booking.fullName}</td>
                      <td className="px-6 py-4">
                        <a href={`tel:${booking.phone}`} className="text-[#004074] hover:underline font-bold">
                          {booking.phone}
                        </a>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                        {booking.startDate} - {booking.endDate}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-2">
                          {booking.status === 'pending' && (
                            <>
                              <button
                                onClick={async () => {
                                  await updateDoc(doc(db, 'bookings', booking.id), { status: 'confirmed' });
                                }}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-sm"
                              >
                                Подтвердить
                              </button>
                              <button
                                onClick={async () => {
                                  await updateDoc(doc(db, 'bookings', booking.id), { status: 'cancelled' });
                                }}
                                className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-all"
                              >
                                Отклонить
                              </button>
                            </>
                          )}
                          <button
                            onClick={async () => {
                              if (window.confirm('Удалить эту заявку навсегда?')) {
                                await deleteDoc(doc(db, 'bookings', booking.id));
                              }
                            }}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                            title="Удалить запись"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-500 font-medium">
                        Заявок пока нет.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

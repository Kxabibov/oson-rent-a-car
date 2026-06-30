import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CarGrid, MOCK_CARS } from './components/CarGrid';
import { CarDetailModal } from './components/CarDetailModal';
import { WhyChooseUs } from './components/WhyChooseUs';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { auth, db } from './firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';
import type { Car } from './components/CarCard';
import Lenis from 'lenis';

const MainAppContent: React.FC = () => {
  const [adminOpen, setAdminOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [allCarsList, setAllCarsList] = useState<Car[]>([]);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    // Lenis smooth scroll is desktop-only — on touch devices native scroll is faster
    if (window.matchMedia('(hover: none)').matches) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    (window as any).lenisInstance = lenis;

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      (window as any).lenisInstance = null;
      lenis.destroy();
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Disable automatic browser scroll restoration
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAdminLoggedIn(!!user);
    });
    return () => unsubscribe();
  }, []);

  // Load cars on mount to check for direct car page URL routing
  useEffect(() => {
    const checkPathAndLoad = async () => {
      let list: Car[] = [];
      try {
        const snapshot = await getDocs(collection(db, 'cars'));
        snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() } as Car));
        setAllCarsList(list);
      } catch (err) {
        console.warn("Could not retrieve cars on mount", err);
      }

      // Check if URL has "/car/:id" or "/admin" pattern
      const path = window.location.pathname;
      if (path.startsWith('/car/')) {
        const targetId = path.substring(5);
        // Find in Firestore fetched list, or fallback mock cars list
        const foundCar = list.find(c => c.id === targetId) || MOCK_CARS.find(c => c.id === targetId);
        if (foundCar) {
          setSelectedCar(foundCar);
        }
      } else if (path === '/admin') {
        setAdminOpen(true);
      }
    };

    checkPathAndLoad();
  }, []);

  // Listen to popstate event for back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith('/car/')) {
        const targetId = path.substring(5);
        const foundCar = allCarsList.find(c => c.id === targetId) || MOCK_CARS.find(c => c.id === targetId);
        if (foundCar) {
          setSelectedCar(foundCar);
          setAdminOpen(false);
        } else {
          setSelectedCar(null);
          setAdminOpen(false);
        }
      } else if (path === '/admin') {
        setSelectedCar(null);
        setAdminOpen(true);
      } else {
        setSelectedCar(null);
        setAdminOpen(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [allCarsList]);

  // Scroll to top of the window on page/view transition (open and return)
  useEffect(() => {
    const scrollToTop = () => {
      if ((window as any).lenisInstance) {
        try {
          (window as any).lenisInstance.scrollTo(0, { immediate: true });
        } catch (e) {
          console.warn("Lenis scroll failed", e);
        }
      }
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    scrollToTop();
    const timer = setTimeout(scrollToTop, 20);
    return () => clearTimeout(timer);
  }, [selectedCar, adminOpen]);

  const handleAdminToggle = () => {
    const nextState = !adminOpen;
    setAdminOpen(nextState);
    setSelectedCar(null);
    if (nextState) {
      window.history.pushState({ admin: true }, '', '/admin');
    } else {
      if (window.history.state && window.history.state.admin) {
        window.history.back();
      } else {
        window.history.pushState({}, '', '/');
      }
    }
    // Scroll window back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoClick = () => {
    setAdminOpen(false);
    setSelectedCar(null);
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleCarSelect = (car: Car) => {
    setSelectedCar(car);
    setAdminOpen(false);
    window.history.pushState({ carId: car.id }, '', `/car/${car.id}`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleHeroCarSelect = (carName: string) => {
    const nameToMatch = carName.toLowerCase();
    const foundCar = allCarsList.find(c => c.name.toLowerCase().includes(nameToMatch)) 
                  || MOCK_CARS.find(c => c.name.toLowerCase().includes(nameToMatch));
    if (foundCar) {
      handleCarSelect(foundCar);
    }
  };

  const handleBookSelect = (car: Car) => {
    setSelectedCar(car);
    setAdminOpen(false);
    window.history.pushState({ carId: car.id }, '', `/car/${car.id}`);
    // Wait a brief tick for the modal to mount, then scroll to the booking section
    setTimeout(() => {
      const bookSec = document.getElementById('booking-form-section');
      if (bookSec) {
        bookSec.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 flex flex-col font-sans selection:bg-[#011544] selection:text-white">
      {/* Pinned sticky header */}
      <Header 
        onAdminClick={handleAdminToggle} 
        isAdminLoggedIn={isAdminLoggedIn} 
        onLogoClick={handleLogoClick}
      />

      {/* Main content body toggled between Landing layout, Admin dashboard & Car details page */}
      <main className="flex-grow">
        {adminOpen ? (
          <AdminPanel />
        ) : selectedCar ? (
          <CarDetailModal 
            car={selectedCar} 
            allCars={allCarsList.length > 0 ? allCarsList : [selectedCar]}
            onClose={() => {
              setSelectedCar(null);
              if (window.location.pathname !== '/') {
                window.history.pushState({}, '', '/');
              }
              if ((window as any).lenisInstance) {
                try {
                  (window as any).lenisInstance.scrollTo(0, { immediate: true });
                } catch (e) {}
              }
              window.scrollTo(0, 0);
              document.documentElement.scrollTop = 0;
              document.body.scrollTop = 0;
            }} 
            onCarSelect={handleCarSelect}
          />
        ) : (
          <>
            {/* Carousel hero */}
            <Hero onCarSelect={handleHeroCarSelect} />
            
            {/* Vehicle Grid Listing */}
            <CarGrid 
              onCarSelect={handleCarSelect} 
              onBookSelect={handleBookSelect}
            />

            {/* Why Us section */}
            <WhyChooseUs />

            {/* Questions accordion */}
            <FAQ />
          </>
        )}
      </main>

      {/* Footer contacts */}
      <Footer 
        onAdminClick={handleAdminToggle} 
        isAdminLoggedIn={isAdminLoggedIn} 
      />
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <MainAppContent />
    </LanguageProvider>
  );
}

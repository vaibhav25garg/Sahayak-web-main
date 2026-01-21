
import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { View, Worker, Task, Language, Category } from './types';
import { INITIAL_WORKERS, INITIAL_TASKS, CATEGORIES } from './constants';
import { translations } from './translations';
import LandingPage from './views/LandingPage';
import About from './views/About';
import Contact from './views/Contact';
import AdminDashboard from './views/AdminDashboard';
import WorkerDashboard from './views/WorkerDashboard';
import Chatbot from './components/Chatbot';

// Language Context
interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
};

const Logo: React.FC<{ className?: string }> = ({ className = "h-24 w-auto max-h-full" }) => {
  // Try local asset first, then fallback to Google Drive, then text
  const localLogoPath = '/static/react/logo.png';
  const FILE_ID = "1Ku1hsSakVr9U4zBrgtcQYjiC1KdxPq2J";
  const googleDriveUrl = `https://drive.google.com/uc?export=view&id=${FILE_ID}`;
  const [logoSrc, setLogoSrc] = useState(localLogoPath);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (logoSrc === localLogoPath) {
      // Try Google Drive fallback
      setLogoSrc(googleDriveUrl);
    } else if (logoSrc === googleDriveUrl) {
      // Both failed, show text fallback
      setHasError(true);
    }
  };

  if (hasError) {
    return (
      <div className="flex items-center">
        <span className="text-2xl font-bold text-[#1B75BB]">SahayakCircle</span>
      </div>
    );
  }

  return (
    <div className="flex items-center">
      <img 
        src={logoSrc} 
        alt="Sahayak Circle Logo" 
        className={`object-contain ${className}`}
        onError={handleError}
        style={{ display: 'block' }}
      />
    </div>
  );
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('Home');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [authenticatedWorkerId, setAuthenticatedWorkerId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLangPopup, setShowLangPopup] = useState(false);
  const [navCategoryTrigger, setNavCategoryTrigger] = useState<Category | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('sh_lang');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    const hasChosen = localStorage.getItem('sh_lang_chosen');
    if (!hasChosen) {
      setShowLangPopup(true);
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const [workers, setWorkers] = useState<Worker[]>(() => {
    const saved = localStorage.getItem('sh_workers');
    return saved ? JSON.parse(saved) : INITIAL_WORKERS;
  });
  
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('sh_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const syncChannel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    localStorage.setItem('sh_lang', lang);
  }, [lang]);

  useEffect(() => {
    syncChannel.current = new BroadcastChannel('sahayak_sync_v1');
    syncChannel.current.onmessage = (event) => {
      const { type, payload } = event.data;
      if (type === 'SYNC_TASKS') setTasks(payload);
      else if (type === 'SYNC_WORKERS') setWorkers(payload);
      else if (type === 'NEW_TASK_ALERT') {
        window.dispatchEvent(new CustomEvent('sahayak_new_task', { detail: payload }));
      }
    };
    return () => syncChannel.current?.close();
  }, []);

  const lastBroadcastTasks = useRef<string>('');
  const lastBroadcastWorkers = useRef<string>('');

  useEffect(() => {
    const dataStr = JSON.stringify(tasks);
    localStorage.setItem('sh_tasks', dataStr);
    if (dataStr !== lastBroadcastTasks.current) {
      syncChannel.current?.postMessage({ type: 'SYNC_TASKS', payload: tasks });
      lastBroadcastTasks.current = dataStr;
    }
  }, [tasks]);

  useEffect(() => {
    const dataStr = JSON.stringify(workers);
    localStorage.setItem('sh_workers', dataStr);
    if (dataStr !== lastBroadcastWorkers.current) {
      syncChannel.current?.postMessage({ type: 'SYNC_WORKERS', payload: workers });
      lastBroadcastWorkers.current = dataStr;
    }
  }, [workers]);

  const t = (key: keyof typeof translations.en) => {
    return translations[lang][key] || translations.en[key] || key;
  };

  const selectLanguage = (l: Language) => {
    setLang(l);
    localStorage.setItem('sh_lang_chosen', 'true');
    setShowLangPopup(false);
  };

  const navigateTo = (view: View) => {
    setIsMobileMenuOpen(false);
    if (view === 'AdminDashboard' && !isAdminAuthenticated) return;
    if (view === 'WorkerDashboard' && !authenticatedWorkerId) return;
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceholderAction = (name: string) => {
    alert(`${name} functionality is coming soon!`);
  };

  const handleRegisterWorker = (newWorker: Worker) => {
    setWorkers(prev => [...prev, newWorker]);
  };

  const notifyNewTask = (task: Task) => {
    syncChannel.current?.postMessage({ type: 'NEW_TASK_ALERT', payload: task });
  };

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    if (currentView !== 'Home') {
      setCurrentView('Home');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { label: 'nav_home', id: 'home' },
    { label: 'nav_how_it_works', id: 'how-it-works' },
    { label: 'nav_featured_services', id: 'featured-services' },
    { label: 'nav_faq', id: 'faq' }
  ];

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      <div className="min-h-screen flex flex-col bg-white">
        
        {showLangPopup && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md animate-fade-in">
            <div className="bg-white rounded-2xl sm:rounded-[2.5rem] shadow-3xl w-full max-w-lg p-6 sm:p-12 text-center animate-scale-up border border-slate-100 overflow-hidden">
              <div className="flex justify-center mb-6 sm:mb-8">
                <Logo className="h-32 sm:h-40 w-auto max-w-full" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 mb-2">Welcome to SahayakCircle</h2>
              <p className="text-sm sm:text-base text-slate-500 mb-6 sm:mb-10 font-medium">Please select your preferred language</p>
              <div className="grid grid-cols-2 gap-4 sm:gap-6">
                <button 
                  onClick={() => selectLanguage('en')}
                  className="group p-6 sm:p-8 rounded-2xl sm:rounded-3xl border-2 border-slate-100 hover:border-brand-blue hover:bg-brand-light transition-all flex flex-col items-center"
                >
                  <span className="text-2xl sm:text-3xl mb-3 sm:mb-4">🇬🇧</span>
                  <span className="text-sm sm:text-base font-black text-slate-700 group-hover:text-brand-blue">English</span>
                </button>
                <button 
                  onClick={() => selectLanguage('hi')}
                  className="group p-6 sm:p-8 rounded-2xl sm:rounded-3xl border-2 border-slate-100 hover:border-brand-blue hover:bg-brand-light transition-all flex flex-col items-center"
                >
                  <span className="text-2xl sm:text-3xl mb-3 sm:mb-4">🇮🇳</span>
                  <span className="text-sm sm:text-base font-black text-slate-700 group-hover:text-brand-blue">हिन्दी</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-20 sm:h-28 items-center">
              <div className="flex items-center cursor-pointer group" onClick={() => scrollToSection('home')}>
                <div className="transition-transform duration-500 group-hover:scale-105 max-h-20 sm:max-h-24 overflow-hidden">
                  <Logo className="h-16 sm:h-24 w-auto max-h-full" />
                </div>
              </div>
              
              <div className="hidden md:flex items-center space-x-2">
                {navLinks.map(link => (
                  <button 
                    key={link.id}
                    onClick={() => scrollToSection(link.id)}
                    className="relative px-5 py-2 group overflow-hidden"
                  >
                    <span className="relative z-10 text-sm font-bold text-slate-600 group-hover:text-brand-blue transition-colors duration-300">
                      {t(link.label as any)}
                    </span>
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-blue transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center"></span>
                  </button>
                ))}
              </div>

              <div className="hidden md:flex items-center space-x-6">
                <div className="flex bg-slate-100 p-1 rounded-full border border-slate-200">
                  <button onClick={() => setLang('en')} className={`px-3 py-1 rounded-full text-[10px] font-black uppercase transition-all ${lang === 'en' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>EN</button>
                  <button onClick={() => setLang('hi')} className={`px-3 py-1 rounded-full text-[10px] font-black uppercase transition-all ${lang === 'hi' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>HI</button>
                </div>
                {isAdminAuthenticated || authenticatedWorkerId ? (
                  <button onClick={() => navigateTo(isAdminAuthenticated ? 'AdminDashboard' : 'WorkerDashboard')} className="text-sm font-bold text-brand-blue hover:text-blue-700 bg-blue-50 px-4 py-2 rounded-lg transition-all">{t('nav_dashboard')}</button>
                ) : null}
              </div>
              
              <div className="md:hidden flex items-center">
                <button 
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                  className="relative group focus:outline-none"
                >
                  <div className="relative flex items-center justify-center rounded-full w-[50px] h-[50px] transform transition-all duration-200">
                    <div className={`flex flex-col justify-between w-[20px] h-[20px] transform transition-all duration-300 origin-center ${isMobileMenuOpen ? '-rotate-[45deg]' : ''}`}>
                      <div className={`bg-[#1B75BB] h-[2px] w-1/2 rounded transform transition-all duration-300 origin-right delay-75 ${isMobileMenuOpen ? '-rotate-90 h-[1px] -translate-y-[1px]' : ''}`}></div>
                      <div className="bg-[#1B75BB] h-[1px] rounded"></div>
                      <div className={`bg-[#1B75BB] h-[2px] w-1/2 rounded self-end transform transition-all duration-300 origin-left delay-75 ${isMobileMenuOpen ? '-rotate-90 h-[1px] translate-y-[1px]' : ''}`}></div>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {isMobileMenuOpen && (
            <div className="md:hidden bg-white border-t border-slate-100 animate-fade-in">
              <div className="px-4 pt-4 pb-6 space-y-2">
                {navLinks.map(link => (
                  <button 
                    key={link.id} 
                    onClick={() => scrollToSection(link.id)}
                    className="block w-full text-left px-4 py-3 text-base font-bold text-slate-700 hover:bg-slate-50 hover:text-brand-blue rounded-xl transition-all"
                  >
                    {t(link.label as any)}
                  </button>
                ))}
                <div className="pt-4 mt-4 border-t border-slate-100 flex justify-between items-center px-4">
                  <div className="flex bg-slate-100 p-1 rounded-full">
                    <button onClick={() => setLang('en')} className={`px-4 py-1.5 rounded-full text-xs font-black ${lang === 'en' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-400'}`}>EN</button>
                    <button onClick={() => setLang('hi')} className={`px-4 py-1.5 rounded-full text-xs font-black ${lang === 'hi' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-400'}`}>HI</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </nav>

        <main className="flex-grow">
          {currentView === 'Home' && (
            <LandingPage 
              navigateTo={navigateTo} 
              setTasks={setTasks} 
              onNewTask={notifyNewTask} 
              onRegisterWorker={handleRegisterWorker}
              externalCategoryTrigger={navCategoryTrigger}
              onFormClosed={() => setNavCategoryTrigger(null)}
            />
          )}
          {currentView === 'About' && <About />}
          {currentView === 'Contact' && <Contact />}
          {currentView === 'AdminDashboard' && isAdminAuthenticated && <AdminDashboard workers={workers} setWorkers={setWorkers} tasks={tasks} setTasks={setTasks} />}
          {currentView === 'WorkerDashboard' && authenticatedWorkerId && <WorkerDashboard workerId={authenticatedWorkerId} workers={workers} tasks={tasks} setTasks={setTasks} setWorkers={setWorkers} />}
        </main>

        <div className="fixed bottom-4 left-4 sm:bottom-8 sm:left-8 z-[999] flex flex-col space-y-3 sm:space-y-4">
          <a 
            href="https://wa.me/911800724292" 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-12 h-12 sm:w-14 sm:h-14 bg-brand-green text-white rounded-full flex items-center justify-center shadow-3xl hover:scale-110 transition-transform cursor-pointer"
            aria-label="WhatsApp Support"
          >
            <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.067 2.877 1.215 3.076.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .004 5.411.002 12.048c0 2.12.54 4.189 1.577 6.06L0 24l6.117-1.605a11.845 11.845 0 005.933 1.598h.005c6.637 0 12.048-5.412 12.05-12.049.003-3.218-1.246-6.242-3.513-8.511z" />
            </svg>
          </a>
          <a 
            href="tel:+911800724292" 
            className="w-12 h-12 sm:w-14 sm:h-14 bg-brand-blue text-white rounded-full flex items-center justify-center shadow-3xl hover:scale-110 transition-transform cursor-pointer"
            aria-label="Call Support"
          >
            <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
            </svg>
          </a>
        </div>

        <Chatbot />

        {showBackToTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-20 right-4 sm:bottom-28 sm:right-8 z-[999] w-10 h-10 sm:w-12 sm:h-12 bg-brand-blue text-white rounded-full flex items-center justify-center shadow-3xl hover:scale-110 transition-all cursor-pointer animate-fade-in"
            aria-label="Back to top"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
            </svg>
          </button>
        )}

        <footer className="bg-slate-900 py-8 sm:py-12 text-white mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center sm:text-left">
            <div className="space-y-4 sm:col-span-2 lg:col-span-2">
              <div className="flex justify-center sm:justify-start mb-4">
                <Logo className="h-12 sm:h-16 w-auto" />
              </div>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm mx-auto sm:mx-0">{t('footer_desc')}</p>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-widest text-brand-blue">{t('footer_quick_links')}</h4>
              <ul className="text-slate-400 text-sm space-y-4">
                <li><button onClick={() => scrollToSection('home')} className="hover:text-blue-400 transition-colors">Home</button></li>
                <li><button onClick={() => navigateTo('About')} className="hover:text-blue-400 transition-colors">{t('nav_about')}</button></li>
                <li>
                  <button 
                    onClick={() => scrollToSection('worker-registration')} 
                    className="mt-2 inline-flex items-center px-8 py-3.5 bg-brand-blue text-white text-[11px] font-black uppercase tracking-[2px] rounded-xl hover:bg-[#155a91] transition-all shadow-xl shadow-brand-blue/10 active:scale-95"
                  >
                    {t('nav_become_provider')}
                  </button>
                </li>
                <li><button onClick={() => navigateTo('Contact')} className="hover:text-blue-400 transition-colors">{t('nav_contact')}</button></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-sm uppercase tracking-widest text-brand-blue">{t('footer_legal')}</h4>
              <ul className="text-slate-400 text-sm space-y-2">
                <li><button onClick={() => handlePlaceholderAction('Privacy Policy')} className="hover:text-blue-400 transition-colors">Privacy Policy</button></li>
                <li><button onClick={() => handlePlaceholderAction('Terms of Service')} className="hover:text-blue-400 transition-colors">Terms of Service</button></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 mt-6 sm:mt-8 border-t border-slate-800 text-center">
            <p className="text-slate-500 text-[9px] sm:text-[10px] font-bold uppercase tracking-[2px]">© {new Date().getFullYear()} {t('footer_rights')}</p>
          </div>
        </footer>
      </div>
    </LanguageContext.Provider>
  );
};

export default App;

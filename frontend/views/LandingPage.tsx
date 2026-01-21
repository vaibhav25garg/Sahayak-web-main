
import React, { useState, useRef, useEffect } from 'react';
// import { CATEGORIES, SERVICES, SUB_CATEGORIES, CATEGORY_DESCRIPTIONS } from '../constants';
import { Category, Task, Worker } from '../types';
import { useLanguage } from '../App';


interface LandingPageProps {
  navigateTo: (view: any, data?: any) => void;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  onNewTask?: (task: Task) => void;
  onRegisterWorker?: (worker: Worker) => void;
  externalCategoryTrigger?: Category | null;
  onFormClosed?: () => void;
}

const FAQ_ITEMS = [
  { q: "faq_q1", a: "faq_a1" },
  { q: "faq_q2", a: "faq_a2" },
  { q: "faq_q3", a: "faq_a3" },
  { q: "faq_q4", a: "faq_a4" }
];

const [categories, setCategories] = useState<Category[]>([]);
const [loadingCategories, setLoadingCategories] = useState(true);

const getCategoryName = (categoryId: string) => {
  return categories.find(c => c.id === categoryId)?.name || '';
};

useEffect(() => {
  fetch('/public/api/categories/')
    .then(res => res.json())
    .then(data => {
      if (data.success) setCategories(data.data);
    });
}, []);


// Helper function to get image for sub-category
const getSubCategoryImage = (category: Category, subCategory: string): string => {
  const imageMap: Record<string, string> = {
    // Cleaning Services
    'Home Deep Cleaning': 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=400',
    'Bathroom & Toilet Cleaning': 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&q=80&w=400',
    'Kitchen Cleaning': 'https://images.unsplash.com/photo-1556910096-6f5e72db6803?auto=format&fit=crop&q=80&w=400',
    'Sofa & Carpet Cleaning': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=400',
    'Office / Commercial Cleaning': 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=400',
    'Move-in / Move-out Cleaning': 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=400',
    'Water Tank Cleaning': 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=400',
    // Plumbing Services
    'Tap & Faucet Repair': 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&q=80&w=400',
    'Pipe Leakage Repair': 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&q=80&w=400',
    'Bathroom Fitting Installation': 'https://images.unsplash.com/photo-1631889993951-f6f02e8b0e0b?auto=format&fit=crop&q=80&w=400',
    'Water Tank Installation & Repair': 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&q=80&w=400',
    'Drain Blockage Cleaning': 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&q=80&w=400',
    'Geyser Installation & Repair': 'https://images.unsplash.com/photo-1631889993951-f6f02e8b0e0b?auto=format&fit=crop&q=80&w=400',
    'Toilet Repair / Replacement': 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&q=80&w=400',
    'Motor & Pump Repair': 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&q=80&w=400',
    // Electrical Services
    'Fan Installation / Repair': 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400',
    'Light & Switch Repair': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    'Wiring & Rewiring': 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400',
    'Inverter / UPS Installation': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    'AC Power Point Installation': 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400',
    'MCB / Fuse Repair': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    'Home Electrical Inspection': 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400',
    // Labour Services
    'Loading & Unloading Labour': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400',
    'Construction Labour': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400',
    'Helper / Mazdoor': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400',
    'Painting Helper': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400',
    'Moving & Shifting Labour': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400',
    'Warehouse Labour': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400',
    'Event Setup Labour': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400',
    // Appliance Repair Services
    'AC Repair & Servicing': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=400',
    'Refrigerator Repair': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=400',
    'Washing Machine Repair': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=400',
    'Microwave Repair': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=400',
    'RO / Water Purifier Repair': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=400',
    'Geyser Repair': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=400',
    'TV Repair': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=400',
  };
  
  return imageMap[subCategory] || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=400';
};

  const LandingPage: React.FC<LandingPageProps> = ({ 
    navigateTo, 
    setTasks, 
    onNewTask, 
    onRegisterWorker, 
    externalCategoryTrigger,
    onFormClosed
  }) => {
  const { t, lang } = useLanguage();
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showWorkerForm, setShowWorkerForm] = useState(false);
  const [selectedDetailCategoryId, setSelectedDetailCategoryId] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const servicesRef = useRef<HTMLElement>(null);
  const providerSectionRef = useRef<HTMLElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const aadharFrontRef = useRef<HTMLInputElement>(null);
  const aadharBackRef = useRef<HTMLInputElement>(null);
  const selfieRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '', phone: '', city: '', pincode: '', address: '', landmark: '', categoryId: '',
    subCategories: [] as string[], description: '', date: ''
  });

  const [providerData, setProviderData] = useState({
    fullName: '', phone: '', whatsapp: '', whatsappSame: false, age: '', dob: '', aadhar: '', 
    pincode: '', address: '', category: '', subCategories: [] as string[]
  });

  // Handle category triggers from navigation
  useEffect(() => {
    if (externalCategoryTrigger) {
      setFormData(prev => ({ ...prev, category: externalCategoryTrigger }));
      setShowRequestForm(true);
      heroSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [externalCategoryTrigger]);

  const getTranslatedCategory = (cat: string) => {
    const key = `cat_${cat.toLowerCase().replace(/\s+/g, '')}` as any;
    return t(key);
  };

  const handleCloseForm = () => {
    setShowRequestForm(false);
    if (onFormClosed) onFormClosed();
  };

  const toggleSubCategory = (sub: string, isWorker: boolean = false) => {
    if (isWorker) {
      setProviderData(prev => ({
        ...prev,
        subCategories: prev.subCategories.includes(sub)
          ? prev.subCategories.filter(s => s !== sub)
          : [...prev.subCategories, sub]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        subCategories: prev.subCategories.includes(sub)
          ? prev.subCategories.filter(s => s !== sub)
          : [...prev.subCategories, sub]
      }));
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();

    const fd = new FormData();

    fd.append("name", formData.name);
    fd.append("phone", formData.phone);
    fd.append("city", formData.city);
    fd.append("pincode", formData.pincode);
    fd.append("address", formData.address);
    fd.append("landmark", formData.landmark);
    fd.append("category", formData.category as string);
    fd.append("preferred_date", formData.date);

    // IMPORTANT: Django expects secondary_categories[]
    formData.subCategories.forEach(sub =>
      fd.append("secondary_categories", sub)
    );

    try {
      const res = await fetch("/public/api/requirement/", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) throw new Error("Submission failed");

      alert("✅ Requirement submitted successfully");
      handleCloseForm();

      setFormData({
        name: '',
        phone: '',
        city: '',
        pincode: '',
        address: '',
        landmark: '',
        category: '',
        subCategories: [],
        description: '',
        date: ''
      });

    } catch (err) {
      alert("❌ Failed to submit request");
    }
  };


  const handleSubmitProvider = async (e: React.FormEvent) => {
    e.preventDefault();

    const fd = new FormData();

    fd.append("name", providerData.fullName);
    fd.append("phone", providerData.phone);
    fd.append("whatsapp_no", providerData.whatsapp || providerData.phone);
    fd.append("age", providerData.age);
    fd.append("aadhar_no", providerData.aadhar.replace(/\s/g, ""));
    fd.append("pincode", providerData.pincode);
    fd.append("address", providerData.address);
    fd.append("category", providerData.category as string);

    providerData.subCategories.forEach(sub =>
      fd.append("secondary_categories", sub)
    );

    if (aadharFrontRef.current?.files?.[0])
      fd.append("aadhar_img_front", aadharFrontRef.current.files[0]);

    if (aadharBackRef.current?.files?.[0])
      fd.append("aadhar_img_back", aadharBackRef.current.files[0]);

    if (selfieRef.current?.files?.[0])
      fd.append("selfie_img", selfieRef.current.files[0]);

    try {
      const res = await fetch("/public/api/worker/", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) throw new Error("Registration failed");

      alert("✅ Worker registered successfully");
      setShowWorkerForm(false);

    } catch (err) {
      alert("❌ Worker registration failed");
    }
  };


  const handleBookCategory = (cat: Category) => {
    setFormData({ ...formData, category: cat, subCategories: [] });
    setSelectedDetailCategory(null);
    setShowRequestForm(true);
    heroSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="animate-fade-in bg-white pb-16">
      {/* Hero Section */}
      <section id="home" ref={heroSectionRef} className="relative pt-16 sm:pt-20 pb-12 sm:pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[400px] sm:min-h-[500px] flex items-center justify-center transition-all duration-500">
        <div className="absolute top-0 left-0 w-64 h-64 sm:w-96 sm:h-96 bg-brand-sky/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl opacity-60"></div>
        
        {!showRequestForm ? (
          <div className="relative z-10 text-center animate-fade-in">
            <div className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-brand-light border border-brand-sky/20 rounded-full text-brand-blue text-[10px] sm:text-xs font-bold uppercase tracking-[2px] mb-6 sm:mb-8">
              {t('hero_badge')}
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-black text-[#1e293b] mb-4 sm:mb-6 tracking-tight leading-[1.1] sm:leading-[1]">
              {t('hero_title_1')}<br /> {t('hero_title_2')} <span className="text-brand-blue italic">{t('hero_title_span')}</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-slate-500 max-w-3xl mx-auto mb-6 sm:mb-8 font-medium leading-relaxed px-4">
              {t('hero_subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <button onClick={() => providerSectionRef.current?.scrollIntoView({ behavior: 'smooth' })} className="w-full sm:w-auto bg-slate-900 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-xl sm:rounded-2xl text-base sm:text-lg font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 hover:-translate-y-1">{t('hero_btn_provider')}</button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 w-full max-w-xl animate-scale-up">
            <div className="bg-white rounded-2xl sm:rounded-[2.5rem] shadow-3xl overflow-hidden border border-slate-100">
              <div className="p-6 sm:p-8 text-center bg-white border-b border-slate-50 relative">
                <h2 className="text-2xl sm:text-3xl font-black text-brand-green tracking-tight">{t('form_request_title')}</h2>
                <p className="text-slate-400 text-xs sm:text-sm mt-1 font-medium">{t('form_request_subtitle')}</p>
                <button onClick={handleCloseForm} className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-all">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>
              
              <form onSubmit={handleSubmitRequest} className="px-4 sm:px-6 md:px-10 py-6 sm:py-8 space-y-4 sm:space-y-5 max-h-[75vh] overflow-y-auto custom-scrollbar bg-white">
                <div className="space-y-1.5">
                  <label className="text-[10px] sm:text-xs font-bold text-slate-700">{t('form_name')} *</label>
                  <input required placeholder="e.g., Priya Sharma" className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm border border-slate-200 rounded-lg sm:rounded-xl outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('form_phone')} *</label>
                  <input required type="tel" placeholder="e.g., 9876543210" className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('form_city')} *</label>
                  <input required placeholder="e.g., Mumbai" className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('form_pincode')} *</label>
                  <input required placeholder="e.g., 400001" className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={formData.pincode} onChange={(e) => setFormData({...formData, pincode: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('form_address')} *</label>
                  <input required placeholder="e.g., Flat 301, Sunrise Apartments, MG Road" className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">{t('form_landmark')}</label>
                  <input placeholder="e.g., Near City Mall" className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={formData.landmark} onChange={(e) => setFormData({...formData, landmark: e.target.value})} />
                  <p className="text-[10px] text-slate-400 font-medium ml-1">{t('form_landmark_sub')}</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('form_category')} *</label>
                  <div className="relative">
                    <select required className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green appearance-none bg-white font-medium text-slate-700" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value, subCategories: []})}>
                      <option value="">{t('form_cat_placeholder')}</option>
                      {categories.map(cat => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-900">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">{t('form_subcat')}</label>
                  {!formData.category ? (
                    <div className="p-10 bg-slate-50/50 rounded-xl border border-slate-200 flex flex-col items-center justify-center text-center space-y-3">
                      <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                      <p className="text-xs text-slate-500 font-medium px-4">{t('form_subcat_placeholder')}</p>
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50/30 rounded-xl border border-slate-200 grid grid-cols-1 gap-2">
                      {SUB_CATEGORIES[formData.category as Category].map(sub => {
                        const isSelected = formData.subCategories.includes(sub);
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => toggleSubCategory(sub)}
                            className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left transition-all border ${
                              isSelected 
                                ? 'bg-brand-green text-white border-brand-green shadow-sm' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-brand-green/20'
                            }`}
                          >
                            <div className={`w-4 h-4 rounded-sm flex items-center justify-center border ${isSelected ? 'bg-white text-brand-green border-white' : 'bg-slate-50 border-slate-300'}`}>
                               {isSelected && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>}
                            </div>
                            <span className="text-xs font-semibold uppercase">{sub}</span>
                          </button>
                        );
                      })}
                      <p className="text-[10px] text-slate-400 font-medium mt-1">You can select multiple subcategories.</p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Preferred Date</label>
                  <input required type="date" className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green bg-white font-medium text-slate-900" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                </div>
                
                <div className="pt-4 pb-4">
                  <button type="submit" className="w-full bg-brand-green hover:bg-[#0da673] text-white py-3.5 sm:py-4 rounded-lg sm:rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-brand-green/10 transition-all active:scale-[0.99] text-sm sm:text-base">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <span>{t('form_submit')}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>

      {/* Featured Services with Integrated Detail View */}
      <section id="featured-services" ref={servicesRef} className="py-8 sm:py-12 bg-white scroll-mt-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex justify-between items-end mb-6 sm:mb-8">
            <div className="space-y-1 sm:space-y-2">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">{t('services_title')}</h2>
              <p className="text-sm sm:text-base text-slate-500 font-medium">{t('services_subtitle')}</p>
            </div>
          </div>

          <div className="relative">
            {/* Horizontal Scroll List (Hidden when detail is active) */}
            <div className={`flex space-x-4 sm:space-x-8 overflow-x-auto pb-8 sm:pb-12 scrollbar-hide snap-x ${selectedDetailCategory ? 'opacity-0 scale-95 pointer-events-none translate-y-10' : 'opacity-100 scale-100'} transition-opacity duration-300`} style={{ willChange: selectedDetailCategory ? 'opacity, transform' : 'auto', WebkitOverflowScrolling: 'touch' }}>
              {SERVICES.map((service, idx) => (
                <div key={idx} className="min-w-[280px] sm:min-w-[320px] md:min-w-[400px] snap-center flex-shrink-0">
                  <div 
                    onClick={() => setSelectedDetailCategory(service.category)}
                    className="group bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden hover:shadow-2xl transition-shadow duration-300 cursor-pointer"
                  >
                    <div className="h-64 overflow-hidden relative">
                      <img src={service.img} alt={service.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" style={{ willChange: 'transform' }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
                      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 space-y-3">
                      <h3 className="text-2xl font-black text-slate-900">
                        {lang === 'hi' ? getTranslatedCategory(service.category) : service.title}
                      </h3>
                      <p className="text-slate-500 leading-relaxed font-medium line-clamp-2">{service.desc}</p>
                      <div className="flex items-center text-brand-blue font-black uppercase tracking-widest text-[11px] group/btn">
                        {t('services_book_now')} <svg className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Contextual Service Detail Overlay (Over the categories) */}
            {selectedDetailCategory && (
              <div className="absolute inset-0 z-20 flex animate-fade-in">
                <div className="w-full bg-white rounded-2xl sm:rounded-[3rem] shadow-brand border border-slate-100 overflow-hidden flex flex-col md:flex-row min-h-[400px] sm:min-h-[500px]">
                  <div className="md:w-1/2 relative h-full min-h-[250px] sm:min-h-[300px]">
                    <img 
                      src={SERVICES.find(s => s.category === selectedDetailCategory)?.img} 
                      className="absolute inset-0 w-full h-full object-cover"
                      alt={selectedDetailCategory}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-900/60 to-transparent"></div>
                    <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 text-white">
                      <div className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-brand-blue/90 backdrop-blur-md rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest mb-3 sm:mb-4">Professional Dossier</div>
                      <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight uppercase leading-none">{getTranslatedCategory(selectedDetailCategory)}</h2>
                    </div>
                  </div>
                  
                  <div className="md:w-1/2 p-6 sm:p-8 md:p-10 flex flex-col justify-between space-y-4 sm:space-y-6 bg-white overflow-y-auto custom-scrollbar">
                    <div className="space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-4">
                          <h4 className="text-[11px] font-black uppercase tracking-[4px] text-slate-400">Mission Description</h4>
                          <p className="text-slate-600 font-medium leading-relaxed text-lg">
                            {CATEGORY_DESCRIPTIONS[selectedDetailCategory]}
                          </p>
                        </div>
                        <button 
                          onClick={() => setSelectedDetailCategory(null)}
                          className="w-12 h-12 bg-slate-50 hover:bg-slate-100 rounded-full flex items-center justify-center text-slate-400 transition-all border border-slate-100 shrink-0"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                      </div>

                      <div className="space-y-6">
                        <h4 className="text-[11px] font-black uppercase tracking-[4px] text-slate-400">Available Operational Units</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {SUB_CATEGORIES[selectedDetailCategory].map(sub => (
                            <div key={sub} className="flex items-center space-x-3 p-3 rounded-2xl bg-white border border-slate-200 group transition-all hover:shadow-md hover:border-brand-blue/30">
                              <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
                                <img 
                                  src={getSubCategoryImage(selectedDetailCategory, sub)} 
                                  alt={sub}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                              </div>
                              <span className="text-[11px] font-black uppercase text-slate-700 tracking-[0.5px] leading-tight flex-1">{sub}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 flex flex-col sm:flex-row gap-4">
                      <button 
                        onClick={() => handleBookCategory(selectedDetailCategory)}
                        className="flex-1 bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-[3px] text-xs shadow-2xl shadow-slate-900/20 hover:bg-brand-blue transition-all flex items-center justify-center space-x-3 group"
                      >
                        <span>Initiate Deployment</span>
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                      </button>
                      <button 
                        onClick={() => setSelectedDetailCategory(null)}
                        className="px-8 py-5 rounded-2xl font-black uppercase tracking-[3px] text-xs text-slate-400 hover:text-slate-600 transition-all"
                      >
                        Back to List
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-8 sm:py-12 bg-blue-600 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white mb-3 sm:mb-4">How It Works</h2>
          <p className="text-white text-base sm:text-lg md:text-xl font-medium mb-6 sm:mb-10">Get your tasks done in just three simple steps.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Step 1: Search for a Service */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-brand-sky/30 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-brand-sky/50">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Search for a Service</h3>
              <p className="text-white text-sm leading-relaxed font-medium">Find the right professional for your job from our wide range of categories.</p>
            </div>

            {/* Step 2: Book with Ease */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-brand-sky/30 rounded-full flex items-center justify-center mb-8 shadow-lg shadow-brand-sky/50 relative">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Book with Ease</h3>
              <p className="text-white text-sm leading-relaxed font-medium">Select a time that works for you and confirm your booking in seconds.</p>
            </div>

            {/* Step 3: Get It Done */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-brand-sky/30 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-brand-sky/50">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Get It Done</h3>
              <p className="text-white text-sm leading-relaxed font-medium">Your chosen professional arrives on time and completes the job to your satisfaction.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-8 sm:py-12 bg-white scroll-mt-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 text-center mb-6 sm:mb-8 tracking-tight">{t('footer_faq')}</h2>
          <div className="space-y-3 sm:space-y-4">
            {FAQ_ITEMS.map((item, idx) => (
              <div key={idx} className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden transition-all">
                <button 
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-4 sm:px-6 md:px-8 py-4 sm:py-6 text-left flex justify-between items-center group"
                >
                  <span className="text-sm sm:text-base font-bold text-slate-800 group-hover:text-brand-blue transition-colors pr-4">{t(item.q as any)}</span>
                  <svg className={`w-4 h-4 sm:w-5 sm:h-5 text-slate-400 transition-transform shrink-0 ${openFaq === idx ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </button>
                {openFaq === idx && <div className="px-4 sm:px-6 md:px-8 pb-6 sm:pb-8 text-slate-500 text-xs sm:text-sm leading-relaxed font-medium animate-fade-in">{t(item.a as any)}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Worker Registration Section - INTEGRATED DIRECTLY AT THE BOTTOM */}
      <section id="worker-registration" ref={providerSectionRef} className="py-8 sm:py-12 bg-slate-50 scroll-mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-brand-light border border-brand-sky/20 rounded-full text-brand-blue text-[10px] sm:text-xs font-bold uppercase tracking-[2px] mb-3 sm:mb-4">
              Join Our Workforce
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-3 sm:mb-4 tracking-tight">{t('worker_reg_title')}</h2>
            <p className="text-slate-500 text-base sm:text-lg font-medium max-w-2xl mx-auto mb-4 sm:mb-6 px-4">{t('worker_reg_subtitle')}</p>
            
            {!showWorkerForm && (
              <>
                {/* Call to Action Card */}
                <div className="bg-white rounded-[2.5rem] p-6 md:p-8 shadow-xl border border-slate-100 mb-6 animate-fade-in">
                  <div className="text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-light rounded-full mb-4">
                      <svg className="w-10 h-10 text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
                      </svg>
                    </div>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900">Ready to Start Your Journey?</h3>
                    <p className="text-slate-600 text-sm sm:text-base md:text-lg font-medium max-w-2xl mx-auto px-4">
                      Join thousands of skilled professionals who are already earning with SahayakCircle. 
                      Register now and start connecting with customers in your area!
                    </p>
                    <button 
                      onClick={() => setShowWorkerForm(true)}
                      className="bg-brand-blue hover:bg-[#155a91] text-white px-6 sm:px-10 md:px-12 py-3 sm:py-4 md:py-6 rounded-xl sm:rounded-2xl text-sm sm:text-base md:text-lg font-black transition-all shadow-2xl shadow-brand-blue/30 hover:-translate-y-1 hover:scale-105 uppercase tracking-wide"
                    >
                      Join as a Worker
                    </button>
                    <p className="text-xs text-slate-400 font-medium mt-4">
                      ✓ Quick & Easy Registration  ✓ Free to Join  ✓ Start Earning Immediately
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {showWorkerForm && (
            <div className="bg-white rounded-2xl sm:rounded-[3rem] shadow-brand overflow-hidden border border-slate-100 animate-scale-up">
              <div className="p-6 sm:p-8 text-center bg-white border-b border-slate-50 relative">
                <h3 className="text-2xl sm:text-3xl font-black text-brand-blue tracking-tight">Worker Registration</h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-1 font-medium">Fill in your details to join our workforce</p>
                <button 
                  onClick={() => setShowWorkerForm(false)} 
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-all"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>
              <form onSubmit={handleSubmitProvider} className="p-6 sm:p-10 md:p-16 space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('field_full_name')} *</label>
                  <input required placeholder="e.g., Rajesh Kumar" className="w-full px-4 py-3.5 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={providerData.fullName} onChange={(e) => setProviderData({...providerData, fullName: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('field_phone_num')} *</label>
                  <input required type="tel" placeholder="e.g., 9876543210" className="w-full px-4 py-3.5 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={providerData.phone} onChange={(e) => setProviderData({...providerData, phone: e.target.value})} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">{t('field_whatsapp_num')}</label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <input type="tel" placeholder="e.g., 9876543210" className="flex-1 px-4 py-3.5 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue transition-all disabled:bg-slate-50 disabled:text-slate-400 bg-white text-slate-900 placeholder-slate-400 font-medium" value={providerData.whatsapp} disabled={providerData.whatsappSame} onChange={(e) => setProviderData({...providerData, whatsapp: e.target.value})} />
                  <label className="flex items-center space-x-2 cursor-pointer whitespace-nowrap">
                     <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-brand-blue focus:ring-brand-blue" checked={providerData.whatsappSame} onChange={(e) => setProviderData({...providerData, whatsappSame: e.target.checked, whatsapp: e.target.checked ? providerData.phone : providerData.whatsapp})} />
                     <span className="text-xs text-slate-500 font-bold">{t('field_whatsapp_same')}</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('field_age')} *</label>
                  <input required type="number" placeholder="e.g., 25" className="w-full px-4 py-3.5 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={providerData.age} onChange={(e) => setProviderData({...providerData, age: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('field_dob')} *</label>
                  <input required type="date" className="w-full px-4 py-3.5 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue bg-white font-medium text-slate-900" value={providerData.dob} onChange={(e) => setProviderData({...providerData, dob: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('field_aadhar_num')} *</label>
                  <input required placeholder="XXXX XXXX XXXX" className="w-full px-4 py-3.5 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={providerData.aadhar} onChange={(e) => setProviderData({...providerData, aadhar: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('field_pincode')} *</label>
                  <input required placeholder="e.g., 411001" className="w-full px-4 py-3.5 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue transition-all bg-white text-slate-900 placeholder-slate-400 font-medium" value={providerData.pincode} onChange={(e) => setProviderData({...providerData, pincode: e.target.value})} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">{t('field_full_address')} *</label>
                <textarea required placeholder="e.g., House No. 123, MG Road, Koramangala" className="w-full px-4 py-3.5 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue transition-all bg-white text-slate-900 placeholder-slate-400 font-medium min-h-[100px]" value={providerData.address} onChange={(e) => setProviderData({...providerData, address: e.target.value})} />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">{t('field_primary_cat')} *</label>
                <div className="relative">
                   <select required className="w-full px-4 py-4 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue appearance-none bg-white font-black text-slate-700" value={providerData.category} onChange={(e) => setProviderData({...providerData, category: e.target.value, subCategories: []})}>
                     <option value="">Select Your Primary Category</option>
                     {categories.map(cat => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
                   </select>
                   <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-900">
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                   </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">{t('field_sub_cats')}</label>
                {!providerData.category ? (
                   <div className="p-10 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-3">
                      <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                      <p className="text-xs text-slate-400 font-bold px-4">{t('form_subcat_placeholder')}</p>
                   </div>
                ) : (
                   <div className="p-6 bg-slate-50/30 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {SUB_CATEGORIES[providerData.category as Category].map(sub => {
                        const isSelected = providerData.subCategories.includes(sub);
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => toggleSubCategory(sub, true)}
                            className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl text-left transition-all border ${
                              isSelected 
                                ? 'bg-[#1B75BB] text-white border-[#1B75BB] shadow-lg shadow-brand-blue/20' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-[#1B75BB]/40'
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-md flex items-center justify-center border-2 ${isSelected ? 'bg-white text-[#1B75BB] border-white' : 'bg-slate-50 border-slate-200'}`}>
                               {isSelected && <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>}
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-wider">{sub}</span>
                          </button>
                        );
                      })}
                   </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('field_aadhar_front')} *</label>
                  <input ref={aadharFrontRef} required type="file" className="w-full text-[10px] text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-brand-blue/10 file:text-brand-blue hover:file:bg-brand-blue/20 border border-slate-200 rounded-xl p-2.5 bg-white cursor-pointer" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('field_aadhar_back')} *</label>
                  <input ref={aadharBackRef} required type="file" className="w-full text-[10px] text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-brand-blue/10 file:text-brand-blue hover:file:bg-brand-blue/20 border border-slate-200 rounded-xl p-2.5 bg-white cursor-pointer" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('field_selfie')} *</label>
                  <input ref={selfieRef} required type="file" className="w-full text-[10px] text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-brand-blue/10 file:text-brand-blue hover:file:bg-brand-blue/20 border border-slate-200 rounded-xl p-2.5 bg-white cursor-pointer" />
                </div>
              </div>
              
              <div className="pt-10 flex flex-col items-center space-y-6">
                <button type="submit" className="w-full bg-[#1B75BB] hover:bg-[#155a91] text-white py-5 rounded-[1.5rem] font-black uppercase tracking-[3px] text-sm shadow-2xl shadow-brand-blue/30 transition-all active:scale-[0.98]">
                   {t('btn_register_now')}
                </button>
                <button type="button" onClick={() => navigateTo('AdminLogin')} className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] hover:text-brand-blue transition-colors">
                  Already a verified provider? Sign In Here
                </button>
              </div>
            </form>
          </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;

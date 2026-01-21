
import React, { useState, useEffect } from 'export default AdminLogin;';
import { Button } from '../components/Button';
import { CATEGORIES, SUB_CATEGORIES } from '../constants';
import { Category, Worker } from '../types';
import { useLanguage } from '../App';

interface AdminLoginProps {
  workers: Worker[];
  initialTab?: 'login' | 'register';
  onSuccess: (type: 'admin' | 'worker', id?: string) => void;
  onRegisterWorker: (worker: Worker) => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ workers, initialTab = 'login', onSuccess, onRegisterWorker }) => {
  const { t, lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Registration Form State
  const [regData, setRegData] = useState({
    fullName: '',
    phone: '',
    whatsapp: '',
    whatsappSame: false,
    age: '',
    dob: '',
    aadhar: '',
    pincode: '',
    address: '',
    primaryCategory: '' as Category | '',
    subCategories: [] as string[]
  });

  // Validation State
  const [validationErrors, setValidationErrors] = useState({
    phone: '',
    whatsapp: ''
  });

  const [files, setFiles] = useState<{ [key: string]: File | null }>({
    aadharFront: null,
    aadharBack: null,
    selfie: null
  });

  useEffect(() => { setActiveTab(initialTab); }, [initialTab]);

  const validatePhone = (value: string) => {
    const phoneRegex = /^\+?\d{10,12}$/;
    if (!value) return '';
    if (!phoneRegex.test(value)) {
      return lang === 'hi' 
        ? 'कृपया एक वैध फोन नंबर दर्ज करें (10-12 अंक)।' 
        : 'Please enter a valid phone number (10-12 digits, optional +).';
    }
    return '';
  };

  const handlePhoneChange = (value: string) => {
    const error = validatePhone(value);
    setValidationErrors(prev => ({ ...prev, phone: error }));
    
    setRegData(prev => {
      const newData = { ...prev, phone: value };
      if (prev.whatsappSame) {
        newData.whatsapp = value;
        setValidationErrors(v => ({ ...v, whatsapp: error }));
      }
      return newData;
    });
  };

  const handleWhatsappChange = (value: string) => {
    const error = validatePhone(value);
    setValidationErrors(prev => ({ ...prev, whatsapp: error }));
    setRegData(prev => ({ ...prev, whatsapp: value }));
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      if (password === 'admin123') onSuccess('admin');
      else {
        const worker = workers.find(w => w.phone === password || w.id === password);
        if (worker) onSuccess('worker', worker.id);
        else {
          setLoginError(lang === 'hi' ? 'प्रमाणीकरण विफल रहा।' : 'Authentication failed. Check your token.');
          setIsLoading(false);
        }
      }
    }, 800);
  };

  const handleRegSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation check
    const pErr = validatePhone(regData.phone);
    const wErr = !regData.whatsappSame ? validatePhone(regData.whatsapp) : '';
    
    if (pErr || wErr) {
      setValidationErrors({ phone: pErr, whatsapp: wErr });
      return;
    }

    setIsLoading(true);
    
    setTimeout(() => {
      // Fix for Error: 'Cleaning' is not assignable to type 'Category'
      const newWorker: Worker = {
        id: 'W' + Math.floor(100 + Math.random() * 900),
        name: regData.fullName,
        category: (regData.primaryCategory as Category) || 'Cleaning Services',
        rating: 5.0,
        joinedDate: new Date().toISOString().split('T')[0],
        phone: regData.phone,
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        scheduleDates: [],
        status: 'Active'
      };
      
      onRegisterWorker(newWorker);
      setIsLoading(false);
      alert(lang === 'hi' ? `सफल! आपका वर्कर आईडी है: ${newWorker.id}` : `Success! Your Worker ID is: ${newWorker.id}. Use this to login.`);
      setActiveTab('login');
      setPassword(newWorker.id);
    }, 1500);
  };

  const toggleSubCategory = (sub: string) => {
    setRegData(prev => ({
      ...prev,
      subCategories: prev.subCategories.includes(sub)
        ? prev.subCategories.filter(s => s !== sub)
        : [...prev.subCategories, sub]
    }));
  };

  const getTranslatedCategory = (cat: string) => {
    const key = `cat_${cat.toLowerCase().replace(' ', '')}` as any;
    return t(key);
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center bg-[#0f172a] p-4 sm:p-6 py-12 sm:py-20 relative">
      <div className={`w-full ${activeTab === 'register' ? 'max-w-2xl' : 'max-w-md'} relative z-10 transition-all duration-500`}>
        <div className="text-center mb-6 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">{t('login_portal_title')}</h1>
          <p className="text-sm sm:text-base text-slate-400 mt-2 sm:mt-3 font-medium px-4">{t('login_portal_subtitle')}</p>
        </div>
        
        <div className="bg-slate-800/40 backdrop-blur-2xl rounded-2xl sm:rounded-[2.5rem] shadow-2xl border border-slate-700/50 p-2 overflow-hidden">
           <div className="flex bg-slate-900/50 p-1.5 sm:p-2 rounded-xl sm:rounded-[2rem] relative mb-4 sm:mb-6">
              <button 
                onClick={() => setActiveTab('login')} 
                className={`flex-1 py-2.5 sm:py-3.5 text-[9px] sm:text-[10px] uppercase font-black z-10 transition-all ${activeTab === 'login' ? 'text-white bg-blue-600 rounded-lg sm:rounded-[1.5rem] shadow-lg shadow-blue-500/30' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {t('login_signin')}
              </button>
              <button 
                onClick={() => setActiveTab('register')} 
                className={`flex-1 py-2.5 sm:py-3.5 text-[9px] sm:text-[10px] uppercase font-black z-10 transition-all ${activeTab === 'register' ? 'text-white bg-blue-600 rounded-lg sm:rounded-[1.5rem] shadow-lg shadow-blue-500/30' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {t('login_join')}
              </button>
           </div>

           {activeTab === 'login' ? (
             <div className="animate-fade-in">
               <form onSubmit={handleLogin} className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
                 <div>
                   <label className="block text-[9px] sm:text-[10px] font-black uppercase text-slate-500 mb-2 sm:mb-3 tracking-widest">{t('login_auth_token')}</label>
                   <input 
                     type="text" 
                     placeholder="e.g. W001 or Phone Number"
                     required 
                     className="w-full px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-slate-900/50 border border-slate-700 text-white focus:border-blue-500 outline-none transition-all font-bold text-sm sm:text-base" 
                     value={password} 
                     onChange={(e) => setPassword(e.target.value)} 
                   />
                   {loginError && <p className="text-red-400 text-[9px] sm:text-[10px] font-black uppercase mt-2">{loginError}</p>}
                 </div>
                 <Button size="lg" isLoading={isLoading} className="w-full font-black py-4 sm:py-5 uppercase tracking-widest text-xs">{t('login_authorize')}</Button>
               </form>
             </div>
           ) : (
             <div className="animate-fade-in bg-white rounded-xl sm:rounded-[2rem] overflow-hidden">
               <div className="p-6 sm:p-8 md:p-10 border-b border-slate-100 text-center">
                 <h2 className="text-xl sm:text-2xl font-black text-blue-600">{t('worker_reg_title')}</h2>
                 <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">{t('worker_reg_subtitle')}</p>
               </div>
               
               <form onSubmit={handleRegSubmit} className="p-4 sm:p-6 md:p-10 space-y-6 sm:space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('field_full_name')} *</label>
                     <input required placeholder="Name" className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-blue-100 outline-none transition-all" value={regData.fullName} onChange={(e) => setRegData({...regData, fullName: e.target.value})} />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('field_phone_num')} *</label>
                     <input 
                        required 
                        placeholder="Phone" 
                        className={`w-full px-5 py-3.5 bg-slate-50 border ${validationErrors.phone ? 'border-red-400 focus:ring-red-50' : 'border-slate-200 focus:ring-blue-100'} rounded-xl font-bold text-slate-800 outline-none transition-all`} 
                        value={regData.phone} 
                        onChange={(e) => handlePhoneChange(e.target.value)} 
                     />
                     {validationErrors.phone && <p className="text-[9px] font-bold text-red-500 uppercase mt-1 leading-tight">{validationErrors.phone}</p>}
                   </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('field_whatsapp_num')}</label>
                    <input 
                      placeholder="WhatsApp Number" 
                      disabled={regData.whatsappSame}
                      className={`w-full px-5 py-3.5 bg-slate-50 border ${validationErrors.whatsapp ? 'border-red-400 focus:ring-red-50' : 'border-slate-200 focus:ring-blue-100'} rounded-xl font-bold text-slate-800 outline-none transition-all disabled:opacity-50`} 
                      value={regData.whatsapp} 
                      onChange={(e) => handleWhatsappChange(e.target.value)} 
                    />
                    {validationErrors.whatsapp && <p className="text-[9px] font-bold text-red-500 uppercase mt-1 leading-tight">{validationErrors.whatsapp}</p>}
                    <label className="flex items-center space-x-2 mt-2 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        className="rounded text-blue-600 focus:ring-blue-500"
                        checked={regData.whatsappSame}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setRegData(prev => ({
                            ...prev,
                            whatsappSame: checked,
                            whatsapp: checked ? prev.phone : prev.whatsapp
                          }));
                          if (checked) {
                            setValidationErrors(v => ({ ...v, whatsapp: v.phone }));
                          }
                        }}
                      />
                      <span className="text-[10px] font-black uppercase text-slate-400 group-hover:text-slate-600 transition-colors">{t('field_whatsapp_same')}</span>
                    </label>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('field_primary_cat')} *</label>
                    <select 
                      required
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold text-slate-800 appearance-none"
                      value={regData.primaryCategory}
                      onChange={(e) => setRegData({...regData, primaryCategory: e.target.value as Category, subCategories: []})}
                    >
                      <option value="">Select Primary Category</option>
                      {CATEGORIES.map(cat => <option key={cat} value={cat}>{getTranslatedCategory(cat)}</option>)}
                    </select>
                 </div>

                 {regData.primaryCategory && (
                   <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Unique Skills (Select Multiple)</label>
                     <div className="p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-wrap gap-2 justify-center">
                        {SUB_CATEGORIES[regData.primaryCategory as Category].map(sub => (
                          <button 
                            type="button"
                            key={sub}
                            onClick={() => toggleSubCategory(sub)}
                            className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                              regData.subCategories.includes(sub) 
                              ? 'bg-blue-600 text-white border-blue-600' 
                              : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400'
                            }`}
                          >
                            {sub}
                          </button>
                        ))}
                     </div>
                   </div>
                 )}

                 <Button 
                    type="submit" 
                    isLoading={isLoading} 
                    className="w-full py-5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-blue-200"
                    disabled={!!validationErrors.phone || !!validationErrors.whatsapp}
                 >
                   {t('btn_register_now')}
                 </Button>
               </form>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

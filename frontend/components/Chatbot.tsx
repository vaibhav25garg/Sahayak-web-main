
import React, { useState, useRef, useEffect } from 'react';
import { getChatbotResponse } from '../services/geminiService';

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    const saved = localStorage.getItem('sh_chat_muted');
    return saved ? JSON.parse(saved) : false;
  });
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { 
      role: 'model', 
      text: "Namaste! Welcome to SahayakCircle, India's premier platform for certified home professionals. We specialize in connecting you with verified experts for Plumbing, Electrical, Painting, Carpentry, Cleaning, and Gardening. How can I help you find the right support today?" 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('sh_chat_muted', JSON.stringify(isMuted));
  }, [isMuted]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) setHasUnread(false);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue;
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    const response = await getChatbotResponse(messages, userMessage);
    setMessages(prev => [...prev, { role: 'model', text: response || 'I am sorry, I could not process that.' }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 z-[999] flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 sm:mb-6 w-[calc(100vw-2rem)] sm:w-[360px] md:w-[400px] h-[calc(100vh-8rem)] sm:h-[500px] max-h-[600px] bg-white rounded-2xl sm:rounded-[2.5rem] shadow-3xl border border-slate-100 flex flex-col overflow-hidden animate-scale-up">
          <div className="px-4 sm:px-8 py-4 sm:py-6 bg-slate-900 text-white flex justify-between items-center">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-brand-blue rounded-lg sm:rounded-xl flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="white" viewBox="0 0 24 24">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
                </svg>
              </div>
              <div className="min-w-0">
                <h4 className="font-black text-xs sm:text-sm uppercase tracking-widest truncate">Assistant</h4>
                <div className="flex items-center mt-0.5">
                   <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse mr-1.5 sm:mr-2 shrink-0"></span>
                   <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">Online Support</span>
                </div>
              </div>
            </div>
            <button onClick={toggleChat} className="text-slate-400 hover:text-white transition-colors shrink-0 ml-2">
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 sm:space-y-4 custom-scrollbar bg-slate-50/50">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-medium leading-relaxed ${
                  m.role === 'user' 
                    ? 'bg-brand-blue text-white rounded-tr-none shadow-lg shadow-brand-blue/10' 
                    : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none shadow-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="p-4 sm:p-6 bg-white border-t border-slate-100 flex items-center space-x-2 sm:space-x-3">
            <input type="text" placeholder="Ask anything..." className="flex-1 px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 sm:focus:ring-4 focus:ring-brand-blue/10 outline-none font-bold text-slate-700 text-xs sm:text-sm transition-all" value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
            <button type="submit" className="w-9 h-9 sm:w-10 sm:h-10 bg-brand-blue text-white rounded-lg sm:rounded-xl flex items-center justify-center hover:bg-[#155a91] transition-all shrink-0">
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
            </button>
          </form>
        </div>
      )}

      <button onClick={toggleChat} className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-3xl transition-all duration-500 hover:scale-110 ${isOpen ? 'bg-slate-900' : 'bg-brand-blue'}`}>
        <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {isOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path> : <path fill="currentColor" d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>}
        </svg>
      </button>
    </div>
  );
};

export default Chatbot;

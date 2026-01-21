
import React, { useState, useMemo, useEffect } from 'react';
import { Worker, Task, AdminSubView, Category } from '../types';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CATEGORIES, DAYS_OF_WEEK } from '../constants';
import { getSmartWorkerRecommendation } from '../services/geminiService';
import { useLanguage } from '../App';

interface AdminDashboardProps {
  workers: Worker[];
  setWorkers: React.Dispatch<React.SetStateAction<Worker[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ workers, setWorkers, tasks, setTasks }) => {
  const { t } = useLanguage();
  const [subView, setSubView] = useState<AdminSubView>('Overview');
  const [taskTab, setTaskTab] = useState<'All' | 'Pending' | 'Assigned' | 'Completed' | 'Cancelled'>('All');
  const [workerSearch, setWorkerSearch] = useState('');
  const [taskSearch, setTaskSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [selectedTaskForAssignment, setSelectedTaskForAssignment] = useState<Task | null>(null);
  const [selectedTaskForViewing, setSelectedTaskForViewing] = useState<Task | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiRec, setAiRec] = useState<{ id: string; reason: string } | null>(null);
  const [notifications, setNotifications] = useState<{ id: number; message: string }[]>([]);
  
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [showAddDateModal, setShowAddDateModal] = useState<string | null>(null);
  const [newScheduleDate, setNewScheduleDate] = useState('');
  const [workerSort, setWorkerSort] = useState<{ key: keyof Worker; direction: 'asc' | 'desc' }>({ key: 'rating', direction: 'desc' });

  const getTranslatedStatus = (status: string) => {
    const key = `status_${status.toLowerCase().replace(' ', '')}` as any;
    return t(key);
  };

  const getTranslatedCategory = (cat: string) => {
    const key = `cat_${cat.toLowerCase().replace(' ', '')}` as any;
    return t(key);
  };

  const addNotification = (message: string) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  useEffect(() => {
    const handleNewTask = (e: any) => {
      const task = e.detail as Task;
      addNotification(`ALERT: New ${task.category} request from ${task.customerName}!`);
    };
    window.addEventListener('sahayak_new_task', handleNewTask);
    return () => window.removeEventListener('sahayak_new_task', handleNewTask);
  }, []);

  const filteredWorkers = useMemo(() => {
    let result = workers.filter(w => {
      const matchesSearch = w.name.toLowerCase().includes(workerSearch.toLowerCase()) || w.phone.includes(workerSearch);
      const matchesCat = selectedCategory === 'All' || w.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
    result.sort((a, b) => {
      const aValue = a[workerSort.key];
      const bValue = b[workerSort.key];
      if (aValue < bValue) return workerSort.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return workerSort.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [workers, workerSearch, selectedCategory, workerSort]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.customerName.toLowerCase().includes(taskSearch.toLowerCase()) || t.customerPhone.includes(taskSearch);
      const matchesTab = taskTab === 'All' || t.status === taskTab;
      return matchesSearch && matchesTab;
    });
  }, [tasks, taskSearch, taskTab]);

  const toggleSort = (key: keyof Worker) => {
    setWorkerSort(prev => ({ key, direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc' }));
  };

  const availableWorkersForTask = useMemo(() => {
    if (!selectedTaskForAssignment) return [];
    return workers.filter(w => w.category === selectedTaskForAssignment.category && w.status === 'Active');
  }, [selectedTaskForAssignment, workers]);

  const handleAssignConfirm = (taskId: string, workerId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'Assigned', assignedWorkerId: workerId } : t));
    addNotification(`Task ${taskId} assigned to ${workers.find(w => w.id === workerId)?.name}`);
    setSelectedTaskForAssignment(null);
    setAiRec(null);
  };

  const updateTaskStatus = (taskId: string, status: Task['status']) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
    addNotification(`Status updated: Task ${taskId} is now ${status}`);
  };

  const renderOverview = () => (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
        <Card className="border-l-4 border-l-brand-blue">
          <div className="text-slate-500 text-sm font-medium mb-1">{t('admin_stats_total')}</div>
          <div className="text-3xl font-bold text-slate-900">{workers.length}</div>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <div className="text-slate-500 text-sm font-medium mb-1">{t('admin_stats_pending')}</div>
          <div className="text-3xl font-bold text-slate-900">{tasks.filter(t => t.status === 'Pending').length}</div>
        </Card>
        <Card className="border-l-4 border-l-brand-sky">
          <div className="text-slate-500 text-sm font-medium mb-1">{t('admin_stats_active')}</div>
          <div className="text-3xl font-bold text-slate-900">{tasks.filter(t => ['Assigned', 'In Progress'].includes(t.status)).length}</div>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <div className="text-slate-500 text-sm font-medium mb-1">{t('admin_stats_completed')}</div>
          <div className="text-3xl font-bold text-slate-900">{tasks.filter(t => t.status === 'Completed').length}</div>
        </Card>
      </div>
      
      <Card title="Live Activity Feed">
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {tasks.slice().reverse().map(task => (
            <div key={task.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-brand-light border border-slate-100 transition-all">
              <div className="flex items-center space-x-4">
                <div className={`w-3 h-3 rounded-full ${task.status === 'Pending' ? 'bg-amber-400 animate-pulse' : 'bg-brand-blue'}`}></div>
                <div>
                  <div className="text-sm font-bold text-slate-800">{task.customerName} requested {getTranslatedCategory(task.category)}</div>
                  <div className="text-xs text-slate-500">{task.requestedDate}</div>
                </div>
              </div>
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full border bg-white">{getTranslatedStatus(task.status).toUpperCase()}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-64px)] bg-slate-50">
      <div className="w-full lg:w-80 bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-800 text-slate-300 p-6 sm:p-10 space-y-3 sm:space-y-4 z-30">
        <div className="pb-6 sm:pb-10 mb-4 sm:mb-6 border-b border-slate-800 flex items-center space-x-3 sm:space-x-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-brand-blue/20 shrink-0">A</div>
          <div className="text-white font-black text-xs sm:text-sm uppercase tracking-[3px]">Executive</div>
        </div>
        <button onClick={() => setSubView('Overview')} className={`w-full flex items-center px-4 sm:px-6 py-3 sm:py-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-[2px] text-[9px] sm:text-[10px] font-black ${subView === 'Overview' ? 'bg-brand-blue text-white shadow-2xl' : 'hover:bg-slate-800'}`}>Overview</button>
        <button onClick={() => setSubView('Workers')} className={`w-full flex items-center px-4 sm:px-6 py-3 sm:py-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-[2px] text-[9px] sm:text-[10px] font-black ${subView === 'Workers' ? 'bg-brand-blue text-white shadow-2xl' : 'hover:bg-slate-800'}`}>Workers</button>
        <button onClick={() => setSubView('Tasks')} className={`w-full flex items-center px-4 sm:px-6 py-3 sm:py-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-[2px] text-[9px] sm:text-[10px] font-black ${subView === 'Tasks' ? 'bg-brand-blue text-white shadow-2xl' : 'hover:bg-slate-800'}`}>Tasks</button>
      </div>
      <div className="flex-1 p-4 sm:p-6 md:p-10 lg:p-16 overflow-y-auto max-h-[calc(100vh-64px)] scrollbar-hide">
        {subView === 'Overview' && renderOverview()}
        {subView === 'Workers' && (
           <Card className="p-0 overflow-hidden rounded-xl sm:rounded-[2.5rem] shadow-brand border-slate-100 overflow-x-auto">
             <div className="min-w-full">
               <table className="w-full text-left">
                 <thead className="bg-slate-900 text-white text-[9px] sm:text-[10px] font-black uppercase">
                   <tr>
                     <th className="px-3 sm:px-6 py-3 sm:py-5">Professional</th>
                     <th className="px-3 sm:px-6 py-3 sm:py-5 hidden sm:table-cell">Category</th>
                     <th className="px-3 sm:px-6 py-3 sm:py-5">Rating</th>
                     <th className="px-3 sm:px-6 py-3 sm:py-5 hidden md:table-cell">Status</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                   {filteredWorkers.map(w => (
                     <tr key={w.id} className="hover:bg-brand-light">
                       <td className="px-3 sm:px-6 py-3 sm:py-5 font-bold text-sm sm:text-base">{w.name}
                         <div className="sm:hidden mt-1">
                           <span className="px-2 py-0.5 bg-brand-light text-brand-blue rounded-full font-black text-[8px]">{getTranslatedCategory(w.category)}</span>
                           <span className="ml-2 text-[9px] font-black uppercase text-slate-500">{getTranslatedStatus(w.status)}</span>
                         </div>
                       </td>
                       <td className="px-3 sm:px-6 py-3 sm:py-5 hidden sm:table-cell"><span className="px-3 py-1 bg-brand-light text-brand-blue rounded-full font-black text-[9px]">{getTranslatedCategory(w.category)}</span></td>
                       <td className="px-3 sm:px-6 py-3 sm:py-5 font-mono text-amber-600 font-bold text-sm sm:text-base">★ {w.rating.toFixed(1)}</td>
                       <td className="px-3 sm:px-6 py-3 sm:py-5 hidden md:table-cell"><span className="text-[10px] font-black uppercase">{getTranslatedStatus(w.status)}</span></td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           </Card>
        )}
        {subView === 'Tasks' && (
           <div className="space-y-4 sm:space-y-6">
             {filteredTasks.map(t => (
               <Card key={t.id} className="rounded-xl sm:rounded-[2.5rem] hover:border-brand-blue transition-colors">
                 <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-0">
                   <div className="flex-1">
                     <h3 className="text-xl sm:text-2xl font-black text-slate-900">{t.customerName}</h3>
                     <p className="text-slate-500 font-bold text-xs sm:text-sm mt-1">{getTranslatedCategory(t.category)} • {t.requestedDate}</p>
                   </div>
                   <span className="px-3 sm:px-4 py-1 sm:py-1.5 bg-brand-light text-brand-blue rounded-full text-[9px] sm:text-[10px] font-black uppercase border border-brand-blue/10 shrink-0">{getTranslatedStatus(t.status)}</span>
                 </div>
                 <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
                   <Button variant="outline" size="sm" onClick={() => setSelectedTaskForViewing(t)} className="w-full sm:w-auto">View Dossier</Button>
                   {t.status === 'Pending' && <Button size="sm" onClick={() => setSelectedTaskForAssignment(t)} className="w-full sm:w-auto">Assign Professional</Button>}
                 </div>
               </Card>
             ))}
           </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

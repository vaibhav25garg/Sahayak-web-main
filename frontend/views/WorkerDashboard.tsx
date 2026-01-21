
import React, { useState, useMemo, useEffect } from 'react';
import { Worker, Task, WorkerSubView } from '../types';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

interface WorkerDashboardProps {
  workerId: string;
  workers: Worker[];
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  setWorkers: React.Dispatch<React.SetStateAction<Worker[]>>;
}

const WorkerDashboard: React.FC<WorkerDashboardProps> = ({ workerId, workers, tasks, setTasks, setWorkers }) => {
  const [activeTab, setActiveTab] = useState<WorkerSubView>('Jobs');
  const [notifications, setNotifications] = useState<{ id: number; message: string }[]>([]);

  const worker = useMemo(() => workers.find(w => w.id === workerId), [workers, workerId]);
  
  const assignedTasks = useMemo(() => {
    return tasks.filter(t => t.assignedWorkerId === workerId);
  }, [tasks, workerId]);

  const addNotification = (message: string) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  // Real-time listener for new assignments
  useEffect(() => {
    const handleSync = (event: any) => {
      // Logic handled by App.tsx syncing props, 
      // but we can show a specific toast if a task assigned to us appears.
    };
    
    // Check if any new task was just assigned to us (simple check vs previous count)
    const pendingCount = assignedTasks.filter(t => t.status === 'Assigned').length;
    if (pendingCount > 0) {
      // This is a simplified check for demo. In production, we'd compare against a previous ref.
    }
  }, [assignedTasks.length]);

  const handleUpdateStatus = (taskId: string, newStatus: Task['status']) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    
    if (newStatus === 'In Progress') {
      setWorkers(prev => prev.map(w => w.id === workerId ? { ...w, status: 'Busy' } : w));
      addNotification('Mission Active: You are now marked as BUSY.');
    } else if (newStatus === 'Completed' || newStatus === 'Cancelled') {
      setWorkers(prev => prev.map(w => w.id === workerId ? { ...w, status: 'Active' } : w));
      addNotification(`Deployment ${newStatus === 'Completed' ? 'Closed' : 'Aborted'}. Status: ACTIVE.`);
    }
  };

  const setManualWorkerStatus = (status: Worker['status']) => {
    setWorkers(prev => prev.map(w => w.id === workerId ? { ...w, status } : w));
    addNotification(`Availability updated to ${status.toUpperCase()}`);
  };

  if (!worker) return <div className="p-20 text-center font-black text-slate-400">SESSION EXPIRED</div>;

  const renderJobs = () => (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Analytics Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
        <Card className="bg-slate-900 text-white border-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
             <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.82v-1.91c-1.57-.34-2.83-1.42-3.1-2.91l1.54-.64c.16.89.87 1.63 2 1.9.96.22 2.21.04 2.21-.86 0-.66-.57-.96-1.74-1.29-1.92-.54-3.52-1.34-3.52-3.32 0-1.52 1.12-2.73 2.65-3.13V6h2.82v1.9c1.28.27 2.19 1.13 2.51 2.23l-1.55.62c-.23-.81-.8-1.32-1.63-1.53-.9-.23-1.89-.08-1.89.78 0 .61.5.86 1.83 1.25 1.95.55 3.44 1.25 3.44 3.3.01 1.67-1.12 2.89-2.67 3.25z"/></svg>
          </div>
          <div className="relative z-10">
            <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Revenue Generated</div>
            <div className="text-4xl font-black">₹{assignedTasks.filter(t => t.status === 'Completed').length * 450}</div>
            <div className="mt-4 flex items-center space-x-2">
               <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[65%]"></div>
               </div>
               <span className="text-[10px] font-black text-slate-500">65% of Target</span>
            </div>
          </div>
        </Card>
        
        <Card className="bg-blue-600 text-white border-none shadow-xl shadow-blue-200">
          <div className="text-blue-100 text-[10px] font-black uppercase tracking-widest mb-2">Operational Tasks</div>
          <div className="text-4xl font-black">{assignedTasks.filter(t => t.status === 'Assigned').length}</div>
          <div className="text-xs text-blue-100 font-bold mt-2">Awaiting your deployment</div>
        </Card>
        
        <Card className="bg-white border-slate-100">
          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Customer Satisfaction</div>
          <div className="flex items-end space-x-3">
            <div className="text-4xl font-black text-slate-900">{worker.rating.toFixed(1)}</div>
            <div className="text-amber-400 text-2xl pb-1">★★★★★</div>
          </div>
          <div className="text-[10px] font-black text-green-500 uppercase tracking-widest mt-2">Top 10% in {worker.category}</div>
        </Card>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-black text-slate-900 flex items-center uppercase tracking-tight">
            <span className="w-2 h-8 bg-blue-600 rounded-full mr-4"></span>
            Active Work Orders
          </h3>
        </div>
        
        {assignedTasks.length === 0 ? (
          <div className="bg-white rounded-[3rem] border border-dashed border-slate-200 p-24 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Awaiting new assignments from central dispatch</p>
          </div>
        ) : (
          assignedTasks.map(task => (
            <Card key={task.id} className="p-0 overflow-hidden border-slate-100 rounded-xl sm:rounded-[2.5rem] shadow-xl shadow-slate-200/40 hover:border-blue-400 transition-all group">
               <div className="flex flex-col md:flex-row">
                  <div className="flex-1 p-6 sm:p-10 space-y-4 sm:space-y-6">
                     <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 sm:space-x-3 mb-2">
                             <span className="px-2 sm:px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-widest border border-blue-100">{task.category}</span>
                             <span className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase">Task ID: {task.id}</span>
                          </div>
                          <h4 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">{task.customerName}</h4>
                        </div>
                        <span className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-[2px] border-2 shrink-0 ${
                          task.status === 'Assigned' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          task.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse' :
                          'bg-green-50 text-green-700 border-green-200'
                        }`}>
                          {task.status}
                        </span>
                     </div>
                     <div className="bg-slate-50 p-6 sm:p-8 rounded-xl sm:rounded-[2rem] border border-slate-100 group-hover:bg-white transition-colors">
                        <p className="text-slate-700 font-semibold text-sm sm:text-lg italic mb-4 sm:mb-6">"{task.description}"</p>
                        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                           <div className="flex items-start space-x-2 sm:space-x-3">
                              <div className="p-1.5 sm:p-2 bg-slate-200 rounded-lg text-slate-500 shrink-0">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                              </div>
                              <div className="text-xs sm:text-sm font-bold text-slate-600">{task.customerAddress}</div>
                           </div>
                           <button className="text-blue-600 font-black text-[9px] sm:text-[10px] uppercase tracking-widest hover:underline whitespace-nowrap">View on Map</button>
                        </div>
                     </div>
                  </div>
                  
                  <div className="w-full md:w-72 bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 p-6 sm:p-10 flex flex-col justify-center gap-3 sm:gap-4">
                     {task.status === 'Assigned' && (
                       <Button className="w-full rounded-xl sm:rounded-2xl py-4 sm:py-5 shadow-2xl shadow-blue-500/20 uppercase tracking-widest text-[10px] sm:text-[11px]" onClick={() => handleUpdateStatus(task.id, 'In Progress')}>Initialize Job</Button>
                     )}
                     {task.status === 'In Progress' && (
                       <Button className="w-full bg-green-600 hover:bg-green-700 rounded-xl sm:rounded-2xl py-4 sm:py-5 shadow-2xl shadow-green-500/20 uppercase tracking-widest text-[10px] sm:text-[11px]" onClick={() => handleUpdateStatus(task.id, 'Completed')}>Mark Finished</Button>
                     )}
                     {['Assigned', 'In Progress'].includes(task.status) && (
                       <Button variant="ghost" className="w-full text-slate-500 hover:text-white uppercase tracking-widest text-[9px] sm:text-[10px]" onClick={() => handleUpdateStatus(task.id, 'Cancelled')}>Abort Mission</Button>
                     )}
                  </div>
               </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
       <Card className="p-0 overflow-hidden rounded-[3.5rem] border-slate-100 shadow-2xl">
          <div className="h-56 bg-gradient-to-r from-slate-900 to-indigo-900 relative">
             <div className="absolute -bottom-16 left-12 w-36 h-36 rounded-[2.5rem] border-8 border-white bg-slate-100 overflow-hidden shadow-2xl">
                {worker.photo ? (
                  <img src={worker.photo} alt={worker.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 font-black text-5xl bg-slate-200">{worker.name.charAt(0)}</div>
                )}
             </div>
          </div>
          <div className="pt-24 px-12 pb-12 space-y-10">
             <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                <div>
                   <h2 className="text-5xl font-black text-slate-900 tracking-tight">{worker.name}</h2>
                   <div className="flex items-center space-x-4 mt-3">
                      <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">{worker.category} Specialist</span>
                      <span className="text-slate-400 font-bold text-sm">Partner since {worker.joinedDate}</span>
                   </div>
                </div>
                
                <div className="flex flex-col items-end gap-4">
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Status</div>
                   <div className="flex p-1.5 bg-slate-100 rounded-2xl">
                      {(['Active', 'Busy', 'On Leave'] as Worker['status'][]).map(s => (
                        <button key={s} onClick={() => setManualWorkerStatus(s)}
                          className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                            worker.status === s ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-10 border-t border-slate-100">
                <div className="space-y-6">
                   <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[4px]">Identity & Contact</h4>
                   <div className="space-y-4">
                      <div className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100">
                         <span className="text-xs font-bold text-slate-500">Provider Phone</span>
                         <span className="font-black text-slate-800 text-lg">{worker.phone}</span>
                      </div>
                      <div className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100">
                         <span className="text-xs font-bold text-slate-500">Service ID</span>
                         <span className="font-mono font-black text-blue-600">{worker.id}</span>
                      </div>
                   </div>
                </div>
                <div className="space-y-6">
                   <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[4px]">Performance Verified</h4>
                   <div className="p-10 bg-blue-50 border-2 border-blue-100 rounded-[3rem] text-center shadow-inner">
                      <div className="text-5xl font-black text-blue-600 mb-2">PRO</div>
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Elite Tier Certified Professional</p>
                      <button className="mt-8 text-[10px] font-black text-blue-700 bg-white px-6 py-3 rounded-xl shadow-sm hover:shadow-md transition-all">VIEW BADGES</button>
                   </div>
                </div>
             </div>
          </div>
       </Card>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-80px)] bg-slate-50">
      {/* Sidebar */}
      <div className="w-full lg:w-80 bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-800 text-slate-300 p-6 sm:p-10 flex flex-col z-30">
        <div className="pb-6 sm:pb-10 mb-6 sm:mb-8 border-b border-slate-800">
           <div className="text-white font-black text-xs sm:text-sm uppercase tracking-[4px]">Member Console</div>
           <div className="flex items-center mt-2 sm:mt-3">
              <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full mr-2 sm:mr-3 animate-pulse ${worker.status === 'Active' ? 'bg-green-500' : worker.status === 'Busy' ? 'bg-amber-500' : 'bg-red-500'}`}></span>
              <span className="text-[9px] sm:text-[10px] text-slate-500 font-black uppercase tracking-widest">{worker.status} MODE</span>
           </div>
        </div>
        
        <nav className="flex-grow space-y-3 sm:space-y-4">
          {(['Jobs', 'Schedule', 'Profile'] as WorkerSubView[]).map(view => (
            <button key={view} onClick={() => setActiveTab(view)}
              className={`w-full flex items-center px-6 sm:px-8 py-3 sm:py-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-[2px] text-[9px] sm:text-[10px] font-black ${
                activeTab === view ? 'bg-blue-600 text-white shadow-2xl shadow-blue-500/30' : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              {view}
            </button>
          ))}
        </nav>
        
        <div className="mt-8 sm:mt-12">
           <Card className="bg-slate-800/50 border-slate-700 p-4 sm:p-6 rounded-2xl sm:rounded-3xl text-center">
              <div className="text-[8px] sm:text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Internal Support</div>
              <div className="text-white font-bold text-xs sm:text-sm">1800-SAHAYAK</div>
           </Card>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 p-4 sm:p-6 md:p-10 lg:p-16 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
        {activeTab === 'Jobs' && renderJobs()}
        {activeTab === 'Schedule' && (
          <div className="animate-fade-in text-center py-32 space-y-8">
             <div className="w-24 h-24 bg-slate-200 text-slate-400 rounded-full flex items-center justify-center mx-auto text-4xl">📅</div>
             <div>
                <h3 className="text-3xl font-black text-slate-900">Dynamic Scheduler</h3>
                <p className="text-slate-500 font-bold mt-3 max-w-md mx-auto">Maintain your service availability, block personal time-off, and sync with your local calendar.</p>
             </div>
             <Button variant="outline" className="rounded-2xl border-slate-300 text-slate-400 cursor-not-allowed">Module Offline</Button>
          </div>
        )}
        {activeTab === 'Profile' && renderProfile()}
      </div>

      {/* Notifications */}
      <div className="fixed bottom-20 sm:bottom-24 left-4 sm:left-8 z-[100] flex flex-col space-y-2 sm:space-y-3">
        {notifications.map(n => (
          <div key={n.id} className="bg-slate-900 text-white px-4 sm:px-6 md:px-8 py-3 sm:py-4 md:py-5 rounded-xl sm:rounded-[2rem] shadow-3xl border border-slate-700 animate-slide-left flex items-center space-x-3 sm:space-x-4 max-w-[calc(100vw-2rem)] sm:max-w-sm">
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-400 rounded-full animate-pulse shrink-0"></div>
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest break-words">{n.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WorkerDashboard;

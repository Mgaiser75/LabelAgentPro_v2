import React, { useState, useEffect } from 'react';
import { TaskStatus, LabelingTask, AgentType, Notification } from './types';
import LabelingInterface from './components/LabelingInterface';
import DeploymentKit from './components/DeploymentKit';
import CommandCenter from './components/CommandCenter';
import AccountSetup from './components/AccountSetup';

// Mock Data
const INITIAL_TASKS: LabelingTask[] = [
  { id: 't_1', type: 'text', data: "The product arrived broken and the support team was unhelpful.", status: TaskStatus.PENDING, history: [] },
  { id: 't_2', type: 'text', data: "Absolutely love this! Best purchase I've made all year.", status: TaskStatus.PENDING, history: [] },
  { id: 't_3', type: 'text', data: "It's okay, does what it says but a bit pricey.", status: TaskStatus.PENDING, history: [] },
  { id: 't_4', type: 'text', data: "Do not buy. Scam alert.", status: TaskStatus.PENDING, history: [] },
];

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'labeling' | 'acquisition' | 'setup' | 'deploy'>('acquisition');
  const [tasks, setTasks] = useState<LabelingTask[]>(INITIAL_TASKS);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Quick Add State
  const [newTaskContent, setNewTaskContent] = useState('');
  const [newTaskType, setNewTaskType] = useState<'text' | 'image'>('text');

  // Notification Helper
  const notify = (type: Notification['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNote: Notification = {
      id,
      type,
      title,
      message,
      timestamp: Date.now()
    };
    setNotifications(prev => [...prev, newNote]);

    // Auto-dismiss
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  // Simulate incoming HITL request
  useEffect(() => {
    const timer = setTimeout(() => {
        notify('warning', 'Human Review Required', 'Routing Agent flagged Task #t_99 (Confidence: 0.45). Please review.');
    }, 10000);
    return () => clearTimeout(timer);
  }, []);

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === TaskStatus.COMPLETED).length,
    pending: tasks.filter(t => t.status === TaskStatus.PENDING).length,
    accuracy: 94.2 // Mock historical accuracy
  };

  const updateTask = (updatedTask: LabelingTask) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskContent.trim()) return;

    const newTask: LabelingTask = {
      id: `t_${Date.now()}`,
      type: newTaskType,
      data: newTaskContent,
      status: TaskStatus.PENDING,
      history: [`Imported at ${new Date().toLocaleTimeString()}`]
    };

    setTasks(prev => [...prev, newTask]);
    setNewTaskContent('');
    notify('success', 'Task Imported', 'New task added to queue successfully.');
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return (
          <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Agency Overview</h1>
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="text-sm font-medium text-gray-500 mb-1">Queue Size</div>
                <div className="text-3xl font-bold text-indigo-600">{stats.total}</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="text-sm font-medium text-gray-500 mb-1">Completed</div>
                <div className="text-3xl font-bold text-green-600">{stats.completed}</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="text-sm font-medium text-gray-500 mb-1">Pending</div>
                <div className="text-3xl font-bold text-orange-600">{stats.pending}</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="text-sm font-medium text-gray-500 mb-1">Quality Score</div>
                <div className="text-3xl font-bold text-purple-600">{stats.accuracy}%</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
                {/* Quick Add Task */}
                <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                   <h2 className="text-lg font-bold text-gray-800 mb-4">Quick Import</h2>
                   <form onSubmit={handleAddTask}>
                     <div className="mb-4">
                        <div className="flex gap-4 mb-2">
                           <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                name="taskType" 
                                checked={newTaskType === 'text'} 
                                onChange={() => setNewTaskType('text')}
                                className="text-indigo-600"
                              />
                              <span className="text-sm text-gray-700 font-medium">Text</span>
                           </label>
                           <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                name="taskType" 
                                checked={newTaskType === 'image'} 
                                onChange={() => setNewTaskType('image')}
                                className="text-indigo-600"
                              />
                              <span className="text-sm text-gray-700 font-medium">Image URL/Base64</span>
                           </label>
                        </div>
                        <textarea 
                           className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                           rows={4}
                           placeholder={newTaskType === 'text' ? "Enter text to label..." : "https://example.com/image.jpg"}
                           value={newTaskContent}
                           onChange={(e) => setNewTaskContent(e.target.value)}
                        />
                     </div>
                     <button 
                       type="submit"
                       className="w-full bg-indigo-600 text-white font-bold py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                     >
                        Add to Queue
                     </button>
                   </form>
                </div>

                {/* Agent Status */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-bold text-gray-800 mb-4">Agent Swarm Health</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[AgentType.INTAKE, AgentType.PRE_LABEL, AgentType.ROUTING, AgentType.QA, AgentType.EXPORT, AgentType.ACQUISITION].map(agent => (
                      <div key={agent} className="flex items-center space-x-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        <span className="font-mono text-xs font-semibold text-gray-700">{agent}</span>
                      </div>
                    ))}
                  </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                 <h3 className="font-bold text-gray-800 mb-4">Recent Activity</h3>
                 <ul className="space-y-3">
                   {tasks.filter(t => t.history.length > 0).slice(0, 5).map(t => (
                     <li key={t.id} className="text-sm border-b border-gray-100 pb-2">
                       <span className="font-mono text-xs text-gray-400 mr-2">{t.id}</span>
                       <span className="text-gray-700">{t.history[t.history.length-1]}</span>
                     </li>
                   ))}
                   {tasks.filter(t => t.history.length > 0).length === 0 && <li className="text-gray-400 italic">No activity yet. Start labeling!</li>}
                 </ul>
               </div>
               <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 rounded-xl shadow-lg p-6 text-white relative overflow-hidden">
                 <div className="relative z-10">
                   <h3 className="font-bold text-xl mb-2">Find Work Automatically</h3>
                   <p className="text-indigo-200 text-sm mb-6">Launch the acquisition swarm to find high-paying jobs while you sleep.</p>
                   <button 
                     onClick={() => setActiveTab('acquisition')}
                     className="bg-white text-indigo-900 font-bold py-2 px-4 rounded shadow hover:bg-indigo-50 transition-colors"
                   >
                     Launch Acquisition
                   </button>
                 </div>
                 {/* Decorative circles */}
                 <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-700 opacity-50 blur-2xl"></div>
                 <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 rounded-full bg-pink-600 opacity-20 blur-xl"></div>
               </div>
            </div>
          </div>
        );
      case 'labeling':
        return <LabelingInterface tasks={tasks} onUpdateTask={updateTask} notify={notify} />;
      case 'acquisition':
        return <CommandCenter notify={notify} />;
      case 'setup':
        return <AccountSetup notify={notify} />;
      case 'deploy':
        return <DeploymentKit />;
      default:
        return <div>Not found</div>;
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex-shrink-0 hidden md:flex flex-col">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-400">
            AutoLabel AI
          </h1>
          <p className="text-xs text-gray-500 mt-1">Agency OS v1.0.0</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('labeling')}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'labeling' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            Task Queue
            {stats.pending > 0 && <span className="ml-auto bg-indigo-500 text-white text-xs py-0.5 px-2 rounded-full">{stats.pending}</span>}
          </button>
           <button 
            onClick={() => setActiveTab('acquisition')}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'acquisition' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            Acquisition
          </button>
          <button 
            onClick={() => setActiveTab('setup')}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'setup' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Setup
          </button>
          <button 
            onClick={() => setActiveTab('deploy')}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'deploy' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            Deployment Kit
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-gray-50 relative">
        {renderContent()}

        {/* Notification Toast Container */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
          {notifications.map(n => (
            <div 
                key={n.id} 
                className={`pointer-events-auto min-w-[320px] max-w-sm bg-white rounded-lg shadow-xl border-l-4 p-4 transform transition-all duration-300 animate-[slideIn_0.3s_ease-out]
                ${n.type === 'success' ? 'border-green-500' : n.type === 'error' ? 'border-red-500' : n.type === 'warning' ? 'border-yellow-500' : 'border-blue-500'}
                `}
            >
                <div className="flex justify-between items-start">
                    <div className="flex-1">
                        <h4 className={`text-sm font-bold mb-1
                        ${n.type === 'success' ? 'text-green-800' : n.type === 'error' ? 'text-red-800' : n.type === 'warning' ? 'text-yellow-800' : 'text-blue-800'}
                        `}>{n.title}</h4>
                        <p className="text-sm text-gray-600 leading-snug">{n.message}</p>
                    </div>
                    <button onClick={() => setNotifications(prev => prev.filter(x => x.id !== n.id))} className="text-gray-400 hover:text-gray-600 ml-3">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
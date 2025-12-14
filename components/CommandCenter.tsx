import React, { useState, useEffect, useRef, useMemo } from 'react';
import { JobOpportunity, Notification } from '../types';
import { searchForJobs } from '../services/geminiService';

interface CommandCenterProps {
  notify: (type: Notification['type'], title: string, message: string) => void;
}

const PRIORITY_PROVIDERS = [
  'Amazon Mechanical Turk',
  'Appen',
  'Clickworker',
  'Scale AI',
  'Remotasks'
];

// Updated mocks to reflect the "Best Clean Rankings" and Tier system
const MOCK_JOBS: JobOpportunity[] = [
  {
    id: 'm-1', source: 'Clickworker', title: 'Image Categorization - Retail Items', type: 'Annotation',
    payRate: '$0.15 / task', matchScore: 99, status: 'IDENTIFIED',
    url: 'https://www.clickworker.com/clickworker/', discoveredAt: new Date().toISOString(),
    skills: ['Visual Identification', 'Speed'], experienceLevel: 'Entry', tier: 'Tier 1'
  },
  {
    id: 'm-2', source: 'Amazon Mechanical Turk', title: 'Sentiment Analysis for Tweets', type: 'Evaluation',
    payRate: '$0.20 / task', matchScore: 96, status: 'IDENTIFIED',
    url: 'https://www.mturk.com/', discoveredAt: new Date().toISOString(),
    skills: ['English', 'Context'], experienceLevel: 'Entry', tier: 'Tier 1'
  },
  {
    id: 'm-3', source: 'Remotasks', title: 'LiDAR Bounding Box Adjustment', type: 'Annotation',
    payRate: '$18/hr', matchScore: 92, status: 'IDENTIFIED',
    url: 'https://www.remotasks.com/', discoveredAt: new Date().toISOString(),
    skills: ['3D Visualization', 'Precision'], experienceLevel: 'Intermediate', tier: 'Tier 2'
  },
  {
    id: 'm-4', source: 'Appen', title: 'Audio Transcription - 5 min segments', type: 'Annotation',
    payRate: '$0.80 / min', matchScore: 89, status: 'IDENTIFIED',
    url: 'https://appen.com/jobs/', discoveredAt: new Date().toISOString(),
    skills: ['Listening', 'Typing'], experienceLevel: 'Intermediate', tier: 'Tier 2'
  },
  {
    id: 'm-5', source: 'Scale AI', title: 'Generative AI Coding Specialist', type: 'RLHF',
    payRate: '$45/hr', matchScore: 85, status: 'IDENTIFIED',
    url: 'https://scale.com/careers', discoveredAt: new Date().toISOString(),
    skills: ['Python', 'Reasoning'], experienceLevel: 'Expert', tier: 'Tier 3'
  },
  {
    id: 'm-6', source: 'DataAnnotation', title: 'Creative Writing Evaluation', type: 'Evaluation',
    payRate: '$22/hr', matchScore: 84, status: 'IDENTIFIED',
    url: 'https://dataannotation.tech', discoveredAt: new Date().toISOString(),
    skills: ['Writing', 'English'], experienceLevel: 'Intermediate', tier: 'Tier 3'
  }
];

const MissionBriefing: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tiers' | 'pay' | 'ease' | 'ai'>('tiers');

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl shadow-lg p-6 mb-8 text-white border border-slate-700 animate-[fadeIn_0.3s_ease-out]">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-slate-700 pb-4 gap-4">
         <div className="flex items-center gap-3">
           <span className="text-2xl">⚡</span>
           <div>
             <h2 className="text-xl font-bold text-white">Automation Strategy</h2>
             <p className="text-xs text-slate-400">Maximize profit via AI-assisted workflows</p>
           </div>
         </div>
         <div className="flex bg-slate-800 rounded-lg p-1 overflow-x-auto">
            <button onClick={() => setActiveTab('tiers')} className={`px-3 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap ${activeTab === 'tiers' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>Tiers (Profit)</button>
            <button onClick={() => setActiveTab('pay')} className={`px-3 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap ${activeTab === 'pay' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}>By Pay</button>
            <button onClick={() => setActiveTab('ease')} className={`px-3 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap ${activeTab === 'ease' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>By Ease</button>
            <button onClick={() => setActiveTab('ai')} className={`px-3 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap ${activeTab === 'ai' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}>AI Friendly</button>
         </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Content Area based on Tab */}
        <div className="md:col-span-2">
           {activeTab === 'tiers' && (
             <div className="animate-[fadeIn_0.2s_ease-out]">
                <h3 className="text-indigo-400 font-bold mb-3 flex items-center gap-2">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                   Task Tier System (Automation Potential)
                </h3>
                <div className="space-y-4">
                    <div className="bg-slate-700/50 p-4 rounded-lg border border-emerald-500/30">
                        <div className="flex justify-between items-start mb-2">
                            <strong className="text-emerald-300 block text-lg">TIER 1: Easiest to Automate</strong>
                            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-bold border border-emerald-500/30">95%+ AUTO</span>
                        </div>
                        <p className="text-xs text-slate-300 mb-2">High volume, low pay per task, but massive speed with AI agents.</p>
                        <ul className="text-xs text-slate-400 grid grid-cols-2 gap-2">
                            <li>• Image Classification (GPT-4 Vision)</li>
                            <li>• Content Moderation (Safety Models)</li>
                            <li>• Sentiment Analysis (LLMs)</li>
                        </ul>
                    </div>
                    
                    <div className="bg-slate-700/50 p-4 rounded-lg border border-blue-500/30">
                        <div className="flex justify-between items-start mb-2">
                            <strong className="text-blue-300 block text-lg">TIER 2: Moderate Automation</strong>
                            <span className="bg-blue-500/20 text-blue-300 text-[10px] px-2 py-0.5 rounded font-bold border border-blue-500/30">70-85% AUTO</span>
                        </div>
                        <p className="text-xs text-slate-300 mb-2">Requires human-in-the-loop validation but AI does heavy lifting.</p>
                        <ul className="text-xs text-slate-400 grid grid-cols-2 gap-2">
                            <li>• Audio Transcription (Whisper AI + Edit)</li>
                            <li>• Bounding Boxes (YOLO + Adjust)</li>
                            <li>• OCR Data Entry (Tesseract + Verify)</li>
                        </ul>
                    </div>
                </div>
             </div>
           )}

           {activeTab === 'pay' && (
             <div className="animate-[fadeIn_0.2s_ease-out]">
                <h3 className="text-emerald-400 font-bold mb-3">Highest Paying Platforms</h3>
                <ol className="space-y-2 text-sm">
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>1. Surge AI</span><span className="text-emerald-400">High-end reasoning</span></li>
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>2. DataAnnotation.tech</span><span className="text-emerald-400">Coding/Writing</span></li>
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>3. Scale AI</span><span className="text-emerald-400">Expert tiers</span></li>
                </ol>
             </div>
           )}

           {activeTab === 'ease' && (
             <div className="animate-[fadeIn_0.2s_ease-out]">
                <h3 className="text-blue-400 font-bold mb-3">Easiest to Enter (Quick Start)</h3>
                <ol className="space-y-2 text-sm">
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>1. Microworkers</span><span className="text-blue-400">Immediate</span></li>
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>2. Clickworker</span><span className="text-blue-400">Simple tests</span></li>
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>3. Toloka</span><span className="text-blue-400">Global</span></li>
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>4. Amazon MTurk</span><span className="text-blue-400">Easy join</span></li>
                </ol>
             </div>
           )}

           {activeTab === 'ai' && (
             <div className="animate-[fadeIn_0.2s_ease-out]">
                <h3 className="text-purple-400 font-bold mb-3">Best for AI-Assisted Workflows</h3>
                <ol className="space-y-2 text-sm">
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>1. Scale AI (Remotasks)</span><span className="text-purple-400">Explicit Support</span></li>
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>2. Labelbox</span><span className="text-purple-400">Model-Assisted</span></li>
                    <li className="flex justify-between border-b border-slate-700 pb-2"><span>3. Snorkel AI</span><span className="text-purple-400">Programmatic</span></li>
                </ol>
             </div>
           )}
        </div>

        {/* Priority Partners Box */}
        <div>
          <h3 className="flex items-center gap-2 font-bold text-yellow-400 mb-4 text-sm uppercase tracking-wide">
            <span className="bg-yellow-500/20 px-2 py-0.5 rounded text-xs">Priority Targets</span>
          </h3>
          <div className="bg-slate-900 border border-yellow-500/20 rounded-lg p-5 relative overflow-hidden">
            <p className="text-slate-300 text-xs mb-4">
               Focus your acquisition agents on these providers for the best Tier 1 & 2 workflows:
            </p>
            <ul className="space-y-3">
               {[
                 'Amazon MTurk', 
                 'Appen', 
                 'Clickworker', 
                 'Scale AI', 
                 'Remotasks'
               ].map((p, i) => (
                 <li key={p} className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-slate-800 text-yellow-500 flex items-center justify-center text-[10px] font-bold border border-slate-700">{i+1}</div>
                    <span className="text-white font-semibold text-sm">{p}</span>
                 </li>
               ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

const CommandCenter: React.FC<CommandCenterProps> = ({ notify }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [opportunities, setOpportunities] = useState<JobOpportunity[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobOpportunity | null>(null);
  
  // Settings & Filters
  const [showBriefing, setShowBriefing] = useState(true);
  const [demoMode, setDemoMode] = useState(true);
  const [sortBy, setSortBy] = useState<'match' | 'pay'>('match');
  
  // Feedback State
  const [agentFeedback, setAgentFeedback] = useState<string>("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const hasStarted = useRef(false);

  // Initialize with MOCK_JOBS in Demo Mode
  useEffect(() => {
    if (demoMode) {
        setOpportunities(MOCK_JOBS);
    }
  }, [demoMode]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const runAcquisitionAgent = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setLogs([]);
    addLog("Initializing Acquisition Swarm...");
    
    // Simulate Agent Steps
    setTimeout(() => addLog("connecting to gemini-2.5-flash..."), 500);
    setTimeout(() => addLog("searching target providers: MTurk, Appen, Clickworker..."), 1200);
    
    try {
        let results = [];
        if (demoMode) {
             // In demo mode, simulate "finding" the mock jobs one by one
             addLog("DEMO MODE: Simulating discovery...");
             await new Promise(r => setTimeout(r, 1000));
             results = MOCK_JOBS;
        } else {
             results = await searchForJobs([], agentFeedback);
        }
        
        if (results.length > 0) {
            setOpportunities(results);
            addLog(`SUCCESS: Found ${results.length} active opportunities.`);
            notify('success', 'Acquisition Complete', `Swarm identified ${results.length} potential jobs.`);
        } else {
            addLog("WARNING: No matching jobs found via API. Try different keywords.");
            notify('warning', 'No Results', 'Gemini returned 0 jobs. Check API key or search terms.');
        }
    } catch (e) {
        addLog(`ERROR: Agent failed - ${e}`);
        notify('error', 'Agent Failure', 'Acquisition agent encountered an error.');
    }

    setIsRunning(false);
  };

  // Helper to parse pay for sorting
  const parsePay = (payRate: string): number => {
    // Remove '$' and spaces, find the first number
    const match = payRate.match(/[\d.]+/);
    if (!match) return 0;
    
    let val = parseFloat(match[0]);
    const lowerRate = payRate.toLowerCase();
    
    // Normalize to rough hourly equivalent for sorting
    if (lowerRate.includes('/min') || lowerRate.includes('per min')) {
        val *= 60; // Convert minute rate to hourly
    } else if (lowerRate.includes('/task') || lowerRate.includes('per task')) {
        // Keep as is - usually low, so it floats to bottom
    }
    return val;
  };

  const sortedOpportunities = useMemo(() => {
    return [...opportunities].sort((a, b) => {
      if (sortBy === 'match') {
        return b.matchScore - a.matchScore;
      } else {
        return parsePay(b.payRate) - parsePay(a.payRate);
      }
    });
  }, [opportunities, sortBy]);

  const getSourceStyles = (source: string) => {
      const s = source.toLowerCase();
      if (s.includes('amazon') || s.includes('mturk')) return 'border-orange-400 bg-orange-50';
      if (s.includes('appen')) return 'border-red-400 bg-red-50';
      if (s.includes('clickworker')) return 'border-blue-400 bg-blue-50';
      if (s.includes('scale')) return 'border-purple-400 bg-purple-50';
      if (s.includes('remotasks')) return 'border-emerald-400 bg-emerald-50';
      return 'border-gray-200 bg-white'; // Default
  }

  const getSourceBadge = (source: string) => {
      const isPriority = PRIORITY_PROVIDERS.some(p => source.includes(p) || p.includes(source));
      if (isPriority) {
          return <span className="bg-yellow-100 text-yellow-800 text-[10px] font-bold px-1.5 py-0.5 rounded border border-yellow-200 flex items-center gap-1">
             ★ Priority Partner
          </span>
      }
      return <span className="bg-gray-100 text-gray-600 text-[10px] px-1.5 py-0.5 rounded">{source}</span>
  }

  const getTierBadge = (tier?: string) => {
      if (tier === 'Tier 1') return <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded border border-emerald-200 shadow-sm flex items-center gap-1">🚀 Tier 1: Auto-Pilot</span>;
      if (tier === 'Tier 2') return <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded border border-blue-200 shadow-sm flex items-center gap-1">⚖️ Tier 2: Assisted</span>;
      return <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded border border-gray-200">Tier 3: Manual</span>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Command Center</h1>
          <p className="text-gray-500 mt-1">Manage autonomous acquisition agents and job streams.</p>
        </div>
        <div className="flex gap-3">
             <button 
            onClick={() => setShowBriefing(!showBriefing)}
            className="text-indigo-600 font-medium text-sm px-4 py-2 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            {showBriefing ? 'Hide Intelligence' : 'Show Intelligence'}
          </button>
          <div className={`flex items-center border rounded-lg px-3 py-2 shadow-sm transition-colors ${!demoMode ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-gray-300'}`}>
             <label className="text-sm text-gray-700 mr-2 font-medium">Mode:</label>
             <select 
               value={demoMode ? 'demo' : 'live'} 
               onChange={(e) => setDemoMode(e.target.value === 'demo')}
               className={`bg-transparent text-sm focus:outline-none font-bold ${!demoMode ? 'text-indigo-700' : 'text-gray-600'}`}
             >
                <option value="demo">Simulation (Demo Data)</option>
                <option value="live">Live Agent (Gemini Search)</option>
             </select>
          </div>
        </div>
      </div>

      {showBriefing && <MissionBriefing />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Left Col: Agent Controls & Feedback */}
        <div className="lg:col-span-1 flex flex-col gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col flex-1 relative overflow-hidden">
                {/* Live Indicator Overlay */}
                {!demoMode && isRunning && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-[loading_2s_infinite]"></div>
                )}
                
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${!demoMode && isRunning ? 'bg-indigo-600 animate-ping' : 'bg-green-500'}`}></span>
                    Acquisition Swarm
                    {!demoMode && <span className="ml-auto text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold border border-indigo-200">LIVE CONNECTION</span>}
                </h2>
                
                <div className="flex-1 bg-gray-900 rounded-lg p-4 font-mono text-xs text-green-400 overflow-y-auto mb-4 custom-scrollbar" ref={scrollRef}>
                    {logs.length === 0 && <span className="text-gray-500 opacity-50">Agent idle. Ready to deploy.</span>}
                    {logs.map((log, i) => <div key={i} className="mb-1">{log}</div>)}
                    {isRunning && <div className="animate-pulse">_</div>}
                </div>

                <div className="mb-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block flex items-center justify-between">
                        <span>Refine Search Strategy</span>
                        <span className="text-[10px] text-gray-400 normal-case font-normal">(Positives & Negatives)</span>
                    </label>
                    <textarea 
                        className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none h-24"
                        placeholder="e.g. 'Focus on high-paying coding tasks' OR 'Avoid content moderation' OR 'No micro-tasks below $1'"
                        value={agentFeedback}
                        onChange={(e) => setAgentFeedback(e.target.value)}
                    />
                </div>

                <button 
                    onClick={runAcquisitionAgent}
                    disabled={isRunning}
                    className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] ${
                        isRunning ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500'
                    }`}
                >
                    {isRunning ? 'Swarm Deployed...' : '🚀 Deploy Agent Swarm'}
                </button>
            </div>
        </div>

        {/* Right Col: Opportunity Stream */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h2 className="font-bold text-gray-800">Identified Opportunities ({opportunities.length})</h2>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">Sort by:</span>
                    <select 
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'match' | 'pay')}
                        className="text-xs border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:border-indigo-500"
                    >
                        <option value="match">Match Score</option>
                        <option value="pay">Pay Rate (High → Low)</option>
                    </select>
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {sortedOpportunities.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                        <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        <p>No opportunities visible.</p>
                        <p className="text-sm">Deploy the swarm to find work.</p>
                    </div>
                ) : (
                    sortedOpportunities.map(job => (
                        <div key={job.id} className={`group border-l-4 rounded-r-lg border-y border-r p-4 hover:shadow-md transition-all relative ${getSourceStyles(job.source)}`}>
                            {/* Tier Badge Top Right */}
                            <div className="absolute top-4 right-4 flex flex-col items-end gap-1">
                                {getTierBadge(job.tier)}
                            </div>

                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-indigo-900 text-lg">{job.title}</h3>
                                        {getSourceBadge(job.source)}
                                    </div>
                                    <div className="text-sm text-gray-600 font-medium flex items-center gap-2">
                                        <span className="flex items-center gap-1">
                                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                            {job.source}
                                        </span>
                                        <span className="text-gray-300">|</span>
                                        <span className="text-green-700 font-bold bg-green-100 px-2 py-0.5 rounded border border-green-200">{job.payRate}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex gap-2 mb-4 mt-3">
                                {job.skills?.slice(0,3).map(skill => (
                                    <span key={skill} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded border border-gray-200">
                                        {skill}
                                    </span>
                                ))}
                                {job.skills && job.skills.length > 3 && <span className="text-xs text-gray-400 px-1 py-1">+{job.skills.length - 3}</span>}
                            </div>

                            <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-1">
                                <span className={`text-xs font-bold ${job.matchScore > 90 ? 'text-green-600' : 'text-orange-500'}`}>
                                    {job.matchScore}% Match
                                </span>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => window.open(job.url, '_blank')}
                                        className="text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md font-medium transition-colors"
                                    >
                                        Inspect
                                    </button>
                                    <button className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-md font-medium shadow-sm transition-colors flex items-center gap-1">
                                        Apply via Agent
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default CommandCenter;
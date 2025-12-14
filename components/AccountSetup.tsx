import React, { useState, useRef, useEffect } from 'react';
import { Notification } from '../types';
import { getProviderSignupRequirements } from '../services/geminiService';

interface AccountSetupProps {
  notify: (type: Notification['type'], title: string, message: string) => void;
}

interface Platform {
    id: string;
    name: string;
    status: 'unregistered' | 'queued' | 'processing' | 'registered' | 'failed';
    tier: 'Tier 1' | 'Tier 2';
    logoColor: string;
}

const INITIAL_PLATFORMS: Platform[] = [
    { id: 'mturk', name: 'Amazon Mechanical Turk', status: 'unregistered', tier: 'Tier 1', logoColor: 'bg-orange-500' },
    { id: 'appen', name: 'Appen', status: 'unregistered', tier: 'Tier 2', logoColor: 'bg-red-600' },
    { id: 'clickworker', name: 'Clickworker', status: 'unregistered', tier: 'Tier 1', logoColor: 'bg-blue-600' },
    { id: 'scale', name: 'Scale AI', status: 'unregistered', tier: 'Tier 1', logoColor: 'bg-purple-600' },
    { id: 'remotasks', name: 'Remotasks', status: 'unregistered', tier: 'Tier 2', logoColor: 'bg-emerald-500' },
];

const AccountSetup: React.FC<AccountSetupProps> = ({ notify }) => {
    const [platforms, setPlatforms] = useState<Platform[]>(INITIAL_PLATFORMS);
    const [profile, setProfile] = useState({
        fullName: 'Alex Rivera',
        email: 'alex.rivera@example.com',
        phone: '+1 555-0102',
        country: 'United States',
        paymentMethod: 'PayPal: alex@example.com'
    });
    
    const [logs, setLogs] = useState<string[]>([]);
    const logContainerRef = useRef<HTMLDivElement>(null);
    const [isSwarmRunning, setIsSwarmRunning] = useState(false);

    useEffect(() => {
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    }, [logs]);

    const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

    const runSignupAgent = async (platformId: string) => {
        const platform = platforms.find(p => p.id === platformId);
        if (!platform) return;

        setPlatforms(prev => prev.map(p => p.id === platformId ? { ...p, status: 'processing' } : p));
        addLog(`🚀 AGENT: Initializing registration protocol for ${platform.name}...`);
        
        try {
            // 1. Get Strategy from Gemini
            addLog(`🤖 AGENT: Querying knowledge base for ${platform.name} requirements...`);
            const strategy = await getProviderSignupRequirements(platform.name);
            
            addLog(`📋 PLAN: Target URL identified: ${strategy.url}`);
            addLog(`📋 PLAN: Required Docs: ${strategy.documents.join(', ')}`);
            
            // 2. Simulate Browser Actions
            await new Promise(r => setTimeout(r, 1500));
            addLog(`🌐 BROWSER: Navigating to ${strategy.url}...`);
            
            for (const step of strategy.steps) {
                await new Promise(r => setTimeout(r, 1200));
                addLog(`✍️ ACTION: Executing step: ${step}...`);
                // Simulate typing profile data
                if (step.toLowerCase().includes('form') || step.toLowerCase().includes('register')) {
                    addLog(`⌨️ INPUT: Filling Name: "${profile.fullName}"`);
                    addLog(`⌨️ INPUT: Filling Email: "${profile.email}"`);
                }
            }

            // 3. Complete
            await new Promise(r => setTimeout(r, 1000));
            addLog(`✅ SUCCESS: Registration submitted for ${platform.name}. Check email for verification.`);
            setPlatforms(prev => prev.map(p => p.id === platformId ? { ...p, status: 'registered' } : p));
            notify('success', 'Registration Submitted', `Agent successfully applied to ${platform.name}`);

        } catch (error) {
            addLog(`❌ ERROR: Failed to register for ${platform.name}: ${error}`);
            setPlatforms(prev => prev.map(p => p.id === platformId ? { ...p, status: 'failed' } : p));
        }
    };

    const runMassSignup = async () => {
        if (isSwarmRunning) return;
        setIsSwarmRunning(true);
        addLog("⚡ SWARM: Initiating mass registration sequence...");
        
        // Filter unregistered
        const targets = platforms.filter(p => p.status === 'unregistered');
        
        for (const target of targets) {
            await runSignupAgent(target.id);
            await new Promise(r => setTimeout(r, 1000)); // Buffer between agents
        }
        
        setIsSwarmRunning(false);
        addLog("⚡ SWARM: Sequence complete.");
        notify('info', 'Swarm Complete', 'All registration agents have finished their tasks.');
    };

    const getStatusBadge = (status: Platform['status']) => {
        switch(status) {
            case 'registered': return <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded border border-green-200">Registered</span>;
            case 'processing': return <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded border border-blue-200 animate-pulse">Agent Working...</span>;
            case 'failed': return <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded border border-red-200">Failed</span>;
            case 'queued': return <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded">Queued</span>;
            default: return <span className="bg-slate-100 text-slate-500 text-xs font-medium px-2 py-1 rounded">Not Connected</span>;
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Setup & Onboarding</h1>
            <p className="text-gray-500 mb-8">Configure your worker profile and deploy autonomous agents to sign up for labeling platforms.</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Column: Profile & Platforms */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Worker Profile */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-gray-800">1. Worker Identity</h2>
                            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-medium">Used by Agents</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Full Name</label>
                                <input 
                                    type="text" 
                                    value={profile.fullName}
                                    onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Email Address</label>
                                <input 
                                    type="email" 
                                    value={profile.email}
                                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Phone (SMS Verify)</label>
                                <input 
                                    type="text" 
                                    value={profile.phone}
                                    onChange={(e) => setProfile({...profile, phone: e.target.value})}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Payment Method (PayPal/Payoneer)</label>
                                <input 
                                    type="text" 
                                    value={profile.paymentMethod}
                                    onChange={(e) => setProfile({...profile, paymentMethod: e.target.value})}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Platforms List */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-gray-800">2. Platform Registration</h2>
                            <button 
                                onClick={runMassSignup}
                                disabled={isSwarmRunning}
                                className={`text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition-all ${isSwarmRunning ? 'bg-gray-300 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-md'}`}
                            >
                                {isSwarmRunning ? 'Swarm Running...' : '⚡ Auto-Register All'}
                            </button>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {platforms.map(p => (
                                <div key={p.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-lg ${p.logoColor} flex items-center justify-center text-white font-bold text-lg shadow-sm`}>
                                            {p.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-gray-900">{p.name}</h3>
                                                {p.tier === 'Tier 1' && <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded border border-emerald-200">Tier 1</span>}
                                            </div>
                                            <p className="text-xs text-gray-500">{p.status === 'registered' ? 'Ready for work' : 'Account required to accept tasks'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {getStatusBadge(p.status)}
                                        {p.status === 'unregistered' || p.status === 'failed' ? (
                                            <button 
                                                onClick={() => runSignupAgent(p.id)}
                                                disabled={isSwarmRunning}
                                                className="text-xs bg-white border border-gray-300 hover:bg-indigo-50 hover:border-indigo-300 text-gray-700 font-medium px-3 py-1.5 rounded-md transition-all"
                                            >
                                                Deploy Agent
                                            </button>
                                        ) : (
                                            <button className="text-xs text-gray-400 cursor-not-allowed px-3">
                                                Done
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Agent Terminal */}
                <div className="lg:col-span-1">
                    <div className="bg-gray-900 rounded-xl shadow-lg border border-gray-800 overflow-hidden h-full flex flex-col min-h-[500px]">
                        <div className="bg-gray-800 px-4 py-3 border-b border-gray-700 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            </div>
                            <span className="font-mono text-xs text-gray-400">agent-swarm-v1.0.exe</span>
                        </div>
                        <div className="flex-1 p-4 font-mono text-xs overflow-y-auto" ref={logContainerRef}>
                            {logs.length === 0 && (
                                <div className="text-gray-600 italic">
                                    System Ready.<br/>
                                    Waiting for target assignment...
                                </div>
                            )}
                            {logs.map((log, i) => {
                                // Color coding for logs
                                let color = 'text-gray-300';
                                if (log.includes('ERROR')) color = 'text-red-400';
                                if (log.includes('SUCCESS')) color = 'text-green-400';
                                if (log.includes('PLAN')) color = 'text-yellow-300';
                                if (log.includes('BROWSER')) color = 'text-blue-300';
                                
                                return <div key={i} className={`mb-1.5 ${color} break-words`}>{log}</div>
                            })}
                            {(isSwarmRunning || platforms.some(p => p.status === 'processing')) && (
                                <div className="animate-pulse text-indigo-400 mt-2">_</div>
                            )}
                        </div>
                        <div className="bg-gray-800 px-4 py-2 border-t border-gray-700">
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <span className={`w-2 h-2 rounded-full ${isSwarmRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></span>
                                {isSwarmRunning ? 'Agents Active' : 'Agents Idle'}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AccountSetup;
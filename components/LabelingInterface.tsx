import React, { useState, useEffect } from 'react';
import { LabelingTask, TaskStatus, Notification } from '../types';
import { preLabelText, preLabelImage } from '../services/geminiService';

interface LabelingInterfaceProps {
  tasks: LabelingTask[];
  onUpdateTask: (task: LabelingTask) => void;
  notify: (type: Notification['type'], title: string, message: string) => void;
}

const ALL_LABELS = ["Positive", "Negative", "Neutral", "Spam", "Cat", "Dog", "Retail"];

const LabelingInterface: React.FC<LabelingInterfaceProps> = ({ tasks, onUpdateTask, notify }) => {
  // Filter for tasks that need review
  const activeTask = tasks.find(t => t.status === TaskStatus.PRE_LABELED || t.status === TaskStatus.PENDING);
  const [processing, setProcessing] = useState(false);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if input/textarea is focused (future proofing)
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      
      if (!activeTask || processing) return;

      if (activeTask.status === TaskStatus.PENDING) {
        // ENTER to Run Agent
        if (e.key === 'Enter') {
          e.preventDefault();
          runPreLabelAgent();
        }
      } else if (activeTask.status === TaskStatus.PRE_LABELED) {
        // ENTER to Approve
        if (e.key === 'Enter') {
          e.preventDefault();
          handleApprove(activeTask);
        }
        
        // Number keys (1-9) to select correction
        const alternatives = ALL_LABELS.filter(l => l !== activeTask.suggestedLabel);
        const index = parseInt(e.key) - 1;
        if (!isNaN(index) && index >= 0 && index < alternatives.length) {
            e.preventDefault();
            handleReject(activeTask, alternatives[index]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTask, processing]);

  const handleApprove = (task: LabelingTask) => {
    onUpdateTask({
      ...task,
      status: TaskStatus.COMPLETED,
      finalLabel: task.suggestedLabel,
      history: [...task.history, `Approved by Human at ${new Date().toISOString()}`]
    });
    notify('success', 'Task Approved', `Task ${task.id.slice(0,6)} confirmed as ${task.suggestedLabel}.`);
  };

  const handleReject = (task: LabelingTask, correctLabel: string) => {
    onUpdateTask({
      ...task,
      status: TaskStatus.COMPLETED,
      finalLabel: correctLabel,
      history: [...task.history, `Correction by Human: ${correctLabel} at ${new Date().toISOString()}`]
    });
    notify('info', 'Task Corrected', `Human overruled agent on ${task.id.slice(0,6)}.`);
  };

  const runPreLabelAgent = async () => {
    if (!activeTask) return;
    setProcessing(true);
    
    try {
      let result;
      if (activeTask.type === 'image') {
        // Extract base64 from data URL if present, or assume raw base64 (simplified)
        // Note: In production, better base64 handling is needed.
        const base64 = activeTask.data.includes('base64,') ? activeTask.data.split('base64,')[1] : activeTask.data;
        result = await preLabelImage(base64, ALL_LABELS);
      } else {
        result = await preLabelText(activeTask.data, ALL_LABELS);
      }

      onUpdateTask({
        ...activeTask,
        status: TaskStatus.PRE_LABELED,
        suggestedLabel: result.label,
        confidence: result.confidence,
        history: [...activeTask.history, `Agent Pre-label: ${result.label} (${(result.confidence * 100).toFixed(0)}%) - ${result.reasoning}`]
      });
      notify('info', 'Agent Pre-Label Complete', 'Review the suggestion and approve or correct.');

    } catch (e) {
      notify('error', 'Agent Failed', 'Could not label task.');
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  if (!activeTask) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-white rounded-lg shadow-sm border border-gray-200">
        <svg className="w-12 h-12 text-green-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-lg font-medium text-gray-900">Queue Empty</h3>
        <p className="text-gray-500">All tasks have been processed successfully.</p>
        <button className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium text-sm">
            Refresh Queue
        </button>
      </div>
    );
  }

  const alternatives = ALL_LABELS.filter(l => l !== activeTask.suggestedLabel);

  return (
    <div className="max-w-3xl mx-auto">
        {/* Hotkey Hint Bar */}
        <div className="flex justify-center gap-6 mb-4 text-xs text-gray-400 font-mono">
            <span className="flex items-center gap-1"><kbd className="bg-gray-200 px-1 rounded text-gray-600">Enter</kbd> Primary Action</span>
            <span className="flex items-center gap-1"><kbd className="bg-gray-200 px-1 rounded text-gray-600">1-9</kbd> Select Option</span>
        </div>

      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-200">
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Task #{activeTask.id.slice(0, 8)}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                activeTask.status === TaskStatus.PRE_LABELED ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {activeTask.status}
              </span>
              <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">{activeTask.type}</span>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            Queue: {tasks.filter(t => t.status !== TaskStatus.COMPLETED).length} remaining
          </div>
        </div>

        {/* Content Area */}
        <div className="p-8">
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-8 flex justify-center">
            {activeTask.type === 'image' ? (
              <img 
                src={activeTask.data} 
                alt="Task Content" 
                className="max-h-96 w-auto rounded-lg shadow-sm border border-gray-200"
                onError={(e) => (e.currentTarget.src = 'https://placehold.co/600x400?text=Image+Load+Error')}
              />
            ) : (
              <div className="font-mono text-sm text-gray-800 whitespace-pre-wrap w-full">
                {activeTask.data}
              </div>
            )}
          </div>

          {/* AI Suggestion Section */}
          {activeTask.status === TaskStatus.PRE_LABELED && (
            <div className="mb-8 bg-indigo-50 border border-indigo-100 rounded-lg p-4 animate-[fadeIn_0.2s_ease-out]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold tracking-wide uppercase text-indigo-600">AI Suggestion</span>
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  (activeTask.confidence || 0) > 0.8 ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                }`}>
                  Confidence: {((activeTask.confidence || 0) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="text-2xl font-bold text-indigo-900 mb-2">{activeTask.suggestedLabel}</div>
              <p className="text-sm text-indigo-700 italic opacity-80">
                 Reasoning: Based on {activeTask.type === 'image' ? 'visual' : 'semantic'} analysis.
              </p>
            </div>
          )}

          {/* Action Area */}
          <div className="flex gap-4 justify-center">
            {activeTask.status === TaskStatus.PENDING ? (
               <button
               onClick={runPreLabelAgent}
               disabled={processing}
               className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg shadow transition-all flex items-center justify-center gap-2 relative group"
             >
               {processing ? (
                 <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Running Agents...
                 </>
               ) : (
                 <>
                   <span className="absolute left-4 bg-indigo-500 text-indigo-100 text-xs px-1.5 rounded bg-opacity-50">↵</span>
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                   Run Pre-Label Agent
                 </>
               )}
             </button>
            ) : (
              <>
                <button
                  onClick={() => handleApprove(activeTask)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg shadow transition-colors flex items-center justify-center gap-2 relative"
                  title="Press Enter"
                >
                  <span className="absolute top-2 left-2 bg-green-800 bg-opacity-40 text-green-100 text-[10px] px-1.5 py-0.5 rounded">↵</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  Approve ({activeTask.suggestedLabel})
                </button>
                
                <div className="flex-1 flex gap-2 overflow-x-auto">
                  {alternatives.map((label, idx) => (
                     <button
                     key={label}
                     onClick={() => handleReject(activeTask, label)}
                     className="flex-1 min-w-[80px] bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-2 rounded-lg transition-colors text-sm relative whitespace-nowrap"
                     title={`Press ${idx + 1}`}
                   >
                     <span className="absolute top-1 left-1 text-gray-400 text-[10px] font-mono">{idx + 1}</span>
                     {label}
                   </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LabelingInterface;
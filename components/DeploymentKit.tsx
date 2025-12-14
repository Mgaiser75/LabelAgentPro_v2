import React from 'react';
import { dockerComposeTemplate, backendMainTemplate, langGraphAgentTemplate, browserAgentTemplate, autoApplyAgentTemplate, langGraphApplyAgentTemplate } from '../utils/deploymentTemplates';

const CodeBlock = ({ title, code, language }: { title: string, code: string, language: string }) => (
  <div className="mb-8 border border-gray-200 rounded-lg overflow-hidden shadow-sm bg-white">
    <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
      <h3 className="font-semibold text-gray-700 font-mono text-sm">{title}</h3>
      <button 
        onClick={() => navigator.clipboard.writeText(code)}
        className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded hover:bg-indigo-200 transition-colors"
      >
        Copy
      </button>
    </div>
    <div className="p-4 bg-gray-900 overflow-x-auto">
      <pre className="text-gray-100 font-mono text-sm whitespace-pre">{code}</pre>
    </div>
  </div>
);

const DeploymentKit: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Deployment Kit</h1>
        <p className="text-gray-600 mt-2">
          Deploy your Agency OS to production. These configurations integrate FastAPI, PostgreSQL, LangGraph, and Label Studio.
        </p>
      </div>

      <div className="space-y-12">
        <section>
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-l-4 border-indigo-500 pl-3">1. Core Infrastructure</h2>
            <CodeBlock title="docker-compose.yml" code={dockerComposeTemplate} language="yaml" />
            <CodeBlock title="backend/main.py (FastAPI)" code={backendMainTemplate} language="python" />
            <CodeBlock title="backend/worker.py (LangGraph Labeling Workflow)" code={langGraphAgentTemplate} language="python" />
        </section>

        <section>
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-l-4 border-green-500 pl-3">2. Acquisition Swarm (Browser Agents)</h2>
            <p className="text-sm text-gray-600 mb-4">Run these Python scripts to autonomously scout for jobs and apply to them.</p>
            <CodeBlock title="backend/acquisition_agent.py (Scout)" code={browserAgentTemplate} language="python" />
            <CodeBlock title="backend/apply_agent.py (Auto-Applier)" code={autoApplyAgentTemplate} language="python" />
            <CodeBlock title="backend/langgraph_apply.py (HITL Smart Applier)" code={langGraphApplyAgentTemplate} language="python" />
        </section>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mt-8">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Deployment Instructions</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ol className="list-decimal pl-5 space-y-1">
                <li>Create a folder on your server (AWS EC2 / DigitalOcean Droplet).</li>
                <li>Save the files above into that folder.</li>
                <li>Set your <code className="bg-blue-100 px-1 rounded">GEMINI_API_KEY</code> in a .env file.</li>
                <li>Run <code className="bg-blue-100 px-1 rounded">docker-compose up -d</code>.</li>
                <li>Access Label Studio at port 8080 and the API at port 8000.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeploymentKit;
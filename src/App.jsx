
import React, { useState, useCallback } from 'react';
import { Upload, FileCode, Check, AlertCircle } from 'lucide-react';
import './App.css';
import { parseJFLAP } from './utils/jflapParser';
import GraphViewer from './components/GraphViewer';
import SimulatorPanel from './components/SimulatorPanel';

function App() {
  const [graphData, setGraphData] = useState(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState(null);
  const [activeTrace, setActiveTrace] = useState(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.jff')) {
      setError("Please upload a valid .jff file.");
      return;
    }

    setFileName(file.name);
    setError(null);
    setGraphData(null); // Reset

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const parsed = parseJFLAP(content);
        setGraphData(parsed);
      } catch (err) {
        setError("Failed to parse JFLAP file. " + err.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col h-screen text-slate-100 bg-[#0b1121]">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center px-6 justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <FileCode className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            JFLAP Web Simulator
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <input
              type="file"
              accept=".jff"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <button className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 py-1.5 px-4 rounded-full border border-slate-600 transition-all text-sm font-medium">
              <Upload className="w-4 h-4" />
              {fileName || "Open .jff File"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar: Controls */}
        <aside className="w-96 bg-slate-900/40 backdrop-blur border-r border-slate-800 flex flex-col p-4 overflow-y-auto">
          {error ? (
            <div className="p-4 bg-red-900/50 border border-red-500/50 rounded-lg text-red-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm">Error Loading File</h3>
                <p className="text-sm opacity-80 mt-1">{error}</p>
              </div>
            </div>
          ) : !graphData ? (
            <div className="text-center p-8 border-2 border-dashed border-slate-700 rounded-xl text-slate-500 flex flex-col items-center gap-4 mt-10">
              <Upload className="w-12 h-12 opacity-50" />
              <p>Upload a .jff file to begin simulation.</p>
              <p className="text-xs text-slate-600">Supports FA / DFA / NFA</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-900/50 to-blue-900/50 p-4 rounded-xl border border-indigo-500/20 shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-lg font-bold text-white mb-1">{fileName}</h2>
                    <p className="text-xs text-blue-200/70 font-mono">
                      Type: {graphData.meta.type.toUpperCase()} <br />
                      States: {graphData.states.length} | Transitions: {graphData.transitions.length}
                    </p>
                  </div>
                  <div className="bg-indigo-500/20 p-2 rounded-lg">
                    <Check className="w-5 h-5 text-indigo-400" />
                  </div>
                </div>
              </div>

              <SimulatorPanel
                graph={graphData}
                onStep={(trace) => setActiveTrace(trace)}
              />

              <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 text-xs text-slate-400 space-y-2">
                <h3 className="uppercase font-bold tracking-wider text-slate-500">Instructions</h3>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Use the visualization to trace paths.</li>
                  <li>Enter strings to test acceptance.</li>
                  <li>Green nodes = Accepted/Final states.</li>
                  <li>Blue nodes = Start states.</li>
                </ul>
              </div>
            </div>
          )}
        </aside>

        {/* Viewport: Graph */}
        <section className="flex-1 bg-slate-950 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
          <div className="absolute inset-0">
            <GraphViewer
              graph={graphData}
              activeStateIds={activeTrace ? activeTrace.map(t => t.state?.id).filter(Boolean) : []}
            />
          </div>

          {!graphData && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center space-y-3 opacity-30">
                <div className="w-24 h-24 rounded-full border-4 border-slate-600 mx-auto flex items-center justify-center">
                  <div className="w-3 h-3 bg-slate-600 rounded-full" />
                </div>
                <p className="text-2xl font-light text-slate-500">Visualization Area</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;

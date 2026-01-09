
import React, { useState } from 'react';
import { simulateAutomaton } from '../utils/jflapParser';
import { Save, Play, Shuffle, FileText, CheckCircle, XCircle } from 'lucide-react';

export default function SimulatorPanel({ graph, onStep }) {
    const [input, setInput] = useState("");
    const [result, setResult] = useState(null);
    const [batchResults, setBatchResults] = useState([]);

    const runSingle = () => {
        if (!graph) return;
        const res = simulateAutomaton(graph, input);
        setResult(res);
        // onStep(res.trace); // Animate? Maybe later.
    };

    const generateRandomTest = () => {
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#";
        const len = Math.floor(Math.random() * 10) + 4; // 4 to 14
        let str = "";
        for (let i = 0; i < len; i++) str += chars.charAt(Math.floor(Math.random() * chars.length));
        setInput(str);
    };

    const runBatch = () => {
        if (!graph) return;
        const tests = [];
        // Generate 20 random strings
        for (let i = 0; i < 20; i++) {
            const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@.";
            const len = Math.floor(Math.random() * 12) + 1;
            let str = "";
            for (let j = 0; j < len; j++) str += chars.charAt(Math.floor(Math.random() * chars.length));

            const res = simulateAutomaton(graph, str);
            tests.push({ input: str, accepted: res.accepted });
        }
        setBatchResults(tests);
    };

    // Specific generator for the Password requirement mentioned by user (to verify the loaded FA works)
    const runSmartPasswordTest = () => {
        if (!graph) return;
        const tests = [];

        // 1. Valid Password (8 chars, Upper, Digit)
        tests.push("Password123");
        // 2. Too short
        tests.push("Pass1");
        // 3. No Digit
        tests.push("PasswordTwo");
        // 4. No Upper
        tests.push("password123");
        // 5. Valid Complex
        tests.push("Valid1Pass");

        const results = tests.map(str => ({
            input: str,
            accepted: simulateAutomaton(graph, str).accepted
        }));
        setBatchResults(results);
    };

    const saveToTxt = () => {
        const lines = batchResults.map(r => `Input: "${r.input}" | Result: ${r.accepted ? 'ACCEPTED' : 'REJECTED'}`);
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'simulation_results.txt';
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700 space-y-6">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Play className="w-5 h-5 text-blue-400" />
                Simulation Control
            </h2>

            {/* Single Run */}
            <div className="space-y-2">
                <label className="text-sm text-slate-400">Test Input String</label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500 transition-colors"
                        placeholder="Enter string..."
                    />
                    <button onClick={generateRandomTest} className="p-2 bg-slate-700 rounded hover:bg-slate-600 text-slate-300" title="Random String">
                        <Shuffle className="w-5 h-5" />
                    </button>
                </div>

                <button
                    onClick={runSingle}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 rounded transition-all shadow-lg shadow-blue-900/50"
                >
                    Run Test
                </button>

                {result && (
                    <div className={`mt-2 p-3 rounded flex items-center gap-3 ${result.accepted ? 'bg-green-900/30 border border-green-500/50 text-green-200' : 'bg-red-900/30 border border-red-500/50 text-red-200'}`}>
                        {result.accepted ? <CheckCircle /> : <XCircle />}
                        <span className="font-mono font-bold">{result.accepted ? 'ACCEPTED' : 'REJECTED'}</span>
                    </div>
                )}
            </div>

            <div className="h-px bg-slate-700 my-4" />

            {/* Batch / Generator */}
            <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">Batch Testing</h3>
                <div className="grid grid-cols-2 gap-2 mb-4">
                    <button onClick={runBatch} className="bg-slate-700 hover:bg-slate-600 text-sm py-2 px-3 rounded text-slate-200 transition-colors">
                        Random Batch (20)
                    </button>
                    <button onClick={runSmartPasswordTest} className="bg-slate-700 hover:bg-slate-600 text-sm py-2 px-3 rounded text-slate-200 transition-colors">
                        Password Scenarios
                    </button>
                </div>

                {batchResults.length > 0 && (
                    <div className="bg-slate-900 rounded border border-slate-700 text-sm max-h-48 overflow-y-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-800 sticky top-0">
                                <tr>
                                    <th className="p-2 text-slate-400 font-normal">Input</th>
                                    <th className="p-2 text-slate-400 font-normal">Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                {batchResults.map((r, i) => (
                                    <tr key={i} className="border-t border-slate-800 hover:bg-slate-800/50">
                                        <td className="p-2 font-mono text-slate-300 truncate max-w-[120px]" title={r.input}>{r.input}</td>
                                        <td className="p-2">
                                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${r.accepted ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                {r.accepted ? 'PASS' : 'FAIL'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {batchResults.length > 0 && (
                    <button onClick={saveToTxt} className="mt-3 w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded transition-all">
                        <Save className="w-4 h-4" /> Save Report (.txt)
                    </button>
                )}
            </div>
        </div>
    );
}

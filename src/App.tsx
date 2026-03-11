/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lightbulb, 
  Target, 
  AlertTriangle, 
  TrendingUp, 
  ArrowRight, 
  CheckCircle2, 
  ShieldAlert,
  Zap,
  LayoutDashboard,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { evaluateBusinessIdea, BusinessEvaluation } from './services/geminiService';

export default function App() {
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState<BusinessEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const result = await evaluateBusinessIdea(idea);
      setEvaluation(result);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze the idea. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setIdea('');
    setEvaluation(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#fffcf9] text-slate-800 font-sans selection:bg-pink-100">
      {/* Header */}
      <header className="border-b border-orange-50 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#d4e4ff] rounded-lg flex items-center justify-center text-[#5a8dee]">
              <LayoutDashboard size={18} />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-700">IdeaForge</h1>
          </div>
          <button 
            onClick={reset}
            className="text-sm font-medium text-slate-400 hover:text-[#b8c0ff] transition-colors"
          >
            New Evaluation
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {!evaluation ? (
            <motion.div
              key="input-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="text-center mb-10">
                <h2 className="text-4xl font-bold tracking-tight mb-4 text-slate-800">
                  Turn your vision into a <span className="text-[#b8c0ff]">strategy</span>.
                </h2>
                <p className="text-slate-400 text-lg">
                  Submit your business idea or proposal for a comprehensive AI-powered SWOT analysis and risk assessment.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="relative">
                  <textarea
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="Describe your business idea in detail..."
                    className="w-full min-h-[200px] p-6 rounded-3xl border border-orange-50 bg-white shadow-sm focus:ring-4 focus:ring-[#f0f4ff] focus:border-[#d4e4ff] transition-all outline-none text-lg resize-none placeholder:text-slate-300"
                    disabled={loading}
                  />
                  <div className="absolute bottom-4 right-4 text-slate-300 text-sm">
                    {idea.length} characters
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !idea.trim()}
                  className="w-full py-4 bg-[#b8c0ff] hover:bg-[#a5afff] disabled:bg-slate-100 disabled:text-slate-300 text-white rounded-2xl font-semibold text-lg flex items-center justify-center gap-2 shadow-lg shadow-purple-100 transition-all active:scale-[0.98]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Analyzing Proposal...
                    </>
                  ) : (
                    <>
                      Evaluate Idea
                      <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </form>

              {error && (
                <div className="mt-4 p-4 bg-red-50 text-red-400 rounded-2xl text-sm flex items-center gap-2 border border-red-100">
                  <AlertTriangle size={16} />
                  {error}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Summary Header */}
              <div className="bg-white p-8 rounded-[2rem] border border-orange-50 shadow-sm">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-[#f0f4ff] text-[#7a9dff] text-xs font-bold uppercase tracking-wider mb-3">
                      Analysis Complete
                    </span>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">Executive Summary</h2>
                  </div>
                  <div className={`px-4 py-2 rounded-2xl font-bold flex items-center gap-2 ${
                    evaluation.riskAssessment.level === 'Low' ? 'bg-[#e2f3e5] text-[#66bb6a]' :
                    evaluation.riskAssessment.level === 'Medium' ? 'bg-[#fff9c4] text-[#fbc02d]' :
                    'bg-[#fce4ec] text-[#f06292]'
                  }`}>
                    <ShieldAlert size={20} />
                    {evaluation.riskAssessment.level} Risk
                  </div>
                </div>
                <p className="text-slate-500 leading-relaxed text-lg italic">
                  "{evaluation.overallVerdict}"
                </p>
              </div>

              {/* SWOT Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SWOTCard 
                  title="Strengths" 
                  items={evaluation.swot.strengths} 
                  icon={<CheckCircle2 className="text-[#81c784]" />}
                  color="pastel-green"
                />
                <SWOTCard 
                  title="Weaknesses" 
                  items={evaluation.swot.weaknesses} 
                  icon={<AlertTriangle className="text-[#f48fb1]" />}
                  color="pastel-pink"
                />
                <SWOTCard 
                  title="Opportunities" 
                  items={evaluation.swot.opportunities} 
                  icon={<TrendingUp className="text-[#90caf9]" />}
                  color="pastel-blue"
                />
                <SWOTCard 
                  title="Threats" 
                  items={evaluation.swot.threats} 
                  icon={<Target className="text-[#ffcc80]" />}
                  color="pastel-orange"
                />
              </div>

              {/* Risk Assessment & Suggestions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-white p-6 rounded-[1.5rem] border border-orange-50 shadow-sm h-full">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-700">
                      <ShieldAlert className="text-slate-300" size={20} />
                      Risk Mitigation
                    </h3>
                    <p className="text-sm text-slate-400 mb-4 leading-relaxed">{evaluation.riskAssessment.description}</p>
                    <ul className="space-y-3">
                      {evaluation.riskAssessment.mitigationStrategies.map((strategy, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-slate-500">
                          <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#d4e4ff] shrink-0" />
                          {strategy}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-6 rounded-[1.5rem] border border-orange-50 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-700">
                      <Zap className="text-[#b8c0ff]" size={20} />
                      Strategic Suggestions
                    </h3>
                    <div className="space-y-4">
                      {evaluation.strategicSuggestions.map((suggestion, idx) => (
                        <div key={idx} className="group p-5 rounded-2xl border border-slate-50 hover:border-[#f0f4ff] hover:bg-[#fbfcfe] transition-all">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-bold text-slate-700">{suggestion.title}</h4>
                            <ChevronRight size={16} className="text-slate-200 group-hover:text-[#b8c0ff] transition-colors" />
                          </div>
                          <p className="text-sm text-slate-400 leading-relaxed">
                            {suggestion.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center pt-8">
                <button 
                  onClick={reset}
                  className="px-10 py-4 bg-slate-800 text-white rounded-2xl font-medium hover:bg-slate-700 transition-all shadow-xl shadow-slate-100"
                >
                  Analyze Another Idea
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-orange-50 mt-12">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-300 text-sm">
          <p>© 2026 IdeaForge AI. Soft Pastel Edition.</p>
        </div>
      </footer>
    </div>
  );
}

function SWOTCard({ title, items, icon, color }: { title: string, items: string[], icon: React.ReactNode, color: string }) {
  const colorClasses: Record<string, string> = {
    'pastel-green': 'bg-[#f1f9f2] border-[#e2f3e5]',
    'pastel-pink': 'bg-[#fff5f8] border-[#fce4ec]',
    'pastel-blue': 'bg-[#f0f7ff] border-[#e3f2fd]',
    'pastel-orange': 'bg-[#fffbf5] border-[#fff3e0]',
  };

  return (
    <div className={`p-7 rounded-[1.5rem] border ${colorClasses[color]} shadow-sm`}>
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="font-bold text-lg text-slate-700">{title}</h3>
      </div>
      <ul className="space-y-3">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-3 text-sm text-slate-500">
            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-white border border-slate-200 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

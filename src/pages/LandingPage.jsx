import React, { useContext } from 'react';
import { BrainCircuit, ShieldAlert, Sparkles, BookOpen, Clock, HeartHandshake, Compass } from 'lucide-react';
import { AppContext } from '../context/AppContext';

export const LandingPage = ({ setActiveTab }) => {
  const { loadPersona } = useContext(AppContext);

  const startFresh = () => {
    setActiveTab('dashboard');
  };

  const loadAndStart = (persona) => {
    loadPersona(persona);
    setActiveTab('dashboard');
  };

  const features = [
    { title: 'AI Stress Trigger Detection', desc: 'Pinpoint precise triggers like mock test pressure, sleep deficit, procrastination, or parental expectation rather than simple sentiment score tracking.', icon: Sparkles, color: 'text-blue-500 bg-blue-500 bg-opacity-10' },
    { title: 'Burnout Forecasting', desc: 'Analyzes writing style, sentence structure, and logs over 7 days to predict burnout probability before exhaustion sets in.', icon: ShieldAlert, color: 'text-amber-500 bg-amber-500 bg-opacity-10' },
    { title: 'ZenBot Counselor', desc: 'An always-available, compassionate conversational mentor trained in exam pressures (JEE, NEET, UPSC, GATE, CAT).', icon: HeartHandshake, color: 'text-purple-500 bg-purple-500 bg-opacity-10' },
    { title: 'Interactive Breathing Hub', desc: 'Practice box breathing or customized breath training with ambient ocean/forest sounds to reduce test-day anxiety.', icon: Compass, color: 'text-emerald-500 bg-emerald-500 bg-opacity-10' }
  ];

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center px-4 sm:px-8 py-12 overflow-hidden bg-gradient-to-b from-[var(--bg-primary)] to-[var(--bg-secondary)] text-[var(--text-primary)]">
      {/* Background Orbs */}
      <div className="glow-orb glow-blue top-10 left-10"></div>
      <div className="glow-orb glow-purple bottom-10 right-10"></div>

      {/* Hero section */}
      <div className="max-w-4xl text-center flex flex-col items-center gap-6 z-10">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] bg-opacity-10 bg-gray-500 text-xs font-bold text-[var(--accent-primary)] animate-pulse">
          <BrainCircuit className="h-4 w-4" />
          <span>Generative AI-Powered Student Well-being Companion</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
          Slay Exam Burnout with{' '}
          <span className="bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] bg-clip-text text-transparent">
            ZenExam
          </span>
        </h1>

        <p className="text-md sm:text-lg text-[var(--text-secondary)] max-w-2xl">
          Prepare for NEET, JEE, UPSC, and board exams without sacrificing your mental health. 
          Monitor stress trends, predict burnout, and receive daily coping suggestions.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mt-4 w-full justify-center">
          <button
            onClick={startFresh}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[var(--accent-primary)] text-white font-bold text-sm shadow-lg hover:shadow-xl hover:scale-105 hover:bg-blue-600 transition cursor-pointer"
          >
            Get Started (Free)
          </button>
          <a
            href="#demo-personas"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl border border-[var(--border)] bg-opacity-10 bg-gray-500 hover:bg-opacity-20 font-bold text-sm text-[var(--text-primary)] transition text-center"
          >
            Explore Live Demo Profiles
          </a>
        </div>
      </div>

      {/* Grid Features */}
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16 z-10">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <div key={i} className="glass-panel p-6 flex flex-col gap-4">
              <div className={`p-3 rounded-2xl w-fit ${f.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-md font-bold text-[var(--text-primary)]">{f.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Demo personas section */}
      <div id="demo-personas" className="max-w-4xl w-full text-center mt-20 z-10 border-t border-[var(--border)] pt-12">
        <h2 className="text-2xl font-bold">Try High-Fidelity Demo Personas</h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-md mx-auto">
          Skip manual data logging! Load preset mock profiles to test dashboard charts, stress timelines, and AI analysis instantly.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          <button
            onClick={() => loadAndStart('Highly Stressed NEET')}
            className="glass-panel p-5 text-left hover:scale-103 transition flex flex-col gap-2 border-red-500 bg-opacity-5 hover:bg-opacity-10 text-red-500 cursor-pointer"
          >
            <div className="font-bold text-sm">🔥 NEET Burnout Profile</div>
            <div className="text-[10px] text-[var(--text-secondary)] leading-relaxed">
              Analyzes an aspirant facing extreme physics anxiety, sleep deficit (4.5 hrs), and intense family expectations.
            </div>
          </button>

          <button
            onClick={() => loadAndStart('Stressed UPSC')}
            className="glass-panel p-5 text-left hover:scale-103 transition flex flex-col gap-2 border-purple-500 bg-opacity-5 hover:bg-opacity-10 text-purple-500 cursor-pointer"
          >
            <div className="font-bold text-sm">📖 UPSC Stress Profile</div>
            <div className="text-[10px] text-[var(--text-secondary)] leading-relaxed">
              Features a student experiencing exam doubt, social isolation, and comparison stress.
            </div>
          </button>

          <button
            onClick={() => loadAndStart('Recovered Student')}
            className="glass-panel p-5 text-left hover:scale-103 transition flex flex-col gap-2 border-emerald-500 bg-opacity-5 hover:bg-opacity-10 text-emerald-500 cursor-pointer"
          >
            <div className="font-bold text-sm">🧘‍♂️ Balanced GATE Profile</div>
            <div className="text-[10px] text-[var(--text-secondary)] leading-relaxed">
              A student successfully managing pressure via structured meditation, sports, and cognitive reframing.
            </div>
          </button>
        </div>
      </div>

      {/* Safety banner */}
      <div className="max-w-2xl text-center mt-20 text-[10px] text-[var(--text-muted)] leading-normal max-w-xl z-10 border-t border-[var(--border)] pt-6">
        🔒 **Privacy Policy Notice**: ZenExam is a local sandboxed web app. Your logs are kept solely in your browser storage. 
        Your API key is stored only inside your browser. No remote servers track your personal content.
      </div>
    </div>
  );
};

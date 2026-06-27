import React, { useContext, useState } from 'react';
import { ShieldAlert, BrainCircuit, Menu, X, Users, Compass, HelpCircle } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { ThemeToggle } from './ThemeToggle';

export const Navbar = ({ activeTab, setActiveTab }) => {
  const { currentPersona, loadPersona, resetData } = useContext(AppContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'journal', label: 'Daily Journal' },
    { id: 'chat', label: 'ZenBot Assistant' },
    { id: 'mindfulness', label: 'Mindfulness Hub' },
    { id: 'settings', label: 'Profile & Settings' }
  ];

  const handlePersonaSelect = (persona) => {
    loadPersona(persona);
    setDropdownOpen(false);
    setActiveTab('dashboard'); // Redirect to dashboard to see results
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-r-0 border-l-0 border-t-0 rounded-none bg-opacity-70 px-4 sm:px-8 py-3.5 flex items-center justify-between">
      {/* Brand logo */}
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('landing')}>
        <BrainCircuit className="h-7 w-7 text-[var(--accent-primary)] animate-pulse" />
        <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] bg-clip-text text-transparent">
          ZenExam
        </span>
      </div>

      {/* Nav items - Desktop */}
      <nav className="hidden lg:flex items-center gap-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[var(--accent-primary)] text-white shadow-md'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-gray-500 hover:bg-opacity-10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Action panel (Persona Selector + ThemeToggle + Mobile Trigger) */}
      <div className="flex items-center gap-3">
        {/* Persona Preset Selector */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-opacity-10 bg-gray-500 hover:bg-opacity-20 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
          >
            <Users className="h-4 w-4 text-[var(--accent-secondary)]" />
            <span>Demo: {currentPersona === 'None' ? 'Select Profile' : currentPersona}</span>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl glass-panel bg-opacity-95 shadow-xl border border-[var(--border)] overflow-hidden py-1 z-50">
              <div className="px-3.5 py-2 border-b border-[var(--border)] text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">
                Select Demo Personas
              </div>
              <button
                onClick={() => handlePersonaSelect('Highly Stressed NEET')}
                className="w-full text-left px-4 py-2.5 text-xs text-[var(--text-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition"
              >
                🔥 Highly Stressed NEET Student
              </button>
              <button
                onClick={() => handlePersonaSelect('Stressed UPSC')}
                className="w-full text-left px-4 py-2.5 text-xs text-[var(--text-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition"
              >
                📖 Stressed UPSC Aspirant
              </button>
              <button
                onClick={() => handlePersonaSelect('Recovered Student')}
                className="w-full text-left px-4 py-2.5 text-xs text-[var(--text-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition"
              >
                🧘‍♂️ Balanced / Recovered GATE
              </button>
              <div className="border-t border-[var(--border)] my-1"></div>
              <button
                onClick={() => {
                  resetData();
                  setDropdownOpen(false);
                  setActiveTab('dashboard');
                }}
                className="w-full text-left px-4 py-2.5 text-xs text-red-500 hover:bg-red-500 hover:text-white transition"
              >
                ♻️ Clear to Fresh Start
              </button>
            </div>
          )}
        </div>

        <ThemeToggle />

        {/* Mobile menu triggers */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="lg:hidden p-2 rounded-xl text-[var(--text-primary)] hover:bg-gray-500 hover:bg-opacity-10 cursor-pointer"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="absolute top-full left-0 w-full glass-panel border-r-0 border-l-0 rounded-none bg-opacity-95 shadow-xl py-4 px-4 flex flex-col gap-2 z-50 lg:hidden">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === tab.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-gray-500 hover:bg-opacity-10'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <div className="border-t border-[var(--border)] my-2"></div>
          {/* Mobile Persona Preset Selection */}
          <div className="px-2 py-1 text-xs font-bold text-[var(--text-muted)] uppercase">Select Demo profile</div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <button
              onClick={() => {
                handlePersonaSelect('Highly Stressed NEET');
                setMenuOpen(false);
              }}
              className="px-3 py-2 text-left rounded-lg bg-gray-500 bg-opacity-10 text-[11px] text-[var(--text-primary)]"
            >
              🔥 NEET Burnout
            </button>
            <button
              onClick={() => {
                handlePersonaSelect('Stressed UPSC');
                setMenuOpen(false);
              }}
              className="px-3 py-2 text-left rounded-lg bg-gray-500 bg-opacity-10 text-[11px] text-[var(--text-primary)]"
            >
              📖 UPSC Stress
            </button>
            <button
              onClick={() => {
                handlePersonaSelect('Recovered Student');
                setMenuOpen(false);
              }}
              className="px-3 py-2 text-left rounded-lg bg-gray-500 bg-opacity-10 text-[11px] text-[var(--text-primary)]"
            >
              🧘‍♂️ Recovered GATE
            </button>
            <button
              onClick={() => {
                resetData();
                setMenuOpen(false);
                setActiveTab('dashboard');
              }}
              className="px-3 py-2 text-left rounded-lg bg-red-500 bg-opacity-10 text-[11px] text-red-500"
            >
              ♻️ Clear Data
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

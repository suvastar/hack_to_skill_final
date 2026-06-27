import React, { useContext } from 'react';
import { AlertTriangle, Phone, ShieldAlert, Heart, X } from 'lucide-react';
import { AppContext } from '../context/AppContext';

export const EmergencyModal = () => {
  const { emergencyActive, setEmergencyActive } = useContext(AppContext);

  if (!emergencyActive) return null;

  const contacts = [
    { name: 'KIRAN Mental Health Helpline', desc: 'Government of India Free 24/7 Support', phone: '1800-599-0019' },
    { name: 'AASRA suicide prevention helpline', desc: '24/7 Active Counseling Services', phone: '+91-9820466726' },
    { name: 'Tele-MANAS national helpline', desc: 'Toll-free Govt Mental Health support', phone: '14416' },
    { name: 'Vandrevala Foundation Helpline', desc: 'Free crisis support in multiple languages', phone: '+91-9999666555' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-80 backdrop-blur-md"
        onClick={() => setEmergencyActive(false)}
      ></div>

      {/* Modal Box */}
      <div className="relative w-full max-w-lg glass-panel bg-opacity-95 p-6 md:p-8 flex flex-col gap-5 border border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.25)] z-10 text-center animate-bounce-short">
        <button 
          onClick={() => setEmergencyActive(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg border border-[var(--border)] hover:bg-gray-500 hover:bg-opacity-10 cursor-pointer"
        >
          <X className="h-4.5 w-4.5 text-[var(--text-muted)] hover:text-white" />
        </button>

        <div className="mx-auto p-3 rounded-full bg-red-500 bg-opacity-10 text-red-500 border border-red-500">
          <ShieldAlert className="h-10 w-10 animate-pulse" />
        </div>

        <div>
          <h2 className="text-xl md:text-2xl font-bold text-red-500">You Matter. Please Stay Safe.</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            ZenExam detected phrases indicating severe stress, hopelessness, or self-harm. 
            <strong> Please know you do not have to carry this heavy load alone.</strong>
          </p>
        </div>

        <div className="p-4 rounded-xl bg-gray-500 bg-opacity-5 border border-[var(--border)] text-left text-xs text-[var(--text-muted)]">
          <span className="font-bold text-[var(--text-secondary)] flex items-center gap-1.5 mb-1 text-amber-500">
            <AlertTriangle className="h-3.5 w-3.5" />
            Important Notice
          </span>
          ZenExam is an AI wellness journaling guide, NOT a clinical counselor or diagnostic tool. 
          If you are experiencing severe distress, please connect with professional support systems.
        </div>

        <div className="flex flex-col gap-3 text-left">
          <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">
            Available 24/7 Indian Crisis Help Lines
          </div>
          <div className="flex flex-col gap-2">
            {contacts.map((c) => (
              <div 
                key={c.name} 
                className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-opacity-20 bg-gray-500"
              >
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">{c.name}</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{c.desc}</div>
                </div>
                <a 
                  href={`tel:${c.phone}`} 
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-bold transition shadow-sm"
                >
                  <Phone className="h-3 w-3" />
                  <span>Call {c.phone}</span>
                </a>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => setEmergencyActive(false)}
          className="w-full mt-2 py-3 rounded-xl bg-opacity-10 bg-gray-500 border border-[var(--border)] hover:bg-opacity-20 text-xs font-bold text-[var(--text-primary)] transition cursor-pointer"
        >
          Close & Return to App
        </button>
      </div>
    </div>
  );
};

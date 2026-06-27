import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Key, BookOpen, AlertTriangle, FileText, Calendar, Trash2, ShieldCheck, Printer } from 'lucide-react';

export const SettingsPage = () => {
  const { 
    apiKey, setApiKey, 
    examContext, setExamContext, 
    journals, 
    resetData 
  } = useContext(AppContext);

  const [inputKey, setInputKey] = useState(apiKey);
  const [targetExam, setTargetExam] = useState(examContext.targetExam);
  const [examDate, setExamDate] = useState(examContext.examDate);
  const [prepProgress, setPrepProgress] = useState(examContext.prepProgress);
  const [weakSubjects, setWeakSubjects] = useState(examContext.weakSubjects.join(', '));
  const [savedStatus, setSavedStatus] = useState(false);

  const handleSaveSettings = () => {
    // Save API key
    localStorage.setItem('gemini_api_key', inputKey);
    setApiKey(inputKey);

    // Save Exam context
    const parsedSubjects = weakSubjects.split(',').map(s => s.trim()).filter(Boolean);
    const newContext = {
      targetExam,
      examDate,
      prepProgress: parseInt(prepProgress, 10),
      weakSubjects: parsedSubjects
    };
    setExamContext(newContext);

    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 3000);
  };

  const handleExportReport = () => {
    // We will generate an HTML structure in a new tab and invoke printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Popup blocked! Please allow popups to export the wellness report.");
      return;
    }

    const latestJournal = journals[0];
    const triggerStats = {};
    journals.forEach(j => {
      if (j.analysis?.detectedTriggers) {
        j.analysis.detectedTriggers.forEach(t => {
          triggerStats[t.trigger] = (triggerStats[t.trigger] || 0) + 1;
        });
      }
    });

    const triggerListHTML = Object.keys(triggerStats).map(k => {
      const freq = Math.round((triggerStats[k] / journals.length) * 100);
      return `<li><strong>${k}</strong>: Present in ${freq}% of entries</li>`;
    }).join('') || "<li>No triggers logged yet.</li>";

    const journalsHTML = journals.slice(0, 5).map(j => `
      <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #eee; border-radius: 8px;">
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #666; font-weight: bold;">
          <span>Date: ${new Date(j.date).toLocaleDateString()}</span>
          <span>Mood: ${j.mood} | Stress: ${j.analysis?.stressScore || 50}/100</span>
        </div>
        <p style="font-size: 12px; margin-top: 8px; font-style: italic; color: #444;">"${j.text}"</p>
        <p style="font-size: 11px; color: #2563eb; margin-top: 5px;"><strong>AI Coping Strategy:</strong> ${j.analysis?.personalizedCopingRecommendations?.[0] || 'N/A'}</p>
      </div>
    `).join('') || "<p>No recent journals logged.</p>";

    printWindow.document.write(`
      <html>
        <head>
          <title>ZenExam Mental Wellness Report</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #333; line-height: 1.6; padding: 40px; }
            h1 { font-family: 'Outfit', sans-serif; color: #1e3a8a; border-bottom: 2px solid #2563eb; padding-bottom: 10px; }
            .section { margin-top: 30px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 15px; }
            .card { padding: 15px; border: 1px solid #ddd; border-radius: 8px; background: #f9fafb; }
            .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 10px; font-weight: bold; text-transform: uppercase; background: #fee2e2; color: #ef4444; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <h1 style="margin: 0; border: 0; color: #2563eb;">ZenExam Wellness Report</h1>
            <button class="no-print" onclick="window.print()" style="padding: 10px 20px; background: #2563eb; color: white; border: 0; border-radius: 6px; font-weight: bold; cursor: pointer;">Print Report / Save to PDF</button>
          </div>
          <p style="font-size: 12px; color: #666; margin-top: 5px;">Generated on: ${new Date().toLocaleDateString()} | Local Storage Sandbox</p>
          <hr style="border: 0; border-top: 1px solid #ddd; margin-top: 15px;" />

          <div class="section">
            <h2>Student Prep Profile</h2>
            <div class="grid">
              <div class="card">
                <div><strong>Target Exam:</strong> ${targetExam}</div>
                <div><strong>Exam Date:</strong> ${examDate}</div>
              </div>
              <div class="card">
                <div><strong>Preparation Level:</strong> ${prepProgress}%</div>
                <div><strong>Struggling Areas:</strong> ${weakSubjects}</div>
              </div>
            </div>
          </div>

          <div class="section">
            <h2>AI Stress Trigger Analytics</h2>
            <div class="card">
              <ul style="margin: 0; padding-left: 20px;">
                ${triggerListHTML}
              </ul>
            </div>
          </div>

          <div class="section">
            <h2>Recent Journal Analysis (Last 5 Logs)</h2>
            <div>
              ${journalsHTML}
            </div>
          </div>

          <div class="section" style="margin-top: 40px; text-align: center; font-size: 11px; color: #999;">
            This mental wellness summary was synthesized locally by ZenExam AI. ZenExam is a supportive guide, not a medical device.
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="max-w-4xl w-full mx-auto flex flex-col gap-6 p-4 sm:p-8 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">Settings & Parameters</h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1.5">
          Configure your Gemini API key, target exam credentials, and local data settings.
        </p>
      </div>

      {/* API Key Panel */}
      <div className="glass-panel p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <Key className="h-5 w-5 text-[var(--accent-primary)]" />
          <h3 className="text-md font-bold">Google Gemini API Configuration</h3>
        </div>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          Provide your Gemini API Key to enable live, fully customized analysis of journals and chatbot counseling.
          <strong> If left blank, ZenExam runs in Demo Simulation Mode</strong>, which returns rich preset responses.
        </p>

        <div className="flex flex-col gap-1.5 mt-2">
          <label className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Gemini API Key</label>
          <input
            type="password"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="AIzaSy..."
            className="input-field text-sm"
          />
        </div>

        <div className="text-[10px] text-[var(--text-muted)] leading-relaxed flex items-start gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-success)] shrink-0 mt-0.5" />
          <span>Your key is stored securely in your browser's local storage and is only sent directly to Google's API endpoints. We do not run middleman logging servers.</span>
        </div>
      </div>

      {/* Target Exam Details */}
      <div className="glass-panel p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <BookOpen className="h-5 w-5 text-[var(--accent-secondary)]" />
          <h3 className="text-md font-bold">Personalized Exam Settings</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Target Exam Name</label>
            <select
              value={targetExam}
              onChange={(e) => setTargetExam(e.target.value)}
              className="input-field text-xs font-semibold cursor-pointer"
            >
              <option value="NEET">NEET (Medical Entrance)</option>
              <option value="JEE">JEE Mains/Advanced (Engineering)</option>
              <option value="UPSC">UPSC Civil Services</option>
              <option value="GATE">GATE (Engineering Graduate)</option>
              <option value="CAT">CAT (Management Entrance)</option>
              <option value="CLAT">CLAT (Law Entrance)</option>
              <option value="Boards">Class 10/12 Board Exams</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Exam Date</label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="input-field text-xs cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">
              <span>Preparation Completed</span>
              <span className="text-[var(--text-primary)]">{prepProgress}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={prepProgress}
              onChange={(e) => setPrepProgress(e.target.value)}
              className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-[var(--accent-primary)]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Weak / Struggling Subjects</label>
            <input
              type="text"
              value={weakSubjects}
              onChange={(e) => setWeakSubjects(e.target.value)}
              placeholder="Economics, Organic Chemistry, Calculus"
              className="input-field text-xs"
            />
            <span className="text-[9px] text-[var(--text-muted)]">Separate with commas</span>
          </div>
        </div>
      </div>

      {/* Wellness Report Export & Danger Zone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Export Card */}
        <div className="glass-panel p-5 flex flex-col justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-emerald-400" />
              <span>Export Wellness Summary</span>
            </h4>
            <p className="text-[10px] text-[var(--text-secondary)] mt-1.5">
              Generate a printable report summarizing your stress timeline and triggers to share with family, guides, or physicians.
            </p>
          </div>
          <button
            onClick={handleExportReport}
            className="w-fit px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 font-bold text-xs text-white flex items-center gap-2 transition cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Generate PDF / Print Report</span>
          </button>
        </div>

        {/* Danger zone */}
        <div className="glass-panel p-5 border border-red-500 border-opacity-25 flex flex-col justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-red-500 flex items-center gap-1.5">
              <Trash2 className="h-4 w-4" />
              <span>Danger Zone</span>
            </h4>
            <p className="text-[10px] text-[var(--text-secondary)] mt-1.5">
              Permanently wipe all journals, chats, goals, and credentials from your browser. This action cannot be undone.
            </p>
          </div>
          <button
            onClick={() => {
              if (confirm("Are you absolutely sure you want to delete all mental logs and settings?")) {
                resetData();
                alert("Data cleared.");
              }
            }}
            className="w-fit px-4 py-2.5 rounded-xl border border-red-500 hover:bg-red-600 hover:text-white font-bold text-xs text-red-500 transition cursor-pointer"
          >
            Clear All Local Data
          </button>
        </div>
      </div>

      {/* Save Settings Trigger */}
      <div className="flex items-center gap-4 mt-2">
        <button
          onClick={handleSaveSettings}
          className="px-8 py-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-blue-600 text-white font-bold text-xs transition shadow-md cursor-pointer"
        >
          Save Configurations
        </button>
        {savedStatus && (
          <span className="text-xs font-bold text-emerald-400 animate-pulse">✓ Configurations saved successfully!</span>
        )}
      </div>

    </div>
  );
};

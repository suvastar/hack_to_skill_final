import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { analyzeJournalWithAI } from '../services/gemini';
import { Mic, MicOff, Sparkles, AlertCircle, Quote, BrainCircuit, Activity, HelpCircle } from 'lucide-react';

export const JournalPage = ({ setActiveTab }) => {
  const { journals, setJournals, apiKey, setTodayBalancePlan } = useContext(AppContext);

  const [journalText, setJournalText] = useState('');
  const [selectedMood, setSelectedMood] = useState('Okay');
  const [analyzing, setAnalyzing] = useState(false);
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  
  // Voice recognition states
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recObj = new SpeechRecognition();
      recObj.continuous = true;
      recObj.interimResults = true;
      recObj.lang = 'en-IN'; // Indian English/Accent support
      
      recObj.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setJournalText((prev) => prev + (prev.endsWith(' ') || prev === '' ? '' : ' ') + finalTranscript);
        }
      };

      recObj.onend = () => {
        setIsListening(false);
      };

      recObj.onerror = (e) => {
        console.error('Speech recognition error:', e);
        setIsListening(false);
      };

      setRecognition(recObj);
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) {
      alert("Voice input is not supported in this browser. Try Google Chrome or Microsoft Edge.");
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognition.start();
    }
  };

  const handleAnalyze = async () => {
    if (!journalText.trim()) {
      alert("Please write or speak something first.");
      return;
    }

    setAnalyzing(true);
    try {
      // Package recent journals for trend logic (just take the last 3 analyses)
      const recentHistory = journals.slice(0, 3).map(j => ({
        date: j.date,
        text: j.text,
        overallScore: j.analysis?.overallScore,
        stressScore: j.analysis?.stressScore
      }));

      const response = await analyzeJournalWithAI(apiKey, journalText, recentHistory);
      
      // Save analysis in a new log
      const newEntry = {
        id: `journal-${Date.now()}`,
        date: new Date().toISOString(),
        text: journalText,
        mood: selectedMood,
        analysis: response
      };

      setJournals([newEntry, ...journals]);
      setActiveAnalysis(response);
      
      // Update recommended balance plan
      if (response.studyPlannerSuggest) {
        setTodayBalancePlan(response.studyPlannerSuggest);
      }

      setJournalText('');
    } catch (e) {
      console.error(e);
      alert("Failed to analyze. Attempting safe mock fallback.");
    } finally {
      setAnalyzing(false);
    }
  };

  // Preset prompts to jumpstart writing
  const prompts = [
    "How did your mock exam practice go today?",
    "Describe what is making you feel overwhelmed right now.",
    "Draft a list of things you completed today vs. sleep quality."
  ];

  return (
    <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-8 animate-fade-in">
      {/* Writing Pad */}
      <div className="lg:col-span-7 flex flex-col gap-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">AI Wellness Journal</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1.5">
            Log your daily academic thoughts. Our GenAI will identify coping tips, stress triggers, and cognitive distortions.
          </p>
        </div>

        {/* Suggestion Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Need a prompt?</span>
          {prompts.map((p, i) => (
            <button
              key={i}
              onClick={() => setJournalText(p)}
              className="text-[11px] px-3 py-1.5 rounded-xl border border-[var(--border)] bg-gray-500 bg-opacity-5 hover:bg-opacity-10 text-[var(--text-secondary)] hover:text-white transition cursor-pointer text-left"
            >
              💡 {p}
            </button>
          ))}
        </div>

        {/* Text Area Card */}
        <div className="glass-panel p-5 flex flex-col gap-4 relative">
          <div className="flex justify-between items-center border-b border-[var(--border)] pb-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[var(--text-secondary)]">Mood check:</span>
              <select
                value={selectedMood}
                onChange={(e) => setSelectedMood(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-opacity-20 bg-gray-500 text-xs font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
              >
                <option value="Happy">😊 Happy</option>
                <option value="Okay">😐 Okay</option>
                <option value="Sad">😞 Sad</option>
                <option value="Stressed">😰 Stressed</option>
                <option value="Exhausted">😴 Exhausted</option>
              </select>
            </div>

            {/* Voice Mic Button */}
            <button
              onClick={toggleListening}
              className={`p-2.5 rounded-xl border border-[var(--border)] flex items-center justify-center transition cursor-pointer ${
                isListening 
                  ? 'bg-red-500 bg-opacity-25 border-red-500 text-red-500 animate-pulse' 
                  : 'bg-opacity-10 bg-gray-500 hover:bg-opacity-20 text-[var(--text-secondary)] hover:text-white'
              }`}
              title="Voice journal / Dictate"
            >
              {isListening ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
            </button>
          </div>

          <textarea
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Write about mock test marks, parents expectations, weak subjects, sleep fatigue, or what is bothering you..."
            className="w-full h-64 bg-transparent border-0 resize-none text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-0 leading-relaxed"
          ></textarea>

          {isListening && (
            <div className="text-[10px] text-red-500 font-semibold animate-pulse flex items-center gap-1.5">
              <Activity className="h-3 w-3" /> Voice journaling active: Speak clearly into your microphone...
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-blue-600 text-white text-xs font-bold transition shadow-md cursor-pointer disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <BrainCircuit className="h-4.5 w-4.5 animate-spin" />
                  <span>GenAI Evaluating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5 text-yellow-300" />
                  <span>Analyze Entry with GenAI</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Results */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div>
          <h3 className="text-xl font-bold text-[var(--text-primary)]">AI Diagnostic Report</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Generated metrics from your latest submission</p>
        </div>

        {activeAnalysis || journals[0]?.analysis ? (
          (() => {
            const report = activeAnalysis || journals[0].analysis;
            return (
              <div className="flex flex-col gap-5">
                
                {/* Score Summary Box */}
                <div className="glass-panel p-5 bg-gradient-to-br from-[var(--accent-primary)] from-opacity-5 to-transparent flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Overall wellness index</div>
                    <div className="text-3xl font-black text-[var(--text-primary)] mt-1">{report.overallScore}<span className="text-xs text-[var(--text-muted)]">/100</span></div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Burnout risk</div>
                    <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase mt-1.5 ${
                      report.burnoutRisk === 'High' ? 'text-red-500 bg-red-500 bg-opacity-10 border border-red-500 border-opacity-20' :
                      report.burnoutRisk === 'Medium' ? 'text-amber-500 bg-amber-500 bg-opacity-10 border border-amber-500 border-opacity-20' :
                      'text-emerald-500 bg-emerald-500 bg-opacity-10 border border-emerald-500 border-opacity-20'
                    }`}>
                      🚨 {report.burnoutRisk} Risk
                    </span>
                  </div>
                </div>

                {/* Score breakdown metrics */}
                <div className="glass-panel p-5 flex flex-col gap-3.5">
                  <div className="text-xs font-bold text-[var(--text-secondary)] border-b border-[var(--border)] pb-2">Analysis Breakdown</div>
                  {[
                    { label: '🙂 Mood Index', value: report.moodScore, color: 'bg-emerald-500' },
                    { label: '🔥 Stress Level', value: report.stressScore, color: 'bg-amber-500' },
                    { label: '😴 Sleep Quality', value: report.sleepScore, color: 'bg-purple-500' },
                    { label: '📖 Motivation', value: report.motivationScore, color: 'bg-blue-500' }
                  ].map((stat) => (
                    <div key={stat.label} className="flex flex-col gap-1">
                      <div className="flex justify-between items-center text-[11px] font-bold">
                        <span className="text-[var(--text-secondary)]">{stat.label}</span>
                        <span className="text-[var(--text-primary)]">{stat.value}/100</span>
                      </div>
                      <div className="w-full bg-gray-500 bg-opacity-10 h-1.5 rounded-full overflow-hidden">
                        <div className={`h-full ${stat.color} rounded-full`} style={{ width: `${stat.value}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* AI Explainability (Killer Feature) */}
                <div className="glass-panel p-5 flex flex-col gap-4">
                  <div className="text-xs font-bold text-[var(--text-secondary)] border-b border-[var(--border)] pb-2 flex items-center gap-1.5">
                    <BrainCircuit className="h-4 w-4 text-[var(--accent-primary)]" />
                    <span>AI Explainability (Evidence Quotes)</span>
                  </div>

                  {/* Identified Triggers */}
                  <div className="flex flex-col gap-2">
                    <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Stress triggers detected</div>
                    <div className="flex flex-wrap gap-2">
                      {report.detectedTriggers?.map((t, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-xl bg-gray-500 bg-opacity-10 border border-[var(--border)] text-[10px] font-bold text-[var(--text-primary)]">
                          🎯 {t.trigger} ({t.intensity}%)
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Cognitive Distortions */}
                  <div className="flex flex-col gap-2">
                    <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Cognitive Distortions</div>
                    <div className="flex flex-wrap gap-2">
                      {report.cognitiveDistortions?.map((d, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-xl bg-red-500 bg-opacity-5 border border-red-500 border-opacity-15 text-[10px] font-bold text-red-400">
                          🧠 {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Evidence Quotes */}
                  <div className="flex flex-col gap-2.5">
                    <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Detected Evidence Quotes</div>
                    {report.explainabilityReasons?.map((r, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-gray-500 bg-opacity-5 border border-[var(--border)] flex flex-col gap-1">
                        <p className="text-[11px] text-[var(--text-secondary)] italic flex gap-1 items-start">
                          <Quote className="h-3 w-3 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                          "{r.text}"
                        </p>
                        <div className="flex justify-between items-center mt-1 text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                          <span>{r.type}</span>
                          <span className="text-emerald-500">Confidence: {r.confidence}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Coping Tools Recommendation */}
                <div className="glass-panel p-5 flex flex-col gap-3">
                  <div className="text-xs font-bold text-[var(--text-secondary)] border-b border-[var(--border)] pb-2 flex items-center gap-1.5">
                    <Activity className="h-4.5 w-4.5 text-[var(--accent-success)]" />
                    <span>Personalized Coping Strategy</span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-[var(--text-secondary)] leading-relaxed flex flex-col gap-2 pl-1">
                    {report.personalizedCopingRecommendations?.map((rec, idx) => (
                      <li key={idx} className="marker:text-[var(--accent-primary)]">{rec}</li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="w-full mt-2 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-blue-600 text-white text-xs font-bold transition shadow-sm cursor-pointer"
                  >
                    Discuss this entry with ZenBot
                  </button>
                </div>

              </div>
            );
          })()
        ) : (
          <div className="h-96 border border-dashed border-[var(--border)] rounded-2xl flex flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle className="h-10 w-10 text-[var(--text-muted)]" />
            <div className="text-xs font-bold text-[var(--text-secondary)]">No active logs logged today</div>
            <p className="text-[10px] text-[var(--text-muted)] max-w-xs">
              Complete a diary entry on the left to see full AI diagnostics, stress timelines, and safety insights.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

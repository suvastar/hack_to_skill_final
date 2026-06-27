import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { StudyPlanner } from '../components/StudyPlanner';
import { DailyCheckIn } from '../components/DailyCheckIn';
import { Flame, Compass, Brain, Heart, Sparkles, TrendingUp, AlertTriangle, HelpCircle } from 'lucide-react';

export const DashboardPage = ({ setActiveTab }) => {
  const { journals, streaks, examContext, currentPersona } = useContext(AppContext);

  // Compute stats based on journals
  const latestJournal = journals[0];
  
  // Default values if no journals yet
  const overallIndex = latestJournal?.analysis?.overallScore || 72;
  const moodScore = latestJournal?.analysis?.moodScore || 70;
  const stressScore = latestJournal?.analysis?.stressScore || 50;
  const motivationScore = latestJournal?.analysis?.motivationScore || 75;
  const sleepScore = latestJournal?.analysis?.sleepScore || 65;
  const burnoutRisk = latestJournal?.analysis?.burnoutRisk || 'Low';
  const burnoutPrediction = latestJournal?.analysis?.burnoutPrediction || 'Consistent journal entries will activate predictive burnout analytics.';

  // Aggregate triggers
  const getTriggerStats = () => {
    const counts = {};
    let total = 0;
    journals.forEach(j => {
      if (j.analysis?.detectedTriggers) {
        j.analysis.detectedTriggers.forEach(t => {
          counts[t.trigger] = (counts[t.trigger] || 0) + 1;
          total++;
        });
      }
    });

    if (total === 0) {
      // Return default placeholder triggers if fresh
      return [
        { name: 'Exam Fear', count: 0, percent: 0 },
        { name: 'Time Management', count: 0, percent: 0 },
        { name: 'Poor Sleep', count: 0, percent: 0 }
      ];
    }

    return Object.keys(counts).map(k => ({
      name: k,
      count: counts[k],
      percent: Math.round((counts[k] / journals.length) * 100)
    })).sort((a, b) => b.count - a.count);
  };

  const triggerStats = getTriggerStats();
  const topTrigger = triggerStats[0]?.count > 0 ? triggerStats[0].name : 'None Logged';

  // SVG Chart Helper for Mood/Stress
  const renderTrendChart = () => {
    if (journals.length < 2) {
      return (
        <div className="h-48 flex items-center justify-center border border-dashed border-[var(--border)] rounded-2xl text-xs text-[var(--text-muted)] text-center px-4">
          Add at least 2 journal entries to view interactive wellness trends.
        </div>
      );
    }

    const maxEntries = 7;
    const data = [...journals].slice(0, maxEntries).reverse();
    const pointsWidth = 500;
    const pointsHeight = 120;
    const padding = 15;
    
    const stepX = (pointsWidth - padding * 2) / (data.length - 1);
    
    // Generate coordinate strings for Mood (emerald) and Stress (purple)
    let moodPoints = [];
    let stressPoints = [];

    data.forEach((d, index) => {
      const x = padding + index * stepX;
      // Mood score is 1-100, invert for SVG y-axis
      const moodVal = d.analysis?.moodScore || 50;
      const moodY = pointsHeight - padding - (moodVal / 100) * (pointsHeight - padding * 2);
      moodPoints.push({ x, y: moodY, val: moodVal });

      const stressVal = d.analysis?.stressScore || 50;
      const stressY = pointsHeight - padding - (stressVal / 100) * (pointsHeight - padding * 2);
      stressPoints.push({ x, y: stressY, val: stressVal });
    });

    const createPath = (points) => {
      return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    };

    const moodPathStr = createPath(moodPoints);
    const stressPathStr = createPath(stressPoints);

    // Color definitions
    const moodColor = '#10b981';
    const stressColor = '#8b5cf6';

    return (
      <div className="w-full flex flex-col gap-2">
        <svg viewBox={`0 0 ${pointsWidth} ${pointsHeight}`} className="w-full h-auto select-none overflow-visible">
          {/* Grids */}
          <line x1={padding} y1={padding} x2={pointsWidth - padding} y2={padding} stroke="var(--border)" strokeDasharray="4 4" />
          <line x1={padding} y1={pointsHeight / 2} x2={pointsWidth - padding} y2={pointsHeight / 2} stroke="var(--border)" strokeDasharray="4 4" />
          <line x1={padding} y1={pointsHeight - padding} x2={pointsWidth - padding} y2={pointsHeight - padding} stroke="var(--border)" />
          
          {/* Paths */}
          <path d={moodPathStr} fill="none" stroke={moodColor} strokeWidth="3" strokeLinecap="round" />
          <path d={stressPathStr} fill="none" stroke={stressColor} strokeWidth="3" strokeLinecap="round" />

          {/* Dots */}
          {moodPoints.map((p, i) => (
            <circle key={`m-${i}`} cx={p.x} cy={p.y} r="4" fill="var(--bg-secondary)" stroke={moodColor} strokeWidth="2.5" />
          ))}
          {stressPoints.map((p, i) => (
            <circle key={`s-${i}`} cx={p.x} cy={p.y} r="4" fill="var(--bg-secondary)" stroke={stressColor} strokeWidth="2.5" />
          ))}
        </svg>

        <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-bold px-3">
          <span>{new Date(data[0].date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Mood</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Stress</span>
          </span>
          <span>Today</span>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl w-full mx-auto flex flex-col gap-6 p-4 sm:p-8 animate-fade-in">
      
      {/* Target Exam Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">Student Wellness Deck</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1.5">
            Companion for target exam <span className="text-[var(--accent-primary)] font-bold">{examContext.targetExam || 'Competitive Exam'}</span>. 
            Weak areas: <span className="font-semibold text-[var(--text-primary)]">{examContext.weakSubjects?.join(', ') || 'General'}</span>.
          </p>
        </div>
        {currentPersona !== 'None' && (
          <div className="px-3.5 py-1.5 rounded-xl border border-[var(--accent-secondary)] bg-[var(--accent-secondary)] bg-opacity-10 text-xs font-bold text-[var(--accent-secondary)]">
            🎭 Preset Persona: {currentPersona} loaded
          </div>
        )}
      </div>

      {/* Daily Check-In Bar */}
      <DailyCheckIn onSelectMood={() => setActiveTab('journal')} />

      {/* Streaks Widget Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-5 flex items-center gap-4 bg-gradient-to-br from-amber-500 from-opacity-5 to-transparent">
          <div className="p-3 rounded-2xl bg-amber-500 bg-opacity-10 text-amber-500 border border-amber-500 border-opacity-20">
            <Flame className="h-6 w-6 animate-bounce" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Journaling Streak</div>
            <div className="text-xl font-bold text-[var(--text-primary)] mt-0.5">{streaks.journalStreak} Days 🔥</div>
          </div>
        </div>

        <div className="glass-panel p-5 flex items-center gap-4 bg-gradient-to-br from-emerald-500 from-opacity-5 to-transparent">
          <div className="p-3 rounded-2xl bg-emerald-500 bg-opacity-10 text-emerald-500 border border-emerald-500 border-opacity-20">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Mindfulness Streak</div>
            <div className="text-xl font-bold text-[var(--text-primary)] mt-0.5">{streaks.meditationStreak} Sessions 🧘‍♂️</div>
          </div>
        </div>

        <div className="glass-panel p-5 flex items-center gap-4 bg-gradient-to-br from-blue-500 from-opacity-5 to-transparent">
          <div className="p-3 rounded-2xl bg-blue-500 bg-opacity-10 text-blue-500 border border-blue-500 border-opacity-20">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Mood Progression</div>
            <div className="text-xl font-bold text-[var(--text-primary)] mt-0.5">
              {streaks.moodImprovement >= 0 ? `+${streaks.moodImprovement}%` : `${streaks.moodImprovement}%`} Improvement
            </div>
          </div>
        </div>
      </div>

      {/* Wellness Indicators Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Wellness Matrix */}
        <div className="glass-panel p-6 flex flex-col justify-between gap-5 col-span-1 lg:col-span-2">
          <div>
            <h3 className="text-lg font-bold">Today's Wellness Matrix</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">AI-synthesized wellness index based on recent logs</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-gray-500 bg-opacity-5 border border-[var(--border)] text-center">
              <div className="text-[28px] font-black text-emerald-500">{moodScore}<span className="text-xs text-[var(--text-muted)]">/100</span></div>
              <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mt-1">😊 Mood Index</div>
            </div>
            <div className="p-4 rounded-2xl bg-gray-500 bg-opacity-5 border border-[var(--border)] text-center">
              <div className="text-[28px] font-black text-purple-500">{sleepScore}<span className="text-xs text-[var(--text-muted)]">/100</span></div>
              <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mt-1">😴 Sleep Quality</div>
            </div>
            <div className="p-4 rounded-2xl bg-gray-500 bg-opacity-5 border border-[var(--border)] text-center">
              <div className="text-[28px] font-black text-amber-500">{stressScore}<span className="text-xs text-[var(--text-muted)]">/100</span></div>
              <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mt-1">🔥 Stress Level</div>
            </div>
            <div className="p-4 rounded-2xl bg-gray-500 bg-opacity-5 border border-[var(--border)] text-center">
              <div className="text-[28px] font-black text-blue-500">{motivationScore}<span className="text-xs text-[var(--text-muted)]">/100</span></div>
              <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mt-1">📖 Motivation</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-[var(--border)] pt-4 gap-3">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="p-2.5 rounded-xl bg-blue-500 bg-opacity-10 text-blue-500">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Overall Wellness Index</div>
                <div className="text-lg font-extrabold text-[var(--text-primary)] mt-0.5">{overallIndex}/100</div>
              </div>
            </div>
            <div className="w-full sm:w-60 bg-gray-300 bg-opacity-20 h-2.5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full" style={{ width: `${overallIndex}%` }}></div>
            </div>
          </div>
        </div>

        {/* Burnout Risk Card */}
        <div className="glass-panel p-6 flex flex-col justify-between gap-5 border border-opacity-30 bg-gradient-to-br from-purple-500 from-opacity-5 to-transparent relative">
          <div className="absolute right-4 top-4">
            <AlertTriangle className={`h-6 w-6 ${burnoutRisk === 'High' ? 'text-red-500' : burnoutRisk === 'Medium' ? 'text-amber-500' : 'text-emerald-500'}`} />
          </div>

          <div>
            <h3 className="text-lg font-bold">Burnout Risk Alert</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">Predictive AI-forecasting models</p>
          </div>

          <div className="my-2">
            <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">Current Forecast</div>
            <div className={`text-2xl font-black mt-1 ${burnoutRisk === 'High' ? 'text-red-500' : burnoutRisk === 'Medium' ? 'text-amber-500' : 'text-emerald-500'}`}>
              {burnoutRisk} Saturation
            </div>
          </div>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed bg-gray-500 bg-opacity-5 p-3 rounded-xl border border-[var(--border)] italic">
            "{burnoutPrediction}"
          </p>

          <button 
            onClick={() => setActiveTab('mindfulness')}
            className="w-full py-2.5 rounded-xl bg-opacity-10 bg-purple-500 border border-purple-500 border-opacity-30 hover:bg-opacity-20 text-xs font-bold text-purple-400 transition cursor-pointer"
          >
            Access Coping Toolkit
          </button>
        </div>
      </div>

      {/* Study life planner */}
      <StudyPlanner />

      {/* Analytics and Triggers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend analysis chart */}
        <div className="glass-panel p-6 flex flex-col gap-4">
          <div>
            <h3 className="text-lg font-bold">Mental State Progression</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">Last 7 journal logs comparison timeline</p>
          </div>
          <div className="flex-1 flex items-center">
            {renderTrendChart()}
          </div>
        </div>

        {/* Most Common Stress Triggers */}
        <div className="glass-panel p-6 flex flex-col gap-4">
          <div>
            <h3 className="text-lg font-bold">AI Stress Trigger Cloud</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">Frequency distributions of identified stressors</p>
          </div>
          <div className="flex flex-col gap-3">
            {triggerStats.map((t, idx) => (
              <div key={idx} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-[var(--text-primary)]">{t.name}</span>
                  <span className="text-[var(--text-muted)]">{t.percent}% frequency</span>
                </div>
                <div className="w-full bg-gray-300 bg-opacity-10 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full" 
                    style={{ 
                      width: `${t.percent}%`,
                      background: idx === 0 ? 'linear-gradient(90deg, #3b82f6, #8b5cf6)' : '#3b82f6' 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-[var(--border)] pt-3 text-[10px] text-[var(--text-muted)] font-bold uppercase">
            🔥 Primary Stress Source: <span className="text-red-500">{topTrigger}</span>
          </div>
        </div>
      </div>

      {/* AI Stress Timeline (Killer Differentiator) */}
      <div className="glass-panel p-6 flex flex-col gap-5">
        <div>
          <h3 className="text-lg font-bold">AI Stress Timeline & Narrative Insights</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Generative AI walkthrough of emotional state transitions</p>
        </div>

        {journals.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border)] rounded-2xl">
            Complete a daily journal entry. ZenExam will weave an explanatory narrative timeline mapping your stressors.
          </div>
        ) : (
          <div className="flex flex-col gap-6 relative border-l-2 border-[var(--border)] ml-3.5 pl-6 py-1">
            {journals.slice(0, 4).map((entry, idx) => {
              const dateObj = new Date(entry.date);
              const mScore = entry.analysis?.moodScore || 50;
              const sScore = entry.analysis?.stressScore || 50;
              const emoji = mScore > 75 ? '😊' : mScore > 55 ? '😐' : mScore > 40 ? '😞' : sScore > 80 ? '😰' : '😴';
              
              return (
                <div key={entry.id} className="relative group">
                  {/* Timeline point */}
                  <div className="absolute -left-9.5 top-1 p-1 rounded-full bg-[var(--bg-secondary)] border-2 border-[var(--accent-primary)] group-hover:scale-110 transition">
                    <span className="text-xs">{emoji}</span>
                  </div>

                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-bold text-[var(--text-muted)]">
                      <span>{dateObj.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                      <span className="text-[var(--accent-primary)]">Mood: {mScore} | Stress: {sScore}</span>
                    </div>

                    <h4 className="text-sm font-bold text-[var(--text-primary)] mt-1">{entry.mood} Check-in</h4>
                    
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 italic max-w-2xl bg-gray-500 bg-opacity-5 p-2 rounded-lg">
                      "{entry.text.length > 180 ? entry.text.substring(0, 180) + '...' : entry.text}"
                    </p>

                    <div className="text-[10px] text-blue-400 font-semibold mt-2">
                      🧠 AI Diagnosis: {entry.analysis?.burnoutPrediction || "No anomalies flagged."}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};

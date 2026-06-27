import React, { useContext } from 'react';
import { BookOpen, Coffee, Flame, Heart, Moon } from 'lucide-react';
import { AppContext } from '../context/AppContext';

export const StudyPlanner = () => {
  const { todayBalancePlan, journals } = useContext(AppContext);

  // Get the latest journal analysis for context
  const latestJournal = journals[0];
  const adviceMessage = latestJournal?.analysis?.personalizedCopingRecommendations?.[0] || 
    "Maintain a steady Pomodoro rhythm: 50 minutes of studying followed by a 10-minute active screen-free break.";

  const items = [
    { label: 'Study Time', value: `${todayBalancePlan.studyHours} hrs`, icon: BookOpen, color: 'text-blue-500 bg-blue-500 bg-opacity-10', barColor: 'bg-blue-500', width: `${(todayBalancePlan.studyHours / 12) * 100}%` },
    { label: 'Rest Breaks', value: `${todayBalancePlan.breakHours} hrs`, icon: Coffee, color: 'text-amber-500 bg-amber-500 bg-opacity-10', barColor: 'bg-amber-500', width: `${(todayBalancePlan.breakHours / 4) * 100}%` },
    { label: 'Exercise', value: `${todayBalancePlan.exerciseMin} min`, icon: Flame, color: 'text-red-500 bg-red-500 bg-opacity-10', barColor: 'bg-red-500', width: `${(todayBalancePlan.exerciseMin / 60) * 100}%` },
    { label: 'Meditation', value: `${todayBalancePlan.meditationMin} min`, icon: Heart, color: 'text-emerald-500 bg-emerald-500 bg-opacity-10', barColor: 'bg-emerald-500', width: `${(todayBalancePlan.meditationMin / 30) * 100}%` },
    { label: 'Sleep Target', value: `${todayBalancePlan.sleepHours} hrs`, icon: Moon, color: 'text-purple-500 bg-purple-500 bg-opacity-10', barColor: 'bg-purple-500', width: `${(todayBalancePlan.sleepHours / 9) * 100}%` }
  ];

  return (
    <div className="glass-panel p-6 flex flex-col gap-5">
      <div>
        <h3 className="text-lg font-bold text-[var(--text-primary)]">AI Study-Life Balance Planner</h3>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Recommended daily structure based on your current emotional state</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="p-4 rounded-2xl border border-[var(--border)] bg-gray-500 bg-opacity-5 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">{item.label}</div>
                  <div className="text-lg font-bold text-[var(--text-primary)] mt-0.5">{item.value}</div>
                </div>
              </div>
              <div className="w-full bg-gray-300 bg-opacity-20 h-1.5 rounded-full overflow-hidden">
                <div className={`h-full ${item.barColor} rounded-full`} style={{ width: item.width }}></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[var(--border)] pt-4 mt-1">
        <div className="text-xs font-semibold text-[var(--text-secondary)]">💡 ZenBot Recommendation:</div>
        <p className="text-xs text-[var(--text-muted)] mt-1.5 italic">
          "{adviceMessage}"
        </p>
      </div>
    </div>
  );
};

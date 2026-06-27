import React, { useState, useEffect, useContext, useRef } from 'react';
import { AppContext } from '../context/AppContext';
import { Play, Pause, RefreshCw, Volume2, VolumeX, ShieldAlert, Award, Compass, Music } from 'lucide-react';

export const MindfulnessPage = () => {
  const { meditationMinutes, setMeditationMinutes } = useContext(AppContext);

  const [isActive, setIsActive] = useState(false);
  const [breatheState, setBreatheState] = useState('Inhale'); // Inhale, Hold, Exhale, Hold
  const [timerCount, setTimerCount] = useState(4); // default box duration
  const [sessionSecs, setSessionSecs] = useState(0);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  // Settings
  const [pacing, setPacing] = useState('box'); // box, calming, energizing
  const [theme, setTheme] = useState('forest'); // forest, ocean, space
  const [soundOn, setSoundOn] = useState(false);

  // Web Audio Context refs
  const audioCtxRef = useRef(null);
  const noiseNodeRef = useRef(null);
  const filterNodeRef = useRef(null);
  const waveOscRef = useRef(null);

  // Pacing configs: [inhaleSec, hold1Sec, exhaleSec, hold2Sec]
  const pacingConfigs = {
    box: { label: 'Box Breathing (4-4-4-4)', cycle: [4, 4, 4, 4], labels: ['Inhale', 'Hold', 'Exhale', 'Hold'] },
    calming: { label: 'Calming Breathing (4-7-8)', cycle: [4, 7, 8, 0], labels: ['Inhale', 'Hold', 'Exhale', ''] },
    energizing: { label: 'Focus / Energizing (4-2-4)', cycle: [4, 2, 4, 0], labels: ['Inhale', 'Hold', 'Exhale', ''] }
  };

  const activeConfig = pacingConfigs[pacing];

  // Sound synthesis engine (Web Audio API)
  const initAudioEngine = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Generate White Noise Buffer
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      noiseNode.loop = true;

      // Filter to simulate Ocean/Rain
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      
      if (theme === 'ocean') {
        filter.frequency.setValueAtTime(450, ctx.currentTime);
        // Ocean swell oscillator (modulates lowpass filter frequency)
        const waveOsc = ctx.createOscillator();
        waveOsc.type = 'sine';
        waveOsc.frequency.setValueAtTime(0.12, ctx.currentTime); // Slow swell (8-second cycle)

        const waveGain = ctx.createGain();
        waveGain.gain.setValueAtTime(250, ctx.currentTime);

        waveOsc.connect(waveGain);
        waveGain.connect(filter.frequency);
        waveOsc.start();
        waveOscRef.current = waveOsc;
      } else if (theme === 'space') {
        // Deep space rumble
        filter.frequency.setValueAtTime(150, ctx.currentTime);
      } else {
        // Forest Rain highpass-ish crackle + low hum
        filter.frequency.setValueAtTime(600, ctx.currentTime);
      }

      const volumeNode = ctx.createGain();
      volumeNode.gain.setValueAtTime(0.04, ctx.currentTime); // Keep sound ambient and subtle

      noiseNode.connect(filter);
      filter.connect(volumeNode);
      volumeNode.connect(ctx.destination);
      
      noiseNode.start();
      
      noiseNodeRef.current = noiseNode;
      filterNodeRef.current = filter;
    } catch (e) {
      console.error("Audio Context initialization failed", e);
    }
  };

  const stopAudioEngine = () => {
    try {
      if (noiseNodeRef.current) {
        noiseNodeRef.current.stop();
        noiseNodeRef.current.disconnect();
      }
      if (waveOscRef.current) {
        waveOscRef.current.stop();
        waveOscRef.current.disconnect();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
      }
    } catch (e) {
      console.warn(e);
    }
    noiseNodeRef.current = null;
    waveOscRef.current = null;
    audioCtxRef.current = null;
  };

  // Play meditation bell ring (local synthesis)
  const playBell = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5 node (calming bell tone)

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.5);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 4.0);
    } catch (e) {
      console.warn(e);
    }
  };

  // Sound toggling handler
  useEffect(() => {
    if (soundOn && isActive) {
      initAudioEngine();
    } else {
      stopAudioEngine();
    }
    return () => stopAudioEngine();
  }, [soundOn, isActive, theme]);

  // Breathing loop control
  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSessionSecs((prev) => prev + 1);

        setTimerCount((prev) => {
          if (prev <= 1) {
            // Transition to next breathing stage
            setBreatheState((currState) => {
              const currentIdx = activeConfig.labels.indexOf(currState);
              let nextIdx = (currentIdx + 1) % 4;
              
              // Skip hold stage if length is 0 (4-7-8 Hold 2 or 4-2-4 Hold 2 are 0)
              if (activeConfig.cycle[nextIdx] === 0) {
                nextIdx = (nextIdx + 1) % 4;
              }

              const nextState = activeConfig.labels[nextIdx];
              
              // If sound is active and transitioning to Inhale, play subtle bell cue
              if (nextState === 'Inhale') {
                playBell();
              }
              
              setTimerCount(activeConfig.cycle[nextIdx]);
              return nextState;
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, pacing]);

  // Complete session calculation
  const handleStop = () => {
    setIsActive(false);
    stopAudioEngine();
    setSoundOn(false);

    if (sessionSecs >= 30) {
      const addedMin = Math.round(sessionSecs / 60) || 1;
      setMeditationMinutes((prev) => prev + addedMin);
      setSessionCompleted(true);
    }
    setSessionSecs(0);
    setTimerCount(activeConfig.cycle[0]);
    setBreatheState(activeConfig.labels[0]);
  };

  // Color profiles based on soundscape themes
  const themeClasses = {
    forest: {
      gradient: 'from-emerald-950 via-teal-900 to-[#0b0f19]',
      bubbleGrad: 'radial-gradient(circle, #10b981 0%, #047857 100%)',
      label: 'Calm Forest Whisper',
      glow: 'shadow-[0_0_50px_rgba(16,185,129,0.3)]',
      textColor: 'text-emerald-400'
    },
    ocean: {
      gradient: 'from-cyan-950 via-blue-900 to-[#0b0f19]',
      bubbleGrad: 'radial-gradient(circle, #06b6d4 0%, #0369a1 100%)',
      label: 'Rolling Ocean Waves',
      glow: 'shadow-[0_0_50px_rgba(6,182,212,0.3)]',
      textColor: 'text-cyan-400'
    },
    space: {
      gradient: 'from-purple-950 via-indigo-950 to-[#0b0f19]',
      bubbleGrad: 'radial-gradient(circle, #a855f7 0%, #4338ca 100%)',
      label: 'Cosmic Night Sky',
      glow: 'shadow-[0_0_50px_rgba(168,85,247,0.3)]',
      textColor: 'text-purple-400'
    }
  };

  const activeTheme = themeClasses[theme];

  // Dynamic bubble scale based on breathing state and time
  const getBubbleScale = () => {
    if (!isActive) return 1.0;
    const duration = activeConfig.cycle[activeConfig.labels.indexOf(breatheState)];
    const elapsed = duration - timerCount;

    if (breatheState === 'Inhale') {
      return 1.0 + (elapsed / duration) * 0.6; // grows from 1.0 to 1.6
    }
    if (breatheState === 'Hold') {
      return 1.6; // stays large
    }
    if (breatheState === 'Exhale') {
      return 1.6 - (elapsed / duration) * 0.6; // shrinks from 1.6 to 1.0
    }
    return 1.0; // hold empty
  };

  return (
    <div className={`max-w-6xl w-full mx-auto p-4 sm:p-8 rounded-3xl bg-gradient-to-b ${activeTheme.gradient} transition duration-500 flex flex-col gap-6 animate-fade-in`}>
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[var(--border)] border-opacity-20 pb-4 gap-3">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Compass className="h-6 w-6 text-[var(--accent-primary)] animate-spin-slow" />
            <span>Mindfulness & Breathing Bubble</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Reduce mock exam panic and heart rate variance instantly</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] bg-gray-500 bg-opacity-10 px-3 py-1.5 rounded-xl border border-[var(--border)]">
          🧘‍♂️ Total practice: <span className="text-white">{meditationMinutes} minutes</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6">
        
        {/* Breathing Visualizer (Left) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center min-h-[350px] relative">
          
          {/* Animated Background Ring */}
          <div className={`absolute w-64 h-64 rounded-full border border-[var(--border)] border-opacity-10 animate-ping pointer-events-none`}></div>

          {/* Core Breathing Bubble */}
          <div 
            className={`breathing-bubble ${activeTheme.glow}`}
            style={{ 
              transform: `scale(${getBubbleScale()})`,
              background: activeTheme.bubbleGrad,
              transition: breatheState === 'Hold' ? 'none' : 'transform 1s linear'
            }}
          >
            <div className="flex flex-col items-center text-center">
              <span className="text-2xl font-black text-white drop-shadow-md">
                {isActive ? timerCount : 'Ready'}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-white bg-black bg-opacity-20 px-2 py-0.5 rounded-full mt-1.5">
                {isActive ? breatheState : 'Start'}
              </span>
            </div>
          </div>

          {/* Active status caption */}
          <div className="mt-12 text-center">
            <h4 className="text-sm font-bold text-[var(--text-primary)]">
              {isActive ? `Session active: ${Math.floor(sessionSecs / 60)}m ${sessionSecs % 60}s` : 'Take a moment to center yourself'}
            </h4>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {isActive ? `Follow the prompts. Focus on the expansion of the sphere.` : 'Select your tempo and sounds below.'}
            </p>
          </div>

          {/* Trigger controls */}
          <div className="flex items-center gap-3 mt-6">
            {!isActive ? (
              <button
                onClick={() => {
                  setIsActive(true);
                  setTimerCount(activeConfig.cycle[0]);
                  setBreatheState(activeConfig.labels[0]);
                  playBell();
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-blue-600 font-bold text-xs text-white transition shadow-md cursor-pointer"
              >
                <Play className="h-4.5 w-4.5 fill-current" />
                <span>Begin Breathing Exercise</span>
              </button>
            ) : (
              <button
                onClick={handleStop}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500 hover:bg-red-600 font-bold text-xs text-white transition shadow-md cursor-pointer"
              >
                <Pause className="h-4.5 w-4.5" />
                <span>Stop and Record</span>
              </button>
            )}
          </div>
        </div>

        {/* Configuration Panel (Right) */}
        <div className="lg:col-span-5 flex flex-col gap-5 glass-panel p-6 bg-opacity-40">
          <div>
            <h3 className="text-md font-bold text-[var(--text-primary)]">Exercise Settings</h3>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1">Tailor the breathing rhythms and audio ambiance</p>
          </div>

          {/* Pacing selection */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Breathing Pacing</span>
            <div className="flex flex-col gap-2">
              {Object.keys(pacingConfigs).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setPacing(key);
                    if (isActive) handleStop();
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold flex justify-between items-center transition ${
                    pacing === key
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] bg-opacity-10 text-[var(--text-primary)]'
                      : 'border-[var(--border)] bg-gray-500 bg-opacity-5 hover:bg-opacity-10 text-[var(--text-secondary)]'
                  }`}
                >
                  <span>{pacingConfigs[key].label}</span>
                  <span className="text-[10px] opacity-70">
                    {pacingConfigs[key].cycle.filter(c => c > 0).join('-')}s
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Soundscapes selector */}
          <div className="flex flex-col gap-2.5">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Ambient Soundscape</span>
              <button
                onClick={() => setSoundOn(!soundOn)}
                className={`p-1.5 rounded-lg border border-[var(--border)] flex items-center justify-center transition cursor-pointer ${
                  soundOn ? 'bg-emerald-500 bg-opacity-10 text-emerald-400 border-emerald-500' : 'text-[var(--text-muted)]'
                }`}
                title="Toggle local synthesized ambient noise"
              >
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'forest', icon: '🌲', label: 'Rain Forest' },
                { id: 'ocean', icon: '🌊', label: 'Ocean Tide' },
                { id: 'space', icon: '🌌', label: 'Cosmo Sky' }
              ].map((themeOpt) => (
                <button
                  key={themeOpt.id}
                  onClick={() => {
                    setTheme(themeOpt.id);
                  }}
                  className={`px-3 py-2.5 rounded-xl border text-[10px] font-bold flex flex-col items-center gap-1.5 transition ${
                    theme === themeOpt.id
                      ? 'border-[var(--accent-primary)] bg-gray-500 bg-opacity-15 text-white'
                      : 'border-[var(--border)] bg-gray-500 bg-opacity-5 text-[var(--text-muted)] hover:text-white'
                  }`}
                >
                  <span className="text-base">{themeOpt.icon}</span>
                  <span>{themeOpt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Coping Toolkit (Highly recommended) */}
          <div className="border-t border-[var(--border)] border-opacity-20 pt-4 flex flex-col gap-3">
            <div className="text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>Evidence-Based Quick Stress Relievers</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => {
                  alert("5-4-3-2-1 Sensory Grounding:\n• Name 5 things you can see around you.\n• Name 4 things you can physically touch.\n• Name 3 things you can hear right now.\n• Name 2 things you can smell.\n• Name 1 thing you can taste.\n\nHelps detach cognitive loops from mock tests.");
                }}
                className="px-3 py-2.5 rounded-xl bg-gray-500 bg-opacity-5 border border-[var(--border)] hover:bg-opacity-10 text-[10px] font-semibold text-[var(--text-secondary)] text-left cursor-pointer"
              >
                👀 5-4-3-2-1 Grounding
              </button>
              <button
                onClick={() => {
                  alert("Progressive Muscle Relaxation (PMR):\n• Clench your fists tightly for 5 seconds.\n• Release completely and focus on the feeling of warmth.\n• Shrug your shoulders to your ears, hold 5 seconds, drop.\n• Tense your legs, hold 5 seconds, relax.\n\nReleases somatic tension from study desk posture.");
                }}
                className="px-3 py-2.5 rounded-xl bg-gray-500 bg-opacity-5 border border-[var(--border)] hover:bg-opacity-10 text-[10px] font-semibold text-[var(--text-secondary)] text-left cursor-pointer"
              >
                💪 Muscle Relaxation
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Session Completed Award Toast */}
      {sessionCompleted && (
        <div className="glass-panel p-4 bg-emerald-500 bg-opacity-10 border-emerald-500 border flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-emerald-500 animate-bounce" />
            <span className="text-xs font-bold text-emerald-400">Mindfulness Session Saved! Added to your meditation logs.</span>
          </div>
          <button 
            onClick={() => setSessionCompleted(false)}
            className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] hover:text-white"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};

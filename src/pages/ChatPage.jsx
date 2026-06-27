import React, { useState, useContext, useRef, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { chatWithAI } from '../services/gemini';
import { Send, HeartHandshake, ShieldAlert, Sparkles } from 'lucide-react';

export const ChatPage = () => {
  const { chatHistory, setChatHistory, apiKey, examContext, journals, setEmergencyActive } = useContext(AppContext);
  
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    // Auto-scroll to bottom of conversation
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory]);

  const handleSend = async (textToSend) => {
    const msg = textToSend || inputMsg;
    if (!msg.trim()) return;

    // Clear text field
    if (!textToSend) setInputMsg('');

    // Append user message
    const userMsg = { sender: 'user', content: msg };
    const updatedHistory = [...chatHistory, userMsg];
    setChatHistory(updatedHistory);

    // Scan for self-harm keywords locally for immediate safety response
    const localEmergencyKeywords = ['suicide', 'die', 'kill myself', 'give up on life', 'don\'t want to live', 'hopeless', 'end it all'];
    if (localEmergencyKeywords.some(keyword => msg.toLowerCase().includes(keyword))) {
      setEmergencyActive(true);
      setChatHistory(prev => [...prev, {
        sender: 'bot',
        content: "🚨 I have detected severe distress. For your safety, normal conversation is paused. Please check the resources in the alert pop-up or call a helpline immediately. We are here to support you."
      }]);
      return;
    }

    setLoading(true);

    try {
      // Gather context
      const examDetails = {
        targetExam: examContext.targetExam,
        weakSubjects: examContext.weakSubjects,
        prepProgress: examContext.prepProgress
      };

      // Summary of recent journals for prompt injection
      const recentJournalsText = journals.slice(0, 2).map(j => {
        return `Date: ${j.date}, Mood: ${j.mood}, Stress Score: ${j.analysis?.stressScore}, Highlights: "${j.text.substring(0, 80)}"`;
      }).join('\n');

      const response = await chatWithAI(apiKey, examDetails, recentJournalsText, updatedHistory);

      if (response.emergencyTriggered) {
        setEmergencyActive(true);
      }

      setChatHistory(prev => [...prev, {
        sender: 'bot',
        content: response.reply,
        copingTip: response.copingTip
      }]);
    } catch (e) {
      console.error(e);
      setChatHistory(prev => [...prev, {
        sender: 'bot',
        content: "I'm having trouble connecting right now. Remember to take a slow deep breath. Focus on your breathing for a moment."
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Pre-configured chip categories
  const promptChips = [
    { label: 'Mock Test Panic', prompt: "I scored badly in my mock exam and I'm panicking about my rank." },
    { label: 'Syllabus Overwhelm', prompt: "The syllabus is too vast. I don't know where to start studying." },
    { label: 'Sleep Fatigue', prompt: "I am studying 10 hours a day but can't sleep or remember anything." },
    { label: 'Parental Pressure', prompt: "I feel like I'm going to disappoint my parents if I fail." }
  ];

  return (
    <div className="max-w-5xl w-full mx-auto flex flex-col h-[80vh] p-4 sm:p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-4 mb-4">
        <div className="flex items-center gap-2">
          <HeartHandshake className="h-6 w-6 text-[var(--accent-primary)]" />
          <div>
            <h2 className="text-xl font-bold">ZenBot Counseling Companion</h2>
            <p className="text-[10px] text-[var(--text-secondary)]">Empathetic mentor for {examContext.targetExam || 'Competitive Exams'}</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500 bg-opacity-10 text-[9px] font-bold text-emerald-500 border border-emerald-500 border-opacity-25 uppercase tracking-wider">
          <Sparkles className="h-3 w-3" /> Safe, supportive space
        </div>
      </div>

      {/* Suggestion Chips Row */}
      <div className="flex flex-wrap items-center gap-2 mb-4 bg-gray-500 bg-opacity-5 p-2.5 rounded-xl border border-[var(--border)]">
        <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Common Questions:</span>
        {promptChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip.prompt)}
            className="text-[11px] px-3.5 py-1.5 rounded-xl border border-[var(--border)] hover:border-blue-400 bg-[var(--bg-secondary)] hover:bg-gray-500 hover:bg-opacity-15 text-[var(--text-secondary)] hover:text-white transition cursor-pointer"
          >
            🔥 {chip.label}
          </button>
        ))}
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-4 mb-4 rounded-2xl bg-black bg-opacity-10 border border-[var(--border)] p-4">
        {chatHistory.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col max-w-[80%] ${
              msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
            }`}
          >
            <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-[var(--accent-primary)] text-white rounded-br-none'
                : 'glass-panel border-[var(--border)] text-[var(--text-primary)] rounded-bl-none'
            }`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
              
              {/* Optional embedded coping card inside bot message */}
              {msg.copingTip && (
                <div className="mt-3 p-2.5 rounded-xl bg-gray-500 bg-opacity-15 border border-[var(--border)] text-[10px] font-semibold text-emerald-400 flex items-center gap-1.5">
                  🧘‍♂️ Activity tip: {msg.copingTip}
                </div>
              )}
            </div>
            <span className="text-[9px] text-[var(--text-muted)] mt-1 px-1 capitalize">
              {msg.sender === 'user' ? 'You' : 'ZenBot'}
            </span>
          </div>
        ))}
        {loading && (
          <div className="self-start flex flex-col items-start gap-1">
            <div className="glass-panel p-4 border-[var(--border)] rounded-2xl rounded-bl-none text-xs text-[var(--text-secondary)] italic flex items-center gap-1.5 bg-opacity-30">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              <span>ZenBot is drafting response...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef}></div>
      </div>

      {/* Input Row */}
      <div className="flex gap-2.5">
        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask ZenBot: 'My prep progress is slow', 'How to manage time?'..."
          className="flex-1 input-field text-sm"
        />
        <button
          onClick={() => handleSend()}
          disabled={loading || !inputMsg.trim()}
          className="px-5 rounded-xl bg-[var(--accent-primary)] hover:bg-blue-600 disabled:opacity-50 text-white flex items-center justify-center transition cursor-pointer"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </div>
    </div>
  );
};

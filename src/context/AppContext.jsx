import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

const initialExamContext = {
  targetExam: 'UPSC',
  examDate: new Date(Date.now() + 87 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 87 days countdown
  prepProgress: 55,
  weakSubjects: ['Economics', 'History', 'Polity']
};

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [examContext, setExamContext] = useState(() => {
    const saved = localStorage.getItem('exam_context');
    return saved ? JSON.parse(saved) : initialExamContext;
  });
  const [journals, setJournals] = useState(() => {
    const saved = localStorage.getItem('journals');
    return saved ? JSON.parse(saved) : [];
  });
  const [chatHistory, setChatHistory] = useState(() => {
    const saved = localStorage.getItem('chat_history');
    return saved ? JSON.parse(saved) : [
      { sender: 'bot', content: 'Hello! I am ZenBot, your mental well-being companion. How are you holding up today?' }
    ];
  });
  const [meditationMinutes, setMeditationMinutes] = useState(() => {
    return parseInt(localStorage.getItem('meditation_minutes') || '0', 10);
  });
  const [streaks, setStreaks] = useState(() => {
    const saved = localStorage.getItem('streaks');
    return saved ? JSON.parse(saved) : { journalStreak: 3, meditationStreak: 2, moodImprovement: 8 };
  });
  const [currentPersona, setCurrentPersona] = useState('None');
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [todayBalancePlan, setTodayBalancePlan] = useState({
    studyHours: 6,
    breakHours: 1.5,
    exerciseMin: 20,
    meditationMin: 10,
    sleepHours: 7.5
  });

  // Apply theme class to HTML element
  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('exam_context', JSON.stringify(examContext));
  }, [examContext]);

  useEffect(() => {
    localStorage.setItem('journals', JSON.stringify(journals));
    // Calculate journal streaks
    if (journals.length > 0) {
      // Basic mock calculation or real streak tracking
      const newStreak = Math.max(1, Math.min(30, Math.floor(journals.length * 1.5)));
      setStreaks(prev => ({ ...prev, journalStreak: newStreak }));
    }
  }, [journals]);

  useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem('meditation_minutes', meditationMinutes.toString());
    const newMedStreak = Math.max(1, Math.floor(meditationMinutes / 10));
    setStreaks(prev => ({ ...prev, meditationStreak: newMedStreak }));
  }, [meditationMinutes]);

  useEffect(() => {
    localStorage.setItem('streaks', JSON.stringify(streaks));
  }, [streaks]);

  // Load Persona Presets
  const loadPersona = (personaName) => {
    setCurrentPersona(personaName);
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    let targetExam = 'JEE';
    let prepProgress = 60;
    let weakSubjects = ['Mathematics'];
    let personaJournals = [];
    let chatHist = [];
    let medMin = 0;
    let streakData = { journalStreak: 0, meditationStreak: 0, moodImprovement: 0 };
    let plan = { studyHours: 6, breakHours: 1.5, exerciseMin: 20, meditationMin: 10, sleepHours: 7.5 };

    if (personaName === 'Highly Stressed NEET') {
      targetExam = 'NEET';
      prepProgress = 75;
      weakSubjects = ['Physics', 'Chemistry (Organic)'];
      medMin = 5;
      streakData = { journalStreak: 5, meditationStreak: 1, moodImprovement: -12 };
      plan = { studyHours: 11, breakHours: 0.5, exerciseMin: 0, meditationMin: 5, sleepHours: 4.5 };
      
      personaJournals = [
        {
          id: 'p1-1',
          date: new Date(now - 4 * oneDay).toISOString(),
          text: "Mock test scores are dropping. Physics questions on thermodynamics were so confusing. I only got 4 hours of sleep and woke up with a headache.",
          mood: 'Exhausted',
          analysis: {
            overallScore: 42, moodScore: 35, stressScore: 85, motivationScore: 50, sleepScore: 40,
            burnoutRisk: "High",
            burnoutPrediction: "Your stress is rising sharply due to sleep deficits. High probability of burnout in 6 days.",
            detectedTriggers: [{ trigger: "Poor Sleep", intensity: 90 }, { trigger: "Exam Fear", intensity: 80 }],
            cognitiveDistortions: ["Catastrophizing"],
            explainabilityReasons: [{ text: "scores are dropping... only got 4 hours of sleep", type: "Indicates sleep deprivation and panic", confidence: 92 }],
            personalizedCopingRecommendations: ["Go to sleep before 10:30 PM", "Do a 5-minute breathing bubble exercise"],
            supportiveMessage: "NEET is highly competitive, but studying while sleep-deprived yields zero retention.",
            studyPlannerSuggest: { studyHours: 8, breakHours: 2, exerciseMin: 15, meditationMin: 15, sleepHours: 8 }
          }
        },
        {
          id: 'p1-2',
          date: new Date(now - 3 * oneDay).toISOString(),
          text: "My parents called and asked if my mock scores are enough for a government seat. I feel so much pressure, my chest feels tight.",
          mood: 'Stressed',
          analysis: {
            overallScore: 38, moodScore: 30, stressScore: 88, motivationScore: 45, sleepScore: 50,
            burnoutRisk: "High",
            burnoutPrediction: "External expectations are multiplying your stress. High probability of burnout in 4 days.",
            detectedTriggers: [{ trigger: "Family Pressure", intensity: 92 }, { trigger: "Exam Fear", intensity: 85 }],
            cognitiveDistortions: ["Mind Reading"],
            explainabilityReasons: [{ text: "My parents called... if my mock scores are enough", type: "Family pressure and expectation stress", confidence: 95 }],
            personalizedCopingRecommendations: ["Write down 3 personal achievements outside NEET", "Do 10 minutes of box breathing"],
            supportiveMessage: "Your score does not define your relationship with your parents or your value as a person.",
            studyPlannerSuggest: { studyHours: 7, breakHours: 2.5, exerciseMin: 20, meditationMin: 20, sleepHours: 7.5 }
          }
        },
        {
          id: 'p1-3',
          date: new Date(now - 2 * oneDay).toISOString(),
          text: "I studied for 12 hours straight. Did 150 physics MCQ questions but I feel like I've forgotten everything I did in biology. I can't concentrate anymore.",
          mood: 'Exhausted',
          analysis: {
            overallScore: 32, moodScore: 25, stressScore: 92, motivationScore: 35, sleepScore: 35,
            burnoutRisk: "High",
            burnoutPrediction: "You are experiencing mental saturation (brain fatigue). Burnout is actively occurring.",
            detectedTriggers: [{ trigger: "Time Management", intensity: 85 }, { trigger: "Poor Sleep", intensity: 88 }],
            cognitiveDistortions: ["All-or-nothing thinking"],
            explainabilityReasons: [{ text: "studied for 12 hours straight... feel like I've forgotten everything", type: "Cognitive exhaustion/overstudy", confidence: 94 }],
            personalizedCopingRecommendations: ["Take a complete 12-hour break from studies", "Go for a screen-free walk in nature"],
            supportiveMessage: "More hours do not equal better ranks when your brain is saturated. Rest is productive.",
            studyPlannerSuggest: { studyHours: 5, breakHours: 3, exerciseMin: 30, meditationMin: 15, sleepHours: 8.5 }
          }
        },
        {
          id: 'p1-4',
          date: new Date(now - oneDay).toISOString(),
          text: "Wasted half the day procrastinating on YouTube because I was too scared to open the chemistry module. I hate myself. I'm falling behind.",
          mood: 'Sad',
          analysis: {
            overallScore: 30, moodScore: 20, stressScore: 90, motivationScore: 30, sleepScore: 50,
            burnoutRisk: "High",
            burnoutPrediction: "Procrastination here is an emotional coping mechanism for anxiety. High burnout indicators.",
            detectedTriggers: [{ trigger: "Procrastination", intensity: 88 }, { trigger: "Negative Self Talk", intensity: 85 }],
            cognitiveDistortions: ["Labeling", "Catastrophizing"],
            explainabilityReasons: [{ text: "I hate myself... too scared to open the chemistry module", type: "Self-criticism and anxiety avoidance", confidence: 91 }],
            personalizedCopingRecommendations: ["Forgive yourself for today's delay", "Set a micro-goal: review just 5 chemistry formulas"],
            supportiveMessage: "Procrastination is not laziness; it is your brain trying to escape stress. Be kind to yourself.",
            studyPlannerSuggest: { studyHours: 6, breakHours: 2, exerciseMin: 20, meditationMin: 10, sleepHours: 7.5 }
          }
        }
      ];

      chatHist = [
        { sender: 'bot', content: "Hello! I noticed you are preparing for NEET and your recent entries suggest severe burnout and family pressure. I'm here for you. How are you holding up right now?" },
        { sender: 'user', content: "I feel like a complete failure. My mock scores won't get me anywhere close to a government college." },
        { sender: 'bot', content: "I hear you, and those feelings are completely valid given the massive pressure you are under. But please remember: a mock test score is a compass pointing to what you need to revise, not a billboard predicting your future. NEET is tough, but you are not a failure for finding it hard. Let's focus on one small topic today. What if we just review Organic Chemistry basics for 20 minutes?" }
      ];

    } else if (personaName === 'Stressed UPSC') {
      targetExam = 'UPSC';
      prepProgress = 50;
      weakSubjects = ['Indian Economy', 'Ancient History'];
      medMin = 15;
      streakData = { journalStreak: 7, meditationStreak: 3, moodImprovement: -5 };
      plan = { studyHours: 8, breakHours: 2, exerciseMin: 15, meditationMin: 15, sleepHours: 6.5 };
      
      personaJournals = [
        {
          id: 'p2-1',
          date: new Date(now - 3 * oneDay).toISOString(),
          text: "Haven't left my room or met a single friend in three weeks. Feeling incredibly isolated. The UPSC syllabus is so massive, I feel like a ghost.",
          mood: 'Sad',
          analysis: {
            overallScore: 48, moodScore: 40, stressScore: 75, motivationScore: 60, sleepScore: 60,
            burnoutRisk: "Medium",
            burnoutPrediction: "Severe social isolation is eroding your resilience. Burnout risk will turn High in 5 days.",
            detectedTriggers: [{ trigger: "Social Isolation", intensity: 90 }, { trigger: "Time Management", intensity: 70 }],
            cognitiveDistortions: ["None"],
            explainabilityReasons: [{ text: "Haven't left my room... met a single friend in three weeks", type: "Social isolation and loneliness", confidence: 96 }],
            personalizedCopingRecommendations: ["Call a friend or family member for a 15-minute chat", "Study in a public library or cafe today"],
            supportiveMessage: "Isolation is a silent energy drainer. Human connection is vital for mental stamina.",
            studyPlannerSuggest: { studyHours: 7, breakHours: 2, exerciseMin: 20, meditationMin: 10, sleepHours: 7.5 }
          }
        },
        {
          id: 'p2-2',
          date: new Date(now - 2 * oneDay).toISOString(),
          text: "Struggling with current affairs and GS Paper 3. Economic concepts like fiscal deficits are confusing. I feel incompetent compared to other aspirants.",
          mood: 'Stressed',
          analysis: {
            overallScore: 45, moodScore: 35, stressScore: 80, motivationScore: 55, sleepScore: 55,
            burnoutRisk: "High",
            burnoutPrediction: "Social comparison is triggering impostor syndrome. High burnout risk if mindset persists.",
            detectedTriggers: [{ trigger: "Low Confidence", intensity: 85 }, { trigger: "Negative Self Talk", intensity: 80 }],
            cognitiveDistortions: ["Mind Reading"],
            explainabilityReasons: [{ text: "feel incompetent compared to other aspirants", type: "Impostor syndrome and comparison stress", confidence: 93 }],
            personalizedCopingRecommendations: ["Limit checking UPSC forums or aspirants channels", "Revise a topic you are strong in to rebuild confidence"],
            supportiveMessage: "Every UPSC topper was once confused by GS Paper 3. They just didn't stop trying. You are on your own timeline.",
            studyPlannerSuggest: { studyHours: 6, breakHours: 2, exerciseMin: 30, meditationMin: 15, sleepHours: 8 }
          }
        },
        {
          id: 'p2-3',
          date: new Date(now - oneDay).toISOString(),
          text: "Is UPSC even worth it? I am 25 years old. All my college friends are earning, traveling, getting married. I am sitting in this dark room solving daily answer writing. I feel so hopeless.",
          mood: 'Sad',
          analysis: {
            overallScore: 36, moodScore: 28, stressScore: 88, motivationScore: 30, sleepScore: 50,
            burnoutRisk: "High",
            burnoutPrediction: "Existential exam doubt and comparison. Burnout is high. High probability of dropping motivation.",
            detectedTriggers: [{ trigger: "Social Isolation", intensity: 85 }, { trigger: "Negative Self Talk", intensity: 90 }],
            cognitiveDistortions: ["All-or-nothing thinking"],
            explainabilityReasons: [{ text: "friends are earning... I feel so hopeless", type: "Comparison stress and hopelessness", confidence: 95 }],
            personalizedCopingRecommendations: ["Do a grounding exercise", "Take half a day off to write down your core 'Why' for UPSC"],
            supportiveMessage: "Choosing UPSC is a bold, long-term dream. Do not compare your seed-stage with someone else's harvest.",
            studyPlannerSuggest: { studyHours: 5, breakHours: 3, exerciseMin: 25, meditationMin: 15, sleepHours: 8 }
          }
        }
      ];

      chatHist = [
        { sender: 'bot', content: "Hi there. Preparing for UPSC is a long, mentally taxing journey. I see you are feeling isolated and questioning your path. I'm here to listen." },
        { sender: 'user', content: "Yeah, I feel like I'm wasting my youth in a single room." },
        { sender: 'bot', content: "It's completely natural to feel that way. UPSC is unique because of its long timeline. Seeing peers move on in life creates immense FOMO. But remember, the impact and service you are aiming for are different. However, you cannot do this by sacrificing your mental health. Let's schedule a study session at a local park or library tomorrow, and promise me you will call an old friend tonight." }
      ];

    } else if (personaName === 'Recovered Student') {
      targetExam = 'GATE';
      prepProgress = 85;
      weakSubjects = ['Compiler Design'];
      medMin = 90;
      streakData = { journalStreak: 12, meditationStreak: 6, moodImprovement: 15 };
      plan = { studyHours: 6, breakHours: 2, exerciseMin: 30, meditationMin: 15, sleepHours: 8 };

      personaJournals = [
        {
          id: 'p3-1',
          date: new Date(now - 3 * oneDay).toISOString(),
          text: "Woke up with slight anxiety about the GATE syllabus, but I did a 10-minute meditation immediately. Felt much better and completed 3 hours of Data Structures revision.",
          mood: 'Okay',
          analysis: {
            overallScore: 75, moodScore: 70, stressScore: 45, motivationScore: 80, sleepScore: 75,
            burnoutRisk: "Low",
            burnoutPrediction: "Healthy coping mechanisms are mitigating stress. Burnout risk remains low (12%).",
            detectedTriggers: [{ trigger: "Exam Fear", intensity: 40 }],
            cognitiveDistortions: ["None"],
            explainabilityReasons: [{ text: "did a 10-minute meditation... felt much better", type: "Effective coping application", confidence: 90 }],
            personalizedCopingRecommendations: ["Continue morning meditation", "Begin reviewing Compiler Design in 45-min blocks"],
            supportiveMessage: "You are actively steering your well-being. Excellent awareness.",
            studyPlannerSuggest: { studyHours: 6, breakHours: 2, exerciseMin: 20, meditationMin: 10, sleepHours: 8 }
          }
        },
        {
          id: 'p3-2',
          date: new Date(now - 2 * oneDay).toISOString(),
          text: "Scored 68/100 in the mock test. Usually, this would throw me into a loop, but I just analyzed my errors in Algorithms and felt good about my preparation progress.",
          mood: 'Happy',
          analysis: {
            overallScore: 84, moodScore: 82, stressScore: 35, motivationScore: 88, sleepScore: 80,
            burnoutRisk: "Low",
            burnoutPrediction: "Resilience is high. Excellent ability to decouple self-worth from scores.",
            detectedTriggers: [{ trigger: "Low Confidence", intensity: 30 }],
            cognitiveDistortions: ["None"],
            explainabilityReasons: [{ text: "analyzed my errors... felt good about prep progress", type: "Constructive diagnostic mindset", confidence: 94 }],
            personalizedCopingRecommendations: ["Maintain mock test analysis logs", "Reward yourself with a leisure activity tonight"],
            supportiveMessage: "Amazing perspective! Using mocks as learning pathways is the hallmark of success.",
            studyPlannerSuggest: { studyHours: 6, breakHours: 2, exerciseMin: 30, meditationMin: 10, sleepHours: 8 }
          }
        },
        {
          id: 'p3-3',
          date: new Date(now - oneDay).toISOString(),
          text: "Went for a 20-minute jog in the evening. Algorithms revision went smoothly. Feeling balanced and in control of my study routine.",
          mood: 'Happy',
          analysis: {
            overallScore: 88, moodScore: 88, stressScore: 25, motivationScore: 90, sleepScore: 85,
            burnoutRisk: "Low",
            burnoutPrediction: "Optimal student well-being. Burnout risk is negligible (5%). Keep it up.",
            detectedTriggers: [{ trigger: "Time Management", intensity: 20 }],
            cognitiveDistortions: ["None"],
            explainabilityReasons: [{ text: "Went for a 20-minute jog... Feeling balanced and in control", type: "Active life-study balance", confidence: 96 }],
            personalizedCopingRecommendations: ["Spread this routine to the next week", "Practice deep breathing when transition topics"],
            supportiveMessage: "This balance is your superpower. Sustainable efforts lead to outstanding achievements.",
            studyPlannerSuggest: { studyHours: 6, breakHours: 2, exerciseMin: 25, meditationMin: 15, sleepHours: 8 }
          }
        }
      ];

      chatHist = [
        { sender: 'bot', content: "Hello! I am happy to see you are maintaining such a healthy study-life balance. How is your preparation going?" },
        { sender: 'user', content: "It's going well. I feel focused and I'm not stressing too much about the final score." },
        { sender: 'bot', content: "That is fantastic! By focusing on the process rather than the outcome, and integrating meditation and exercise, you are maximizing your cognitive efficiency. Keep this routine, and remember I'm here if you ever feel the balance slip." }
      ];
    }

    setExamContext({
      targetExam,
      examDate: new Date(now + 87 * oneDay).toISOString().split('T')[0],
      prepProgress,
      weakSubjects
    });
    setJournals(personaJournals);
    setChatHistory(chatHist);
    setMeditationMinutes(medMin);
    setStreaks(streakData);
    setTodayBalancePlan(plan);
    setEmergencyActive(false);
  };

  const resetData = () => {
    localStorage.clear();
    setApiKey('');
    setExamContext(initialExamContext);
    setJournals([]);
    setChatHistory([
      { sender: 'bot', content: 'Hello! I am ZenBot, your mental well-being companion. How are you holding up today?' }
    ]);
    setMeditationMinutes(0);
    setStreaks({ journalStreak: 0, meditationStreak: 0, moodImprovement: 0 });
    setCurrentPersona('None');
    setEmergencyActive(false);
    setTodayBalancePlan({
      studyHours: 6,
      breakHours: 1.5,
      exerciseMin: 20,
      meditationMin: 10,
      sleepHours: 7.5
    });
  };

  return (
    <AppContext.Provider value={{
      theme, setTheme,
      apiKey, setApiKey,
      examContext, setExamContext,
      journals, setJournals,
      chatHistory, setChatHistory,
      meditationMinutes, setMeditationMinutes,
      streaks, setStreaks,
      currentPersona, setCurrentPersona,
      loadPersona,
      resetData,
      emergencyActive, setEmergencyActive,
      todayBalancePlan, setTodayBalancePlan
    }}>
      {children}
    </AppContext.Provider>
  );
};

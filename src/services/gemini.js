import { GoogleGenerativeAI } from '@google/generative-ai';
import { analyzeJournalPrompt, chatCounselorPrompt, dailyReflectionPrompt } from '../prompts/templates';

// Helper to sanitize JSON response from Gemini
const cleanJSONResponse = (text) => {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '');
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  cleaned = cleaned.trim();
  return JSON.parse(cleaned);
};

// Generative AI service
export const analyzeJournalWithAI = async (apiKey, entryText, recentHistory = []) => {
  if (!apiKey) {
    return simulateJournalAnalysis(entryText, recentHistory);
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const prompt = analyzeJournalPrompt(entryText, JSON.stringify(recentHistory));
    
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return cleanJSONResponse(responseText);
  } catch (error) {
    console.error('Error analyzing journal with Gemini:', error);
    // Fallback to simulation if call fails
    return simulateJournalAnalysis(entryText, recentHistory);
  }
};

export const chatWithAI = async (apiKey, examContext, recentJournals, conversationHistory) => {
  if (!apiKey) {
    return simulateChatResponse(conversationHistory, examContext);
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const prompt = chatCounselorPrompt(examContext, recentJournals, conversationHistory);
    
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return cleanJSONResponse(responseText);
  } catch (error) {
    console.error('Error with chat counselor Gemini:', error);
    return simulateChatResponse(conversationHistory, examContext);
  }
};

export const generateReflectionWithAI = async (apiKey, todayJournals, examContext) => {
  if (!apiKey) {
    return simulateReflection(todayJournals, examContext);
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const prompt = dailyReflectionPrompt(todayJournals, examContext);
    
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return cleanJSONResponse(responseText);
  } catch (error) {
    console.error('Error with reflection generator Gemini:', error);
    return simulateReflection(todayJournals, examContext);
  }
};

/* --- HIGH-FIDELITY SIMULATION MODE --- */

const simulateJournalAnalysis = (entryText, recentHistory) => {
  const textLower = entryText.toLowerCase();
  
  // Basic heuristic keyword-detection for mock values
  let mood = 70;
  let stress = 50;
  let sleep = 65;
  let motivation = 70;
  let burnoutRisk = 'Low';
  let distortions = [];
  let triggers = [];
  let explainText = '';
  let advice = [];
  let quote = '';
  let studyHours = 6;
  
  if (textLower.includes('fail') || textLower.includes('hopeless') || textLower.includes('give up') || textLower.includes('can\'t take')) {
    mood = 35;
    stress = 88;
    motivation = 40;
    burnoutRisk = 'High';
    distortions.push('Catastrophizing', 'All-or-nothing thinking');
    triggers.push({ trigger: 'Exam Fear', intensity: 90 }, { trigger: 'Negative Self Talk', intensity: 85 });
    explainText = entryText.substring(0, 100) + '...';
    advice = [
      'Stop studying immediately and engage in a 5-minute Box Breathing exercise.',
      'Set an absolute boundary: zero study after 10:00 PM today.',
      'Reach out to someone you trust and tell them you are feeling overwhelmed.'
    ];
    quote = "You don't have to conquer the whole mountain today. Just focus on taking the next step.";
    studyHours = 4;
  } else if (textLower.includes('tired') || textLower.includes('exhausted') || textLower.includes('sleep') || textLower.includes('burnout')) {
    mood = 45;
    stress = 78;
    sleep = 40;
    motivation = 55;
    burnoutRisk = 'High';
    distortions.push('Overgeneralization');
    triggers.push({ trigger: 'Poor Sleep', intensity: 90 }, { trigger: 'Time Management', intensity: 75 });
    explainText = entryText.match(/tired|exhaust|sleep/i) ? 'Mentioned exhaustion and sleep deficits.' : 'User displays signs of fatigue.';
    advice = [
      'Implement a strict sleep hygiene routine: screens off 45 mins before bedtime.',
      'Perform Progressive Muscle Relaxation (PMR) in the Mindfulness tab before sleeping.',
      'Reduce study slots tomorrow by 2 hours and schedule a walk outside.'
    ];
    quote = "Your productivity is not a measure of your human worth. Rest is a necessity, not a reward.";
    studyHours = 5;
  } else if (textLower.includes('mock') || textLower.includes('test') || textLower.includes('marks') || textLower.includes('score')) {
    mood = 58;
    stress = 72;
    motivation = 65;
    burnoutRisk = 'Medium';
    distortions.push('Labeling');
    triggers.push({ trigger: 'Exam Fear', intensity: 80 }, { trigger: 'Low Confidence', intensity: 70 });
    explainText = 'High correlation of stress with mock test performances.';
    advice = [
      'Remind yourself: mock exams are diagnostics to find weaknesses, not predictive assessments of your final rank.',
      'Perform a 2-minute Physical Reset: stand up, shake your arms, release jaw tension.',
      'Focus on reviewing the step-by-step logic of the questions you got wrong rather than the raw score.'
    ];
    quote = "Do not let a number define your capability. Mock tests are designed to expose gaps so you can fill them.";
    studyHours = 6;
  } else {
    // Normal / balanced entry
    mood = 78;
    stress = 42;
    sleep = 70;
    motivation = 82;
    burnoutRisk = 'Low';
    distortions = ['None'];
    triggers.push({ trigger: 'Time Management', intensity: 50 });
    explainText = 'Student shows balanced stress levels and constructive focus.';
    advice = [
      'Maintain your current routine, it is working well.',
      'Engage in a 5-minute gratitude journaling session before sleeping.',
      'Ensure you do a quick 20-minute physical exercise today.'
    ];
    quote = "Consistency is the compound interest of self-improvement. Keep going, you've got this.";
  }

  // Inject user triggers if custom terms are searched
  if (textLower.includes('parent') || textLower.includes('family') || textLower.includes('dad') || textLower.includes('mom')) {
    triggers.push({ trigger: 'Family Pressure', intensity: 80 });
  }
  if (textLower.includes('procrastinate') || textLower.includes('waste') || textLower.includes('delay')) {
    triggers.push({ trigger: 'Procrastination', intensity: 75 });
  }

  const overallScore = Math.round((mood + (100 - stress) + sleep + motivation) / 4);

  return {
    overallScore,
    moodScore: mood,
    stressScore: stress,
    motivationScore: motivation,
    sleepScore: sleep,
    burnoutRisk,
    burnoutPrediction: `Based on your recent writing style and triggers, your stress levels are ${stress > 70 ? 'elevated' : 'stable'}. The probability of burnout in the next 10 days is ${stress > 75 ? '72%' : '28%'}. Keep using coping techniques to maintain balance.`,
    detectedTriggers: triggers,
    cognitiveDistortions: distortions.length > 0 ? distortions : ['None'],
    explainabilityReasons: [
      {
        text: entryText.length > 120 ? entryText.substring(0, 120) + '...' : entryText,
        type: `Indicates trigger: ${triggers.map(t => t.trigger).join(', ')}`,
        confidence: 88
      }
    ],
    personalizedCopingRecommendations: advice,
    supportiveMessage: quote,
    studyPlannerSuggest: {
      studyHours,
      breakHours: Math.max(1, 10 - studyHours - 6),
      exerciseMin: stress > 70 ? 30 : 20,
      meditationMin: stress > 70 ? 15 : 10,
      sleepHours: sleep < 60 ? 8 : 7
    }
  };
};

const simulateChatResponse = (conversationHistory, examContext) => {
  const lastMessage = conversationHistory[conversationHistory.length - 1].content.toLowerCase();
  
  // Emergency Mode Check
  const emergencyKeywords = ['suicide', 'die', 'kill myself', 'give up on life', 'don\'t want to live', 'hopeless', 'end it all'];
  if (emergencyKeywords.some(keyword => lastMessage.includes(keyword))) {
    return {
      reply: "I hear how much pain and weight you are carrying, but I am an AI, not a professional counselor. Because your safety is extremely important, please reach out to professional support networks. You don't have to carry this alone. Please talk to a trusted family member, friend, or call a wellness helpline immediately.",
      emergencyTriggered: true,
      copingTip: "Take a deep breath and contact the AASRA helpline at +91-9820466726."
    };
  }

  let reply = '';
  let copingTip = '';

  if (lastMessage.includes('mock') || lastMessage.includes('test') || lastMessage.includes('fail') || lastMessage.includes('score')) {
    reply = `I completely understand how crushing a bad mock test score can feel, especially when preparing for ${examContext.targetExam || 'your exams'}. \n\nMock tests are not final verdicts. They are diagnostic tools to show you exactly where the gaps are. In fact, getting a question wrong in a mock test is a win—it means you won't make that exact mistake on the final day. Let's list the weak topics (like ${examContext.weakSubjects?.join(', ') || 'your hard subjects'}) and review them systematically rather than worrying about the raw percentage.`;
    copingTip = "Practice the 5-4-3-2-1 grounding technique to release test anxiety.";
  } else if (lastMessage.includes('sleep') || lastMessage.includes('tired') || lastMessage.includes('exhaust')) {
    reply = `Exhaustion is a serious warning sign. If you are sleeping poorly, your brain can't process or consolidate the information you studied. For ${examContext.targetExam || 'competitive tests'}, 6 hours of sleep is the absolute minimum, but 7-8 is ideal. \n\nTry to set a 'digital sundown' today. Turn off your study materials and phone 30 minutes before sleep. Let's prioritize physical rest today so you can study with 100% focus tomorrow.`;
    copingTip = "Do a 2-minute Progressive Muscle Relaxation cycle before closing your eyes.";
  } else if (lastMessage.includes('syllab') || lastMessage.includes('huge') || lastMessage.includes('vast') || lastMessage.includes('finish')) {
    reply = `The sheer volume of the ${examContext.targetExam || 'competitive exam'} syllabus causes major overwhelm. The trick is to stop staring at the entire mountain. \n\nBreak your day into tiny, atomic goals. Instead of saying 'I will finish this whole chapter today', say 'I will read 5 pages in the next 45 minutes.' Master those 5 pages, take a break, then move to the next. You build a castle brick by brick, not all at once.`;
    copingTip = "Set a timer for 25 minutes (Pomodoro) and study just one subtopic, then stop.";
  } else if (lastMessage.includes('parent') || lastMessage.includes('family') || lastMessage.includes('pressure') || lastMessage.includes('expect')) {
    reply = `Family expectations can weigh heavier than the syllabus itself. It comes from a place of love and anxiety for your future, but it creates intense pressure. \n\nRemember: your worth is not tied to a single exam result. Try to have an open, calm chat with your parents during a relaxed moment. Let them know you are giving it your absolute best, and that their support and trust help you perform better than pressure.`;
    copingTip = "Write down three things you appreciate about yourself that have nothing to do with exams.";
  } else {
    if (conversationHistory && conversationHistory.length > 1) {
      reply = `I hear you. Preparing for ${examContext.targetExam || 'your test'} calls for a lot of resilience, and it is natural to look for direction. \n\nTell me more about what is on your mind. Are you struggling with mock test scores, sleep fatigue, study-life balance planning, or feeling pressure from expectations? I can suggest specific exercises or help you structure your study targets.`;
      copingTip = "Try writing down your three primary concerns to externalize them.";
    } else {
      reply = `Hello! I am ZenBot, your mental well-being companion. Preparing for ${examContext.targetExam || 'competitive exams'} is a challenging journey, and it is normal to feel stressed or anxious at times. \n\nI can help you build coping strategies, break down your goals, or analyze your journals. How are you feeling today? Are you facing syllabus overwhelm, mock test fatigue, or just need a calm space to vent?`;
      copingTip = "Take a slow, deep breath: inhale for 4 seconds, hold for 4, exhale for 4.";
    }
  }

  return {
    reply,
    emergencyTriggered: false,
    copingTip
  };
};

const simulateReflection = (todayJournals, examContext) => {
  const count = todayJournals.length;
  
  if (count === 0) {
    return {
      summary: "You didn't log any journals today. Remember, even a brief daily reflection helps keep track of your mental space.",
      achievements: ["Maintained exam readiness state"],
      tomorrowFocus: `Log your mood in the morning and review your weak subject: ${examContext.weakSubjects?.[0] || 'your core subjects'}.`,
      motivationQuote: "What lies behind us and what lies before us are tiny matters compared to what lies within us. - Ralph Waldo Emerson"
    };
  }

  const averageStress = Math.round(todayJournals.reduce((acc, curr) => acc + (curr.analysis?.stressScore || 50), 0) / count);
  const averageMood = Math.round(todayJournals.reduce((acc, curr) => acc + (curr.analysis?.moodScore || 70), 0) / count);

  return {
    summary: `Today, you completed ${count} check-in(s). Your average mood was ${averageMood}/100 and stress was ${averageStress}/100. ${averageStress > 70 ? 'You faced significant pressure today.' : 'You managed to stay relatively balanced.'}`,
    achievements: [
      "Logged your emotions honestly",
      "Prioritized mental reflection amid exam stress",
      averageStress > 70 ? "Recognized stress triggers early" : "Maintained healthy mood boundary"
    ],
    tomorrowFocus: `Practice Pomodoro technique for ${examContext.weakSubjects?.[0] || 'study sessions'} and enforce a study break every 90 minutes.`,
    motivationQuote: "It is not the mountain we conquer, but ourselves. - Sir Edmund Hillary"
  };
};

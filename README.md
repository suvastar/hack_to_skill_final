# 🧠 ZenExam: AI-Powered Mental Well-being Companion

ZenExam is a premium, Generative AI-powered wellness tracking application designed specifically for students preparing for high-stakes competitive examinations and board tests (e.g., **NEET, JEE, UPSC, GATE, CAT, CLAT**). 

Milestone exams often place students under immense stress, fatigue, and self-doubt. ZenExam goes beyond static checklist trackers by using Generative AI to analyze daily journaling, identify hidden emotional triggers, predict burnout thresholds, customize coping techniques, and offer empathetic counseling guidance in real-time.

---

## ✨ Key Features

1. **AI Wellness Index Matrix**: A daily dashboard detailing indices for Mood, Sleep, Stress, and Motivation, aggregating into an overall Wellness Score.
2. **Burnout Risk Forecasting**: Evaluates semantic patterns in journals over 7 days to calculate saturation risk (Low, Medium, High) and days-to-burnout probability.
3. **AI Stress Trigger Detection**: Extracts precise recurring triggers (e.g., *Exam Fear, Family Pressure, Time Management, Procrastination, Low Confidence*) and ranks them on a frequency chart.
4. **AI Explainability**: Highlights the exact evidentiary quotes from the student's journal that triggered the stress alerts, detailing the category and confidence percentage (e.g., 92% confidence).
5. **ZenBot Counselor**: An empathetic, exam-context-aware conversational AI companion. ZenBot understands the specific pressures of your target exam (UPSC's vast syllabus, NEET's speed, JEE's conceptual toughness) and shapes advice accordingly.
6. **Distress Emergency Mode Intercept**: Responsible AI safeguarding. If suicidal ideation or deep hopelessness phrases are detected in chat or journaling, the interface immediately halts normal chat and prompts 24/7 national helplines (KIRAN, AASRA, Tele-MANAS).
7. **Voice Journaling (Dictation)**: Integrates the HTML5 Web Speech Recognition API so students can speak their thoughts aloud instead of typing.
8. **Interactive Breathing bubble**: Visual breathing trainer (supporting Box Breathing, Calming 4-7-8, Focus 4-2-4 paces) with toggles for visual skins (Forest, Ocean, Space).
9. **Dynamic Audio Synthesis**: Features an offline-ready soundscapes synthesiser using the HTML5 Web Audio API to play ambient sounds (Meditation Bell, Ocean Tide waves, Forest Rain) without loading heavy external assets.
10. **Custom Study-Life Balance Planner**: Recommends personalized breakdowns for study, rest breaks, exercise, meditation, and sleep targets based on stress indices.
11. **Printable Wellness Exporter**: Generates a Weekly Mental Wellness report styled for paper printing or saving directly to PDF to share with parents, mentors, or therapists.
12. **Privacy First & PWA Ready**: Your data is yours. All journals, configuration flags, and chat histories are saved solely within your browser's local sandbox (`localStorage`). Your API Key never leaves your browser.

---

## 🛠️ Technology Stack

- **Framework**: [React 18](https://react.dev/) + [Vite 5](https://vitejs.dev/)
- **Styling**: Vanilla CSS (Variables-based Dark/Light themes, custom keyframe animations, glassmorphism backdrops)
- **Icons**: [Lucide React](https://lucide.dev/)
- **AI Integrations**: [@google/generative-ai SDK](https://www.npmjs.com/package/@google/generative-ai) (Gemini 2.5 Flash)
- **Input Engine**: Web Speech Recognition API
- **Audio Synthesizer**: Web Audio API (Oscillators, Gains, lowpass modulation, noise buffers)

---

## 📂 Project Architecture

The project maintains a modular structure isolating templates, global context, services, and sub-pages:

```
src/
├── components/
│   ├── DailyCheckIn.jsx     # One-click emoji mood log widget
│   ├── EmergencyModal.jsx   # Safe distress helpline overlay
│   ├── Footer.jsx           # Privacy status and offline PWA notice
│   ├── Navbar.jsx           # Nav route tabs and preset demo profiles
│   ├── StudyPlanner.jsx     # AI study/rest balance splitter
│   └── ThemeToggle.jsx      # Light / Dark modes toggle
├── context/
│   └── AppContext.jsx       # AppContext state coordinator & profile settings
├── pages/
│   ├── LandingPage.jsx      # ZenExam features & demo entry point
│   ├── DashboardPage.jsx    # Wellness scoring, SVG graphs, & Stress Timeline
│   ├── JournalPage.jsx      # Text/Voice pad, trigger cloud, & AI explainability
│   ├── ChatPage.jsx         # ZenBot conversation companion
│   ├── MindfulnessPage.jsx  # Breathing guide bubble and Web Audio synthesiser
│   └── SettingsPage.jsx     # API keys config, target exams, & print reports
├── prompts/
│   └── templates.js         # Isolated Gemini system instructions and formats
├── services/
│   └── gemini.js            # Gemini API callers & high-fidelity offline simulator
├── App.jsx                  # Root router coordinator
├── index.css                # Custom theme layouts and breathing animations
└── main.jsx                 # Mount entrypoint
```

---

## ⚙️ Installation & Running Locally

### Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v18 or higher) installed.

### Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/zenexam.git
   cd zenexam
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:3000/`.

4. **Build for production**:
   ```bash
   npm run build
   ```
   Vite will compile and compress components, producing optimized assets inside the `dist/` directory.

---

## 🔑 AI Credentials: Dual Operations

ZenExam supports two modes of operations:

- **Live Mode**: Set your Gemini API Key in the **Profile & Settings** page. The app will communicate directly with Google's API to analyze journals and carry on chat responses.
- **Simulation/Demo Mode**: If no API Key is provided, ZenExam switches to its high-fidelity mock engine. Clicking **Preset Profiles** in the navbar (e.g. *Highly Stressed NEET Student, UPSC Aspirant, Recovered Student*) instantly loads full, realistic historical data, permitting offline testing of charts, timelines, explainability metrics, and ZenBot chats.

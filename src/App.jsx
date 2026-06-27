import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { EmergencyModal } from './components/EmergencyModal';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { JournalPage } from './pages/JournalPage';
import { ChatPage } from './pages/ChatPage';
import { MindfulnessPage } from './pages/MindfulnessPage';
import { SettingsPage } from './pages/SettingsPage';

function AppContent() {
  const [activeTab, setActiveTab] = useState('landing'); // landing, dashboard, journal, chat, mindfulness, settings

  const renderActivePage = () => {
    switch (activeTab) {
      case 'landing':
        return <LandingPage setActiveTab={setActiveTab} />;
      case 'dashboard':
        return <DashboardPage setActiveTab={setActiveTab} />;
      case 'journal':
        return <JournalPage setActiveTab={setActiveTab} />;
      case 'chat':
        return <ChatPage />;
      case 'mindfulness':
        return <MindfulnessPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <LandingPage setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Background radial overlays */}
      <div className="fixed inset-0 glow-orb glow-blue top-10 left-10 pointer-events-none opacity-45"></div>
      <div className="fixed inset-0 glow-orb glow-purple bottom-10 right-10 pointer-events-none opacity-45"></div>

      {activeTab !== 'landing' && <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />}
      
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 w-full">
        {renderActivePage()}
      </main>

      <EmergencyModal />

      {activeTab !== 'landing' && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

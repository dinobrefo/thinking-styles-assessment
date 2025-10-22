import { useState, useEffect } from 'react';
import { AuthForm } from './components/AuthForm';
import { LandingPage } from './components/LandingPage';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { ParentDashboard } from './components/ParentDashboard';
import { ProfessionalDashboard } from './components/ProfessionalDashboard';
import { User } from './types';
import { getCurrentUser, saveCurrentUser, initializeDemoData } from './utils/storage';
import { Toaster } from './components/ui/sonner';
import './utils/debugStorage'; // Enable debug utilities in console

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLanding, setShowLanding] = useState(false);

  useEffect(() => {
    // Initialize demo data on first load
    initializeDemoData();
    
    // Check for existing session
    const user = getCurrentUser();
    setCurrentUser(user);
    
    // Show landing page if no user and first visit
    const hasVisited = localStorage.getItem('hasVisited');
    if (!user && !hasVisited) {
      setShowLanding(true);
      localStorage.setItem('hasVisited', 'true');
    }
    
    setIsLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    saveCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveCurrentUser(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    if (showLanding) {
      return <LandingPage onGetStarted={() => setShowLanding(false)} />;
    }
    return <AuthForm onLogin={handleLogin} onBack={() => setShowLanding(true)} />;
  }

  return (
    <>
      {currentUser.role === 'student' && (
        <StudentDashboard user={currentUser} onLogout={handleLogout} />
      )}
      {currentUser.role === 'teacher' && (
        <TeacherDashboard user={currentUser} onLogout={handleLogout} />
      )}
      {currentUser.role === 'parent' && (
        <ParentDashboard user={currentUser} onLogout={handleLogout} />
      )}
      {currentUser.role === 'professional' && (
        <ProfessionalDashboard user={currentUser} onLogout={handleLogout} />
      )}
      <Toaster />
    </>
  );
}

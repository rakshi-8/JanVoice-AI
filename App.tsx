import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './views/LandingPage';
import { PresentationMode } from './views/PresentationMode';
import { MPDashboard } from './views/MPDashboard';
import { GISDashboardView } from './views/GISDashboardView';
import { DevelopmentNeeds } from './views/DevelopmentNeeds';
import { CitizenDashboard } from './views/CitizenDashboard';
import { OfficerDashboard } from './views/OfficerDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { ProfilePage } from './views/ProfilePage';
import { Complaint, mockComplaints, DevProject, mockProjects } from './utils/mockData';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sparkles, X, ShieldAlert, ArrowRight } from 'lucide-react';

function AppContent() {
  const { user, logout, auditLogs } = useAuth();
  const [currentView, setCurrentView] = useState<string>('landing');
  const [darkMode, setDarkMode] = useState<boolean>(true); // Default to dark mode
  const [complaints, setComplaints] = useState<Complaint[]>(mockComplaints);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  
  // Authorization State
  const [authError, setAuthError] = useState<{ msg: string; redirect: string } | null>(null);

  // Global Projects State Sync
  const [projects, setProjects] = useState<DevProject[]>(() => {
    const cached = localStorage.getItem('jv_projects');
    return cached ? JSON.parse(cached) : mockProjects;
  });

  useEffect(() => {
    localStorage.setItem('jv_projects', JSON.stringify(projects));
  }, [projects]);

  // Sync notifications
  const [activeAlert, setActiveAlert] = useState<{ title: string; body: string } | null>(null);

  // Sync dark class on body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle active alerts when citizen files complaint in presentation mode
  useEffect(() => {
    if (complaints.length > mockComplaints.length) {
      const latest = complaints[0];
      setActiveAlert({
        title: `AI Telemetry Ingested - ${latest.id}`,
        body: `New ${latest.category} hazard detected in ${latest.villageName}. Score: ${
          latest.id.startsWith('C') ? 84 : 95
        }/100. Routed to ${latest.department}.`
      });

      const timer = setTimeout(() => setActiveAlert(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [complaints]);

  // Route Authorization Guard
  useEffect(() => {
    // 1. Guest Restrictions
    if (!user) {
      const allowedGuestViews = ['landing', 'presentation'];
      if (!allowedGuestViews.includes(currentView)) {
        setAuthError({
          msg: 'Authentication Required. Please log in to access this constituency panel.',
          redirect: 'landing'
        });
      }
      return;
    }

    // 2. Citizen Restrictions
    if (user.role === 'citizen') {
      const allowedCitizenViews = ['landing', 'presentation', 'citizen', 'gis', 'profile'];
      if (!allowedCitizenViews.includes(currentView)) {
        setAuthError({
          msg: 'Access Denied. Citizens are not authorized to access representative MP or administrative backend panels.',
          redirect: 'citizen'
        });
      }
    }

    // 3. MP Restrictions
    if (user.role === 'mp') {
      const allowedMPViews = ['landing', 'presentation', 'mp', 'gis', 'development', 'profile'];
      if (!allowedMPViews.includes(currentView)) {
        setAuthError({
          msg: 'Access Denied. Members of Parliament are not authorized to access officer queues or administrator setting dashboards.',
          redirect: 'mp'
        });
      }
    }

    // 4. Officer Restrictions
    if (user.role === 'officer') {
      const allowedOfficerViews = ['landing', 'presentation', 'officer', 'gis', 'profile'];
      if (!allowedOfficerViews.includes(currentView)) {
        setAuthError({
          msg: 'Access Denied. Department Officers are not authorized to view MP budget planners or system directories.',
          redirect: 'officer'
        });
      }
    }

  }, [currentView, user]);

  // Auto redirect on login
  useEffect(() => {
    if (user) {
      if (user.role === 'citizen') setCurrentView('citizen');
      else if (user.role === 'mp') setCurrentView('mp');
      else if (user.role === 'admin') setCurrentView('admin');
      else if (user.role === 'officer') setCurrentView('officer');
    }
  }, [user]);

  // Handle auto-redirect on Authorization failure
  useEffect(() => {
    if (authError) {
      const redirectTimer = setTimeout(() => {
        setCurrentView(authError.redirect);
        setAuthError(null);
      }, 3500);
      return () => clearTimeout(redirectTimer);
    }
  }, [authError]);

  // Route Router
  const renderView = () => {
    if (authError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center animate-fade-in">
          <div className="glass-panel p-8 rounded-3xl border border-red-500/30 max-w-md text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto animate-bounce">
              <ShieldAlert size={28} />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-red-500 uppercase tracking-wider">
                Access Denied
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {authError.msg}
              </p>
            </div>
            <div className="p-3 bg-red-500/5 rounded-xl border border-red-500/10 text-[10px] text-red-400 font-mono">
              Redirecting you to authorized dashboard in 3 seconds...
            </div>
            <button
              onClick={() => {
                setCurrentView(authError.redirect);
                setAuthError(null);
              }}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-700 dark:bg-navy-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 justify-center mx-auto"
            >
              <span>Redirect Now</span>
              <ArrowRight size={12} />
            </button>
          </div>
        </div>
      );
    }

    switch (currentView) {
      case 'landing':
        return <LandingPage setCurrentView={setCurrentView} setUserRole={() => {}} />;
      case 'presentation':
        return (
          <PresentationMode
            complaints={complaints}
            setComplaints={setComplaints}
            setCurrentView={setCurrentView}
          />
        );
      case 'citizen':
        return (
          <CitizenDashboard
            complaints={complaints}
            setComplaints={setComplaints}
          />
        );
      case 'mp':
        return (
          <MPDashboard
            complaints={complaints}
            setCurrentView={setCurrentView}
            onSelectComplaint={(id) => {
              setSelectedComplaintId(id);
              setCurrentView('gis');
            }}
          />
        );
      case 'officer':
        return (
          <OfficerDashboard
            complaints={complaints}
            setComplaints={setComplaints}
          />
        );
      case 'admin':
        return <AdminDashboard />;
      case 'gis':
        return (
          <GISDashboardView
            complaints={complaints}
            setComplaints={setComplaints}
            selectedComplaintId={selectedComplaintId}
            onSelectComplaint={setSelectedComplaintId}
          />
        );
      case 'development':
        return <DevelopmentNeeds projects={projects} setProjects={setProjects} />;
      case 'profile':
        return <ProfilePage darkMode={darkMode} setDarkMode={setDarkMode} />;
      default:
        return <LandingPage setCurrentView={setCurrentView} setUserRole={() => {}} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-800 dark:text-slate-100 flex p-4 gap-4 transition-colors duration-300">
      {/* Sidebar nav */}
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Panel Content */}
      <main className="flex-1 max-w-[calc(100vw-20rem)] overflow-y-auto px-6 py-4 space-y-6">
        
        {/* Dynamic header notifications */}
        {activeAlert && (
          <div className="fixed bottom-6 right-6 w-96 glass-panel border border-google-blue/30 dark:border-google-blue-dark/30 shadow-2xl p-4 rounded-2xl z-50 flex items-start gap-3 animate-slide-up">
            <div className="w-8.5 h-8.5 rounded-lg bg-google-blue/10 text-google-blue flex items-center justify-center shrink-0">
              <Sparkles size={16} className="text-google-blue animate-spin" style={{ animationDuration: '3s' }} />
            </div>
            <div className="flex-1 text-left space-y-0.5">
              <h4 className="font-bold text-xs text-google-blue dark:text-google-blue-dark">
                {activeAlert.title}
              </h4>
              <p className="text-[10px] text-slate-550 leading-normal">
                {activeAlert.body}
              </p>
            </div>
            <button onClick={() => setActiveAlert(null)} className="p-1 text-slate-400">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Inner header */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-200/50 dark:border-navy-800/40">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">
              {currentView === 'landing' && 'Governance Overview Portal'}
              {currentView === 'presentation' && 'District Telemetry Simulation'}
              {currentView === 'citizen' && 'Citizen Engagement Portal'}
              {currentView === 'mp' && 'MP Command Dashboard'}
              {currentView === 'officer' && 'Officer Action Queue'}
              {currentView === 'admin' && 'Central System Administration'}
              {currentView === 'gis' && 'GIS District Mapping Telemetry'}
              {currentView === 'development' && 'Development Pipeline Board'}
              {currentView === 'profile' && 'Profile & Configurations'}
            </h2>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              Every Citizen's Voice. Powered by Google Cloud AI.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-google-green rounded-full animate-ping" />
            <span className="font-mono text-[9px] text-slate-400 tracking-wider">
              {user ? `SECURE SESSION: ${user.email}` : 'GUESTtelemetry_node'}
            </span>
          </div>
        </div>

        {/* View render */}
        <div className="w-full">
          {renderView()}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

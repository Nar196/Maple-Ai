import React, { useState } from 'react';
import { 
  LayoutDashboard, BrainCircuit, GraduationCap, Briefcase, Bot, LogOut, Leaf, FileText, Menu, X, User 
} from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onLogout: () => void;
  userName?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, onLogout, userName }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const menuItems: { id: ViewState; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'skills', label: 'Skill Mapping', icon: BrainCircuit },
    { id: 'learning', label: 'Learning Path', icon: GraduationCap },
    { id: 'resume', label: 'Resume Builder', icon: FileText },
    { id: 'jobs', label: 'Job Matching', icon: Briefcase },
    { id: 'coach', label: 'AI Coach', icon: Bot },
  ];

  const handleNavClick = (viewId: ViewState) => {
    setView(viewId);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* 1. Mobile Sticky Top Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-6 md:hidden">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => setIsMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-maple-500"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-maple-500 to-maple-600 flex items-center justify-center shadow-md shadow-maple-100">
              <Leaf className="text-white w-4.5 h-4.5" />
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">MAPLE AI</span>
          </div>
        </div>


      </header>

      {/* 2. Mobile Drawer Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm md:hidden transition-opacity animate-in fade-in duration-300"
        />
      )}

      {/* 3. Mobile Sliding Side Drawer */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between transition-transform duration-300 transform md:hidden
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div>
          {/* Drawer Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-maple-500 to-maple-600 flex items-center justify-center">
                <Leaf className="text-white w-4.5 h-4.5" />
              </div>
              <span className="text-base font-extrabold text-slate-900 tracking-tight">MAPLE AI Navigation</span>
            </div>
            <button 
              onClick={() => setIsMobileOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 focus:outline-none"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links inside Drawer */}
          <nav className="p-4 space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center w-full px-4 py-3 rounded-xl transition-all duration-200 group text-left
                    ${isActive ? 'bg-maple-50 text-maple-700 font-bold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-maple-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                  <span className="text-sm font-semibold">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Info inside Drawer */}
        <div className="p-4 border-t border-slate-100">
          <div onClick={() => handleNavClick('profile')} className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-maple-500 to-amber-500 flex items-center justify-center text-white font-extrabold text-sm shadow-sm select-none">
              {userName ? userName.charAt(0).toUpperCase() : 'L'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">MY PROFILE</p>
              <p className="text-sm font-black text-slate-800 truncate">{userName || 'Learner'}</p>
            </div>
            <User className="w-4 h-4 text-slate-450 group-hover:text-maple-600 transition-colors" />
          </div>
        </div>
      </aside>

      {/* 4. Desktop Sidebar (md: and up - unchanged except responsive hides) */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:h-screen md:border-r md:border-slate-200 md:bg-white justify-between sticky top-0">
        <div className="flex items-center gap-3 px-6 py-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-maple-500 to-maple-600 flex items-center justify-center shadow-lg shadow-maple-200">
            <Leaf className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">MAPLE AI</h1>
            <p className="text-xs text-slate-500 font-medium">Market Adaptive Learning</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center w-full px-4 py-3 rounded-xl transition-all duration-200 group text-left
                  ${isActive ? 'bg-maple-50 text-maple-700 font-bold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-maple-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span className="text-sm font-semibold">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div onClick={() => handleNavClick('profile')} className="flex items-center gap-3 w-full p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-maple-500 to-amber-500 flex items-center justify-center text-white font-black text-sm shadow-sm select-none">
              {userName ? userName.charAt(0).toUpperCase() : 'L'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none">MY PROFILE</p>
              <p className="text-sm font-black text-slate-800 truncate mt-1">{userName || 'Learner'}</p>
            </div>
            <User className="w-4 h-4 text-slate-450 group-hover:text-maple-600 transition-colors" />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;


import React, { useState } from 'react';
import { UserProfile, Skill } from '../types';
import { 
  User, Mail, GraduationCap, Briefcase, Award, Save, CheckCircle, 
  Database, LogOut, Sparkles, BookOpen, ShieldCheck, Wifi, CreditCard
} from 'lucide-react';

interface ProfileProps {
  profile: UserProfile;
  skills: Skill[];
  onSaveProfile: (updatedProfile: UserProfile) => Promise<void>;
  onLogout: () => void;
  onTriggerUpgrade: () => void;
}

type TabID = 'profile_details' | 'skills_matrix' | 'subscription';

const Profile: React.FC<ProfileProps> = ({ profile, skills, onSaveProfile, onLogout, onTriggerUpgrade }) => {
  const [formData, setFormData] = useState<UserProfile>({ ...profile });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<TabID>('profile_details');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await onSaveProfile(formData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving profile", err);
    } finally {
      setIsSaving(false);
    }
  };

  const experienceLevels: UserProfile['experienceLevel'][] = [
    'Student', 'Entry-Level', 'Mid-Level', 'Senior'
  ];

  const profileNameInitials = formData.name 
    ? formData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'L';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 1. Header Profile Banner */}
      <div className="relative group overflow-hidden bg-white border border-slate-100 shadow-md hover:shadow-lg rounded-2xl p-6 transition-all duration-300">
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-maple-50 to-indigo-50/30 rounded-full blur-3xl opacity-60 group-hover:scale-110 transition-transform duration-500 pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            
            {/* Elegant avatar frame with animated border rings */}
            <div className="relative flex-shrink-0">
              <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-maple-500 to-indigo-500 blur-sm opacity-35 group-hover:opacity-60 transition-opacity duration-305" />
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-maple-500 via-amber-500 to-indigo-600 flex items-center justify-center text-white font-black text-3xl shadow-lg ring-4 ring-white">
                {profileNameInitials}
              </div>
              <div className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-505 border-2 border-white rounded-full flex items-center justify-center" title="Ready to sync">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formData.name || 'Learner'}
                </h2>
                {profile.isPremium ? (
                  <span className="text-[9.5px]/none font-black bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 px-3 py-1.5 rounded-full border border-amber-300 uppercase tracking-widest flex items-center gap-1.5 shadow-md shadow-amber-500/10">
                    <Sparkles size={11} className="text-slate-950 animate-bounce" /> MAPLE PRO MEMBER
                  </span>
                ) : (
                  <span className="text-[9px] font-black bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full border border-indigo-100 uppercase tracking-widest flex items-center gap-1">
                    <ShieldCheck size={10} /> Basic Plan
                  </span>
                )}
              </div>
              
              <p className="text-sm text-maple-600 font-extrabold mt-1 sm:mt-0.5">
                {formData.role}
              </p>
              
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-400 mt-2">
                <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
                  <Database size={12} className="text-emerald-500" />
                  <span className="font-semibold text-slate-500">Synced With Cloud Firestore</span>
                </div>
                <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg">
                  <Wifi size={12} className="text-indigo-500" />
                  <span className="font-semibold text-slate-500">Live</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-center">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 px-4 py-3 border border-slate-200/50 rounded-xl text-center shadow-inner">
              <span className="block text-[8px] text-slate-400 font-black uppercase tracking-wider">Market Skills Index</span>
              <span className="text-sm font-black text-slate-900 font-mono">
                {skills.length} Active Nodes
              </span>
            </div>

            <button
              onClick={onLogout}
              className="px-4 py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-150 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-sm hover:shadow-md cursor-pointer active:scale-95"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. TABBED DE-CONGESTED NAVIGATOR */}
      <div className="border-b border-slate-200 flex space-x-2 p-1 bg-slate-100/60 rounded-2xl max-w-md">
        {[
          { id: 'profile_details', label: 'Credentials', icon: User },
          { id: 'skills_matrix', label: 'Skills Portfolio', icon: Award },
          { id: 'subscription', label: 'Subscription', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabID)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer
                ${isActive 
                  ? 'bg-white text-slate-900 shadow-sm font-extrabold' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'}`}
            >
              <Icon size={14} className={isActive ? 'text-maple-600' : 'text-slate-450'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. CONDITIONAL RENDER SPACES */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 animate-in fade-in duration-300">
        
        {/* Tab 1: Profile & Credentials Editing Form */}
        {activeTab === 'profile_details' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2 leading-none">
                <User size={18} className="text-maple-600" /> 
                Professional Credentials Portfolio
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-semibold">
                Manage your credentials. Changes instantly adapt AI coach pathways, resume outputs, and matched jobs.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
              
              {/* Name field */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User size={16} className="text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 text-slate-900 rounded-xl pl-10 pr-4 py-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-maple-505 focus:border-maple-500 text-sm font-semibold transition-all"
                    placeholder="E.g., John Doe"
                  />
                </div>
              </div>

              {/* Target Role selection */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Target Dream Role
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Briefcase size={16} className="text-slate-400" />
                  </div>
                  <select
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 text-slate-900 rounded-xl pl-10 pr-4 py-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-maple-505 focus:border-maple-500 text-sm font-semibold transition-all appearance-none cursor-pointer"
                  >
                    <option value="Frontend Developer">Frontend Developer</option>
                    <option value="Backend Developer">Backend Developer</option>
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="Mobile Developer">Mobile Developer</option>
                    <option value="Data Scientist">Data Scientist</option>
                    <option value="UX/UI Designer">UX/UI Designer</option>
                    <option value="DevOps Engineer">DevOps Engineer</option>
                    <option value="Product Manager">Product Manager</option>
                    <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
                  </select>
                </div>
              </div>

              {/* Highest Education field */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Highest Education Level
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <GraduationCap size={16} className="text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.education}
                    onChange={e => setFormData({ ...formData, education: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 text-slate-900 rounded-xl pl-10 pr-4 py-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-maple-505 focus:border-maple-500 text-sm font-semibold transition-all"
                    placeholder="E.g., B.S. in Computer Science"
                  />
                </div>
              </div>

              {/* Bento Button Grid for Experience Level */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">
                  Professional Experience Tier
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {experienceLevels.map((lvl) => {
                    const isSelected = formData.experienceLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setFormData({ ...formData, experienceLevel: lvl })}
                        className={`py-3.5 px-2 border text-xs font-bold rounded-xl transition-all text-center cursor-pointer flex items-center justify-center gap-1.5
                          ${isSelected 
                            ? 'bg-slate-900 border-slate-900 text-white font-black shadow-md scale-[1.03]' 
                            : 'border-slate-200 text-slate-500 bg-white hover:bg-slate-50 hover:text-slate-800'
                          }`}
                      >
                        {isSelected && <CheckCircle size={12} className="stroke-[3] flex-shrink-0 text-white" />}
                        <span>{lvl}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Save trigger section */}
              <div className="pt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 mt-8">
                {saveSuccess ? (
                  <div className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 px-3.5 py-2 rounded-xl animate-bounce font-black">
                    <CheckCircle size={14} className="text-green-600" />
                    <span>Credentials updated in securely connected cloud node.</span>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 font-medium max-w-sm leading-relaxed">
                    Changes made here directly impact your matching metrics across other portals instantly.
                  </div>
                )}
                
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 bg-maple-600 hover:bg-maple-700 text-white rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 shadow-md shadow-maple-200/30 hover:shadow-lg transition-all cursor-pointer active:scale-98 disabled:opacity-50"
                >
                  <Save size={16} />
                  {isSaving ? 'Syncing to Cloud...' : 'Save Portfolio Profile'}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* Tab 2: Skills Portfolio Matrix */}
        {activeTab === 'skills_matrix' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2 leading-none">
                <Award size={18} className="text-maple-600" /> 
                My Personal Skills Registry
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-semibold">
                Your competency levels map directly against targeted goals for alternative pathways.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
              {skills.map((skill) => (
                <div key={skill.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm relative group hover:border-indigo-150 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase bg-white border border-slate-200 px-2.5 py-0.5 rounded-full text-slate-400 tracking-wider">
                        {skill.category}
                      </span>
                      <h4 className="font-extrabold text-slate-900 mt-1.5">{skill.name}</h4>
                    </div>
                    
                    <span className="font-mono text-xs font-black text-indigo-650">
                      {skill.currentLevel}% Mastery
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold mb-1">
                      <span>Curriculum Progression</span>
                      <span>Target Level: {skill.requiredLevel}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-maple-500 via-amber-500 to-indigo-600 h-full rounded-full transition-all duration-500" style={{ width: `${skill.currentLevel}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              *Your competency indices grow dynamically as you mark training curriculum modules complete inside the <strong>Learning Path</strong> portal.
            </p>
          </div>
        )}

        {/* Tab 3: Detailed premium billing and advantages description */}
        {activeTab === 'subscription' && (
          <div className="space-y-8">
            <div>
              <h3 className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2 leading-none">
                <Sparkles size={18} className="text-maple-600" />
                Manage subscription & Member Status
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-semibold">
                Verify active membership nodes, upgrade to VIP layers, or print simulated transaction records.
              </p>
            </div>

            {profile.isPremium ? (
              <div className="border border-slate-150 rounded-2xl p-6 bg-slate-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/15 flex items-center justify-center text-amber-600 flex-shrink-0">
                      <Sparkles size={20} className="animate-spin" style={{ animationDuration: '6s' }} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-slate-900 leading-none">Maple Pro Access Active</h3>
                        <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded uppercase tracking-wider">Active</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5 max-w-xl font-medium leading-relaxed">
                        Uncapped Gemini flash queries enabled. High-fidelity interview simulators, full resume tailoring downloads, and live target postings are unlocked in full.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                    <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-center shadow-sm">
                      <span className="block text-[8px] text-slate-400 font-black uppercase tracking-wider">Plan Billing Details</span>
                      <span className="text-[10px] font-bold text-slate-700 font-mono">
                        PRO SUITE • Card endings **{profile.paymentDetails?.cardNumber || '4111'}
                      </span>
                    </div>
                    
                    <button
                      onClick={async () => {
                        const updated = {
                          ...profile,
                          isPremium: false,
                          paymentDetails: undefined
                        };
                        await onSaveProfile(updated);
                      }}
                      className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-150 rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-95 text-center"
                      title="Reset subscription to basic plan to test flow again"
                    >
                      Reset Sub Plan
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                
                {/* Premium features checklist block */}
                <div className="md:col-span-7 space-y-4">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Included Features in Premium Plan:</h4>
                  
                  <div className="space-y-3.5">
                    {[
                      { title: '✨ Infinite AI Coaching & Mentoring', explanation: 'Ask unlimited queries, request code reviews, or design alternative study nodes instantly. No limits.' },
                      { title: '🧪 Live Competency Interview Sandbox', explanation: 'Practice core skills, coding problems, or soft skills inside interactive audio modules with structural assessment.' },
                      { title: '📄 Bespoke Resume Builder & Optimizer', explanation: 'Instantly construct custom matching layouts dynamically designed to bypass employer sifting robots.' },
                      { title: '💼 Real Google-Grounded vacancy Scrapers', explanation: 'Connect seamlessly to actual live web listings with precise match ratings rather than fictional cards.' },
                    ].map((item, i) => (
                      <div key={i} className="flex gap-3 items-start">
                        <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-650 flex items-center justify-center font-bold text-xs mt-0.5 flex-shrink-0">✓</div>
                        <div>
                          <span className="block text-xs font-black text-slate-900 leading-tight">{item.title}</span>
                          <span className="block text-[11px] text-slate-405 mt-0.5 leading-normal font-medium">{item.explanation}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upgrade prompt teaser column */}
                <div className="md:col-span-5 bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-850 text-white space-y-4 shadow-md">
                  <div>
                    <span className="text-[9px] font-black tracking-widest bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full uppercase border border-emerald-500/25">
                      Cancel Online Anytime
                    </span>
                    <h4 className="text-lg font-black mt-2 leading-tight">Upgrade to Maple Pro</h4>
                    <p className="text-[11px] text-slate-400 mt-1 lines-clamp-3 leading-normal font-medium">
                      Acquire competitive advantages in your job application journey. Get complete access to real tools now.
                    </p>
                  </div>

                  <div className="py-3 border-y border-white/5 flex justify-between items-baseline">
                    <span className="text-xs font-bold text-slate-400">Monthly Cost:</span>
                    <span className="text-2xl font-black text-white">$19.99 <span className="text-xs text-slate-500">USD</span></span>
                  </div>

                  <button
                    onClick={onTriggerUpgrade}
                    className="w-full bg-gradient-to-r from-maple-505 from-maple-500 via-amber-500 to-amber-600 text-slate-950 font-black py-3 rounded-xl transition-all hover:opacity-90 cursor-pointer active:scale-98 text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/10 text-center"
                  >
                    <Sparkles size={14} className="animate-spin" style={{ animationDuration: '4s' }} />
                    <span>Proceed to Payment Portal</span>
                  </button>
                  
                  <span className="block text-[9px] text-slate-500 text-center uppercase leading-none mt-2 font-mono">🔒 SSL Secured Payment Gateway</span>
                </div>

              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
};

export default Profile;

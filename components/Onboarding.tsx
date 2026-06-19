import React, { useState, useEffect } from 'react';
import { UserProfile, Skill } from '../types';
import { 
  ArrowRight, Check, Sparkles, BrainCircuit, Search, Globe, ChevronRight,
  Layout, Server, Layers, Smartphone, Database, PenTool, Cloud, Briefcase, Shield
} from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile, skills: Skill[]) => void;
}

// Extended Role Definitions
const ROLE_DEFINITIONS = [
  { 
    id: 'Frontend Developer', 
    icon: Layout,
    skills: [
      { name: 'HTML/CSS', requiredLevel: 90, category: 'technical' },
      { name: 'JavaScript', requiredLevel: 85, category: 'technical' },
      { name: 'React', requiredLevel: 80, category: 'technical' },
      { name: 'Git', requiredLevel: 70, category: 'tool' },
      { name: 'UI/UX Basics', requiredLevel: 60, category: 'soft' },
    ]
  },
  { 
    id: 'Backend Developer', 
    icon: Server,
    skills: [
      { name: 'Node.js', requiredLevel: 85, category: 'technical' },
      { name: 'Databases (SQL)', requiredLevel: 80, category: 'technical' },
      { name: 'API Design', requiredLevel: 85, category: 'technical' },
      { name: 'Docker', requiredLevel: 70, category: 'tool' },
      { name: 'System Design', requiredLevel: 65, category: 'technical' },
    ]
  },
  { 
    id: 'Full Stack Developer', 
    icon: Layers,
    skills: [
      { name: 'React/Vue', requiredLevel: 85, category: 'technical' },
      { name: 'Node.js/Python', requiredLevel: 80, category: 'technical' },
      { name: 'SQL/NoSQL', requiredLevel: 75, category: 'technical' },
      { name: 'System Design', requiredLevel: 70, category: 'technical' },
      { name: 'DevOps Basics', requiredLevel: 60, category: 'tool' },
    ]
  },
  { 
    id: 'Mobile Developer', 
    icon: Smartphone,
    skills: [
      { name: 'React Native/Flutter', requiredLevel: 85, category: 'technical' },
      { name: 'Native (Swift/Kotlin)', requiredLevel: 70, category: 'technical' },
      { name: 'API Integration', requiredLevel: 80, category: 'technical' },
      { name: 'App Store Deploy', requiredLevel: 65, category: 'tool' },
      { name: 'Mobile UI Patterns', requiredLevel: 75, category: 'soft' },
    ]
  },
  { 
    id: 'Data Scientist', 
    icon: Database,
    skills: [
      { name: 'Python', requiredLevel: 90, category: 'technical' },
      { name: 'Data Visualization', requiredLevel: 80, category: 'technical' },
      { name: 'Machine Learning', requiredLevel: 75, category: 'technical' },
      { name: 'SQL', requiredLevel: 85, category: 'technical' },
      { name: 'Statistics', requiredLevel: 80, category: 'technical' },
    ]
  },
  { 
    id: 'UX/UI Designer', 
    icon: PenTool,
    skills: [
      { name: 'Figma', requiredLevel: 90, category: 'tool' },
      { name: 'User Research', requiredLevel: 85, category: 'soft' },
      { name: 'Prototyping', requiredLevel: 80, category: 'technical' },
      { name: 'Design Systems', requiredLevel: 75, category: 'technical' },
      { name: 'HTML/CSS Basics', requiredLevel: 50, category: 'technical' },
    ]
  },
  { 
    id: 'DevOps Engineer', 
    icon: Cloud,
    skills: [
      { name: 'AWS/Cloud', requiredLevel: 85, category: 'technical' },
      { name: 'Docker/K8s', requiredLevel: 80, category: 'tool' },
      { name: 'CI/CD Pipelines', requiredLevel: 85, category: 'technical' },
      { name: 'Linux/Bash', requiredLevel: 75, category: 'technical' },
      { name: 'Python/Go', requiredLevel: 70, category: 'technical' },
    ]
  },
  { 
    id: 'Product Manager', 
    icon: Briefcase,
    skills: [
      { name: 'Product Strategy', requiredLevel: 85, category: 'technical' },
      { name: 'Agile/Scrum', requiredLevel: 80, category: 'technical' },
      { name: 'Data Analysis', requiredLevel: 70, category: 'technical' },
      { name: 'Stakeholder Mgmt', requiredLevel: 85, category: 'soft' },
      { name: 'User Research', requiredLevel: 75, category: 'soft' },
    ]
  },
  { 
    id: 'Cybersecurity Analyst', 
    icon: Shield,
    skills: [
      { name: 'Network Security', requiredLevel: 85, category: 'technical' },
      { name: 'Risk Assessment', requiredLevel: 80, category: 'technical' },
      { name: 'Python Scripting', requiredLevel: 70, category: 'technical' },
      { name: 'Linux', requiredLevel: 75, category: 'tool' },
      { name: 'Compliance', requiredLevel: 65, category: 'soft' },
    ]
  }
] as const;

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    role: 'Frontend Developer',
    education: 'University Student',
    experienceLevel: 'Student'
  });
  
  // Initialize skills based on default role
  const [userSkills, setUserSkills] = useState<Skill[]>([]);
  const [analyzingStep, setAnalyzingStep] = useState(0);

  // When role changes, update the list of skills to rate
  useEffect(() => {
    const roleDef = ROLE_DEFINITIONS.find(r => r.id === profile.role) || ROLE_DEFINITIONS[0];
    const newSkills = roleDef.skills.map((t, idx) => ({
      id: `skill-${idx}`,
      name: t.name,
      requiredLevel: t.requiredLevel,
      currentLevel: 20, // Default starting value
      category: t.category as 'technical' | 'soft' | 'tool'
    }));
    setUserSkills(newSkills);
  }, [profile.role]);

  const handleProfileChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSkillChange = (id: string, value: number) => {
    setUserSkills(prev => prev.map(s => s.id === id ? { ...s, currentLevel: value } : s));
  };

  const startAnalysis = () => {
    setStep(3);
    // Simulate AI Analysis Steps
    const steps = [
      () => setAnalyzingStep(1), // Scanning jobs
      () => setAnalyzingStep(2), // Comparing gaps
      () => setAnalyzingStep(3), // Generating path
      () => onComplete(profile, userSkills)
    ];

    steps.forEach((fn, index) => {
      setTimeout(fn, (index + 1) * 1500);
    });
  };

  // --- RENDER STEPS ---

  // STEP 1: Basic Info
  if (step === 1) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4 sm:p-6 animate-in fade-in slide-in-from-right-8 duration-500">
        <div className="max-w-4xl w-full">
          <div className="mb-6 sm:mb-8 text-center md:text-left">
            <span className="text-xs font-bold text-maple-600 tracking-wider uppercase">Step 1 of 3</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">Build Your Career Profile</h1>
            <p className="text-sm sm:text-base text-slate-500 mt-1">Tell us about yourself so MAPLE AI can map your personalized path.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12">
            
            {/* Left Column: Personal Details */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Display Name</label>
                <input 
                  type="text" 
                  value={profile.name}
                  onChange={(e) => handleProfileChange('name', e.target.value)}
                  placeholder="e.g. Amara K."
                  className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-maple-500 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Current Status</label>
                <select 
                  value={profile.education}
                  onChange={(e) => handleProfileChange('education', e.target.value)}
                  className="w-full p-4 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-maple-500 outline-none"
                >
                  <option>University Student</option>
                  <option>Bootcamp Grad</option>
                  <option>Self-Taught Learner</option>
                  <option>Career Switcher</option>
                  <option>Working Professional</option>
                </select>
              </div>

              <div className="pt-4">
                 <button 
                  onClick={() => setStep(2)}
                  disabled={!profile.name}
                  className="w-full md:w-auto px-8 py-4 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-200"
                >
                  Continue <ArrowRight size={18} />
                </button>
              </div>
            </div>

            {/* Right Column: Dream Role Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">Select Your Dream Role</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {ROLE_DEFINITIONS.map(def => {
                  const Icon = def.icon;
                  const isSelected = profile.role === def.id;
                  return (
                    <button
                      key={def.id}
                      onClick={() => handleProfileChange('role', def.id)}
                      className={`p-4 rounded-xl border flex items-center gap-3 transition-all text-left group
                        ${isSelected
                          ? 'border-maple-500 bg-maple-50 text-maple-900 ring-1 ring-maple-500 shadow-md' 
                          : 'border-slate-200 hover:border-maple-200 hover:bg-slate-50 text-slate-600'
                        }`}
                    >
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-white text-maple-600' : 'bg-slate-100 text-slate-400 group-hover:bg-white group-hover:text-maple-500'}`}>
                         <Icon size={20} />
                      </div>
                      <span className={`font-semibold text-sm ${isSelected ? 'text-maple-900' : 'text-slate-700'}`}>
                        {def.id}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // STEP 2: Skill Assessment
  if (step === 2) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6 animate-in fade-in slide-in-from-right-8 duration-500">
        <div className="max-w-2xl w-full">
          <div className="mb-8">
            <span className="text-xs font-bold text-maple-600 tracking-wider uppercase">Step 2 of 3</span>
            <h1 className="text-3xl font-bold text-slate-900 mt-2">Rate your {profile.role} skills</h1>
            <p className="text-slate-500 mt-2">
              Be honest! MAPLE uses this to calculate your gap against the <span className="font-bold text-slate-800">Real World Market Standard</span>.
            </p>
          </div>

          <div className="space-y-6 mb-8">
            {userSkills.map((skill) => (
              <div key={skill.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
                <div className="flex justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{skill.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize
                      ${skill.category === 'technical' ? 'bg-blue-50 text-blue-600' : 
                        skill.category === 'tool' ? 'bg-amber-50 text-amber-600' : 'bg-purple-50 text-purple-600'}`}>
                        {skill.category}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-maple-600">
                    {skill.currentLevel < 30 ? 'Novice' : skill.currentLevel < 60 ? 'Beginner' : skill.currentLevel < 85 ? 'Intermediate' : 'Expert'} ({skill.currentLevel}%)
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  step="5"
                  value={skill.currentLevel} 
                  onChange={(e) => handleSkillChange(skill.id, parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-maple-600 hover:accent-maple-500"
                />
                <div className="flex justify-between mt-2 text-xs text-slate-400">
                  <span>I don't know this</span>
                  <span>I use this daily</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-100">
            <button 
              onClick={() => setStep(1)}
              className="px-6 py-4 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all"
            >
              Back
            </button>
            <button 
              onClick={startAnalysis}
              className="flex-1 py-4 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-maple-500/20"
            >
              Analyze My Profile <Sparkles size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STEP 3: AI Analysis Simulation
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
       {/* Background Animation */}
       <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-maple-500 rounded-full blur-[100px] animate-pulse"></div>
       </div>

       <div className="relative z-10 max-w-md w-full">
         <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full mx-auto flex items-center justify-center mb-8 ring-4 ring-white/5 shadow-2xl">
            {analyzingStep === 3 ? <Check className="text-green-400 w-10 h-10" /> : <BrainCircuit className="text-maple-400 w-10 h-10 animate-pulse" />}
         </div>

         <div className="space-y-6">
            <div className={`transition-all duration-500 ${analyzingStep >= 0 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
               <h2 className="text-2xl font-bold text-white mb-2">Creating Your Skill Map</h2>
               <p className="text-slate-400">Please wait while MAPLE AI connects your profile to the global job network.</p>
            </div>

            <div className="space-y-4 text-left bg-white/5 p-6 rounded-2xl border border-white/10">
               <div className={`flex items-center gap-4 transition-all duration-500 ${analyzingStep >= 1 ? 'opacity-100' : 'opacity-30'}`}>
                  <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><Search size={20} /></div>
                  <div>
                    <p className="text-white font-medium">Scanning Job Market</p>
                    <p className="text-xs text-slate-400">Analyzing active {profile.role} listings...</p>
                  </div>
               </div>
               
               <div className={`flex items-center gap-4 transition-all duration-500 ${analyzingStep >= 2 ? 'opacity-100' : 'opacity-30'}`}>
                  <div className="p-2 bg-maple-500/20 rounded-lg text-maple-400"><Globe size={20} /></div>
                  <div>
                    <p className="text-white font-medium">Calculating Skill Gaps</p>
                    <p className="text-xs text-slate-400">Comparing your data against Real World requirements...</p>
                  </div>
               </div>

               <div className={`flex items-center gap-4 transition-all duration-500 ${analyzingStep >= 3 ? 'opacity-100' : 'opacity-30'}`}>
                  <div className="p-2 bg-green-500/20 rounded-lg text-green-400"><Sparkles size={20} /></div>
                  <div>
                    <p className="text-white font-medium">Generating Learning Path</p>
                    <p className="text-xs text-slate-400">Building personalized curriculum & projects...</p>
                  </div>
               </div>
            </div>

            {analyzingStep === 3 && (
               <div className="animate-in fade-in zoom-in duration-500">
                  <p className="text-green-400 font-bold mb-4">Complete!</p>
                  <button disabled className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2">
                     <Loader2 className="animate-spin" /> Finalizing...
                  </button>
               </div>
            )}
         </div>
       </div>
    </div>
  );
};

// Simple loader helper
const Loader2 = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);

export default Onboarding;

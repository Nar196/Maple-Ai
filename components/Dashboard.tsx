import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip } from 'recharts';
import { Target, TrendingUp, Award, Zap } from 'lucide-react';
import { Skill } from '../types';

interface DashboardProps {
  skills: Skill[];
  userName?: string;
  onNavigate: (view: 'dashboard' | 'skills' | 'learning' | 'jobs' | 'coach' | 'resume' | 'profile', skillFilter?: string | null) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ skills, userName, onNavigate }) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize(); // run once initial
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Transform skills for radar chart
  const data = skills.map(skill => ({
    subject: skill.name,
    A: skill.currentLevel,
    B: skill.requiredLevel,
    fullMark: 100,
  }));

  // Calculate readiness
  const totalGap = skills.reduce((acc, s) => acc + Math.max(0, s.requiredLevel - s.currentLevel), 0);
  const avgGap = totalGap / skills.length;
  const readiness = Math.max(0, Math.round(100 - avgGap));
  
  // Find biggest gap
  const biggestGapSkill = [...skills].sort((a, b) => (b.requiredLevel - b.currentLevel) - (a.requiredLevel - a.currentLevel))[0];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-maple-600 to-amber-600">{userName || 'Learner'}</span>
          </h2>
          <p className="text-slate-500 text-sm mt-1">Here is your live skill map against real-world market demands.</p>
        </div>
        <div className="flex gap-2">
           <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center gap-1 w-fit">
             <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
             Live Market Data
           </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="p-1.5 sm:p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <Target size={18} />
            </div>
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Job Readiness</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">{readiness}%</div>
          <div className="text-[10px] sm:text-xs text-green-600 font-medium">+5% this week</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="p-1.5 sm:p-2 bg-maple-50 rounded-lg text-maple-600">
              <Zap size={18} />
            </div>
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Biggest Gap</span>
          </div>
          <div className="text-base sm:text-xl font-bold text-slate-900 truncate" title={biggestGapSkill?.name}>{biggestGapSkill?.name || 'None'}</div>
          <div className="text-[10px] sm:text-xs text-slate-400 font-medium">Focus here first</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="p-1.5 sm:p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <TrendingUp size={18} />
            </div>
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Streak</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">1 Day</div>
          <div className="text-[10px] sm:text-xs text-slate-400 font-medium">Just started!</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="p-1.5 sm:p-2 bg-amber-50 rounded-lg text-amber-600">
              <Award size={18} />
            </div>
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">Projected Salary</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">$65k+</div>
          <div className="text-[10px] sm:text-xs text-slate-400 font-medium">Junior Role</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar Chart Section - The Core "Mapping" Visualization */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-6 flex flex-col">
          <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-1">Skill Mapping: You vs. Market</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">Visual comparison of your current skills against the average requirement for your target role.</p>
          
          <div className="h-64 sm:h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius={isMobile ? "55%" : "72%"} data={data}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: isMobile ? 9 : 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="You"
                  dataKey="A"
                  stroke="#ea580c"
                  strokeWidth={2}
                  fill="#ea580c"
                  fillOpacity={0.45}
                />
                <Radar
                  name="Market Req."
                  dataKey="B"
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  fill="#94a3b8"
                  fillOpacity={0.08}
                />
                <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions / Feed */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Recommended Next Steps</h3>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-indigo-600 bg-white px-2 py-1 rounded-md">High Priority</span>
              </div>
              <h4 className="font-semibold text-indigo-900">Close Gap: {biggestGapSkill?.name}</h4>
              <p className="text-xs text-indigo-700 mt-1">This is your biggest weakness compared to other candidates.</p>
              <button 
                onClick={() => onNavigate('learning', biggestGapSkill?.name)}
                className="mt-3 w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer active:scale-95"
              >
                Start Learning
              </button>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <h4 className="font-semibold text-slate-800">Mock Interview</h4>
              <p className="text-xs text-slate-500 mt-1">Practice explaining core concepts with AI Coach.</p>
              <button 
                onClick={() => onNavigate('coach')}
                className="mt-3 w-full py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold rounded-lg transition-colors cursor-pointer active:scale-95"
              >
                Open Coach
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

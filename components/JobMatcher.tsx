import React, { useState, useEffect } from 'react';
import { Skill } from '../types';
import { 
  Briefcase, MapPin, DollarSign, ExternalLink, RefreshCcw, 
  Loader2, CheckCircle2, AlertCircle, Sparkles, HelpCircle 
} from 'lucide-react';
import { searchRealJobs } from '../services/geminiService';

interface JobMatcherProps {
  userRole: string;
  skills: Skill[];
}

const JobMatcher: React.FC<JobMatcherProps> = ({ userRole, skills }) => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const fetchJobs = async () => {
    setIsSearching(true);
    const results = await searchRealJobs(userRole, skills);
    setJobs(results);
    setIsSearching(false);
  };

  useEffect(() => {
    if (userRole) {
      fetchJobs();
    }
  }, [userRole, skills.length]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getFitString = (score: number) => {
    if (score >= 80) return 'Highly Aligned';
    if (score >= 50) return 'Partial Fit';
    return 'Skill Bridge Required';
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black bg-gradient-to-r from-maple-500 to-indigo-500 text-white px-2.5 py-1 rounded-full uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
              <Sparkles size={11} className="text-amber-300 animate-spin" style={{ animationDuration: '4s' }} /> live query agent
            </span>
            <span className="text-xs text-slate-400 font-bold font-mono">MAPLE-MATCH v2.1</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 tracking-tight">Active Employment Pipeline</h2>
          <p className="text-slate-500 text-xs sm:text-sm font-semibold mt-1">
            Real job openings fetched dynamically via Google Search grounding matched with your current active skills.
          </p>
        </div>
        <button 
          onClick={fetchJobs} 
          disabled={isSearching}
          className="w-full sm:w-auto px-4 py-3 bg-slate-950 hover:bg-slate-850 text-white border border-slate-800 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isSearching ? <Loader2 size={16} className="animate-spin" /> : <RefreshCcw size={16} />}
          <span className="text-xs font-black">Refresh Core Board</span>
        </button>
      </div>

      {isSearching ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/25 rounded-full blur-3xl" />
          <Loader2 className="w-10 h-10 text-maple-500 animate-spin mb-4" />
          <p className="text-slate-800 font-extrabold text-sm tracking-tight mb-1">Evaluating live credentials...</p>
          <p className="text-slate-400 font-bold font-mono text-[10px] uppercase tracking-wider animate-pulse">Mapping current nodes against job-boards criteria</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm text-center p-6">
          <Briefcase className="w-12 h-12 text-slate-300 mb-3" />
          <p className="text-slate-800 font-extrabold text-sm">No synchronized listings found</p>
          <p className="text-xs text-slate-450 mt-1 max-w-sm font-medium leading-relaxed">
            Please make sure you have internet access or verify that your target profile role is spelled correctly.
          </p>
          <button 
            onClick={fetchJobs}
            className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition-colors border border-slate-200"
          >
            Trigger New Scan
          </button>
        </div>
      ) : (
        <div className="grid gap-5">
          {jobs.map((job, idx) => {
            const score = job.matchScore !== undefined ? job.matchScore : 70;
            const fitString = getFitString(score);
            const scoreBadgeClass = getScoreColor(score);
            const requiredSkills = job.requiredSkills || job.skills || [];
            const matchingSkills = job.matchingSkills || [];
            const missingSkills = job.missingSkills || [];

            return (
              <div key={idx} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-150 shadow-sm hover:shadow-md hover:border-maple-200 transition-all flex flex-col md:flex-row gap-5 items-stretch relative group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/5 rounded-full blur-2xl group-hover:scale-110 pointer-events-none transition-transform" />
                
                {/* Icon box representing employer */}
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 relative">
                  <Briefcase className="text-slate-400 w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border border-white flex items-center justify-center" title="Verified active node">
                    <span className="w-1 h-1 bg-white rounded-full animate-ping" />
                  </span>
                </div>

                <div className="flex-1 min-w-0 space-y-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-400 font-bold font-mono">Matched PlacementNode #{idx + 1}</span>
                      <span className={`text-[9px] font-black border px-2 py-0.5 rounded-full uppercase tracking-wider ${scoreBadgeClass}`}>
                        {score}% • {fitString}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight mt-1 truncate">
                      {job.title}
                    </h3>

                    <p className="text-maple-600 font-extrabold text-xs sm:text-sm mt-0.5">
                      {job.company}
                    </p>
                  </div>

                  {/* Metadata Row: MapPin, Salary */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 font-bold">
                    <span className="flex items-center gap-1 bg-slate-50 border border-slate-100/55 px-2 py-1 rounded-md">
                      <MapPin size={12} className="text-indigo-500" /> 
                      {job.type || 'Remote/Onsite'}
                    </span>
                    <span className="flex items-center gap-1 bg-slate-50 border border-slate-100/55 px-2 py-1 rounded-md">
                      <DollarSign size={13} className="text-emerald-500" /> 
                      {job.salary || 'Competitive Rate'}
                    </span>
                  </div>

                  {/* Algorithmic Credentials Match Analysis */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <span className="block text-[9px] text-slate-450 font-black uppercase tracking-wider">Matching credentials vs deficiencies</span>
                    
                    <div className="flex flex-wrap gap-1.5">
                      {/* Matching skills in green */}
                      {matchingSkills.map((s: string) => (
                        <span key={s} className="px-2 py-1 bg-emerald-50 border border-emerald-150 text-[9.5px]/none rounded-lg text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 size={10} className="text-emerald-600" />
                          <span>{s}</span>
                        </span>
                      ))}

                      {/* Missing skills in warning red */}
                      {missingSkills.map((s: string) => (
                        <span key={s} className="px-2 py-1 bg-rose-50 border border-rose-150 text-[9.5px]/none rounded-lg text-rose-700 font-bold flex items-center gap-1" title="Deficient node">
                          <AlertCircle size={10} className="text-rose-500" />
                          <span>{s}</span>
                        </span>
                      ))}

                      {/* Fallback required skills if matching/missing not returned */}
                      {requiredSkills.length > 0 && matchingSkills.length === 0 && missingSkills.length === 0 && requiredSkills.map((s: string) => (
                        <span key={s} className="px-2 py-0.5 bg-slate-50 border border-slate-150 text-[10px] rounded text-slate-600 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Apply button container */}
                <div className="flex items-center mt-3 sm:mt-0 w-full md:w-auto md:border-l md:border-slate-100 md:pl-5">
                  <a 
                    href={job.url} 
                    target="_blank" 
                    referrerPolicy="no-referrer"
                    className="w-full md:w-auto px-5 py-3 bg-slate-900 border border-slate-800 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 hover:bg-slate-800 hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-md shadow-slate-900/5"
                  >
                    Apply Now <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobMatcher;

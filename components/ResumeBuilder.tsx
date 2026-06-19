import React, { useState, useEffect } from 'react';
import { UserProfile, Skill } from '../types';
import { FileText, Download, Sparkles, Printer, User, Mail, GraduationCap, Award } from 'lucide-react';
import { generateResumeSummary } from '../services/geminiService';

interface ResumeBuilderProps {
  profile: UserProfile;
  skills: Skill[];
}

const ResumeBuilder: React.FC<ResumeBuilderProps> = ({ profile, skills }) => {
  const [summary, setSummary] = useState("Generating AI summary...");
  const [isGenerating, setIsGenerating] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      setIsGenerating(true);
      const res = await generateResumeSummary(profile, skills);
      setSummary(res);
      setIsGenerating(false);
    };
    fetchSummary();
  }, [profile, skills]);

  const sortedSkills = [...skills].sort((a, b) => b.currentLevel - a.currentLevel);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto pb-12">
      <div className="mb-8 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">AI Resume Brief</h2>
          <p className="text-slate-500 text-sm mt-1">Synthesizing your verified skills into a professional document.</p>
        </div>
        <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
          <button 
            onClick={() => window.print()} 
            className="p-2.5 sm:p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex-1 sm:flex-initial flex items-center justify-center transition-colors cursor-pointer"
            title="Print Resume"
          >
            <Printer size={18} className="text-slate-600" />
          </button>
          <button 
            onClick={() => window.print()}
            className="flex-2 sm:flex-initial flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl shadow-slate-200 hover:-translate-y-0.5 cursor-pointer"
          >
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* Interactive print guide */}
      <div className="mb-6 p-4 bg-indigo-50/70 border border-indigo-150 rounded-2xl text-xs text-indigo-950 flex gap-3 font-sans print:hidden animate-pulse">
        <Sparkles size={16} className="text-indigo-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block text-sm text-indigo-950">How to Export as a Flawless PDF:</span>
          <p className="mt-1 text-indigo-850 leading-relaxed font-semibold">
            In the print setup menu, select <strong className="text-indigo-950">Save as PDF</strong> as the Destination. Our custom layout stylesheets will automatically format the page, hide navigation bars/buttons, and output a premium document.
          </p>
        </div>
      </div>

      <div className="bg-white shadow-xl sm:shadow-2xl rounded-sm border border-slate-100 min-h-[600px] sm:min-h-[1000px] p-6 sm:p-12 md:p-20 flex flex-col gap-6 sm:gap-10 font-serif print-resume-container print:shadow-none print:border-none">
        {/* Header */}
        <div className="border-b-2 border-slate-900 pb-6 sm:pb-8 text-center">
          <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 uppercase tracking-widest mb-2 truncate">{profile.name}</h1>
          <div className="flex flex-col sm:flex-row sm:justify-center items-center gap-2 sm:gap-6 text-slate-600 text-xs sm:text-sm font-sans">
            <span className="flex items-center gap-1 truncate"><Mail size={12} sm:size={14} /> {profile.name.toLowerCase().replace(/\s+/g, '.')}@example.com</span>
            <span className="flex items-center gap-1 font-bold text-slate-900">{profile.role}</span>
          </div>
        </div>

        {/* Summary Section */}
        <div>
          <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-2 font-sans">
            <Sparkles size={13} className="text-maple-500" /> Professional Summary
          </h3>
          <p className="text-slate-700 text-sm sm:text-base leading-relaxed italic">
            {isGenerating ? "Refining summary with AI..." : summary}
          </p>
        </div>

        {/* Skills Grid */}
        <div>
          <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-2 font-sans">
            <Award size={13} className="text-maple-500" /> Technical Expertise
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-12 font-sans">
            {sortedSkills.map(s => (
              <div key={s.id} className="flex justify-between items-center border-b border-slate-50 pb-1">
                <span className="text-xs sm:text-sm font-bold text-slate-800">{s.name}</span>
                <span className="text-[10px] sm:text-xs text-slate-400">Proficiency: {s.currentLevel}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div>
          <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-2 font-sans">
            <GraduationCap size={13} className="text-maple-500" /> Education & Background
          </h3>
          <div className="font-sans">
            <h4 className="font-bold text-sm sm:text-base text-slate-900">{profile.education}</h4>
            <p className="text-xs sm:text-sm text-slate-500">Verified Path • MAPLE AI Learning Ecosystem</p>
          </div>
        </div>

        {/* Adaptive Footer */}
        <div className="mt-auto pt-6 sm:pt-10 border-t border-slate-100 flex flex-col sm:flex-row gap-2 sm:gap-0 justify-between items-center text-[9px] sm:text-[10px] text-slate-350 font-sans uppercase tracking-widest italic text-center sm:text-left">
          <span>Generated by MAPLE AI</span>
          <span>Verified Skill Profile ID: MP-{Math.floor(Math.random() * 90000 + 10000)}</span>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;

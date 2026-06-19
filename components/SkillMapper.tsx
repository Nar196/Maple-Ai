import React from 'react';
import { Skill } from '../types';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface SkillMapperProps {
  skills: Skill[];
  onViewCourse?: (skillName: string) => void;
}

const SkillMapper: React.FC<SkillMapperProps> = ({ skills, onViewCourse }) => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Skill Gap Analysis</h2>
        <p className="text-slate-500 mt-2">
          Your skills vs. <span className="font-semibold text-maple-600">Real-World Requirements</span>.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 text-sm sm:text-base">Detailed Breakdown</h3>
          <span className="text-[11px] sm:text-xs text-slate-500">Live Assessment</span>
        </div>
        
        <div className="divide-y divide-slate-100">
          {skills.map((skill) => {
            const gap = skill.requiredLevel - skill.currentLevel;
            const isReady = gap <= 0;
            const progressColor = isReady ? 'bg-green-500' : gap > 40 ? 'bg-red-500' : 'bg-amber-500';
            
            return (
              <div key={skill.id} className="p-4 sm:p-6 hover:bg-slate-50 transition-colors">
                <div className="flex flex-row items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isReady ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                      {isReady ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base truncate">{skill.name}</h4>
                      <p className="text-[10px] sm:text-xs text-slate-500 capitalize">{skill.category} Skill</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-400">Current</span>
                      <span className="font-bold text-xs sm:text-sm text-slate-700">{skill.currentLevel}%</span>
                    </div>
                    <ArrowRight size={12} className="text-slate-300" />
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-400">Target</span>
                      <span className="font-bold text-xs sm:text-sm text-slate-900">{skill.requiredLevel}%</span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar Container */}
                <div className="relative h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  {/* Target Marker */}
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-300 z-10" 
                    style={{ left: `${skill.requiredLevel}%` }} 
                    title="Required Level"
                  />
                  {/* Current Progress */}
                  <div 
                    className={`absolute top-0 bottom-0 left-0 rounded-full ${progressColor} transition-all duration-1000 ease-out`}
                    style={{ width: `${skill.currentLevel}%` }}
                  />
                </div>
                
                {!isReady && (
                  <div className="mt-3 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between text-[11px] sm:text-xs">
                    <span className="text-slate-500">
                      Gap: <span className="font-bold text-slate-700">{gap}%</span> below market standard.
                    </span>
                    {onViewCourse && (
                      <button 
                        onClick={() => onViewCourse(skill.name)}
                        className="text-maple-600 font-semibold hover:text-maple-700 hover:underline flex items-center gap-1 w-fit"
                      >
                        View recommended course <ArrowRight size={11} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SkillMapper;

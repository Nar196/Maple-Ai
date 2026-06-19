import React, { useState, useEffect, useRef } from 'react';
import { Course, Skill } from '../types';
import { 
  Lock, PlayCircle, CheckCircle, Clock, BarChart, Sparkles, Check, 
  Search, BookOpen, ExternalLink, Plus, Loader2, ChevronDown, ChevronUp, Award 
} from 'lucide-react';
import { searchRealCourses, suggestAdditionalCourse } from '../services/geminiService';

const getCourseChapters = (courseTitle: string) => {
  const t = courseTitle.toLowerCase();
  if (t.includes('react') || t.includes('frontend')) {
    return [
      { name: "React Components & State Architecture", desc: "Understand hooks, component lifecycle, and modern state pattern paradigms." },
      { name: "Building Responsive UI with Tailwind", desc: "Design elegant grids, responsive spacing, and customized interactive layouts." },
      { name: "Optimized Context & API Hooks Sync", desc: "Hook onto remote endpoints, implement performance debounces and clean effects." }
    ];
  } else if (t.includes('python') || t.includes('backend') || t.includes('node') || t.includes('express')) {
    return [
      { name: "Server Setup & Routing Architecture", desc: "Configure Express/Node servers, design RESTful entry points and handle requests." },
      { name: "Database Integration & Schema Design", desc: "Model entities, manage robust database relations, and handle connection configurations." },
      { name: "API Security, Auth, & Deployment", desc: "Implement secure auth guards, validate access tokens, and deploy server containers." }
    ];
  } else if (t.includes('ux') || t.includes('ui') || t.includes('design')) {
    return [
      { name: "User Research & Persona Discovery", desc: "Conduct qualitative user interviews, trace standard screen maps, and define core goals." },
      { name: "Wireframing & Typography Pairing", desc: "Establish pristine typographic hierarchies, layouts, fluid grids, and styling guidelines." },
      { name: "Interactive Prototyping & Usability", desc: "Model high-fidelity micro-interactions, trigger transitions, and analyze usability telemetry." }
    ];
  } else {
    return [
      { name: `Fundamentals of ${courseTitle}`, desc: "Explore core paradigms, background context, and foundational configurations." },
      { name: `Applied Labs: Engineering with ${courseTitle}`, desc: "Build standard exercises, execute active debuggers, and organize custom layouts." },
      { name: `Advanced Assessment: Production Capstone`, desc: "Implement best practice optimizations, complete final challenges, and submit to Skill Map verification." }
    ];
  }
};

interface LearningPathProps {
  courses: Course[];
  highlightedSkill?: string | null;
  userRole: string;
  skills: Skill[];
  onCompleteModule: (courseId: string) => void;
  onImportCourse: (course: Course) => Promise<void>;
}

const LearningPath: React.FC<LearningPathProps> = ({ 
  courses, 
  highlightedSkill, 
  userRole,
  skills,
  onCompleteModule,
  onImportCourse 
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const recommendedRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState(highlightedSkill || '');
  const [liveCourses, setLiveCourses] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [importingId, setImportingId] = useState<string | null>(null);

  const [aiSuggestion, setAiSuggestion] = useState<any | null>(null);
  const [isLoadingSuggestion, setIsLoadingSuggestion] = useState(false);
  const [suggestionError, setSuggestionError] = useState('');
  const [isAddingSuggested, setIsAddingSuggested] = useState(false);

  const fetchAiSuggestion = async () => {
    setIsLoadingSuggestion(true);
    setSuggestionError('');
    try {
      const missing = skills
        .filter(s => s.currentLevel < s.requiredLevel)
        .map(s => s.name);
      
      const targetSkills = missing.length > 0 
        ? missing 
        : [...skills].sort((a, b) => a.currentLevel - b.currentLevel).slice(0, 3).map(s => s.name);

      const result = await suggestAdditionalCourse(userRole, targetSkills);
      if (result) {
        setAiSuggestion(result);
      } else {
        setSuggestionError('Could not process recommendation. Verify your configuration.');
      }
    } catch (err) {
      console.error(err);
      setSuggestionError('An error occurred while calling the Gemini API.');
    } finally {
      setIsLoadingSuggestion(false);
    }
  };

  useEffect(() => {
    if (userRole && skills && skills.length > 0 && !aiSuggestion && !isLoadingSuggestion) {
      fetchAiSuggestion();
    }
  }, [userRole, skills.length]);

  const handleImportSuggested = async () => {
    if (!aiSuggestion) return;
    setIsAddingSuggested(true);
    
    const stringId = `ai-suggested-${Date.now()}`;
    const newCourse: Course = {
      id: stringId,
      title: aiSuggestion.title,
      provider: aiSuggestion.provider || 'AI Recommendation',
      duration: aiSuggestion.duration || 'Self-paced',
      difficulty: (aiSuggestion.difficulty === 'Beginner' || aiSuggestion.difficulty === 'Intermediate' || aiSuggestion.difficulty === 'Advanced') 
        ? aiSuggestion.difficulty 
        : 'Intermediate',
      progress: 0,
      status: 'in-progress',
      skillsTargeted: aiSuggestion.skillsTargeted || ['Ecosystem Core'],
      url: aiSuggestion.url
    };

    try {
      await onImportCourse(newCourse);
      setAiSuggestion(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAddingSuggested(false);
    }
  };

  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>({});
  const [completedChapters, setCompletedChapters] = useState<Record<string, boolean[]>>(() => {
    try {
      const saved = localStorage.getItem('maple_completed_chapters');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleCourseExpand = (courseId: string) => {
    setExpandedCourses(prev => ({
      ...prev,
      [courseId]: !prev[courseId]
    }));
  };

  const handleToggleChapter = (courseId: string, chapterIndex: number) => {
    setCompletedChapters(prev => {
      const current = prev[courseId] ? [...prev[courseId]] : [false, false, false];
      current[chapterIndex] = !current[chapterIndex];
      const updated = {
        ...prev,
        [courseId]: current
      };
      
      try {
        localStorage.setItem('maple_completed_chapters', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }

      // If all three chapters are completed, trigger complete module
      if (current.every(Boolean)) {
        onCompleteModule(courseId);
      }

      return updated;
    });
  };

  useEffect(() => {
    if (highlightedSkill) {
      setTimeout(() => {
        if (recommendedRef.current) {
          recommendedRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (scrollRef.current) {
          scrollRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    }
  }, [highlightedSkill]);

  useEffect(() => {
    if (highlightedSkill) {
      setSearchQuery(highlightedSkill);
    }
  }, [highlightedSkill]);

  const handleLiveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError('');
    setLiveCourses([]);

    try {
      const results = await searchRealCourses(searchQuery);
      if (results && results.length > 0) {
        setLiveCourses(results);
      } else {
        setSearchError('No active live courses found for this search. Please try another skill query.');
      }
    } catch (err) {
      console.error(err);
      setSearchError('Could not lookup active live courses. Check console logs.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleImport = async (liveCourse: any, index: number) => {
    const stringId = `live-imported-${index}-${Date.now()}`;
    setImportingId(stringId);
    
    const newCourse: Course = {
      id: stringId,
      title: liveCourse.title,
      provider: liveCourse.provider || 'Web Resource',
      duration: liveCourse.duration || 'Self-paced',
      difficulty: (liveCourse.difficulty === 'Beginner' || liveCourse.difficulty === 'Intermediate' || liveCourse.difficulty === 'Advanced') 
        ? liveCourse.difficulty 
        : 'Intermediate',
      progress: 0,
      status: 'in-progress',
      skillsTargeted: [searchQuery || 'Ecosystem Core'],
      url: liveCourse.url
    };

    try {
      await onImportCourse(newCourse);
      // Remove from search results after importing
      setLiveCourses(prev => prev.filter((_, i) => i !== index));
    } catch (err) {
      console.error(err);
    } finally {
      setImportingId(null);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Personalized Learning & Courses</h2>
          <p className="text-sm text-slate-500 mt-1">Completing learning modules directly updates your verified Skill Map credentials.</p>
        </div>
        
        {highlightedSkill && (
          <div className="py-2 px-3 bg-maple-50 border border-maple-200 text-maple-800 rounded-lg text-xs font-semibold flex items-center gap-2 animate-pulse w-fit">
            <Sparkles size={14} />
            Direct skill gap: <span className="font-extrabold text-maple-950 uppercase">{highlightedSkill}</span>
          </div>
        )}
      </div>

      {/* AI DESIGNED PERSONALIZED SUGGESTION CARD */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 rounded-2xl shadow-xl border border-indigo-900/50 p-6 text-white overflow-hidden relative group">
        {/* Subtle glowing orb in background */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-maple-500/10 rounded-full blur-3xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />
        
        <div className="relative flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-[9.5px] font-black bg-gradient-to-r from-maple-500 to-indigo-500 text-white px-2.5 py-1 rounded-full border border-indigo-400/25 uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <Sparkles size={11} className="text-amber-400 animate-spin" style={{ animationDuration: '3s' }} /> 
                Gemini AI Personalized Recommendation
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Target: {userRole}</span>
            </div>
            
            <h3 className="text-xl font-black text-white tracking-tight">AI Skill Gap Course Suggestion</h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
              We analyzed your current progress and identified key skill gaps for your dream role. Here is a curated syllabus recommendation to maximize your job-market preparedness:
            </p>
          </div>

          <button
            onClick={fetchAiSuggestion}
            disabled={isLoadingSuggestion}
            className="text-xs font-bold text-indigo-300 hover:text-white px-3 py-1.5 bg-white/10 rounded-xl hover:bg-white/15 border border-white/5 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isLoadingSuggestion ? <Loader2 className="animate-spin w-3 h-3" /> : <Sparkles size={12} />}
            <span>Refresh Suggestion</span>
          </button>
        </div>

        {/* Suggestion Display Area */}
        <div className="mt-5 pt-5 border-t border-white/10">
          {isLoadingSuggestion ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <Loader2 className="animate-spin text-maple-400 w-8 h-8" />
              <p className="text-xs text-slate-400 font-medium font-mono animate-pulse">Gemini intelligence is reviewing your portfolio nodes...</p>
            </div>
          ) : suggestionError ? (
            <div className="bg-rose-950/30 border border-rose-900/50 p-4 rounded-xl text-xs text-rose-300 leading-relaxed font-semibold">
              <p className="font-extrabold mb-1">Could not load AI Suggestion:</p>
              <p className="text-rose-400 font-medium">{suggestionError}</p>
            </div>
          ) : aiSuggestion ? (
            <div className="bg-white/5 border border-white/5 rounded-xl p-5 flex flex-col md:flex-row gap-5 items-stretch justify-between animate-in fade-in duration-300">
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[9px] bg-slate-800 border border-slate-700 text-slate-300 font-mono font-bold px-2.5 py-0.5 rounded-full">
                    {aiSuggestion.provider || 'Suggested Resource'}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium font-mono">
                    {aiSuggestion.duration} • <span className="text-indigo-400 font-semibold">{aiSuggestion.difficulty}</span>
                  </span>
                </div>

                <h4 className="text-base sm:text-lg font-black text-white leading-snug">
                  {aiSuggestion.title}
                </h4>

                <p className="text-xs text-slate-300 leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5 italic font-medium">
                  "{aiSuggestion.description}"
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {aiSuggestion.skillsTargeted && aiSuggestion.skillsTargeted.map((s: string) => (
                    <span key={s} className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-400/20 text-[9px] sm:text-[10px] rounded font-black text-indigo-300 uppercase tracking-wide">
                      ⚡ {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex md:flex-col justify-end md:justify-center items-stretch gap-2.5 min-w-0 md:min-w-[180px] pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-white/10 md:pl-5">
                {aiSuggestion.url && (
                  <a
                    href={aiSuggestion.url}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    className="flex-1 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors text-center"
                  >
                    Visit <ExternalLink size={12} />
                  </a>
                )}
                <button
                  onClick={handleImportSuggested}
                  disabled={isAddingSuggested}
                  className="flex-1 bg-gradient-to-r from-maple-500 to-amber-500 hover:from-maple-600 hover:to-amber-600 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-maple-900/10 hover:shadow-xl transition-all cursor-pointer active:scale-98"
                >
                  {isAddingSuggested ? <Loader2 className="animate-spin w-4 h-4" /> : <Plus size={14} className="stroke-[3]" />}
                  <span>Enroll Node</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <button 
                onClick={fetchAiSuggestion}
                className="bg-gradient-to-r from-indigo-600 to-maple-600 hover:from-indigo-500 hover:to-maple-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all cursor-pointer"
              >
                Launch Gemini Recommendation Engine
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SEARCH AND IMPORT COMPONENT */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 bg-maple-50 rounded-lg text-maple-600">
            <BookOpen size={18} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">Import Real Live Courses</h3>
            <p className="text-xs text-slate-500">Search active courses on LinkedIn, Coursera, Udemy, etc. to import live.</p>
          </div>
        </div>

        <form onSubmit={handleLiveSearch} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter skill/role (e.g. React, UX/UI, Python, Node.JS)..."
            className="flex-1 bg-slate-50 border border-slate-200 text-slate-950 rounded-xl px-4 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-maple-500"
          />
          <button
            type="submit"
            disabled={isSearching}
            className="bg-slate-900 hover:bg-slate-800 cursor-pointer text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors"
          >
            {isSearching ? <Loader2 className="animate-spin w-4 h-4" /> : <Search size={15} />}
            <span>Search Live</span>
          </button>
        </form>

        {isSearching && (
          <div className="mt-6 text-center text-xs text-slate-500 flex flex-col items-center justify-center py-6 gap-3 border border-dashed border-slate-200 rounded-xl">
            <Loader2 className="animate-spin text-maple-600 w-8 h-8" />
            <p className="font-medium">Connecting to Google Search Engine to fetch real-world learning listings...</p>
          </div>
        )}

        {searchError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl text-xs font-semibold">
            {searchError}
          </div>
        )}

        {/* Live Search Results */}
        {!isSearching && liveCourses.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Google Grounded Results ({liveCourses.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {liveCourses.map((c, idx) => (
                <div key={idx} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between hover:border-maple-100 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] bg-white border border-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full">{c.provider || 'Ecosystem Link'}</span>
                      <span className="text-[10px] text-slate-400 font-medium capitalize">{c.difficulty || 'All Levels'}</span>
                    </div>
                    <h5 className="font-extrabold text-slate-900 text-xs sm:text-sm line-clamp-2 leading-tight mb-2">{c.title}</h5>
                    <p className="text-[11px] text-slate-500 mb-4 font-mono">Duration: {c.duration || 'Self-paced'}</p>
                  </div>

                  <div className="flex items-center gap-2 mt-auto pt-2 border-t border-slate-200/50">
                    {c.url && (
                      <a
                        href={c.url}
                        target="_blank"
                        referrerPolicy="no-referrer"
                        className="bg-white hover:bg-slate-150 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 flex-1 transition-colors"
                      >
                        Visit <ExternalLink size={11} />
                      </a>
                    )}
                    <button
                      onClick={() => handleImport(c, idx)}
                      disabled={importingId !== null}
                      className="bg-maple-600 hover:bg-maple-700 text-white px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 flex-1 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                      {importingId !== null ? <Loader2 className="animate-spin w-3.5 h-3.5" /> : <Plus size={11} />}
                      <span>Import</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CUSTOM CURRICULUM SYLLABUS LIST WITH SUMMARY STATISTICS */}
      <div className="space-y-6">
        {/* Progress Summary Card */}
        {courses.length > 0 && (
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl shadow-lg border border-slate-850 p-6 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border border-indigo-500/25">
                  Syllabus Metrics
                </span>
                <h4 className="font-extrabold text-lg sm:text-xl text-white mt-1.5">Interactive Progress Tracker</h4>
              </div>
              <div className="flex items-baseline gap-1 text-right">
                <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-maple-400 to-amber-400">
                  {courses.length > 0 ? Math.round((courses.filter(c => c.status === 'completed').length / courses.length) * 100) : 0}%
                </span>
                <span className="text-xs text-slate-400 font-medium">Verified Progression</span>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-3 mb-6 overflow-hidden border border-slate-700/50">
              <div 
                className="bg-gradient-to-r from-maple-500 via-amber-500 to-emerald-500 h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${courses.length > 0 ? (courses.filter(c => c.status === 'completed').length / courses.length) * 100 : 0}%` }}
              ></div>
            </div>

            {/* Overall Metrics Cards Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white/5 border border-white/5 rounded-xl p-3 text-center">
                <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Total Modules</span>
                <span className="text-xl font-black text-white">{courses.length}</span>
              </div>
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 text-center animate-pulse">
                <span className="block text-[9px] text-amber-400 font-bold uppercase tracking-wider">Active</span>
                <span className="text-xl font-black text-amber-300">{courses.filter(c => c.status === 'in-progress').length}</span>
              </div>
              <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 text-center">
                <span className="block text-[9px] text-emerald-400 font-bold uppercase tracking-wider">Verified</span>
                <span className="text-xl font-black text-emerald-300">{courses.filter(c => c.status === 'completed').length}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <span>Syllabus Modules Portfolio</span>
            <span className="text-xs font-normal text-slate-400">({courses.length} educational nodes)</span>
          </h3>
          <span className="text-[10px] text-slate-500 bg-slate-100 font-bold px-2 py-1 rounded">
            Click modules to expand curriculum
          </span>
        </div>

        <div className="relative pl-6 sm:pl-8 border-l-2 border-slate-100 space-y-6 sm:space-y-8" ref={scrollRef}>
          {courses.map((course) => {
            const isCompleted = course.status === 'completed';
            const isLocked = course.status === 'locked';
            const isRecommended = highlightedSkill 
              ? course.skillsTargeted.some(s => s.toLowerCase().includes(highlightedSkill.toLowerCase()))
              : false;
            
            // Calculate progress based on completed chapters
            const courseChaptersDef = getCourseChapters(course.title);
            const currentCourseChaptersState = completedChapters[course.id] || [false, false, false];
            
            // If the course is already set to completed in Firestore, all sub chapters are checked.
            const chaptersCompletedCount = isCompleted 
              ? 3 
              : currentCourseChaptersState.filter(Boolean).length;
            
            const localProgressPct = isCompleted 
              ? 100 
              : Math.round((chaptersCompletedCount / 3) * 100);

            const isExpanded = expandedCourses[course.id] ?? (!isLocked && !isCompleted);

            return (
              <div key={course.id} className="relative" ref={isRecommended ? recommendedRef : null}>
                <div className={`absolute -left-[31px] sm:-left-[41px] top-6 w-4 h-4 sm:w-5 sm:h-5 rounded-full border-4 border-white shadow-sm transition-colors duration-300
                  ${isCompleted ? 'bg-green-500' : isLocked ? 'bg-slate-300' : 'bg-maple-500 animate-pulse'}
                `}></div>

                <div className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden
                  ${isRecommended ? 'border-maple-400 shadow-lg ring-2 ring-maple-50/50' : 'border-slate-100 shadow-sm'}
                  ${isLocked ? 'opacity-65 grayscale' : 'hover:shadow-md'}
                `}>
                  {/* Header trigger block */}
                  <div 
                    onClick={() => !isLocked && toggleCourseExpand(course.id)} 
                    className={`p-4 sm:p-6 flex justify-between items-start gap-3 select-none ${!isLocked ? 'cursor-pointer hover:bg-slate-50/50' : ''}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded uppercase">
                          {course.provider}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {course.duration} • <span className="font-semibold text-slate-600 capitalize">{course.difficulty}</span>
                        </span>
                      </div>
                      
                      <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                        {course.title}
                      </h4>
                      
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {course.skillsTargeted.map(s => (
                          <span key={s} className="px-1.5 py-0.5 bg-slate-50 text-[9px] sm:text-[10px] rounded border border-slate-100 font-black text-slate-500 uppercase">
                            + {s}
                          </span>
                        ))}
                      </div>

                      {/* Micro Progress gauge */}
                      {!isLocked && (
                        <div className="mt-3 flex items-center gap-2">
                          <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-350 ${isCompleted ? 'bg-green-500' : 'bg-maple-500'}`}
                              style={{ width: `${localProgressPct}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] font-bold font-mono text-slate-500">
                            {localProgressPct}% Done ({chaptersCompletedCount}/3 lessons)
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-shrink-0 flex items-center gap-2">
                      {isCompleted ? (
                        <CheckCircle className="text-green-500 w-5 h-5 sm:w-6 sm:h-6" />
                      ) : isLocked ? (
                        <Lock className="text-slate-300 w-5 h-5 sm:w-6 sm:h-6" />
                      ) : (
                        <PlayCircle className="text-maple-500 w-5 h-5 sm:w-6 sm:h-6" />
                      )}
                      
                      {!isLocked && (
                        <span className="text-slate-400">
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Syllabus chapters details panel */}
                  {isExpanded && !isLocked && (
                    <div className="border-t border-slate-100 bg-slate-50/50 p-4 sm:p-6 space-y-4">
                      <div className="bg-white p-3 rounded-xl border border-slate-100">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                          <Award size={13} className="text-maple-500" />
                          Curriculum Lesson Syllabus Plan
                        </h5>
                        
                        <div className="space-y-3">
                          {courseChaptersDef.map((chapter, cIdx) => {
                            const isChCompleted = isCompleted || currentCourseChaptersState[cIdx];
                            return (
                              <div 
                                key={cIdx} 
                                onClick={() => !isCompleted && handleToggleChapter(course.id, cIdx)}
                                className={`p-3 rounded-lg border transition-all flex items-start gap-3 select-none
                                  ${isChCompleted 
                                    ? 'bg-green-50/40 border-green-200/50 text-green-950' 
                                    : 'bg-slate-50 border-slate-100 hover:border-slate-200 cursor-pointer'
                                  }
                                `}
                              >
                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors
                                  ${isChCompleted 
                                    ? 'bg-green-500 border-green-600 text-white' 
                                    : 'border-slate-300 bg-white group-hover:border-maple-500'
                                  }
                                `}>
                                  {isChCompleted && <Check size={12} className="stroke-[3]" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className={`text-xs font-black ${isChCompleted ? 'text-green-950 line-through' : 'text-slate-800'}`}>
                                    Lesson {cIdx + 1}: {chapter.name}
                                  </p>
                                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                                    {chapter.desc}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Actions row */}
                      <div className="flex flex-col sm:flex-row gap-2 pt-2">
                        {course.url && (
                          <a 
                            href={course.url} 
                            target="_blank" 
                            referrerPolicy="no-referrer"
                            className="py-2 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 flex-1 transition-colors"
                          >
                            Visit Live Platform <ExternalLink size={12} />
                          </a>
                        )}
                        
                        {!isCompleted && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              onCompleteModule(course.id);
                            }}
                            className="py-2.5 px-4 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 flex-1 hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            Complete Whole Module <Check size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {isCompleted && (
                    <div className="bg-green-50/50 py-3.5 border-t border-green-150 px-4 sm:px-6 text-center text-green-700 text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle size={14} className="text-green-500" />
                      <span>Module Verified • Skill Map Credentials Upgraded (+20%)</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LearningPath;

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, ArrowRight, ShieldAlert, Award, MessageSquare } from 'lucide-react';
import { chatWithCoach } from '../services/geminiService';
import { UserProfile, Skill } from '../types';

interface AICoachProps {
  profile: UserProfile;
  skills: Skill[];
  onNavigateToUpgrade?: () => void;
}

const AICoach: React.FC<AICoachProps> = ({ profile, skills, onNavigateToUpgrade }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInterviewMode, setIsInterviewMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userName = profile?.name || 'Learner';
  const targetRole = profile?.role || 'Full Stack Developer';
  const isPremium = !!profile?.isPremium;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Construct organic greetings based on profile gaps
  useEffect(() => {
    const missing = skills
      .filter(s => s.currentLevel < s.requiredLevel)
      .map(s => s.name);
    
    let welcome = `Welcome, **${userName}**! 🍁 I am your **MAPLE AI Career Coach**.

I have reviewed your active profile. For your target position as a **${targetRole}**, I detected **${missing.length} active skill caps** in our matrix.`;
    
    if (missing.length > 0) {
      welcome += ` Currently, your primary learning directions are: **${missing.slice(0, 3).join(", ")}**. 
      
How can I support you today? We can initiate a **structured Mock Interview**, perform a **Portfolio Review**, or build an action plan.`;
    } else {
      welcome += ` You've achieved impressive baseline mastery across all identified nodes! 
      
Let's initiate a **Mid-Level/Senior Mock Technical Interview** or practice custom negotiations.`;
    }
    
    setMessages([{ role: 'model', text: welcome }]);
  }, [userName, targetRole, skills.length]);

  const handleSend = async (overrideMsg?: string) => {
    const msgToSend = (overrideMsg || input).trim();
    if (!msgToSend) return;

    if (!overrideMsg) {
      setInput('');
    }

    setMessages(prev => [...prev, { role: 'user', text: msgToSend }]);
    setIsLoading(true);

    // Prepare system instruction parameter injected with real context
    const skillsListStr = skills.map(s => `- ${s.name}: mastery is ${s.currentLevel}%, target needed is ${s.requiredLevel}%`).join("\n");
    const systemPrompt = `You are MAPLE AI, an elite, professional career coach and recruiter.
User Profile:
- Name: ${userName}
- Target Dream Job: ${targetRole}
- Current Education Background: ${profile?.education || 'Technical Background'}
- Experience Level Track: ${profile?.experienceLevel || 'Entry-Level'}

Active Skill Matrix:
${skillsListStr}

Instructions:
1. Provide high-quality, practical career guidance tailored specifically to tech/science industries.
2. Highlight areas for improvement using their actual registered skills when applicable.
3. Keep answers exceptionally crisp, highly structured, using bold headings and readable bullet tags.
4. Current mode: ${isInterviewMode ? 'TECH INTERVIEW SIMULATION ACTIVE.' : 'GENERAL DISCUSSION'}
${isInterviewMode ? 'Ask exactly ONE interview question. Grade the user\'s response accurately based on standard concepts. Suggest exact improvements or alternative patterns.' : ''}
5. Tone: Motivating, strict where necessary, extremely supportive.`;

    try {
      const response = await chatWithCoach(msgToSend, messages, systemPrompt);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I lost connection to MAPLE AI coach nodes. Try verifying your configuration." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const startTopic = (topic: string) => {
    if (topic === 'Mock Technical Interview') {
      setIsInterviewMode(true);
      handleSend("Let's start a mock interview for " + targetRole);
    } else {
      setIsInterviewMode(false);
      handleSend(topic);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-9.5rem)] md:h-[calc(100vh-2rem)] max-w-5xl mx-auto animate-in zoom-in-95 duration-300">
      
      {/* Left panel: Interview settings & Info */}
      <div className="space-y-4 lg:col-span-1 flex flex-col justify-between h-full bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-maple-500 to-indigo-600 flex items-center justify-center text-white">
              <Bot size={18} className="animate-pulse" />
            </div>
            <div>
              <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wider leading-none">Coaching Portal</span>
              <span className="text-sm font-black text-slate-900 tracking-tight">Mentoring Core</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-150 space-y-3.5">
            <div>
              <span className="block text-[8.5px] font-black text-slate-400 uppercase tracking-widest mb-1.5Packed">Coaching Focus</span>
              <div className="space-y-2">
                <button
                  onClick={() => setIsInterviewMode(!isInterviewMode)}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-between border cursor-pointer
                    ${isInterviewMode 
                      ? 'bg-maple-50 border-maple-200 text-maple-800' 
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
                    }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Award size={13} className={isInterviewMode ? 'text-maple-600' : 'text-slate-400'} />
                    <span>Mock Interview Mode</span>
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${isInterviewMode ? 'bg-maple-200 text-maple-900 animate-pulse' : 'bg-slate-200 text-slate-500'}`}>
                    {isInterviewMode ? 'Active' : 'Off'}
                  </span>
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl space-y-2 text-xs">
              <span className="block font-black text-slate-700 font-sans text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1.5 text-indigo-600">
                <MessageSquare size={12} /> Adaptive Parameters
              </span>
              <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                The Coach learns from your <strong className="text-slate-800">Market Skills Index</strong> nodes to align chat discussions precisely to gaps.
              </p>
            </div>
          </div>
        </div>

        {/* Pro upgrade hook */}
        <div className={`p-4 rounded-xl border relative overflow-hidden transition-all duration-300
          ${isPremium 
            ? 'bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200 text-slate-900' 
            : 'bg-gradient-to-br from-slate-50 to-indigo-50/50 border-slate-200 text-slate-900'
          }`}
        >
          {isPremium ? (
            <div className="space-y-1.5 animate-in fade-in duration-300">
              <span className="font-mono text-[8px] font-bold bg-amber-500/20 text-amber-800 px-2 py-0.5 rounded-full uppercase tracking-widest inline-flex items-center gap-1">
                <Sparkles size={8} /> Pro Node Live
              </span>
              <h4 className="text-xs font-black text-slate-950">Unlimited High-Tier Coach</h4>
              <p className="text-[10px] text-slate-500 leading-normal font-semibold">
                Your premium access grants you infinite length, full grading models, and detailed job preparation sync.
              </p>
            </div>
          ) : (
            <div className="space-y-2 animate-in fade-in duration-300">
              <span className="font-mono text-[8px] font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full uppercase tracking-widest inline-block">
                Basic Membership
              </span>
              <h4 className="text-xs font-black text-slate-950">Unlock Graded Assessments</h4>
              <p className="text-[10px] text-slate-500 leading-normal font-semibold">
                Upgrade to PRO to access unlimited conversational lengths and deep resume analysis.
              </p>
              {onNavigateToUpgrade && (
                <button
                  onClick={onNavigateToUpgrade}
                  className="w-full py-1.5 bg-gradient-to-r from-indigo-600 to-maple-600 text-white rounded-lg hover:from-indigo-500 hover:to-maple-500 text-[10px] font-black tracking-wider flex items-center justify-center gap-1 transition-all"
                >
                  <span>Go Premium</span> <ArrowRight size={10} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right panel: Live conversational console */}
      <div className="lg:col-span-3 flex flex-col h-full bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        {/* Chat Console Top Bar */}
        <div className="bg-slate-900 p-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-maple-500 to-indigo-600 flex items-center justify-center flex-shrink-0 text-white font-bold shadow-sm">
              <Sparkles className="w-4 h-4 text-white animate-spin" style={{ animationDuration: '4s' }} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-white font-black text-sm tracking-tight">{userName}'s AI Partner</h3>
                {isPremium && (
                  <span className="text-[7.5px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded flex items-center gap-0.5 uppercase tracking-wider">
                    <Sparkles size={8} /> Pro
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-[10px] flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                <span>Active Mentorship Node</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline-block">Target: {targetRole}</span>
          </div>
        </div>

        {/* Chat Messages Scrolling Space */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 bg-slate-50/50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 sm:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm border 
                ${msg.role === 'model' 
                  ? 'bg-indigo-50 border-indigo-100 text-indigo-600 font-bold' 
                  : 'bg-white border-slate-200 text-slate-600'}`}>
                {msg.role === 'model' ? <Bot size={15} /> : <User size={15} />}
              </div>
              <div className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-3 sm:p-4 shadow-sm text-xs sm:text-sm leading-relaxed whitespace-pre-wrap
                ${msg.role === 'user' 
                  ? 'bg-slate-900 text-white rounded-tr-none font-medium' 
                  : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none font-normal'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-3 sm:gap-4">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-inner">
                <Bot size={15} />
              </div>
              <div className="bg-white border border-slate-150 rounded-2xl rounded-tl-none p-3.5 shadow-sm flex items-center gap-2.5 text-slate-500 text-xs sm:text-sm font-semibold">
                <Loader2 className="animate-spin w-4 h-4 text-indigo-500" /> 
                <span className="font-mono text-[11px] animate-pulse">Running Gemini Flash Engine...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Actions suggestions & Inputs */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-150 space-y-3.5">
          <div className="flex gap-2 relative items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={isInterviewMode ? "Enter your interview response..." : "Ask your coach about interview tips, optimization, career paths..."}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl pl-4 pr-12 py-2.5 sm:py-3.5 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white focus:border-transparent placeholder-slate-400 font-semibold transition-all shadow-inner"
            />
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="absolute right-1.5 p-2 bg-gradient-to-r from-maple-600 to-indigo-600 text-white rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Send size={15} />
            </button>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar items-center">
            <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap mr-1">Suggested Directions:</span>
            {[
              'Mock Technical Interview', 
              `Explain missing ${targetRole} skills`, 
              'Review my portfolio format', 
              'Salary negotiation'
            ].map(chip => (
              <button 
                key={chip} 
                onClick={() => startTopic(chip)}
                className="text-[10px] font-bold px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors whitespace-nowrap cursor-pointer hover:text-slate-800"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default AICoach;

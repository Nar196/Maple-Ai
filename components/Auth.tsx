import React, { useState } from 'react';
import { Leaf, Mail, Lock, User, ArrowRight, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { 
  auth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from '../services/firebase';

interface AuthProps {
  onLoginSuccess: (user: any, name?: string) => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      onLoginSuccess(result.user, result.user.displayName || undefined);
    } catch (err: any) {
      console.error("Google Auth failed:", err);
      let errMsg = "Google Sign-In failed. Please try again.";
      if (err.code === "auth/popup-blocked") {
        errMsg = "Popup blocked by the browser. Please allow popups or open the app in a new tab.";
      } else if (err.code === "auth/operation-not-allowed" || (err.message && err.message.includes("operation-not-allowed"))) {
        errMsg = "auth/operation-not-allowed";
      } else if (err.message) {
        errMsg = err.message;
      }
      setErrorMsg(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    
    try {
      if (isSignUp) {
        if (!formData.name.trim()) {
          setErrorMsg('Please enter your full name.');
          setIsLoading(false);
          return;
        }
        // Register user with Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(
          auth, 
          formData.email, 
          formData.password
        );
        onLoginSuccess(userCredential.user, formData.name);
      } else {
        // Sign in user with Firebase Auth
        const userCredential = await signInWithEmailAndPassword(
          auth, 
          formData.email, 
          formData.password
        );
        onLoginSuccess(userCredential.user);
      }
    } catch (err: any) {
      console.error("Auth process failed:", err);
      let cleanMessage = "An unexpected auth error occurred. Please try again.";
      if (err.code === "auth/operation-not-allowed" || (err.message && err.message.includes("operation-not-allowed"))) {
        cleanMessage = "auth/operation-not-allowed";
      } else if (err.code === "auth/invalid-credential") {
        cleanMessage = "Incorrect email address or password. Please verify your credentials.";
      } else if (err.code === "auth/email-already-in-use") {
        cleanMessage = "This email is already registered. Please sign in instead.";
      } else if (err.code === "auth/weak-password") {
        cleanMessage = "Password must be at least 6 characters long.";
      } else if (err.code === "auth/invalid-email") {
        cleanMessage = "Please input a valid email address.";
      } else if (err.message) {
        cleanMessage = err.message;
      }
      setErrorMsg(cleanMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white animate-in fade-in duration-300">
      {/* Left Side - Branding & Vision (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden text-white flex-col justify-between p-12">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-maple-600 rounded-full blur-[128px] opacity-20 -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600 rounded-full blur-[128px] opacity-20 translate-y-1/3 -translate-x-1/3"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-maple-500 to-maple-600 flex items-center justify-center shadow-lg shadow-maple-900/50">
              <Leaf className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">MAPLE AI</span>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <h1 className="text-5xl font-extrabold tracking-tight leading-tight mb-6">
            Connecting Education to <span className="text-transparent bg-clip-text bg-gradient-to-r from-maple-400 to-amber-400">Real-World Jobs</span>
          </h1>
          <p className="text-lg text-slate-400 mb-8 leading-relaxed">
            Stop learning in the dark. MAPLE maps your skills to industry demands, personalizes your path, and guides you until you are hired.
          </p>
          
          <div className="space-y-4">
            {[
              "AI-Powered Skill Gap Analysis",
              "Personalized Adaptive Learning Paths",
              "Automated Portfolio & CV Builder"
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-slate-300">
                <CheckCircle2 className="text-maple-500 w-5 h-5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500 font-medium">
          © 2026 MAPLE AI Ecosystem. All rights reserved.
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-12 lg:p-24 bg-slate-50 relative">
        <div className="w-full max-w-md space-y-8 bg-white p-6 sm:p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-8 duration-700">
          
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {isSignUp ? "Create Account" : "Welcome Back"}
            </h2>
            <p className="mt-2 text-slate-500 text-sm">
              {isSignUp ? "Start your journey to employability with active DB sync." : "Continue your personalized learning path."}
            </p>
          </div>

          {errorMsg && (
            errorMsg === "auth/operation-not-allowed" ? (
              <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex flex-col gap-2.5 animate-shake">
                <div className="flex items-start gap-2">
                  <AlertCircle size={18} className="flex-shrink-0 mt-0.5 text-amber-600" />
                  <div>
                    <h5 className="font-bold text-amber-950 text-sm">Firebase Auth Setup Required</h5>
                    <p className="mt-1 text-amber-800 leading-relaxed font-semibold">
                      Email/Password and Google sign-in are currently disabled in your Firebase console.
                    </p>
                  </div>
                </div>
                <div className="bg-white/70 p-3.5 rounded-xl border border-amber-200/50 space-y-2 font-medium text-[11px] text-amber-900 leading-relaxed">
                  <p className="font-black text-amber-950 uppercase tracking-wider text-[9px] mb-1.5 flex items-center gap-1">
                    <span>🛠️</span> How to Enable:
                  </p>
                  <p>
                    1. Navigate to your <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="underline font-bold text-indigo-600 hover:text-indigo-500">Firebase Console</a>.
                  </p>
                  <p>
                    2. Choose your project and click <strong className="font-bold text-slate-800">Authentication</strong> in the left sidebar, then click the <strong className="font-bold text-slate-800">Sign-in method</strong> tab.
                  </p>
                  <p>
                    3. Click <strong className="font-bold text-slate-800">Add new provider</strong>, choose <strong className="font-bold text-slate-800">Email/Password</strong>, check Enable, and save.
                  </p>
                  <p>
                    4. (Recommended) Also enable the <strong className="font-bold text-slate-800">Google</strong> provider.
                  </p>
                  <p className="pt-1.2 text-[10px] text-slate-500 italic">
                    Once enabled, refresh this page to instantly sign up or login!
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl text-xs font-semibold flex items-start gap-2 animate-shake">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-maple-600 transition-colors">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Amara K"
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-maple-500/20 focus:border-maple-500 transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-maple-600 transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="name@university.edu"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-maple-500/20 focus:border-maple-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-maple-600 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-maple-500/20 focus:border-maple-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  Processing Secure Auth...
                </>
              ) : (
                <>
                  {isSignUp ? "Create Account" : "Sign In"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative flex py-2 items-center text-slate-300">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">or</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-slate-200 rounded-xl shadow-sm text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-all disabled:opacity-75 cursor-pointer"
          >
            <svg className="w-5 h-5 mr-1" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
              <path d="M21.35,11.1H12v2.7h5.38C16.88,16.03,14.77,18,12,18a6,6,0,1,1,0-12,5.88,5.88,0,0,1,3.95,1.52l2-2A8.9,8.9,0,0,0,12,3a9,9,0,1,0,9,9A8.17,8.17,0,0,0,21.35,11.1Z" fill="#4285F4" />
            </svg>
            Sign in with Google
          </button>

          <p className="text-center text-sm text-slate-500">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg('');
              }}
              className="font-bold text-maple-600 hover:text-maple-500 transition-colors cursor-pointer"
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;

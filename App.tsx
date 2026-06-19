import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SkillMapper from './components/SkillMapper';
import LearningPath from './components/LearningPath';
import JobMatcher from './components/JobMatcher';
import ResumeBuilder from './components/ResumeBuilder';
import Auth from './components/Auth';
import Onboarding from './components/Onboarding';
import Profile from './components/Profile';
import AICoach from './components/AICoach';
import { CheckoutPage } from './components/CheckoutPage';
import { ViewState, Skill, Course, UserProfile } from './types';
import { 
  auth, db, onAuthStateChanged, signOut, 
  doc, setDoc, getDoc, User,
  handleFirestoreError, OperationType
} from './services/firebase';
import { Loader2, Leaf } from 'lucide-react';

const generateCourses = (role: string): Course[] => {
  let topic1 = 'Project Management', skill1 = 'Agile';
  if (role.includes('Frontend')) { topic1 = 'Advanced React Patterns'; skill1 = 'React'; }
  else if (role.includes('Backend')) { topic1 = 'Microservices & Systems'; skill1 = 'Node.js'; }
  else if (role.includes('Design')) { topic1 = 'Design Systems'; skill1 = 'Figma'; }
  
  return [
    { 
      id: '101', title: topic1, provider: 'MAPLE AI', duration: '4 Weeks', 
      difficulty: 'Advanced', progress: 0, status: 'in-progress', skillsTargeted: [skill1] 
    },
    { 
      id: '102', title: 'Git Mastery', provider: 'Udemy', duration: '1 Week', 
      difficulty: 'Beginner', progress: 0, status: 'in-progress', skillsTargeted: ['Git'] 
    }
  ];
};

// LocalStorage helpers to support offline mode transparently
const getLocalBackup = (uid: string) => {
  try {
    const stored = localStorage.getItem(`maple_local_backup_${uid}`);
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    console.warn("Failed to retrieve local backup:", e);
    return null;
  }
};

const saveLocalBackup = (uid: string, data: any) => {
  try {
    localStorage.setItem(`maple_local_backup_${uid}`, JSON.stringify(data));
  } catch (e) {
    console.warn("Failed to save local backup:", e);
  }
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [focusedSkill, setFocusedSkill] = useState<string | null>(null);
  const [tempSignUpName, setTempSignUpName] = useState('');

  // 1. Listen for auth state change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        // Attempt to fetch profile details from DB
        const userDocRef = doc(db, 'users', user.uid);
        try {
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            setUserProfile(data.profile);
            setSkills(data.skills || []);
            setCourses(data.courses || []);
            setHasOnboarded(true);
            saveLocalBackup(user.uid, data);
          } else {
            // Profile does not exist yet (must onboard) or check if we had locally saved profile
            const backup = getLocalBackup(user.uid);
            if (backup && backup.profile) {
              setUserProfile(backup.profile);
              setSkills(backup.skills || []);
              setCourses(backup.courses || []);
              setHasOnboarded(true);
            } else {
              setHasOnboarded(false);
            }
          }
        } catch (err: any) {
          console.error("Firestore loading error (offline?):", err);
          
          // Gracefully load local backup if network is offline/issues
          const backup = getLocalBackup(user.uid);
          if (backup && backup.profile) {
            console.log("Offline fallback: restored user state from local cache:", backup);
            setUserProfile(backup.profile);
            setSkills(backup.skills || []);
            setCourses(backup.courses || []);
            setHasOnboarded(true);
          } else {
            // No backup found, prompt onboarding instead of freezing/crashing
            setHasOnboarded(false);
          }

          // Throw only on explicit auth/permission errors so we do not crash app on connection-level failures
          if (err?.code === 'permission-denied') {
            handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
          }
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setSkills([]);
        setCourses([]);
        setHasOnboarded(false);
      }
      setIsInitializing(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLoginSuccess = (user: User, name?: string) => {
    setCurrentUser(user);
    if (name) {
      setTempSignUpName(name);
    }
  };

  const handleOnboardingComplete = async (profile: UserProfile, generatedSkills: Skill[]) => {
    if (!currentUser) return;

    // Use tempSignUpName if profile name is missing or blank
    const finalProfile: UserProfile = {
      ...profile,
      name: profile.name || tempSignUpName || currentUser.email?.split('@')[0] || 'Learner'
    };

    const initialCourses = generateCourses(finalProfile.role);
    const userDocRef = doc(db, 'users', currentUser.uid);
    
    const fullData = {
      profile: finalProfile,
      skills: generatedSkills,
      courses: initialCourses,
      updatedAt: new Date().toISOString()
    };

    // Save locally first to guarantee responsiveness and save offline capacity
    saveLocalBackup(currentUser.uid, fullData);
    setUserProfile(finalProfile);
    setSkills(generatedSkills);
    setCourses(initialCourses);
    setHasOnboarded(true);

    try {
      // Save fully to the Firestore Database
      await setDoc(userDocRef, fullData);
    } catch (err: any) {
      console.error("Error saving onboarding details to database:", err);
      if (err?.code === 'permission-denied') {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
      }
    }
  };

  const handleSaveProfile = async (updatedProfile: UserProfile) => {
    if (!currentUser) return;
    
    const fullData = {
      profile: updatedProfile,
      skills,
      courses,
      updatedAt: new Date().toISOString()
    };
    saveLocalBackup(currentUser.uid, fullData);
    setUserProfile(updatedProfile);

    const userDocRef = doc(db, 'users', currentUser.uid);
    try {
      await setDoc(userDocRef, {
        profile: updatedProfile,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err: any) {
      console.error("Failed to save changes to Firestore:", err);
      if (err?.code === 'permission-denied') {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
      }
    }
  };

  const handleCompleteModule = async (courseId: string) => {
    if (!currentUser) return;

    const course = courses.find(c => c.id === courseId);
    if (!course) return;

    // 1. Update skills levels targeted by this course
    const updatedSkills = skills.map(s => {
      if (course.skillsTargeted.some(ts => ts.toLowerCase().includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(ts.toLowerCase()))) {
        return { ...s, currentLevel: Math.min(100, s.currentLevel + 20) };
      }
      return s;
    });

    // 2. Mark course as completed
    const updatedCourses = courses.map(c => 
      c.id === courseId ? { ...c, status: 'completed' as const, progress: 100 } : c
    );

    const fullData = {
      profile: userProfile!,
      skills: updatedSkills,
      courses: updatedCourses,
      updatedAt: new Date().toISOString()
    };
    saveLocalBackup(currentUser.uid, fullData);

    setSkills(updatedSkills);
    setCourses(updatedCourses);

    const userDocRef = doc(db, 'users', currentUser.uid);
    try {
      // 3. Write back to Firestore
      await setDoc(userDocRef, {
        skills: updatedSkills,
        courses: updatedCourses,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err: any) {
      console.error("Failed to commit completed module progress to Firestore:", err);
      if (err?.code === 'permission-denied') {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
      }
    }
  };

  const handleImportCourse = async (newCourse: Course) => {
    if (!currentUser) return;

    // Prepend imported course to user courses syllabus list
    const updatedCourses = [newCourse, ...courses];

    const fullData = {
      profile: userProfile!,
      skills,
      courses: updatedCourses,
      updatedAt: new Date().toISOString()
    };
    saveLocalBackup(currentUser.uid, fullData);

    setCourses(updatedCourses);

    const userDocRef = doc(db, 'users', currentUser.uid);
    try {
      // Sync into Firebase database
      await setDoc(userDocRef, {
        courses: updatedCourses,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err: any) {
      console.error("Failed to import course into Database:", err);
      if (err?.code === 'permission-denied') {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("SignOut Failed:", err);
    }
  };

  // Render spinner while listening to auth
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center mb-6 ring-4 ring-white/5">
          <Leaf className="text-maple-400 w-8 h-8 animate-pulse" />
        </div>
        <Loader2 className="animate-spin text-maple-500 w-6 h-6 mb-3" />
        <p className="text-slate-400 text-xs font-semibold tracking-wider uppercase">Loading secure credentials...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  if (!hasOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': 
        return (
          <Dashboard 
            skills={skills} 
            userName={userProfile?.name}
            onNavigate={(view, skillFilter) => {
              if (view === 'learning') {
                setFocusedSkill(skillFilter);
              }
              setCurrentView(view);
            }} 
          />
        );
      case 'skills': 
        return <SkillMapper skills={skills} onViewCourse={(s) => { setFocusedSkill(s); setCurrentView('learning'); }} />;
      case 'learning': 
        return (
          <LearningPath 
            courses={courses} 
            highlightedSkill={focusedSkill} 
            userRole={userProfile?.role || 'Full Stack Developer'}
            skills={skills}
            onCompleteModule={handleCompleteModule} 
            onImportCourse={handleImportCourse} 
          />
        );
      case 'jobs': 
        return (
          <JobMatcher 
            userRole={userProfile?.role || ""} 
            skills={skills} 
          />
        );
      case 'resume': 
        return <ResumeBuilder profile={userProfile!} skills={skills} />;
      case 'coach': 
        return (
          <AICoach 
            profile={userProfile!} 
            skills={skills} 
            onNavigateToUpgrade={() => setCurrentView('profile')} 
          />
        );
      case 'profile':
        return (
          <Profile 
            profile={userProfile!} 
            skills={skills} 
            onSaveProfile={handleSaveProfile} 
            onLogout={handleLogout} 
            onTriggerUpgrade={() => setCurrentView('checkout')}
          />
        );
      case 'checkout':
        return (
          <CheckoutPage 
            profile={userProfile!} 
            onConfirmUpgrade={async (paymentDetails) => {
              const updated = {
                ...userProfile!,
                isPremium: true,
                paymentDetails
              };
              await handleSaveProfile(updated);
            }} 
            onCancel={() => setCurrentView('profile')} 
          />
        );
      default: 
        return (
          <Dashboard 
            skills={skills} 
            userName={userProfile?.name}
            onNavigate={(view, skillFilter) => {
              if (view === 'learning') {
                setFocusedSkill(skillFilter);
              }
              setCurrentView(view);
            }} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar 
        currentView={currentView} 
        setView={(v) => { setCurrentView(v); setFocusedSkill(null); }} 
        onLogout={handleLogout} 
        userName={userProfile?.name}
      />
      <main className="flex-1 p-4 pt-20 sm:p-6 sm:pt-20 md:p-10 overflow-y-auto h-screen">
        {renderView()}
      </main>
    </div>
  );
};

export default App;

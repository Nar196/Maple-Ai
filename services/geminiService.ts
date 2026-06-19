/**
 * Frontend client service for accessing Gemini features.
 * Calls are proxied securely through the Express backend to protect keys and prevent browser referrer blocks.
 */

export const searchRealJobs = async (role: string, userSkills: any[] = []): Promise<any[]> => {
  try {
    const res = await fetch("/api/gemini/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, userSkills })
    });
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error("searchRealJobs client error:", err);
    return [];
  }
};

export const generateResumeSummary = async (profile: any, skills: any[]): Promise<string> => {
  try {
    const res = await fetch("/api/gemini/resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile, skills })
    });
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    const data = await res.json();
    return data.text || "";
  } catch (err) {
    console.error("generateResumeSummary client error:", err);
    return `Aspiring ${profile.role} with a solid background in ${profile.education}. Proactively building advanced technical competency across essential skills, including ${skills.slice(0, 3).map(s => s.name).join(", ")}. Eager to apply structured development knowledge to drive industry impact.`;
  }
};

export const askAICoach = async (
  message: string,
  history: any[],
  systemInstruction?: string
): Promise<string> => {
  try {
    const res = await fetch("/api/gemini/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, systemInstruction })
    });
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    const data = await res.json();
    return data.text || "";
  } catch (err) {
    console.error("askAICoach client error:", err);
    return "Disconnected from the mentoring node. Please check your configuration.";
  }
};

export const chatWithCoach = askAICoach;

export const searchRealCourses = async (topic: string): Promise<any[]> => {
  try {
    const res = await fetch("/api/gemini/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic })
    });
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error("searchRealCourses client error:", err);
    return [];
  }
};

export const suggestAdditionalCourse = async (
  role: string,
  missingSkills: string[]
): Promise<any | null> => {
  try {
    const res = await fetch("/api/gemini/suggest-course", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, missingSkills })
    });
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error("suggestAdditionalCourse client error:", err);
    return null;
  }
};

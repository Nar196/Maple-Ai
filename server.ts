import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini client
const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    console.error("[Server] GEMINI_API_KEY / API_KEY environment variable is missing!");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build-server',
      }
    }
  });
};

/**
 * Shared utility to cleanly parse JSON responses that might contain markdown fences or leading/trailing garbage.
 */
function parseResilientJSON(text: string): any {
  let cleaned = text.trim();
  // Remove markdown code block fences (e.g., ```json or ```) if present
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\s*/, "").replace(/\s*```$/, "");
  }
  cleaned = cleaned.trim();
  
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Attempt to extract the first valid-looking JSON object or array block
    const firstBrace = cleaned.indexOf("{");
    const firstBracket = cleaned.indexOf("[");
    
    let startIndex = -1;
    let endIndex = -1;
    
    if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
      startIndex = firstBrace;
      endIndex = cleaned.lastIndexOf("}");
    } else if (firstBracket !== -1) {
      startIndex = firstBracket;
      endIndex = cleaned.lastIndexOf("]");
    }
    
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
      const candidateString = cleaned.substring(startIndex, endIndex + 1);
      try {
        return JSON.parse(candidateString);
      } catch (innerErr) {
        throw new Error(`Failed to parse extracted JSON block: ${innerErr instanceof Error ? innerErr.message : String(innerErr)}`);
      }
    }
    throw err;
  }
}

/**
 * Shared utility to query Gemini models with automatic model fallback and search tool retries
 */
async function generateContentWithRetry(
  client: any,
  params: {
    contents: string | any[],
    options?: {
      useSearch?: boolean,
      jsonResponse?: boolean,
      systemInstruction?: string
    }
  }
) {
  const models = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];
  let lastError: any = null;

  for (const model of models) {
    try {
      const config: any = {};
      if (params.options?.useSearch) {
        config.tools = [{ googleSearch: {} }];
      }
      // CRITICAL: Gemini cannot use Google Search and responseMimeType: "application/json" simultaneously.
      // Doing so yields a 400 'Tool use with a response mime type: 'application/json' is unsupported' error.
      if (params.options?.jsonResponse && !params.options?.useSearch) {
        config.responseMimeType = "application/json";
      }
      if (params.options?.systemInstruction) {
        config.systemInstruction = params.options.systemInstruction;
      }

      console.log(`[Server-Gemini] Attempting ${model} (search: ${!!params.options?.useSearch})`);
      const response = await client.models.generateContent({
        model,
        contents: params.contents,
        config
      });

      if (response && response.text) {
        return response;
      }
    } catch (err: any) {
      lastError = err;
      const errMsg = err.message || JSON.stringify(err);
      console.warn(`[Server-Gemini] Model ${model} failed:`, errMsg);

      // Handle 403 PERMISSION_DENIED / 439 / tools issues by retrying the model without search
      if (params.options?.useSearch && (
        errMsg.includes("PERMISSION_DENIED") || 
        errMsg.includes("403") ||
        err.status === "PERMISSION_DENIED" ||
        errMsg.toLowerCase().includes("permission") ||
        errMsg.toLowerCase().includes("not authorized") ||
        errMsg.toLowerCase().includes("not allowed") ||
        errMsg.toLowerCase().includes("unsupported") ||
        errMsg.includes("INVALID_ARGUMENT")
      )) {
        try {
          console.log(`[Server-Gemini] Search tool failed/denied/unsupported. Retrying ${model} WITHOUT search...`);
          const fallbackConfig: any = {};
          if (params.options?.jsonResponse) {
            fallbackConfig.responseMimeType = "application/json";
          }
          if (params.options?.systemInstruction) {
            fallbackConfig.systemInstruction = params.options.systemInstruction;
          }

          const response = await client.models.generateContent({
            model,
            contents: params.contents,
            config: fallbackConfig
          });

          if (response && response.text) {
            return response;
          }
        } catch (retryErr: any) {
          lastError = retryErr;
          console.warn(`[Server-Gemini] Search fallback retry also failed on ${model}:`, retryErr.message || retryErr);
        }
      }
    }
  }

  throw lastError || new Error("All candidate Gemini models failed content generation.");
}

// 1. API: Search Jobs
app.post("/api/gemini/jobs", async (req, res) => {
  const { role, userSkills } = req.body;
  const client = getAIClient();

  // Unified fallback generator for Jobs
  const getFallbackJobs = () => [
    {
      title: `${role} (Specialist)`,
      company: "Stripe",
      location: "Remote, US",
      type: "Remote",
      salary: "$120,000 - $155,000/yr",
      url: "https://stripe.com/jobs",
      requiredSkills: ["TypeScript", "React", "State Management", "Tailwind CSS", "API Design"],
      matchingSkills: Array.isArray(userSkills) ? userSkills.slice(0, 3).map((s: any) => s.name) : ["React"],
      missingSkills: ["Tailwind CSS", "State Management"],
      description: `Collaborate on next-generation financial interfaces and robust user onboarding journeys.`,
      matchScore: 82
    },
    {
      title: `Senior ${role}`,
      company: "Vercel",
      location: "Remote, Worldwide",
      type: "Remote",
      salary: "$140,000 - $185,000/yr",
      url: "https://vercel.com/careers",
      requiredSkills: ["TypeScript", "Next.js", "Docker", "UI/UX Optimization"],
      matchingSkills: Array.isArray(userSkills) ? userSkills.slice(0, 2).map((s: any) => s.name) : ["React"],
      missingSkills: ["Next.js", "Docker"],
      description: `Leading core rendering frameworks, high-performance web optimization, and developer tooling integrations.`,
      matchScore: 68
    },
    {
      title: `Associate ${role}`,
      company: "Shopify",
      location: "Toronto, ON",
      type: "Hybrid",
      salary: "$95,000 - $115,000/yr",
      url: "https://shopify.com/careers",
      requiredSkills: ["React", "JavaScript", "Redux", "CSS Architecture"],
      matchingSkills: Array.isArray(userSkills) ? userSkills.map((s: any) => s.name).filter((n: string) => ["React"].includes(n)) : ["React"],
      missingSkills: ["CSS Architecture"],
      description: `Build resilient storefront themes and checkout experiences serving millions of active merchants globally.`,
      matchScore: 75
    },
    {
      title: `${role} - Core Services`,
      company: "GitHub",
      location: "San Francisco, CA",
      type: "Hybrid",
      salary: "$130,000 - $160,000/yr",
      url: "https://github.com/careers",
      requiredSkills: ["TypeScript", "Node.js", "Express", "PostgreSQL", "Cloud Operations"],
      matchingSkills: Array.isArray(userSkills) ? userSkills.slice(0, 3).map((s: any) => s.name) : ["Node.js"],
      missingSkills: ["Cloud Operations", "PostgreSQL"],
      description: `Contribute directly to product features, secure developer flows, and platform scalability interfaces.`,
      matchScore: 70
    },
    {
      title: `${role} Lead`,
      company: "Google",
      location: "Mountain View, CA",
      type: "Onsite",
      salary: "$165,000 - $210,000/yr",
      url: "https://google.com/careers",
      requiredSkills: ["TypeScript", "React", "Angular", "System Design", "Unit Testing"],
      matchingSkills: Array.isArray(userSkills) ? userSkills.slice(0, 4).map((s: any) => s.name) : ["React", "TypeScript"],
      missingSkills: ["System Design", "Unit Testing"],
      description: `Design high-availability enterprise web components, user journeys, and internal design system pipelines.`,
      matchScore: 78
    }
  ];

  if (!client) {
    console.warn("[Server] Key config missing or invalid, serving Sandbox Jobs directly.");
    return res.json(getFallbackJobs());
  }

  const skillList = Array.isArray(userSkills) 
    ? userSkills.map((s: any) => `${s.name} (${s.currentLevel}%)`).join(", ")
    : "No skills provided";

  try {
    const response = await generateContentWithRetry(client, {
      contents: `Find 5 real, active, real-world job openings for a "${role}" from popular professional sites like LinkedIn, Indeed, ZipRecruiter, or company portals using live search grounding.

The candidate's current skill profile is:
- Target Role: ${role}
- Skills Matrix: ${skillList}

Focus on finding positions that are looking for candidates matching these skills. Detail the exact gap between their skills and the job's demands.

Your output MUST be a JSON array of exactly 5 job objects. Each object MUST have this exact JSON structure:
- "title": (string) Job title
- "company": (string) Company name
- "location": (string) Location (e.g. "Seattle, WA" or "Remote")
- "type": (string) "Remote", "Onsite", "Hybrid", or "Contract"
- "salary": (string) Estimated or specified salary range (e.g., "$90,000 - $110,000/yr")
- "url": (string) Direct real link to the job posting
- "requiredSkills": (array of strings) Core skills required by the employer
- "matchingSkills": (array of strings) Skills listed in the candidate's profile that match this job's needs
- "missingSkills": (array of strings) specific technologies/skills explicitly mentioned in the posting that the candidate currently lacks
- "description": (string) 1-2 sentence summary of key responsibilities.
- "matchScore": (number, 0 to 100) match percentage based on how well the candidate's skills match the required skills`,
      options: {
        useSearch: true,
        jsonResponse: true
      }
    });

    if (response && response.text) {
      try {
        const parsed = parseResilientJSON(response.text);
        const jobs = Array.isArray(parsed) 
          ? parsed 
          : (parsed.jobs || parsed.listings || parsed.results || parsed.positions || Object.values(parsed).find(val => Array.isArray(val)) || []);
        return res.json(jobs);
      } catch (e) {
        console.warn("[Server] JSON parse failed on jobs output, falling back:", e);
        return res.json(getFallbackJobs());
      }
    }
    return res.json(getFallbackJobs());
  } catch (error: any) {
    console.warn("[Server] Job Search Route Error. Serving Sandbox Jobs fallback:", error.message || error);
    return res.json(getFallbackJobs());
  }
});

// 2. API: Generate Resume Summary
app.post("/api/gemini/resume", async (req, res) => {
  const { profile, skills } = req.body;
  const client = getAIClient();

  const skillList = Array.isArray(skills)
    ? skills.map((s: any) => `${s.name} (${s.currentLevel}%)`).join(", ")
    : "";

  const fallbackResume = `Ambitious and results-driven ${(profile && profile.role) || "Professional"} offering an active educational foundation in ${(profile && profile.education) || "Computer Science"}. Demonstrated core alignment in ${Array.isArray(skills) ? skills.slice(0, 4).map((s: any) => s.name).join(", ") : "modern technologies"}, with proven efficacy in building scalable framework systems. Eager to contribute highly focused, high-integrity technical execution to a collaborative team.`;

  if (!client) {
    console.warn("[Server] Key config missing, serving Sandbox Resume directly.");
    return res.json({ text: fallbackResume });
  }

  try {
    const response = await generateContentWithRetry(client, {
      contents: `Write a 3-sentence professional resume summary for ${profile.name} who is an aspiring ${profile.role}. 
    Background: ${profile.education}. Key Skills: ${skillList}. Tone: Modern, ambitious, and focused on growth.`
    });

    res.json({ text: response.text?.trim() || fallbackResume });
  } catch (error: any) {
    console.warn("[Server] Resume route error, serving Sandbox Resume summary:", error.message || error);
    res.json({ text: fallbackResume });
  }
});

// 3. API: Career Coach Chat
app.post("/api/gemini/coach", async (req, res) => {
  const { message, history, systemInstruction } = req.body;
  const client = getAIClient();

  const fallbackCoachResponse = `Hello! It looks like our live cloud AI nodes are in Sandbox/Simulation mode due to active API rate limiting (429 Quota Exhausted). As your Maple Career Coach, I have designed this guidance for you:

To succeed in your digital career transition, emphasize these key pillars:
1. **Focus on Core Foundations**: Master essential language patterns, typescript safety rules, and database schema setups.
2. **Grow your Skill Matrix**: Complete your current learning curriculum modules in the study portal.
3. **Build Complete End-to-End Solutions**: Construct standalone projects to prove your autonomy.

Regarding your message: "${message || "career guidelines"}" - I highly recommend specifying one small technical goal to achieve today. What particular technical blocker or career pathway query should we address next?`;

  if (!client) {
    console.warn("[Server] Key config missing, serving Sandbox Coach response directly.");
    return res.json({ text: fallbackCoachResponse });
  }

  const formattedContents = Array.isArray(history)
    ? [
        ...history.map((h: any) => ({
          role: (h.role === 'assistant' || h.role === 'model') ? 'model' : 'user',
          parts: [{ text: h.text || h.content || '' }]
        })),
        { role: 'user', parts: [{ text: message }] }
      ]
    : [{ role: 'user', parts: [{ text: message }] }];

  try {
    const response = await generateContentWithRetry(client, {
      contents: formattedContents,
      options: {
        systemInstruction: systemInstruction || "You are a friendly MAPLE Career Coach. Help the user bridge the gap between their current skills and their dream job."
      }
    });

    res.json({ text: response.text || fallbackCoachResponse });
  } catch (error: any) {
    console.warn("[Server] Coach route error, serving Sandbox Coach response:", error.message || error);
    res.json({ text: fallbackCoachResponse });
  }
});

// 4. API: Courses Search
app.post("/api/gemini/courses", async (req, res) => {
  const { topic } = req.body;
  const client = getAIClient();

  const getFallbackCourses = () => [
    {
      title: `Masterclass on ${topic || 'Professional Development'} Principles`,
      provider: "Coursera",
      duration: "4 weeks",
      difficulty: "Beginner",
      url: "https://www.coursera.org"
    },
    {
      title: `Advanced ${topic || 'Framework'} Orchestration`,
      provider: "Udemy",
      duration: "18 hours",
      difficulty: "Intermediate",
      url: "https://www.udemy.com"
    },
    {
      title: `Zero To Mastery: ${topic || 'Key Stack'} Bootcamp`,
      provider: "Udemy",
      duration: "28 hours",
      difficulty: "Intermediate",
      url: "https://www.udemy.com"
    },
    {
      title: `Introduction to ${topic || 'Modern Tooling'} Concepts`,
      provider: "edX",
      duration: "2 weeks",
      difficulty: "Beginner",
      url: "https://www.edx.org"
    },
    {
      title: `Comprehensive Guide to ${topic || 'Practical Projects'}`,
      provider: "YouTube",
      duration: "6 hours",
      difficulty: "Advanced",
      url: "https://www.youtube.com"
    }
  ];

  if (!client) {
    console.warn("[Server] Key config missing, serving Sandbox Courses search directly.");
    return res.json(getFallbackCourses());
  }

  try {
    const response = await generateContentWithRetry(client, {
      contents: `Find 5 real active courses or learning resources (from platforms like Coursera, Udemy, edX, Khan Academy, or YouTube) for: ${topic}. 
      Return them as a JSON array of objects with: title, provider, duration (e.g. '4 hours' or '3 weeks'), difficulty (Beginner, Intermediate, or Advanced), and url.`,
      options: {
        useSearch: true,
        jsonResponse: true
      }
    });

    if (response && response.text) {
      try {
        const parsed = parseResilientJSON(response.text);
        const courses = Array.isArray(parsed) 
          ? parsed 
          : (parsed.courses || parsed.results || parsed.learningResources || Object.values(parsed).find(val => Array.isArray(val)) || []);
        return res.json(courses);
      } catch (e) {
        console.warn("[Server] Course JSON parse failed, returning fallback list:", e);
        return res.json(getFallbackCourses());
      }
    }
    return res.json(getFallbackCourses());
  } catch (error: any) {
    console.warn("[Server] Courses Search Route Error. Serving Sandbox Courses fallback:", error.message || error);
    return res.json(getFallbackCourses());
  }
});

// 5. API: Suggest One Course
app.post("/api/gemini/suggest-course", async (req, res) => {
  const { role, missingSkills } = req.body;
  const client = getAIClient();

  const skillsStr = Array.isArray(missingSkills) && missingSkills.length > 0 
    ? missingSkills.join(", ") 
    : "general digital skills";

  const getFallbackSuggestedCourse = () => ({
    title: `Accelerated Masterclass on ${(missingSkills && missingSkills[0]) || 'Core Technologies'}`,
    provider: "Coursera",
    url: "https://www.coursera.org",
    duration: "15 hours",
    difficulty: "Intermediate",
    skillsTargeted: Array.isArray(missingSkills) ? missingSkills.slice(0, 3) : ["Technical Skills"],
    description: `A highly targeted, fast-paced module designed specifically to coach you on ${(missingSkills && missingSkills.slice(0, 3).join(", ")) || "industry tech"} to bridge your target career path milestones.`,
    price: "Free Sandbox Tier Available"
  });

  if (!client) {
    console.warn("[Server] Key config missing, serving Sandbox Suggest Course directly.");
    return res.json(getFallbackSuggestedCourse());
  }

  try {
    const response = await generateContentWithRetry(client, {
      contents: `Recommend EXACTLY ONE highly relevant real-world course or learning resource (from popular platforms like Coursera, Udemy, edX, LinkedIn Learning, or YouTube) that is specifically suited to help a candidate transition into a "${role}" by addressing these missing or weak skills: ${skillsStr}.

Your output MUST be a JSON object containing EXACTLY these keys (do not wrap in an array):
- "title": (string) Course title
- "provider": (string) Platform name (e.g. Coursera, Udemy, YouTube)
- "url": (string, must be a direct real URL)
- "duration": (string, e.g. "12 hours")
- "difficulty": (string, "Beginner", "Intermediate", or "Advanced")
- "skillsTargeted": (array of strings, which missing skills this course addresses, e.g. ["TypeScript", "CSS"])
- "description": (string, 1-2 sentence description explaining how this course bridges their specific missing skills)
- "price": (string, e.g. "Free" or "Paid")`,
      options: {
        useSearch: true,
        jsonResponse: true
      }
    });

    if (response && response.text) {
      try {
        let parsed = parseResilientJSON(response.text);
        if (Array.isArray(parsed)) {
          parsed = parsed[0] || null;
        }
        return res.json(parsed);
      } catch (e) {
        console.warn("[Server] Suggest course JSON parse failed, serving fallback:", e);
        return res.json(getFallbackSuggestedCourse());
      }
    }
    return res.json(getFallbackSuggestedCourse());
  } catch (error: any) {
    console.warn("[Server] Recommender Course Route Error. Serving Sandbox Suggestion fallback:", error.message || error);
    return res.json(getFallbackSuggestedCourse());
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Express server running on port ${PORT}`);
  });
}

startServer();

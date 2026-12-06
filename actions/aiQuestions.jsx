"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { currentUser } from "@clerk/nextjs/server";

const CATEGORY_PROMPTS = {
  FRONTEND: "React, JavaScript, CSS, performance, accessibility, browser APIs",
  BACKEND:
    "Node.js, REST APIs, databases, authentication, caching, scalability",
  FULLSTACK:
    "full-stack architecture, API design, state management, deployment",
  DSA: "data structures, algorithms, time complexity, problem solving",
  SYSTEM_DESIGN:
    "distributed systems, scalability, databases, microservices, caching",
  BEHAVIORAL:
    "leadership, teamwork, conflict resolution, career growth, STAR method",
  DEVOPS: "CI/CD, Docker, Kubernetes, cloud infrastructure, monitoring",
  MOBILE:
    "React Native, iOS/Android, performance, offline support, app lifecycle",
};

function parseQuestionsJson(rawText) {
  const stripped = rawText.replace(/^```json\s*|^```\s*|```$/gim, "").trim();
  const match = stripped.match(/\[[\s\S]*\]/);
  const candidate = match ? match[0] : stripped;
  const parsed = JSON.parse(candidate);
  if (!Array.isArray(parsed)) {
    throw new Error("Unexpected response shape from Gemini.");
  }
  return parsed;
}

export const generateInterviewQuestions = async ({
  category,
  difficulty = "Mid-Level",
}) => {
  try {
    const user = await currentUser();
    if (!user) return { error: "Please sign in to generate questions." };

    if (!category || !CATEGORY_PROMPTS[category]) {
      return { error: "Please choose a valid interview topic." };
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return {
        error:
          "GEMINI_API_KEY is missing in your environment variables. Add it in Vercel Project Settings → Environment Variables and redeploy.",
      };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const prompt = `You are an experienced technical interviewer. Generate 5 ${difficulty}-level interview questions for a ${category} role covering: ${CATEGORY_PROMPTS[category]}.

For each question, provide a concise grading rubric answer (2-3 sentences) that an interviewer can use to evaluate responses.

Respond ONLY with a valid JSON array. No markdown, no backticks, no explanation. Format:
[{"question": "...", "answer": "..."}]`;

    let lastErr = null;
    for (const modelName of ["gemini-2.5-flash", "gemini-2.0-flash"]) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const questions = parseQuestionsJson(text);
        return { questions };
      } catch (err) {
        lastErr = err;
      }
    }

    console.error("generateInterviewQuestions failed:", lastErr);
    return {
      error:
        lastErr?.message ||
        "Could not generate questions right now. Please verify GEMINI_API_KEY and try again.",
    };
  } catch (err) {
    console.error("generateInterviewQuestions unexpected error:", err);
    return {
      error: err?.message || "Failed to generate interview questions.",
    };
  }
};

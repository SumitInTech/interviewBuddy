"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { currentUser } from "@clerk/nextjs/server";

const TRACK_CONTEXT = {
  FRONTEND:
    "React, JavaScript internals, CSS architecture, browser rendering, web performance, accessibility",
  BACKEND:
    "APIs, PostgreSQL/NoSQL databases, caching, authentication, concurrency, scalability",
  FULLSTACK:
    "end-to-end architecture, API contracts, state management, database modeling, deployment",
  DSA: "data structures, algorithmic complexity, graph/tree/DP reasoning, edge cases",
  SYSTEM_DESIGN:
    "distributed systems, load balancing, sharding, queues, CAP theorem, reliability",
  BEHAVIORAL:
    "STAR method storytelling, ownership, conflict resolution, technical leadership",
  DEVOPS:
    "CI/CD pipelines, Docker, Kubernetes, observability, incident response",
  MOBILE:
    "React Native / iOS / Android performance, offline sync, memory and lifecycle",
};

function parseJsonMatch(text, isArray) {
  const cleaned = text.trim().replace(/^```json\s*|^```\s*|```$/gim, "").trim();
  const match = cleaned.match(isArray ? /\[[\s\S]*\]/ : /\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : cleaned);
}

export const startPracticeSession = async ({
  category,
  difficulty = "Mid-Level",
  targetRole = "",
}) => {
  try {
    const user = await currentUser();
    if (!user) return { error: "Please sign in to start a practice session." };

    if (!category || !TRACK_CONTEXT[category]) {
      return { error: "Please choose a valid interview category." };
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return { error: "GEMINI_API_KEY is not configured in environment variables." };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const prompt = `You are a senior technical interviewer conducting a ${difficulty} ${category} mock interview${
      targetRole ? ` for a "${targetRole}" role` : ""
    }.
Focus areas: ${TRACK_CONTEXT[category]}.

Generate 3 realistic, progressively deeper interview questions.
Respond ONLY with a valid JSON array (no markdown, no backticks):
[
  {
    "question": "Clear interview question",
    "hint": "One helpful nudge if the candidate gets stuck",
    "focusArea": "Short 2-3 word skill tag"
  }
]`;

    let lastErr = null;
    for (const modelName of ["gemini-2.5-flash", "gemini-2.0-flash"]) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const questions = parseJsonMatch(result.response.text(), true);
        return { questions };
      } catch (err) {
        lastErr = err;
      }
    }

    return { error: lastErr?.message || "Failed to generate questions." };
  } catch (err) {
    return { error: err?.message || "Failed to start practice session." };
  }
};

export const evaluatePracticeAnswer = async ({
  category,
  difficulty = "Mid-Level",
  question,
  answer,
}) => {
  try {
    const user = await currentUser();
    if (!user) return { error: "Unauthorized" };

    if (!answer || answer.trim().length < 15) {
      return { error: "Please write at least a brief answer before submitting." };
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return { error: "GEMINI_API_KEY is not configured in environment variables." };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const prompt = `You are an expert ${category} interviewer evaluating a ${difficulty} candidate.

QUESTION: ${question}
CANDIDATE ANSWER: ${answer}

Evaluate fairly and constructively. Respond ONLY with valid JSON (no markdown, no backticks):
{
  "score": 82,
  "verdict": "Strong / Solid / Needs Depth / Weak",
  "summary": "2 concise sentences evaluating the answer.",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "modelAnswer": "A concise, high-bar sample answer (3-4 sentences)."
}`;

    let lastErr = null;
    for (const modelName of ["gemini-2.5-flash", "gemini-2.0-flash"]) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const evaluation = parseJsonMatch(result.response.text(), false);
        return { evaluation };
      } catch (err) {
        lastErr = err;
      }
    }

    return { error: lastErr?.message || "Failed to evaluate answer." };
  } catch (err) {
    return { error: err?.message || "Failed to evaluate answer." };
  }
};

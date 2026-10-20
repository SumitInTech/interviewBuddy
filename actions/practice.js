"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { currentUser } from "@clerk/nextjs/server";

const TRACK_CONTEXT = {
  FRONTEND: "React, JavaScript internals, CSS architecture, browser rendering, web performance, accessibility",
  BACKEND: "APIs, PostgreSQL/NoSQL databases, caching, authentication, concurrency, scalability",
  FULLSTACK: "end-to-end architecture, API contracts, state management, database modeling, deployment",
  DSA: "data structures, algorithmic complexity, graph/tree/DP reasoning, edge cases",
  SYSTEM_DESIGN: "distributed systems, load balancing, sharding, queues, CAP theorem, reliability",
  BEHAVIORAL: "STAR method storytelling, ownership, conflict resolution, technical leadership",
  DEVOPS: "CI/CD pipelines, Docker, Kubernetes, observability, incident response",
  MOBILE: "React Native / iOS / Android performance, offline sync, memory and lifecycle",
};

function cleanJson(text) {
  return text.trim().replace(/^```json|^```|```$/gm, "").trim();
}

export const startPracticeSession = async ({
  category,
  difficulty = "Mid-Level",
  targetRole = "",
}) => {
  const user = await currentUser();
  if (!user) throw new Error("Please sign in to start a practice session.");

  if (!category || !TRACK_CONTEXT[category]) {
    throw new Error("Please choose a valid interview category.");
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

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

  const result = await model.generateContent(prompt);
  const questions = JSON.parse(cleanJson(result.response.text()));
  return { questions };
};

export const evaluatePracticeAnswer = async ({
  category,
  difficulty = "Mid-Level",
  question,
  answer,
}) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  if (!answer || answer.trim().length < 15) {
    throw new Error("Please write at least a brief answer before submitting.");
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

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

  const result = await model.generateContent(prompt);
  const evaluation = JSON.parse(cleanJson(result.response.text()));
  return { evaluation };
};

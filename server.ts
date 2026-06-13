import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API endpoint for health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// API endpoint: Explain a specific exam question
app.post("/api/gemini/explain-question", async (req, res) => {
  try {
    const { questionText, options, correctAnswer, userSelectedAnswer, domain } = req.body;

    if (!questionText || !options || !correctAnswer) {
      res.status(400).json({ error: "Missing required parameters" });
      return;
    }

    const prompt = `
      As an expert Computer Science professor helping Ethiopian students prepare for their National Graduation Exit Exam, explain the following multiple-choice question:
      
      Domain: ${domain || "Computer Science General"}
      Question: ${questionText}
      Options:
      A. ${options[0]}
      B. ${options[1]}
      C. ${options[2]}
      D. ${options[3]}
      
      Correct Answer Option: ${correctAnswer}
      Student selected: ${userSelectedAnswer || "None (Unanswered)"}
      
      Provide a highly readable, clear, and comprehensive explanation containing:
      1. What the question assumes and tests (e.g. definitions, operations).
      2. Proof of why the correct option is indeed correct and why other options are incorrect.
      3. A key mnemonic or study tip to help remember this concept for the actual exit exam.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite, encouraging Computer Science Academic Tutor designed to prepare students for the national MoE Computer Science Exit Exam in Ethiopia. Focus heavily on logical clarity, standard IEEE definitions, and encouraging tone."
      }
    });

    res.json({ explanation: response.text });
  } catch (error: any) {
    console.error("Gemini Explanation Error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate explanation from AI" });
  }
});

// API endpoint: Ask specific topic questions about an answered exam question
app.post("/api/gemini/discuss-question", async (req, res) => {
  try {
    const { questionText, options, correctAnswer, userSelectedAnswer, domain, customQuery } = req.body;

    if (!questionText || !options || !correctAnswer || !customQuery) {
      res.status(400).json({ error: "Missing required parameters" });
      return;
    }

    const prompt = `
      You are an expert Computer Science Professor helping Ethiopian students prepare for their national graduation exit exam.
      The student is asking a custom question about this exam question:
      
      Topic/Domain: ${domain || "General Computer Science"}
      Question: ${questionText}
      Options:
      A. ${options[0]}
      B. ${options[1]}
      C. ${options[2]}
      D. ${options[3]}
      
      Correct Answer Option: ${correctAnswer}
      Student Selected Option: ${userSelectedAnswer || "None (Unanswered)"}
      
      Student's Custom Inquiry: "${customQuery}"
      
      Answer their inquiry with absolute clarity, standard computer science guidelines, clean definitions, and direct logical steps. Keep it encouraging, concise, informative, and highly useful for exam preparation.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are 'Jonas CS Exam Prep AI Companion', designed to clarify complex Computer Science theories, equations, networks, and coding details. Be structured, professional, clear, and highly focused on the student's question."
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Discuss Question Error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate AI response" });
  }
});

// API endpoint: Generate extra AI-powered questions for any custom topic
app.post("/api/gemini/generate-practice", async (req, res) => {
  try {
    const { domain, difficulty } = req.body;

    const prompt = `
      Generate exactly 5 high-quality, professional multiple-choice questions matching the format of the national Ethiopian Ministry of Education CS Exit Exam.
      Domain/Topic: ${domain || "General Computer Science"}
      Difficulty Level: ${difficulty || "Medium"}
      
      The questions must cover real Computer Science topics like Data Structures, Operating Systems, Computer Networks, Database Systems, Software Engineering, Theory of Computation, or AI.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Generate exactly 5 multiple choice questions in valid JSON format. Follow the required schema exactly.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["questions"],
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["id", "domain", "text", "options", "answer"],
                properties: {
                  id: { type: Type.INTEGER, description: "Incremental number from 1 to 5" },
                  domain: { type: Type.STRING, description: "Specific CS subject/sub-category" },
                  text: { type: Type.STRING, description: "The multiple choice question text" },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 4 options"
                  },
                  answer: { type: Type.STRING, description: "Correct option uppercase letter: 'A', 'B', 'C', or 'D'" }
                }
              }
            }
          }
        }
      }
    });

    const quizData = JSON.parse(response.text || "{}");
    res.json(quizData);
  } catch (error: any) {
    console.error("Gemini Practice Generation Error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate dynamic practice exam" });
  }
});

// API endpoint: AI Chat Study Buddy
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, chatHistory } = req.body;

    const formattedHistory = (chatHistory || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    // Start a chat session or single interaction with history context
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...formattedHistory,
        { role: "user", parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: "You are 'EthCS AI Buddy', an encouraging and brilliant AI study partner for Ethiopian Computer Science graduating seniors preparing for their national exit exam. Explain CS topics simply, give study tips, write quick pseudo-code structures, and make computer science fun and highly intuitive!"
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error?.message || "Failed to chat with AI Companion" });
  }
});

async function startServer() {
  // Vite integration middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Exit Exam Portal running on port ${PORT}`);
  });
}

startServer();

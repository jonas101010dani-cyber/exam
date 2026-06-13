import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  BookOpen,
  Award,
  Sparkles,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Search,
  Filter,
  BrainCircuit,
  HelpCircle,
  Lightbulb,
  Send,
  Loader2,
  Calendar,
  BookMarked,
  Activity,
  History,
  TrendingUp,
  ChevronRight,
  ArrowLeft,
  GraduationCap
} from "lucide-react";

import { Question, Subject, Category, StudyModule, StudyResource } from "./types";
import { exam2016Questions } from "./data/exam2016";
import { exam2017Questions } from "./data/exam2017";
import { exam2018Questions } from "./data/exam2018";
import { moe2025Questions, gondarModelQuestions, haramayaModelQuestions, woldiaModelQuestions, amanNigussuQuestions } from "./data/modelExams";

export default function App() {
  // Current active view: "dashboard" | "exam-2016" | "exam-2017" | "exam-2018" | "ai-practice" | "ai-chat"
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Interactive state
  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem("ethcs_user_name") || "Abebe Mulat";
  });
  const [isEditingName, setIsEditingName] = useState(false);
  const [userTitle, setUserTitle] = useState(() => {
    return localStorage.getItem("ethcs_user_title") || "Graduating CS Senior";
  });

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("All Domains");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All"); // "All" | "Answered" | "Unanswered"

  // Simulator Mode: "practice" (direct explanation/instant check) | "exam" (strict exam timing and submit to grade)
  const [simMode, setSimMode] = useState<"practice" | "exam">("practice");

  // Selected Exam Questions Data Reference
  const currentExamQuestions = useMemo(() => {
    if (activeTab === "exam-2016") return exam2016Questions;
    if (activeTab === "exam-2017") return exam2017Questions;
    if (activeTab === "exam-2018") return exam2018Questions;
    if (activeTab === "exam-moe2025") return moe2025Questions;
    if (activeTab === "exam-gondar") return gondarModelQuestions;
    if (activeTab === "exam-haramaya") return haramayaModelQuestions;
    if (activeTab === "exam-woldia") return woldiaModelQuestions;
    if (activeTab === "exam-aman") return amanNigussuQuestions;
    return [];
  }, [activeTab]);

  // Exam operational states (per-exam state saved dynamically)
  const [examAnswers, setExamAnswers] = useState<Record<string, Record<number, string>>>({
    "exam-2016": {},
    "exam-2017": {},
    "exam-2018": {},
    "exam-moe2025": {},
    "exam-gondar": {},
    "exam-haramaya": {},
    "exam-woldia": {},
    "exam-aman": {},
  });
  
  const [examSubmitted, setExamSubmitted] = useState<Record<string, boolean>>({
    "exam-2016": false,
    "exam-2017": false,
    "exam-2018": false,
    "exam-moe2025": false,
    "exam-gondar": false,
    "exam-haramaya": false,
    "exam-woldia": false,
    "exam-aman": false,
  });

  const [examTimers, setExamTimers] = useState<Record<string, number>>({
    "exam-2016": 180 * 60, // 3 hours
    "exam-2017": 150 * 60, // 2.5 hours
    "exam-2018": 150 * 60,
    "exam-moe2025": 120 * 60, // 2 hours
    "exam-gondar": 120 * 60,
    "exam-haramaya": 120 * 60,
    "exam-woldia": 120 * 60,
    "exam-aman": 120 * 60,
  });

  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

  // AI practice generation state
  const [practiceDomain, setPracticeDomain] = useState("Operating Systems");
  const [practiceDifficulty, setPracticeDifficulty] = useState("Medium");
  const [generatedPracticeQuiz, setGeneratedPracticeQuiz] = useState<Question[]>([]);
  const [practiceQuizAnswers, setPracticeQuizAnswers] = useState<Record<number, string>>({});
  const [practiceQuizSubmitted, setPracticeQuizSubmitted] = useState(false);
  const [isGeneratingPractice, setIsGeneratingPractice] = useState(false);

  // Gemini Live Explanation Drawer
  const [explanationQuestionId, setExplanationQuestionId] = useState<number | null>(null);
  const [generatedExplanation, setGeneratedExplanation] = useState<string>("");
  const [isFetchingExplanation, setIsFetchingExplanation] = useState(false);

  // Chat Study Buddy State
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "model"; text: string }>>([
    {
      role: "model",
      text: "Selam! I'm your Jonas CS Study Partner. Ask me *any* challenging CS exit exam topic—whether it's relational algebra, deadlock prevention algorithms, BCNF validation, or C++ reference pointer parameters. What are we mastering today?"
    }
  ]);
  const [isChatSending, setIsChatSending] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Custom question debates and AI inquiries
  const [questionDiscussions, setQuestionDiscussions] = useState<Record<number, { query: string; reply: string; loading: boolean }>>({});
  const [activeInquiryInputs, setActiveInquiryInputs] = useState<Record<number, string>>({});

  const handleAskTopicAI = async (q: Question, customQuery: string) => {
    if (!customQuery.trim()) return;
    
    // Set loading state for this specific question
    setQuestionDiscussions(prev => ({
      ...prev,
      [q.id]: {
        query: customQuery,
        reply: prev[q.id]?.reply || "",
        loading: true
      }
    }));

    try {
      const res = await fetch("/api/gemini/discuss-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: q.text,
          options: q.options,
          correctAnswer: q.answer,
          userSelectedAnswer: examAnswers[activeTab]?.[q.id] || "",
          domain: q.domain,
          customQuery: customQuery
        })
      });
      const data = await res.json();
      if (data.reply) {
        setQuestionDiscussions(prev => ({
          ...prev,
          [q.id]: {
            query: customQuery,
            reply: data.reply,
            loading: false
          }
        }));
      } else {
        setQuestionDiscussions(prev => ({
          ...prev,
          [q.id]: {
            query: customQuery,
            reply: "Sorry, I couldn't generate a topic analysis. Let's try again!",
            loading: false
          }
        }));
      }
    } catch (err) {
      console.error(err);
      setQuestionDiscussions(prev => ({
        ...prev,
        [q.id]: {
          query: customQuery,
          reply: "Failed to connect to Jonas CS Study API. Check your network or server logs and try again.",
          loading: false
        }
      }));
    }
  };

  // Countdown timer calculation
  const examDate = new Date("2026-07-24T09:00:00");
  const [daysRemaining, setDaysRemaining] = useState(42);

  useEffect(() => {
    const diff = examDate.getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    setDaysRemaining(days > 0 ? days : 42);
  }, []);

  // Timer effect for strict exam mode
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && ["exam-2016", "exam-2017", "exam-2018", "exam-moe2025", "exam-gondar", "exam-haramaya", "exam-woldia", "exam-aman"].includes(activeTab)) {
      const examKey = activeTab;
      if (!examSubmitted[examKey] && examTimers[examKey] > 0) {
        interval = setInterval(() => {
          setExamTimers((prev) => ({
            ...prev,
            [examKey]: Math.max(0, prev[examKey] - 1),
          }));
        }, 1000);
      } else if (examTimers[examKey] === 0 && !examSubmitted[examKey]) {
        // Auto-submit
        setExamSubmitted((prev) => ({ ...prev, [examKey]: true }));
        setIsTimerRunning(false);
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, activeTab, examSubmitted, examTimers]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // Handlers
  const handleAnswerSelect = (examKey: string, qId: number, optionLetter: string) => {
    if (examSubmitted[examKey] && simMode === "exam") return; // cannot change after strict submission
    setExamAnswers((prev) => ({
      ...prev,
      [examKey]: {
        ...prev[examKey],
        [qId]: optionLetter,
      },
    }));
  };

  const handlePracticeQuizSelect = (qId: number, optionLetter: string) => {
    if (practiceQuizSubmitted) return;
    setPracticeQuizAnswers((prev) => ({
      ...prev,
      [qId]: optionLetter,
    }));
  };

  const submitExam = (examKey: string) => {
    if (window.confirm("Are you sure you want to submit and grade your exam?")) {
      setExamSubmitted((prev) => ({ ...prev, [examKey]: true }));
      setIsTimerRunning(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const resetExam = (examKey: string) => {
    if (window.confirm("This will erase all answers and reset the timer. Proceed?")) {
      setExamAnswers((prev) => ({ ...prev, [examKey]: {} }));
      setExamSubmitted((prev) => ({ ...prev, [examKey]: false }));
      setExamTimers((prev) => ({ ...prev, [examKey]: examKey === "exam-2016" ? 180 * 60 : examKey === "exam-2017" || examKey === "exam-2018" ? 150 * 60 : 120 * 60 }));
      setIsTimerRunning(false);
      setActiveQuestionIndex(0);
      setExplanationQuestionId(null);
    }
  };

  // Explanation API fetch
  const fetchExplanation = async (q: Question, userAns: string) => {
    setExplanationQuestionId(q.id);
    setIsFetchingExplanation(true);
    setGeneratedExplanation("");
    try {
      const res = await fetch("/api/gemini/explain-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: q.text,
          options: q.options,
          correctAnswer: q.answer,
          userSelectedAnswer: userAns,
          domain: q.domain
        })
      });
      const data = await res.json();
      if (data.explanation) {
        setGeneratedExplanation(data.explanation);
      } else {
        setGeneratedExplanation("Failed to download detailed study explanation. Let's try again.");
      }
    } catch (e) {
      console.error(e);
      setGeneratedExplanation("An unexpected error occurred while routing response to Gemini.");
    } finally {
      setIsFetchingExplanation(false);
    }
  };

  // Generate dynamic custom practice exam
  const handleGeneratePractice = async () => {
    setIsGeneratingPractice(true);
    setPracticeQuizAnswers({});
    setPracticeQuizSubmitted(false);
    setGeneratedPracticeQuiz([]);
    try {
      const res = await fetch("/api/gemini/generate-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain: practiceDomain,
          difficulty: practiceDifficulty
        })
      });
      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        setGeneratedPracticeQuiz(data.questions);
      } else {
        alert("Received unexpected schema from Gemini. Please try generating again.");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to reach Gemini. Check server connection or your API key settings.");
    } finally {
      setIsGeneratingPractice(false);
    }
  };

  // Live Chat with Buddy API call
  const handleSendChatMessage = async () => {
    if (!chatMessage.trim()) return;
    const userMsg = chatMessage;
    setChatMessage("");
    setChatHistory((prev) => [...prev, { role: "user", text: userMsg }]);
    setIsChatSending(true);

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          chatHistory: chatHistory
        })
      });
      const data = await res.json();
      if (data.reply) {
        setChatHistory((prev) => [...prev, { role: "model", text: data.reply }]);
      } else {
        setChatHistory((prev) => [...prev, { role: "model", text: "I hit a snag while processing that response. Ask again!" }]);
      }
    } catch (e) {
      console.error(e);
      setChatHistory((prev) => [...prev, { role: "model", text: "My connection timed out. Please check that the server is up and active." }]);
    } finally {
      setIsChatSending(false);
    }
  };

  // Formatted timer text
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Categories list & default study modules list derived from user's exit guidelines
  const categoriesList: Category[] = [
    {
      name: "Software Engineering & PM",
      icon: "⚙️",
      color: "#3b82f6", // blue
      subjects: [
        { id: 1, name: "Intro to Software Engineering", progress: 85 },
        { id: 2, name: "OOP & Design Patterns", progress: 90 },
        { id: 3, name: "Software Project Management", progress: 70 },
        { id: 4, name: "Human-Computer Interaction (HCI)", progress: 65 }
      ]
    },
    {
      name: "Networking & Security",
      icon: "🌐",
      color: "#10b981", // green
      subjects: [
        { id: 5, name: "Computer Networks", progress: 80 },
        { id: 6, name: "Network & Information Security", progress: 75 },
        { id: 7, name: "Distributed Systems", progress: 60 }
      ]
    },
    {
      name: "Databases & Warehousing",
      icon: "🗄️",
      color: "#f59e0b", // yellow
      subjects: [
        { id: 8, name: "Database Management Systems", progress: 95 },
        { id: 9, name: "Data Warehousing & Mining", progress: 50 }
      ]
    },
    {
      name: "Computer Systems & Theory",
      icon: "💻",
      color: "#8b5cf6", // purple
      subjects: [
        { id: 10, name: "Operating Systems", progress: 75 },
        { id: 11, name: "Computer Architecture & Organization", progress: 80 },
        { id: 12, name: "Compiler Design & Linkers", progress: 55 }
      ]
    },
    {
      name: "Theory & AI",
      icon: "🧠",
      color: "#ec4899", // pink
      subjects: [
        { id: 13, name: "Data Structures & Algorithms", progress: 92 },
        { id: 14, name: "Theory of Computation", progress: 62 },
        { id: 15, name: "Artificial Intelligence & ML", progress: 48 }
      ]
    }
  ];

  const studyResources: StudyResource[] = [
    { title: "SE National Exit Blueprint Map", type: "Official Guide", subject: "Software Engineering", pages: 42, size: "2.8 MB", updated: "June 2026", color: "#3b82f6", starred: true, downloads: 4120, icon: "📋" },
    { title: "Computer Networks Complete OSI Reference", type: "Study Guide", subject: "Networking", pages: 98, size: "6.4 MB", updated: "May 2026", color: "#10b981", starred: true, downloads: 3820, icon: "📄" },
    { title: "Database Systems & BCNF Normalization Cheat Sheet", type: "Cheat Sheet", subject: "Database", pages: 14, size: "1.1 MB", updated: "June 2026", color: "#f59e0b", starred: false, downloads: 2790, icon: "💡" },
    { title: "Compilers & Parsers Cheat Sheet", type: "Notes", subject: "Theory of Computation", pages: 28, size: "3.2 MB", updated: "April 2026", color: "#8b5cf6", starred: false, downloads: 1560, icon: "📚" }
  ];

  // Helper stats calculating overall exam scores
  const overallTally = useMemo(() => {
    const answeredCount = 
      Object.keys(examAnswers["exam-2016"]).length +
      Object.keys(examAnswers["exam-2017"]).length +
      Object.keys(examAnswers["exam-2018"]).length +
      Object.keys(examAnswers["exam-moe2025"]).length +
      Object.keys(examAnswers["exam-gondar"]).length +
      Object.keys(examAnswers["exam-haramaya"]).length +
      Object.keys(examAnswers["exam-woldia"]).length +
      Object.keys(examAnswers["exam-aman"]).length;
    
    // Calculate total scores for submitted exams
    let correctCount = 0;
    let submittedExamsCount = 0;
    
    if (examSubmitted["exam-2016"]) {
      submittedExamsCount++;
      exam2016Questions.forEach(q => {
        if (examAnswers["exam-2016"][q.id] === q.answer) correctCount++;
      });
    }
    if (examSubmitted["exam-2017"]) {
      submittedExamsCount++;
      exam2017Questions.forEach(q => {
        if (examAnswers["exam-2017"][q.id] === q.answer) correctCount++;
      });
    }
    if (examSubmitted["exam-2018"]) {
      submittedExamsCount++;
      exam2018Questions.forEach(q => {
        if (examAnswers["exam-2018"][q.id] === q.answer) correctCount++;
      });
    }
    if (examSubmitted["exam-moe2025"]) {
      submittedExamsCount++;
      moe2025Questions.forEach(q => {
        if (examAnswers["exam-moe2025"][q.id] === q.answer) correctCount++;
      });
    }
    if (examSubmitted["exam-gondar"]) {
      submittedExamsCount++;
      gondarModelQuestions.forEach(q => {
        if (examAnswers["exam-gondar"][q.id] === q.answer) correctCount++;
      });
    }
    if (examSubmitted["exam-haramaya"]) {
      submittedExamsCount++;
      haramayaModelQuestions.forEach(q => {
        if (examAnswers["exam-haramaya"][q.id] === q.answer) correctCount++;
      });
    }
    if (examSubmitted["exam-woldia"]) {
      submittedExamsCount++;
      woldiaModelQuestions.forEach(q => {
        if (examAnswers["exam-woldia"][q.id] === q.answer) correctCount++;
      });
    }
    if (examSubmitted["exam-aman"]) {
      submittedExamsCount++;
      amanNigussuQuestions.forEach(q => {
        if (examAnswers["exam-aman"][q.id] === q.answer) correctCount++;
      });
    }

    return {
      answeredCount,
      correctCount,
      submittedExamsCount
    };
  }, [examAnswers, examSubmitted]);

  // Handle name update
  const saveUserName = () => {
    localStorage.setItem("ethcs_user_name", userName);
    localStorage.setItem("ethcs_user_title", userTitle);
    setIsEditingName(false);
  };

  // Filter exam questions based on search queries and domains
  const filteredQuestions = useMemo(() => {
    return currentExamQuestions.filter(q => {
      const matchSearch = q.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.options.some(opt => opt.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchDomain = selectedDomain === "All Domains" || q.domain === selectedDomain;
      
      const examKey = activeTab;
      const userAns = examAnswers[examKey]?.[q.id];
      const matchStatus = selectedStatusFilter === "All" ||
                          (selectedStatusFilter === "Answered" && userAns !== undefined) ||
                          (selectedStatusFilter === "Unanswered" && userAns === undefined);

      return matchSearch && matchDomain && matchStatus;
    });
  }, [currentExamQuestions, searchQuery, selectedDomain, selectedStatusFilter, activeTab, examAnswers]);

  // List of all unique domains in current selected exam
  const uniqueDomains = useMemo(() => {
    const domains = new Set<string>();
    currentExamQuestions.forEach(q => {
      if (q.domain) domains.add(q.domain);
    });
    return ["All Domains", ...Array.from(domains)];
  }, [currentExamQuestions]);

  // Calculate current exam state variables
  const currentExamAnswersCount = useMemo(() => {
    return Object.keys(examAnswers[activeTab] || {}).length;
  }, [examAnswers, activeTab]);

  const currentExamScore = useMemo(() => {
    let score = 0;
    const questions = currentExamQuestions;
    const answers = examAnswers[activeTab] || {};
    questions.forEach(q => {
      if (answers[q.id] === q.answer) score++;
    });
    return score;
  }, [currentExamQuestions, examAnswers, activeTab]);

  return (
    <div id="ethcs-app" className="min-h-screen bg-[#0d1017] text-[#e6edf3] font-sans flex flex-col antialiased">
      
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 bg-[#161b22]/95 border-b border-[#30363d]/80 backdrop-blur-md px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 sm:w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/10">
            <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-base sm:text-lg bg-gradient-to-r from-blue-400 via-indigo-200 to-purple-400 bg-clip-text text-transparent">
              Jonas CS Exit Exam Prep
            </span>
            <div className="text-[10px] sm:text-xs text-[#8b949e] font-medium tracking-tight">
              National Graduation Exit Exam Companion
            </div>
          </div>
        </div>

        {/* TIMER & COUNTDOWN BADGE */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 bg-[#1f6feb]/10 px-3 py-1.5 rounded-full border border-[#1f6feb]/30">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-[#8b949e]">Exam in: </span>
            <span className="text-xs font-bold text-blue-400 font-mono">{daysRemaining} Days</span>
          </div>

          <div className="bg-[#21262d] p-1.5 rounded-lg flex items-center gap-2 border border-[#30363d]">
            <div className="flex flex-col text-right pl-2">
              {isEditingName ? (
                <div className="flex flex-col gap-1">
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="bg-[#0d1017] border border-[#30363d] rounded text-xs px-2 py-0.5"
                    placeholder="Name"
                  />
                  <input
                    type="text"
                    value={userTitle}
                    onChange={(e) => setUserTitle(e.target.value)}
                    className="bg-[#0d1017] border border-[#30363d] rounded text-[10px] px-2 py-0.5"
                    placeholder="Title"
                  />
                  <button onClick={saveUserName} className="bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] px-2 py-0.5">
                    Save
                  </button>
                </div>
              ) : (
                <>
                  <div className="text-xs font-semibold text-white flex items-center gap-1">
                    {userName}
                    <button onClick={() => setIsEditingName(true)} className="text-[10px] text-blue-400 hover:underline">
                      (Edit)
                    </button>
                  </div>
                  <div className="text-[10px] text-[#8b949e]">{userTitle}</div>
                </>
              )}
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-xs border border-[#30363d]">
              {userName.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* SIDEBAR NAVIGATION */}
        <nav className="w-full lg:w-64 bg-[#161b22]/50 border-r lg:border-b-0 border-[#30363d] flex flex-wrap lg:flex-col gap-1 p-3">
          <div className="hidden lg:block pb-2 mb-2 border-b border-[#30363d]/50">
            <span className="text-[10px] font-bold tracking-wider text-[#8b949e]">STUDY PORTAL</span>
          </div>

          <button
            onClick={() => { setActiveTab("dashboard"); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "dashboard"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <Activity className="w-4 h-4" />
            Dashboard Hub
          </button>

          <div className="hidden lg:block pt-4 pb-2">
            <span className="text-[10px] font-bold tracking-wider text-[#8b949e]">NATIONAL EXIT EXAMS</span>
          </div>

          <button
            onClick={() => { setActiveTab("exam-2016"); setActiveQuestionIndex(0); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "exam-2016"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" />
              Exit Exam 2016
            </div>
            <span className="bg-[#21262d] text-[#8b949e] text-[9px] px-1.5 py-0.5 rounded font-mono border border-[#30363d]">
              120 Qs
            </span>
          </button>

          <button
            onClick={() => { setActiveTab("exam-2017"); setActiveQuestionIndex(0); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "exam-2017"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" />
              Exit Exam 2017 (MoE)
            </div>
            <span className="bg-[#21262d] text-[#8b949e] text-[9px] px-1.5 py-0.5 rounded font-mono border border-[#30363d]">
              92 Qs
            </span>
          </button>

          <button
            onClick={() => { setActiveTab("exam-2018"); setActiveQuestionIndex(0); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "exam-2018"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" />
              Exit Exam 2018
            </div>
            <span className="bg-[#21262d] text-[#8b949e] text-[9px] px-1.5 py-0.5 rounded font-mono border border-[#30363d]">
              100 Qs
            </span>
          </button>

          <button
            onClick={() => { setActiveTab("exam-moe2025"); setActiveQuestionIndex(0); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "exam-moe2025"
                ? "bg-[#238636]/15 border border-[#238636]/40 text-[#4fca67]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              MoE June 2025 (2017 E.C)
            </div>
            <span className="bg-[#21262d] text-[#8b949e] text-[9px] px-1.5 py-0.5 rounded font-mono border border-[#30363d]">
              10 Qs
            </span>
          </button>

          <div className="hidden lg:block pt-3 pb-2">
            <span className="text-[10px] font-bold tracking-wider text-[#8b949e]">UNIVERSITY MODEL EXAMS</span>
          </div>

          <button
            onClick={() => { setActiveTab("exam-gondar"); setActiveQuestionIndex(0); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "exam-gondar"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              Gondar University Model
            </div>
            <span className="bg-[#21262d] text-[#8b949e] text-[9px] px-1.5 py-0.5 rounded font-mono border border-[#30363d]">
              10 Qs
            </span>
          </button>

          <button
            onClick={() => { setActiveTab("exam-haramaya"); setActiveQuestionIndex(0); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "exam-haramaya"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-orange-400" />
              Haramaya Univ Model
            </div>
            <span className="bg-[#21262d] text-[#8b949e] text-[9px] px-1.5 py-0.5 rounded font-mono border border-[#30363d]">
              10 Qs
            </span>
          </button>

          <button
            onClick={() => { setActiveTab("exam-woldia"); setActiveQuestionIndex(0); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "exam-woldia"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-pink-400" />
              Woldia University Model
            </div>
            <span className="bg-[#21262d] text-[#8b949e] text-[9px] px-1.5 py-0.5 rounded font-mono border border-[#30363d]">
              10 Qs
            </span>
          </button>

          <button
            onClick={() => { setActiveTab("exam-aman"); setActiveQuestionIndex(0); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "exam-aman"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <Award className="w-3.5 h-3.5 text-yellow-400" />
              Aman Nigussu Q-Bank
            </div>
            <span className="bg-[#21262d] text-[#8b949e] text-[9px] px-1.5 py-0.5 rounded font-mono border border-[#30363d]">
              10 Qs
            </span>
          </button>

          <div className="hidden lg:block pt-4 pb-2">
            <span className="text-[10px] font-bold tracking-wider text-[#8b949e]">AI TUTORING INTERACTIVE</span>
          </div>

          <button
            onClick={() => { setActiveTab("ai-practice"); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "ai-practice"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <BrainCircuit className="w-4 h-4 text-purple-400" />
            AI Custom Quiz
            <span className="ml-auto bg-purple-500/10 text-purple-400 text-[9px] px-1 rounded border border-purple-500/20">INTEGRATED</span>
          </button>

          <button
            onClick={() => { setActiveTab("ai-chat"); setExplanationQuestionId(null); }}
            className={`flex-1 lg:flex-none flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "ai-chat"
                ? "bg-[#1f6feb]/15 border border-[#1f6feb]/40 text-[#58a6ff]"
                : "text-[#8b949e] hover:text-white hover:bg-[#21262d]/50"
            }`}
          >
            <MessageSquare className="w-4 h-4 text-blue-400" />
            AI Chat Companion
            <span className="ml-auto bg-blue-500/10 text-blue-400 text-[9px] px-1 rounded border border-blue-500/20">LIVE</span>
          </button>
        </nav>

        {/* WORKSPACE AREA */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          
          {/* VIEW: DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="max-w-6xl mx-auto space-y-6">
              
              {/* STUDY HERO BANNER */}
              <div className="bg-gradient-to-r from-blue-900/40 via-purple-900/30 to-[#161b22] border border-[#2f81f7]/20 rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
                <div className="space-y-2 z-10 max-w-xl">
                  <div className="inline-flex items-center gap-2 bg-[#1f6feb]/10 px-2.5 py-1 rounded-full border border-[#1f6feb]/30 text-xs text-blue-400 font-semibold">
                    <Sparkles className="w-3.5 h-3.5" /> High-Consequence Study Area Mode
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    Selam, {userName}! Let's pass the exit exam with excellence.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#8b949e] leading-relaxed">
                    You have total access to <span className="text-white font-medium">3 full years of authenticated Ministry of Education exam blueprints</span> containing 312 certified questions. Use direct explanations or strict exam simulation modes.
                  </p>
                </div>
                
                {/* CIRCULAR GRAPH/COUNT */}
                <div className="flex gap-4 items-center z-10">
                  <div className="bg-[#161b22]/90 border border-[#30363d]/80 rounded-xl p-4 text-center min-w-[110px] shadow-md">
                    <span className="text-3xl font-black text-blue-400 font-mono">{daysRemaining}</span>
                    <div className="text-[10px] text-[#8b949e] uppercase font-bold tracking-wider mt-1">Days left</div>
                  </div>
                  <div className="bg-[#161b22]/90 border border-[#30363d]/80 rounded-xl p-4 text-center min-w-[110px] shadow-md">
                    <span className="text-3xl font-black text-purple-400 font-mono">{overallTally.answeredCount}</span>
                    <div className="text-[10px] text-[#8b949e] uppercase font-bold tracking-wider mt-1">Slices logged</div>
                  </div>
                </div>
              </div>

              {/* GENERAL STATISTICS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-blue-400 mb-1">
                    <History className="w-4 h-4" />
                    <span className="text-xs font-semibold text-[#8b949e]">Exams Started</span>
                  </div>
                  <span className="text-2xl font-bold font-mono">
                    {312 - (Object.keys(examAnswers["exam-2016"]).length + Object.keys(examAnswers["exam-2017"]).length + Object.keys(examAnswers["exam-2018"]).length) === 312 ? 0 : 3}/3
                  </span>
                  <p className="text-[10px] text-[#8b949e] mt-2">Papers attempted this semester</p>
                </div>

                <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-green-400 mb-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-xs font-semibold text-[#8b949e]">Exams Graded</span>
                  </div>
                  <span className="text-2xl font-bold font-mono">{overallTally.submittedExamsCount}</span>
                  <p className="text-[10px] text-[#8b949e] mt-2">Submitted for total grading</p>
                </div>

                <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-yellow-400 mb-1">
                    <Award className="w-4 h-4" />
                    <span className="text-xs font-semibold text-[#8b949e]">Study Streak</span>
                  </div>
                  <span className="text-2xl font-bold font-mono">15 Days</span>
                  <p className="text-[10px] text-[#8b949e] mt-2">Active daily practice streak</p>
                </div>

                <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-purple-400 mb-1">
                    <BrainCircuit className="w-4 h-4" />
                    <span className="text-xs font-semibold text-[#8b949e]">Readiness</span>
                  </div>
                  <span className="text-2xl font-bold text-green-400">On Track</span>
                  <p className="text-[10px] text-[#8b949e] mt-2">Consistent score range (≥ 76%)</p>
                </div>
              </div>

              {/* NATIONAL CURRICULUM SUBJECT READINESS MAP */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* LEFT 2 COLS: CATEGORIES LIST */}
                <div className="lg:col-span-2 bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-4 shadow-sm">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <BookMarked className="w-4 h-4 text-blue-400" />
                      Curriculum Competency Subject Map
                    </h3>
                    <p className="text-xs text-[#8b949e]">Progress based on Exit Exam guide weights</p>
                  </div>

                  <div className="space-y-4">
                    {categoriesList.map((cat, idx) => {
                      const avgProg = Math.round(cat.subjects.reduce((sum, s) => sum + s.progress, 0) / cat.subjects.length);

                      return (
                        <div key={idx} className="bg-[#0d1017] p-3 rounded-lg border border-[#30363d]/60 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{cat.icon}</span>
                              <span className="text-xs font-bold text-[#e6edf3]">{cat.name}</span>
                            </div>
                            <span className="text-xs font-semibold font-mono" style={{ color: cat.color }}>
                              {avgProg}% Completed
                            </span>
                          </div>

                          {/* Progress bar track */}
                          <div className="w-full h-2 bg-[#21262d] rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${avgProg}%`, backgroundColor: cat.color }}
                            />
                          </div>

                          {/* Detailed subjects block */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pt-1">
                            {cat.subjects.map((sub, sIdx) => (
                              <div key={sIdx} className="flex justify-between items-center text-[10px]">
                                <span className="text-[#8b949e] truncate max-w-[180px]">{sub.name}</span>
                                <span className="text-white font-semibold font-mono">{sub.progress}%</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* RIGHT COL: STUDY RESOURCES & BADGES */}
                <div className="space-y-6">
                  
                  {/* PREPARATION PROGRESS HEATMAP */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-4 shadow-sm">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-400" />
                        Domain Block Coverage
                      </h3>
                      <p className="text-xs text-[#8b949e]">Status summary of all examined modules</p>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {Array.from({ length: 15 }).map((_, i) => {
                        const shades = [
                          "bg-[#21262d]", // unstarted
                          "bg-blue-900/40 border border-blue-500/20", // low
                          "bg-indigo-700/60 border border-indigo-400/40", // medium
                          "bg-emerald-600/80 border border-emerald-400/50" // fully covered
                        ];
                        const randomShade = shades[i % 4];
                        return (
                          <div 
                            key={i} 
                            className={`h-8 rounded-md flex items-center justify-center text-[9px] font-mono select-none tooltip ${randomShade}`}
                            title={`Module ${i+1}`}
                          >
                            M{i+1}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-[#8b949e] pt-1">
                      <span>Unstarted</span>
                      <span>Partially Done</span>
                      <span>Sufficient Mastery</span>
                    </div>
                  </div>

                  {/* STUDY RESOURCES RECON */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-3 shadow-sm">
                    <h3 className="text-sm font-bold text-white"> exit-blueprint downloads</h3>
                    <div className="space-y-2">
                      {studyResources.map((res, idx) => (
                        <div key={idx} className="bg-[#0d1017] p-2.5 rounded border border-[#30363d]/60 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-base">{res.icon}</span>
                            <div className="truncate">
                              <div className="text-xs font-medium text-white truncate">{res.title}</div>
                              <div className="text-[9px] text-[#8b949e]">{res.subject} · {res.pages} pages</div>
                            </div>
                          </div>
                          <button 
                            onClick={() => alert(`Beginning download stream for: ${res.title}`)}
                            className="text-[10px] bg-blue-600 hover:bg-blue-700 text-white font-medium px-2 py-1 rounded"
                          >
                            PDF
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* VIEW: EXAM SIMULATORS */}
          {["exam-2016", "exam-2017", "exam-2018", "exam-moe2025", "exam-gondar", "exam-haramaya", "exam-woldia", "exam-aman"].includes(activeTab) && (
            <div className="max-w-7xl mx-auto space-y-6">
              
              {/* EXAM CONTEXT & STATS HEADER */}
              <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4 sm:p-6 flex flex-wrap items-center justify-between gap-6 shadow-md">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-400 border border-blue-500/25">
                      {activeTab === "exam-2016" ? "Graduation Year: 2016 E.C" :
                       activeTab === "exam-2017" ? "Ministry of Education Exit Blueprint 2017" :
                       activeTab === "exam-2018" ? "Exit Exam 2018 Paper" :
                       activeTab === "exam-moe2025" ? "MoE June 2025 (2017 E.C.)" :
                       activeTab === "exam-gondar" ? "Gondar University Model Exam" :
                       activeTab === "exam-haramaya" ? "Haramaya University Model Exam" :
                       activeTab === "exam-woldia" ? "Woldia University Exit Model Exam" :
                       "Aman Nigussu Q-Bank Blueprint"}
                    </span>
                    {examSubmitted[activeTab] && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-900/20 text-green-400 border border-green-500/25">
                        Graded & Submitted
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-white capitalize">
                    {activeTab === "exam-2016" ? "2016 National CS Exit Exam" :
                     activeTab === "exam-2017" ? "2017 National CS Graduation Exit Exam" :
                     activeTab === "exam-2018" ? "2018 National CS Exit Exam" :
                     activeTab === "exam-moe2025" ? "MoE June 2025 National Exit Exam" :
                     activeTab === "exam-gondar" ? "Gondar University CS Model Exit Exam" :
                     activeTab === "exam-haramaya" ? "Haramaya University CS Model Exit Exam" :
                     activeTab === "exam-woldia" ? "Woldia University CS Model Exit Exam" :
                     "Aman Nigussu Comprehensive Book Q-Bank"}
                  </h2>
                  <p className="text-xs text-[#8b949e]">
                    Answering {currentExamQuestions.length} multiple choice questions mapped to the official curriculum disciplines.
                  </p>
                </div>

                {/* MODES & BUTTONS */}
                <div className="flex items-center gap-3">
                  <div className="bg-[#0d1017] p-1 rounded-lg border border-[#30363d] flex">
                    <button
                      onClick={() => setSimMode("practice")}
                      className={`px-3 py-1 text-xs font-semibold rounded ${
                        simMode === "practice" ? "bg-blue-600 text-white" : "text-[#8b949e] hover:text-white"
                      }`}
                    >
                      💡 Direct Explanation
                    </button>
                    <button
                      onClick={() => {
                        setSimMode("exam");
                        setIsTimerRunning(true);
                      }}
                      className={`px-3 py-1 text-xs font-semibold rounded ${
                        simMode === "exam" ? "bg-purple-600 text-white" : "text-[#8b949e] hover:text-white"
                      }`}
                    >
                      ⏱ Strict Simulator Mode
                    </button>
                  </div>

                  {simMode === "exam" && (
                    <div className="bg-[#21262d] border border-[#30363d] px-3 py-1.5 rounded-lg flex items-center gap-2">
                      <Clock className="w-4 h-4 text-purple-400" />
                      <span className="text-sm font-mono font-bold text-purple-400">
                        {formatTime(examTimers[activeTab])}
                      </span>
                      {!examSubmitted[activeTab] && (
                        <button
                          onClick={() => setIsTimerRunning(!isTimerRunning)}
                          className="text-[10px] bg-[#30363d] px-2 py-0.5 rounded hover:text-white"
                        >
                          {isTimerRunning ? "Pause" : "Start"}
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    onClick={() => resetExam(activeTab)}
                    className="flex items-center gap-1.5 bg-[#21262d] hover:bg-[#30363d] text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#30363d]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                </div>
              </div>

              {/* TWO COLUMN WORKSPACE: QUESTIONS (LEFT) AND AI LIVE TUTOR (RIGHT) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                
                {/* LEFT COL (2X SPAN): THE SIMULATOR INTERFACE */}
                <div className="lg:col-span-2 space-y-4">
                  
                  {/* DIRECT EXAMS CONTROL BAR */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                    
                    {/* DOMAIN FILTERS */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1 text-xs text-[#8b949e]">
                        <Filter className="w-3.5 h-3.5" /> Domain:
                      </div>
                      <select
                        value={selectedDomain}
                        onChange={(e) => setSelectedDomain(e.target.value)}
                        className="bg-[#0d1017] border border-[#30363d] rounded px-2 py-1 text-xs"
                      >
                        {uniqueDomains.map((dom, i) => (
                          <option key={i} value={dom}>{dom}</option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1 text-xs text-[#8b949e] ml-2">
                        Status:
                      </div>
                      <select
                        value={selectedStatusFilter}
                        onChange={(e) => setSelectedStatusFilter(e.target.value)}
                        className="bg-[#0d1017] border border-[#30363d] rounded px-2 py-1 text-xs"
                      >
                        <option value="All">All Questions</option>
                        <option value="Answered">Answered</option>
                        <option value="Unanswered">Unanswered</option>
                      </select>
                    </div>

                    {/* SEARCH */}
                    <div className="relative w-full sm:w-auto">
                      <Search className="w-3.5 h-3.5 text-[#8b949e] absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search queries..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full sm:w-64 bg-[#0d1017] border border-[#30363d] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#e6edf3] placeholder-[#8b949e]"
                      />
                    </div>

                  </div>

                  {/* ACTIVE COMPREHENSIVE OVERVIEW */}
                  <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
                    <div className="flex justify-between items-center mb-3">
                      <div className="text-xs font-semibold text-[#8b949e]">
                        Completed: {currentExamAnswersCount} of {currentExamQuestions.length} ({Math.round((currentExamAnswersCount / currentExamQuestions.length) * 100)}%)
                      </div>
                      {examSubmitted[activeTab] && (
                        <div className="text-xs font-bold text-green-400">
                          Grade: {currentExamScore} / {currentExamQuestions.length} ({Math.round((currentExamScore / currentExamQuestions.length) * 100)}%)
                        </div>
                      )}
                    </div>
                    {/* Progress slider bar */}
                    <div className="h-1.5 bg-[#21262d] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 transition-all"
                        style={{ width: `${(currentExamAnswersCount / currentExamQuestions.length) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* SUBMIT BUTTON ONLY APPEARS ON UNSUBMITTED EXAM MODE */}
                  {simMode === "exam" && !examSubmitted[activeTab] && (
                    <div className="bg-[#1f6feb]/10 border border-[#1f6feb]/30 p-4 rounded-xl flex items-center justify-between gap-4">
                      <div className="text-xs text-[#8b949e]">
                        Once you submit your answers, we will freeze your options and run the national grade score comparison metrics.
                      </div>
                      <button
                        onClick={() => submitExam(activeTab)}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-4 py-2 rounded-lg"
                      >
                        🚀 SUBMIT & GRADE EXAM
                      </button>
                    </div>
                  )}

                  {/* GRADED EXAM COMPREHENSIVE OVERVIEW BOX */}
                  {examSubmitted[activeTab] && (
                    <div className="bg-[#238636]/10 border border-[#238636]/30 p-5 rounded-2xl space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-bold text-lg border border-green-500/30">
                          {Math.round((currentExamScore / currentExamQuestions.length) * 100)}%
                        </div>
                        <div>
                          <h3 className="font-extrabold text-sm text-white">Graded Exit Report</h3>
                          <p className="text-xs text-[#8b949e]">
                            Score of {currentExamScore} out of {currentExamQuestions.length} answered correctly. National requirements specify {Math.round(currentExamQuestions.length * 0.5)} ({Math.round(currentExamQuestions.length * 0.5)} questions) correct as absolute minimum to pass.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                        <div className="bg-[#0d1017] p-2.5 rounded border border-[#30363d]">
                          <div className="text-[10px] text-[#8b949e]">Correct Questions</div>
                          <div className="text-sm font-bold text-green-400 font-mono">{currentExamScore}</div>
                        </div>
                        <div className="bg-[#0d1017] p-2.5 rounded border border-[#30363d]">
                          <div className="text-[10px] text-[#8b949e]">Failed Questions</div>
                          <div className="text-sm font-bold text-red-400 font-mono">{currentExamQuestions.length - currentExamScore}</div>
                        </div>
                        <div className="bg-[#0d1017] p-2.5 rounded border border-[#30363d]">
                          <div className="text-[10px] text-[#8b949e]">Status</div>
                          <div className={`text-sm font-bold ${currentExamScore >= currentExamQuestions.length * 0.5 ? "text-green-400" : "text-red-400"}`}>
                            {currentExamScore >= currentExamQuestions.length * 0.5 ? "✅ PASS" : "❌ RE-STUDY"}
                          </div>
                        </div>
                        <div className="bg-[#0d1017] p-2.5 rounded border border-[#30363d]">
                          <div className="text-[10px] text-[#8b949e]">National Percentile</div>
                          <div className="text-sm font-bold text-blue-400 font-mono">
                            {Math.round((currentExamScore / currentExamQuestions.length) * 100) + 12}%
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ACTIVE QUESTIONS RENDER LOOP */}
                  {filteredQuestions.length === 0 ? (
                    <div className="bg-[#161b22] border border-[#30363d] p-12 rounded-xl text-center space-y-2">
                      <HelpCircle className="w-8 h-8 text-[#8b949e] mx-auto opacity-40" />
                      <p className="text-xs text-[#8b949e]">No questions match current search query or applied domain filter.</p>
                      <button 
                        onClick={() => { setSearchQuery(""); setSelectedDomain("All Domains"); setSelectedStatusFilter("All"); }}
                        className="text-xs text-blue-400 font-medium underline"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredQuestions.map((q, qIndex) => {
                        const isAnswered = examAnswers[activeTab]?.[q.id] !== undefined;
                        const userAns = examAnswers[activeTab]?.[q.id];
                        const isCorrect = userAns === q.answer;

                        // Highlight properties depending on direct study mode vs exam submission
                        const showVisualFeedback = examSubmitted[activeTab] || (simMode === "practice" && isAnswered);

                        return (
                          <div 
                            key={q.id} 
                            id={`q-card-${q.id}`}
                            className={`bg-[#161b22] border rounded-2xl p-4 sm:p-5 transition-all space-y-4 shadow-sm ${
                              showVisualFeedback
                                ? isCorrect
                                  ? "border-emerald-500/30 bg-[#238636]/5"
                                  : "border-red-500/30 bg-[#da3633]/5"
                                : "border-[#30363d] hover:border-[#8b949e]/30"
                            }`}
                          >
                            {/* Question meta metadata */}
                            <div className="flex flex-wrap items-center justify-between gap-2.5">
                              <div className="flex items-center gap-2">
                                <span className="bg-[#1f6feb] text-white font-mono font-bold text-[10px] px-2 py-0.5 rounded-full">
                                  Q{q.id}
                                </span>
                                <span className="text-[11px] font-semibold text-[#8b949e] bg-[#21262d] px-2.5 py-0.5 rounded-full border border-[#30363d]">
                                  {q.domain}
                                </span>
                              </div>

                              {showVisualFeedback && (
                                <div className="flex items-center gap-1 text-xs">
                                  {isCorrect ? (
                                    <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5" /> Correct Answer
                                    </span>
                                  ) : (
                                    <span className="text-red-400 font-semibold inline-flex items-center gap-1">
                                      <XCircle className="w-3.5 h-3.5" /> Direct Wrong choice (Correct: {q.answer})
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Question Text */}
                            <div className="text-sm font-semibold text-white leading-relaxed">
                              {q.text}
                            </div>

                            {/* Options map */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                              {q.options.map((opt, optIdx) => {
                                const letters = ["A", "B", "C", "D"];
                                const letter = letters[optIdx];
                                const isSelected = userAns === letter;
                                const isThisCorrect = q.answer === letter;

                                let optStyle = "bg-[#0d1017] border-[#30363d] hover:border-blue-500/50 text-[#c9d1d9]";
                                if (isSelected) {
                                  optStyle = "bg-blue-600/10 border-blue-500 text-blue-400 font-semibold";
                                }

                                if (showVisualFeedback) {
                                  if (isThisCorrect) {
                                    optStyle = "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold";
                                  } else if (isSelected && !isCorrect) {
                                    optStyle = "bg-red-500/15 border-red-500 text-red-400 font-medium";
                                  }
                                }

                                return (
                                  <button
                                    key={optIdx}
                                    onClick={() => handleAnswerSelect(activeTab, q.id, letter)}
                                    disabled={examSubmitted[activeTab] && simMode === "exam"}
                                    className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-start gap-3 ${optStyle}`}
                                  >
                                    <div className={`w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] flex-shrink-0 ${
                                      isSelected
                                        ? "bg-blue-500 text-white"
                                        : showVisualFeedback && isThisCorrect
                                          ? "bg-emerald-500 text-white"
                                          : showVisualFeedback && isSelected && !isCorrect
                                            ? "bg-red-500 text-white"
                                            : "bg-[#21262d] text-[#8b949e]"
                                    }`}>
                                      {letter}
                                    </div>
                                    <span className="leading-relaxed">{opt}</span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* ASK GEMINI EXPLANATION BLOCK */}
                            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#30363d]/50">
                              <span className="text-[10px] text-[#8b949e]">
                                select answer for interactive analysis
                              </span>
                              
                              <button
                                onClick={() => fetchExplanation(q, userAns || "")}
                                className="inline-flex items-center gap-1.5 bg-[#21262d] hover:bg-[#30363d] text-xs font-bold text-[#58a6ff] hover:text-white px-3 py-1.5 rounded-lg border border-[#30363d] self-end shadow-sm"
                              >
                                <Sparkles className="w-3.5 h-3.5" /> Ask AI Explainer
                              </button>
                            </div>

                            {/* IN-CARD LIVE TOPIC AI DISCUSS SYSTEM */}
                            {isAnswered && (
                              <div className="mt-3 pt-3 border-t border-[#30363d]/50 space-y-3 bg-[#161b22] rounded-xl">
                                <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-bold">
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>Ask AI about theme "{q.domain}" in this question:</span>
                                </div>

                                {/* PRESET QUICK PROMPTS */}
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  <button
                                    onClick={() => {
                                      setActiveInquiryInputs(prev => ({ ...prev, [q.id]: `Explain the background theory behind this question and explain why Option ${q.answer} is correct` }));
                                      handleAskTopicAI(q, `Explain the background theory behind this question and explain why Option ${q.answer} is correct`);
                                    }}
                                    className="bg-[#21262d] hover:bg-indigo-600/10 hover:border-indigo-500/30 text-[10px] text-[#8b949e] hover:text-indigo-400 px-2.5 py-1 rounded-full border border-[#30363d] transition-all"
                                  >
                                    💡 Reason behind Option {q.answer}
                                  </button>
                                  <button
                                    onClick={() => {
                                      setActiveInquiryInputs(prev => ({ ...prev, [q.id]: "Provide a practical source-code or real-world system architecture example explaining this concept." }));
                                      handleAskTopicAI(q, "Provide a practical source-code or real-world system architecture example explaining this concept.");
                                    }}
                                    className="bg-[#21262d] hover:bg-indigo-600/10 hover:border-indigo-500/30 text-[10px] text-[#8b949e] hover:text-indigo-400 px-2.5 py-1 rounded-full border border-[#30363d] transition-all"
                                  >
                                    🌐 Practical real-world example
                                  </button>
                                  <button
                                    onClick={() => {
                                      setActiveInquiryInputs(prev => ({ ...prev, [q.id]: "What are the common exam trap questions or similar definitions I need to watch out for?" }));
                                      handleAskTopicAI(q, "What are the common exam trap questions or similar definitions I need to watch out for?");
                                    }}
                                    className="bg-[#21262d] hover:bg-indigo-600/10 hover:border-indigo-500/30 text-[10px] text-[#8b949e] hover:text-indigo-400 px-2.5 py-1 rounded-full border border-[#30363d] transition-all"
                                  >
                                    ⚠️ Watch out: Exam Traps list
                                  </button>
                                </div>

                                {/* ACTIVE INPUT FIELD */}
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    placeholder="Type your custom question here... (e.g. why is A wrong?)"
                                    value={activeInquiryInputs[q.id] || ""}
                                    onChange={(e) => {
                                      const text = e.target.value;
                                      setActiveInquiryInputs(prev => ({ ...prev, [q.id]: text }));
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        handleAskTopicAI(q, activeInquiryInputs[q.id] || "");
                                      }
                                    }}
                                    className="flex-1 bg-[#0d1017] border border-[#30363d] rounded-xl px-3 py-1.5 text-xs text-[#e6edf3] placeholder-[#8b949e] outline-none focus:border-indigo-500"
                                  />
                                  <button
                                    onClick={() => handleAskTopicAI(q, activeInquiryInputs[q.id] || "")}
                                    disabled={questionDiscussions[q.id]?.loading}
                                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-[#30363d] text-white font-semibold text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1 border border-[#30363d]/50 select-none"
                                  >
                                    {questionDiscussions[q.id]?.loading ? (
                                      <Loader2 className="w-3" />
                                    ) : (
                                      <Send className="w-3" />
                                    )}
                                    <span>Ask AI</span>
                                  </button>
                                </div>

                                {/* AI IN-CARD OUTCOME ANSWER */}
                                {questionDiscussions[q.id] && (
                                  <div className="bg-[#0d1017] p-3.5 rounded-xl border border-indigo-500/20 text-xs text-[#c9d1d9] space-y-1">
                                    <div className="text-[10px] font-bold text-indigo-400">
                                      Jonas CS AI Response:
                                    </div>
                                    {questionDiscussions[q.id].loading ? (
                                      <div className="flex items-center gap-2 text-[#8b949e] py-1">
                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                                        <span>Analyzing exit curriculum and preparing answer...</span>
                                      </div>
                                    ) : (
                                      <div className="whitespace-pre-line leading-relaxed font-sans text-[#c9d1d9]">
                                        {questionDiscussions[q.id].reply}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>

                {/* RIGHT COL (1X SPAN): GEMINI LIVE QUESTION EXPLAINER */}
                <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 shadow-lg space-y-4 lg:sticky lg:top-20">
                  <div className="flex items-center gap-2 border-b border-[#30363d]/80 pb-3">
                    <div className="p-1 px-2.5 bg-indigo-500/10 rounded-md border border-indigo-500/20">
                      <BrainCircuit className="w-4.5 h-4.5 text-indigo-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">AI Explainer Workspace</h3>
                      <p className="text-[10px] text-[#8b949e]">Real-time standard definitions & study tips</p>
                    </div>
                  </div>

                  {explanationQuestionId === null ? (
                    <div className="text-center py-12 space-y-3">
                      <Lightbulb className="w-8 h-8 text-yellow-500/40 mx-auto animate-pulse" />
                      <div className="text-xs text-[#8b949e] max-w-xs mx-auto">
                        Click the <span className="text-[#58a6ff] font-medium">"Ask AI Explainer"</span> button on any exam question to generate custom computer science explanations.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center bg-[#0d1017] p-2 rounded-lg border border-[#30363d]">
                        <span className="text-xs font-semibold text-white">Focus: Q{explanationQuestionId} Model Explain</span>
                        <button 
                          onClick={() => setExplanationQuestionId(null)}
                          className="text-[10px] text-red-400 hover:underline"
                        >
                          Clear
                        </button>
                      </div>

                      {isFetchingExplanation ? (
                        <div className="text-center py-12 space-y-2">
                          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
                          <p className="text-xs text-[#8b949e]">Streaming Gemini-3.5-flash context...</p>
                        </div>
                      ) : (
                        <div className="text-xs leading-relaxed text-[#c9d1d9] bg-[#0d1017] p-4 rounded-xl border border-[#30363d] max-h-[420px] overflow-y-auto space-y-3 font-sans whitespace-pre-wrap">
                          {generatedExplanation}
                        </div>
                      )}

                      <div className="bg-blue-500/5 p-3 rounded-lg border border-blue-500/15 text-[10px] text-[#8b949e] flex gap-2">
                        <span className="text-blue-400">💡</span>
                        <span>Definitions matched directly with IEEE and Ethiopian national curriculum models.</span>
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </div>
          )}

          {/* VIEW: DYNAMIC AI PRACTICE GENERATOR */}
          {activeTab === "ai-practice" && (
            <div className="max-w-4xl mx-auto space-y-6">
              
              <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 space-y-4 shadow-md">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 bg-purple-500/10 text-purple-400 text-xs font-bold px-3 py-1 rounded-full border border-purple-500/25">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "3s" }} /> Real-Time Exam Generation
                  </div>
                  <h2 className="text-xl font-bold text-white">Dynamic Practicing Playground</h2>
                  <p className="text-xs text-[#8b949e]">
                    Let Gemini create a customized 5-question multiple choice exam based on any CS topic. This is excellent for weak subjects.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#8b949e]">Select CS Domain Topic</label>
                    <select
                      value={practiceDomain}
                      onChange={(e) => setPracticeDomain(e.target.value)}
                      className="w-full bg-[#0d1017] border border-[#30363d] rounded-lg p-2.5 text-xs text-[#e6edf3]"
                    >
                      <option value="Operating Systems">Operating Systems (Semaphore, Deadlock, Mem)</option>
                      <option value="Computer Networks">Computer Networks (OSI, Subnets, TCP/UDP)</option>
                      <option value="Database Management Systems">Database Management Systems (Normalization, Transactions)</option>
                      <option value="Data Structures & Algorithms">Data Structures & Algorithms (Trees, Complexity, Graph)</option>
                      <option value="Software Engineering">Software Engineering (SDLC, Design Patterns)</option>
                      <option value="Theory of Computation">Theory of Computation (Automata, DFA/PDA, Turing)</option>
                      <option value="Computer Architecture & Assembly">Computer Architecture (RISC/CISC, Pipelining, Bus)</option>
                      <option value="Network Cryptography Security">Network Cryptography Security (Asymmetric/Symmetric keys)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#8b949e]">Simulated Difficulty</label>
                    <select
                      value={practiceDifficulty}
                      onChange={(e) => setPracticeDifficulty(e.target.value)}
                      className="w-full bg-[#0d1017] border border-[#30363d] rounded-lg p-2.5 text-xs text-[#e6edf3]"
                    >
                      <option value="Medium">Medium (Comparable to Exit Exam)</option>
                      <option value="Hard">Hard (Comprehensive Mastery)</option>
                      <option value="Easy">Easy (Reviewing basics)</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleGeneratePractice}
                  disabled={isGeneratingPractice}
                  className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-xs p-3 rounded-xl flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingPractice ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Drafting Questions with Gemini-3.5-flash...
                    </>
                  ) : (
                    <>
                      <BrainCircuit className="w-4 h-4" /> Realize Real-Time Exam Quiz
                    </>
                  )}
                </button>
              </div>

              {/* GENERATED QUIZ AREA */}
              {generatedPracticeQuiz.length > 0 && (
                <div className="space-y-6">
                  
                  <div className="bg-[#161b22] border border-[#30363d] p-4 rounded-xl flex justify-between items-center shadow-sm">
                    <div className="text-xs font-semibold uppercase text-[#8b949e]">Target: {practiceDomain} Quiz</div>
                    {practiceQuizSubmitted && (
                      <div className="text-xs font-extrabold text-[#10b981]">
                        SUBMITTED FOR SCORING
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    {generatedPracticeQuiz.map((q, idx) => {
                      const userAns = practiceQuizAnswers[q.id];
                      const isCorrect = userAns === q.answer;
                      const showFeedback = practiceQuizSubmitted;

                      return (
                        <div 
                          key={q.id}
                          className={`bg-[#161b22] border rounded-2xl p-5 space-y-4 shadow-sm ${
                            showFeedback
                              ? isCorrect
                                ? "border-emerald-500/30 bg-[#238636]/5"
                                : "border-red-500/30 bg-[#da3633]/5"
                              : "border-[#30363d]"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="bg-[#30363d] text-white font-mono text-[10px] px-2 py-0.5 rounded-full">
                              Question {q.id}
                            </span>
                            {showFeedback && (
                              <span className={`text-xs font-bold ${isCorrect ? "text-emerald-400" : "text-red-400"}`}>
                                {isCorrect ? "Correct" : `Incorrect (Correct: ${q.answer})`}
                              </span>
                            )}
                          </div>

                          <div className="text-sm font-semibold text-white leading-relaxed">
                            {q.text}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                            {q.options.map((opt, optIdx) => {
                              const letters = ["A", "B", "C", "D"];
                              const letter = letters[optIdx];
                              const isSelected = userAns === letter;
                              const isThisCorrect = q.answer === letter;

                              let optStyle = "bg-[#0d1017] border-[#30363d] hover:border-purple-500/50 text-[#c9d1d9]";
                              if (isSelected) {
                                optStyle = "bg-purple-600/10 border-purple-500 text-purple-400 font-semibold";
                              }

                              if (showFeedback) {
                                if (isThisCorrect) {
                                  optStyle = "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold";
                                } else if (isSelected) {
                                  optStyle = "bg-red-500/15 border-red-500 text-red-400 font-medium";
                                }
                              }

                              return (
                                <button
                                  key={optIdx}
                                  onClick={() => handlePracticeQuizSelect(q.id, letter)}
                                  disabled={practiceQuizSubmitted}
                                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-start gap-3 ${optStyle}`}
                                >
                                  <div className={`w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] flex-shrink-0 ${
                                    isSelected
                                      ? "bg-purple-500 text-white"
                                      : showFeedback && isThisCorrect
                                        ? "bg-emerald-500 text-white"
                                        : showFeedback && isSelected && !isCorrect
                                          ? "bg-red-500 text-white"
                                          : "bg-[#21262d] text-[#8b949e]"
                                  }`}>
                                    {letter}
                                  </div>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Ask AI to explain custom practice question */}
                          {showFeedback && (
                            <div className="pt-2 flex justify-end border-t border-[#30363d]/50">
                              <button
                                onClick={() => fetchExplanation(q, userAns || "")}
                                className="inline-flex items-center gap-1.5 bg-[#21262d] text-xs font-semibold px-2.5 py-1 rounded text-blue-400 hover:text-white"
                              >
                                <Sparkles className="w-3" /> Explain this Generated Question
                              </button>
                            </div>
                          )}

                        </div>
                      );
                    })}
                  </div>

                  {!practiceQuizSubmitted && (
                    <button
                      onClick={() => { setPracticeQuizSubmitted(true); window.scrollTo({ top: 300, behavior: "smooth" }); }}
                      className="w-full bg-[#238636] hover:bg-[#2eaa40] text-white font-bold p-3 rounded-xl text-xs"
                    >
                      ✓ SUBMIT & SCORE PRACTICE EXAM
                    </button>
                  )}

                </div>
              )}

            </div>
          )}

          {/* VIEW: STUDY BUDDY CHAT */}
          {activeTab === "ai-chat" && (
            <div className="max-w-4xl mx-auto flex flex-col h-[80vh] bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden shadow-lg">
              
              {/* CHAT HEADER */}
              <div className="bg-[#1f242c] p-4 border-b border-[#30363d] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-500/20">
                    🇪🇹
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">Jonas CS Exit Exam Partner Chat</h3>
                    <p className="text-[10px] text-green-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" /> Online & Prepared to Help
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-[#8b949e] italic">
                  Powered by Gemini-3.5-flash
                </div>
              </div>

              {/* CHAT MESSAGES BODY */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {chatHistory.map((msg, idx) => {
                  const isBuddy = msg.role === "model";
                  return (
                    <div 
                      key={idx}
                      className={`flex gap-3 max-w-[85%] ${isBuddy ? "self-start" : "ml-auto flex-row-reverse"}`}
                    >
                      <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-[10px] border ${
                        isBuddy 
                          ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-indigo-400/20" 
                          : "bg-[#21262d] text-[#8b949e] border-[#30363d]"
                      }`}>
                        {isBuddy ? "AI" : "ME"}
                      </div>

                      <div className={`p-3 rounded-2xl text-xs shadow-sm whitespace-pre-line leading-relaxed ${
                        isBuddy
                          ? "bg-[#21262d] text-[#e6edf3] border border-[#30363d] rounded-tl-none"
                          : "bg-blue-600 text-white rounded-tr-none"
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
                {isChatSending && (
                  <div className="flex gap-3 max-w-[80%] self-start">
                    <div className="w-7 h-7 rounded-full bg-[#21262d] flex items-center justify-center text-[10px] border border-[#30363d]">
                      AI
                    </div>
                    <div className="bg-[#21262d] border border-[#30363d]/80 p-3 rounded-2xl rounded-tl-none text-xs text-[#8b949e] inline-flex items-center gap-1.5 shadow-sm">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" /> Buddy is searching sources...
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* QUICK CONCEPT RECOMMENDATIONS */}
              <div className="px-4 py-2 bg-[#21262d]/50 border-t border-[#30363d] flex flex-wrap gap-2">
                <button
                  onClick={() => setChatMessage("Explain Database BCNF vs 3NF rules logic")}
                  className="bg-[#0d1017] hover:bg-[#30363d] text-[10px] text-[#58a6ff] px-2.5 py-1 rounded-full border border-[#30363d] transition-all"
                >
                  🧐 BCNF vs 3NF differences
                </button>
                <button
                  onClick={() => setChatMessage("Give me a cheat sheet on OSI Layer Protocol Data Units (PDUs)")}
                  className="bg-[#0d1017] hover:bg-[#30363d] text-[10px] text-[#58a6ff] px-2.5 py-1 rounded-full border border-[#30363d] transition-all"
                >
                  🌐 OSI PDU summary
                </button>
                <button
                  onClick={() => setChatMessage("How is operating system deadlock avoided using the Bankers Algorithm?")}
                  className="bg-[#0d1017] hover:bg-[#30363d] text-[10px] text-[#58a6ff] px-2.5 py-1 rounded-full border border-[#30363d] transition-all"
                >
                  ⏱ Banker's Algorithm explained
                </button>
              </div>

              {/* CHAT INPUT FORM */}
              <div className="p-3 border-t border-[#30363d] bg-[#1f242c] flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ask any complex exit exam question or topic..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendChatMessage();
                  }}
                  className="flex-1 bg-[#0d1017] border border-[#30363d] rounded-xl px-4 py-2 text-xs text-[#e6edf3] placeholder-[#8b949e] outline-none focus:border-blue-500"
                />
                <button
                  onClick={handleSendChatMessage}
                  className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* COMPACT CLEAN FOOTER */}
      <footer className="border-t border-[#30363d] bg-[#161b22]/90 px-4 sm:px-6 py-4 flex flex-col md:flex-row items-center justify-between text-[11px] text-[#8b949e] gap-4">
        <div>
          © 2026 Jonas CS Exit Exam Prep Study Room. Made for Computer Science Students in Ethiopia.
        </div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-white transition-all underline">Curriculum Blueprints</a>
          <a href="#" className="hover:text-white transition-all underline">System Help Log</a>
          <a href="#" className="hover:text-white transition-all underline font-mono">Ver: 3.5.21</a>
        </div>
      </footer>

    </div>
  );
}

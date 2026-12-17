import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Apple,
  ArrowRight,
  Check,
  Copy,
  Dumbbell,
  HeartPulse,
  History,
  Menu,
  MessageSquarePlus,
  Moon,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { EmergencyModal } from "./components/EmergencyModal";
import { FormattedMessage } from "./components/FormattedMessage";
import {
  CURATED_DAILY_TIPS,
  DEFAULT_STARTER_PROMPTS,
  DailyTip,
  EMERGENCY_WARNING_SIGNS,
  HEALTH_CATEGORIES,
  HealthCategoryId,
  SYMPTOM_TOPICS,
} from "./data/healthContent";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  emergencyDetected?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  category: HealthCategoryId;
  updatedAt: string;
  messages: ChatMessage[];
}

type ThemeMode = "dark" | "light";

const STORAGE_KEY = "healthbot_ai_sessions_v1";
const THEME_STORAGE_KEY = "healthbot_theme";
const ILLUSTRATION_SRC = "/src/assets/images/healthbot_wellness_illustration_1797526334199.jpg";

function formatClockTime(date: Date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getCategoryIcon(category: HealthCategoryId, className = "h-4 w-4") {
  switch (category) {
    case "Nutrition":
      return <Apple className={className} aria-hidden="true" />;
    case "Fitness":
      return <Dumbbell className={className} aria-hidden="true" />;
    case "Sleep":
      return <Moon className={className} aria-hidden="true" />;
    case "Wellness":
      return <HeartPulse className={className} aria-hidden="true" />;
    default:
      return <Activity className={className} aria-hidden="true" />;
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<HealthCategoryId>("All");
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isAwaitingFirstChunk, setIsAwaitingFirstChunk] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  // Daily Tips state
  const [tipIndex, setTipIndex] = useState(0);
  const [aiTip, setAiTip] = useState<DailyTip | null>(null);
  const [isLoadingTip, setIsLoadingTip] = useState(false);
  const [tipError, setTipError] = useState<string | null>(null);

  // Symptom Guide state
  const [selectedSymptomId, setSelectedSymptomId] = useState<string>(SYMPTOM_TOPICS[0].id);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLTextAreaElement | null>(null);
  const assistantSectionRef = useRef<HTMLElement | null>(null);
  const inFlightRef = useRef(false);
  const tipInFlightRef = useRef(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );

  const currentMessages = activeSession?.messages ?? [];

  const displayedTip: DailyTip = aiTip ?? CURATED_DAILY_TIPS[tipIndex];

  const selectedSymptom = useMemo(
    () => SYMPTOM_TOPICS.find((s) => s.id === selectedSymptomId) ?? SYMPTOM_TOPICS[0],
    [selectedSymptomId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 20)));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [sessions]);

  useEffect(() => {
    if (currentMessages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [currentMessages.length, isSending]);

  const handleStartNewChat = (focusCategory?: HealthCategoryId) => {
    setActiveSessionId(null);
    if (focusCategory) {
      setActiveCategory(focusCategory);
    }
    setChatError(null);
    setLastFailedPrompt(null);
    setMobileSidebarOpen(false);
    assistantSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => chatInputRef.current?.focus(), 150);
  };

  const handleSelectSession = (session: ChatSession) => {
    setActiveSessionId(session.id);
    setActiveCategory(session.category);
    setChatError(null);
    setLastFailedPrompt(null);
    setMobileSidebarOpen(false);
    assistantSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
    }
  };

  const handleClearAllHistory = () => {
    setSessions([]);
    setActiveSessionId(null);
    setChatError(null);
  };

  const sendMessage = async (textToSend: string, categoryOverride?: HealthCategoryId) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending || inFlightRef.current) return;

    inFlightRef.current = true;
    const effectiveCategory = categoryOverride ?? activeCategory;
    if (categoryOverride) {
      setActiveCategory(categoryOverride);
    }

    setChatError(null);
    setLastFailedPrompt(null);
    setInputValue("");

    const userMsg: ChatMessage = {
      id: createId(),
      role: "user",
      text: trimmed,
      timestamp: formatClockTime(),
    };

    let targetSessionId = activeSessionId;
    const priorMessages = activeSession ? activeSession.messages : [];

    if (!targetSessionId) {
      const newSessionId = createId();
      const newSession: ChatSession = {
        id: newSessionId,
        title: trimmed.length > 44 ? `${trimmed.slice(0, 44)}...` : trimmed,
        category: effectiveCategory,
        updatedAt: formatClockTime(),
        messages: [userMsg],
      };
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSessionId);
      targetSessionId = newSessionId;
    } else {
      setSessions((prev) =>
        prev.map((session) =>
          session.id === targetSessionId
            ? {
                ...session,
                category: effectiveCategory,
                updatedAt: formatClockTime(),
                messages: [...session.messages, userMsg],
              }
            : session
        )
      );
    }

    setIsSending(true);
    setIsAwaitingFirstChunk(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          category: effectiveCategory,
          history: priorMessages.slice(-4).map((m) => ({
            role: m.role,
            text: m.text.slice(0, 300),
          })),
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!response.ok || contentType.includes("application/json")) {
        const errData = (await response.json()) as {
          reply?: string;
          emergencyDetected?: boolean;
          error?: string;
        };
        if (!response.ok || !errData.reply) {
          throw new Error(errData.error || "Unable to get a response from HealthBot AI.");
        }
        const assistantMsg: ChatMessage = {
          id: createId(),
          role: "assistant",
          text: errData.reply,
          timestamp: formatClockTime(),
          emergencyDetected: Boolean(errData.emergencyDetected),
        };
        setIsAwaitingFirstChunk(false);
        setSessions((prev) =>
          prev.map((session) =>
            session.id === targetSessionId
              ? {
                  ...session,
                  updatedAt: formatClockTime(),
                  messages: [...session.messages, assistantMsg],
                }
              : session
          )
        );
        return;
      }

      if (!response.body) {
        throw new Error("Streaming response unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let emergencyDetected = false;
      const assistantMsgId = createId();
      let hasInsertedAssistant = false;
      let accumulatedText = "";

      const upsertAssistantText = (nextText: string, isEmergency: boolean) => {
        if (!hasInsertedAssistant) {
          hasInsertedAssistant = true;
          setIsAwaitingFirstChunk(false);
          const assistantMsg: ChatMessage = {
            id: assistantMsgId,
            role: "assistant",
            text: nextText,
            timestamp: formatClockTime(),
            emergencyDetected: isEmergency,
          };
          setSessions((prev) =>
            prev.map((session) =>
              session.id === targetSessionId
                ? {
                    ...session,
                    updatedAt: formatClockTime(),
                    messages: [...session.messages, assistantMsg],
                  }
                : session
            )
          );
        } else {
          setSessions((prev) =>
            prev.map((session) =>
              session.id === targetSessionId
                ? {
                    ...session,
                    updatedAt: formatClockTime(),
                    messages: session.messages.map((m) =>
                      m.id === assistantMsgId ? { ...m, text: nextText, emergencyDetected: isEmergency } : m
                    ),
                  }
                : session
            )
          );
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const rawEvent of events) {
          const line = rawEvent.split("\n").find((l) => l.startsWith("data: "));
          if (!line) continue;

          const payload = JSON.parse(line.slice(6)) as {
            type?: string;
            text?: string;
            emergencyDetected?: boolean;
            error?: string;
          };

          if (payload.type === "meta") {
            emergencyDetected = Boolean(payload.emergencyDetected);
          } else if (payload.type === "delta" && payload.text) {
            accumulatedText += payload.text;
            upsertAssistantText(accumulatedText, emergencyDetected);
          } else if (payload.type === "error") {
            throw new Error(payload.error || "Unable to get a response from HealthBot AI.");
          }
        }
      }

      if (!hasInsertedAssistant || !accumulatedText.trim()) {
        throw new Error("HealthBot AI returned an empty response. Please try again.");
      }
    } catch (err: unknown) {
      const isAbort = err instanceof DOMException && err.name === "AbortError";
      const errorMessage = isAbort
        ? "Request timed out after 30 seconds. Please retry your question."
        : err instanceof Error
          ? err.message
          : "Network error while contacting HealthBot AI.";
      setChatError(errorMessage);
      setLastFailedPrompt(trimmed);
    } finally {
      clearTimeout(timeoutId);
      inFlightRef.current = false;
      setIsSending(false);
      setIsAwaitingFirstChunk(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(inputValue);
    }
  };

  const handleAskQuickPrompt = (promptText: string, category?: HealthCategoryId) => {
    assistantSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    void sendMessage(promptText, category);
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard fallback not needed
    }
  };

  const handleCycleCuratedTip = () => {
    setAiTip(null);
    setTipError(null);
    setTipIndex((prev) => (prev + 1) % CURATED_DAILY_TIPS.length);
  };

  const handleGenerateAiTip = async () => {
    if (isLoadingTip || tipInFlightRef.current) return;
    tipInFlightRef.current = true;
    setIsLoadingTip(true);
    setTipError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);
    const targetCat = activeCategory === "All" ? "Wellness" : activeCategory;
    try {
      const response = await fetch("/api/daily-tip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ category: targetCat }),
      });
      const data = (await response.json()) as {
        title?: string;
        category?: string;
        tip?: string;
        actionStep?: string;
        error?: string;
      };

      if (!response.ok || !data.title || !data.tip || !data.actionStep) {
        throw new Error(data.error || "Could not generate an AI tip right now.");
      }

      const validCategory: DailyTip["category"] = ["Nutrition", "Fitness", "Sleep", "Wellness"].includes(
        data.category ?? ""
      )
        ? (data.category as DailyTip["category"])
        : "Wellness";

      setAiTip({
        id: createId(),
        title: data.title,
        category: validCategory,
        tip: data.tip,
        actionStep: data.actionStep,
        source: "ai",
      });
    } catch (err: unknown) {
      const isAbort = err instanceof DOMException && err.name === "AbortError";
      setTipError(
        isAbort
          ? "Tip request timed out. Please try again."
          : err instanceof Error
            ? err.message
            : "Failed to fetch AI daily tip."
      );
    } finally {
      clearTimeout(timeoutId);
      tipInFlightRef.current = false;
      setIsLoadingTip(false);
    }
  };

  const starterPrompts = DEFAULT_STARTER_PROMPTS[activeCategory];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#060913] dark:text-slate-100">
      {/* Top Bar Contract: 3 single-row zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md transition-colors duration-200 dark:border-slate-800/90 dark:bg-[#080D1A]/90">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#assistant"
            className="shrink-0 whitespace-nowrap font-display text-lg font-bold tracking-tight text-slate-900 transition-colors dark:text-white dark:hover:text-cyan-300"
          >
            HealthBot AI
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300"
            aria-label="Primary"
          >
            <a
              href="#assistant"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-sky-700 hover:underline hover:underline-offset-4 dark:hover:text-cyan-400"
            >
              Assistant
            </a>
            <a
              href="#categories"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-sky-700 hover:underline hover:underline-offset-4 dark:hover:text-cyan-400"
            >
              Categories
            </a>
            <a
              href="#symptoms"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-sky-700 hover:underline hover:underline-offset-4 dark:hover:text-cyan-400"
            >
              Symptoms
            </a>
            <a
              href="#daily-tips"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-sky-700 hover:underline hover:underline-offset-4 dark:hover:text-cyan-400"
            >
              Daily Tips
            </a>
            <a
              href="#safety"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-sky-700 hover:underline hover:underline-offset-4 dark:hover:text-cyan-400"
            >
              Safety
            </a>
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleStartNewChat()}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-teal-500 dark:font-semibold dark:text-slate-950 dark:shadow-[0_0_20px_-4px_rgba(6,182,212,0.55)] dark:hover:from-cyan-400 dark:hover:to-teal-400"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              <span>New Chat</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard & Assistant Workspace */}
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Safety Notice Bar */}
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 transition-colors sm:flex-row sm:items-center dark:border-amber-500/30 dark:bg-amber-950/25">
          <div className="flex items-start gap-3 sm:items-center">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 sm:mt-0 dark:text-amber-400"
              aria-hidden="true"
            />
            <p className="text-sm text-amber-950 dark:text-amber-100">
              <strong className="font-semibold dark:text-white">Educational Health Information Only:</strong> HealthBot
              AI does not diagnose medical conditions or prescribe treatments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEmergencyModalOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition-all hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 sm:self-auto dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:border-rose-400 dark:hover:bg-rose-900/60"
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Emergency Guidance</span>
          </button>
        </div>

        {/* Workspace Grid: Left Sidebar + Interactive Chatbot Viewport */}
        <section
          id="assistant"
          ref={assistantSectionRef}
          className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]"
        >
          {/* Mobile Sidebar Toggle Bar */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 lg:hidden dark:border-slate-800 dark:bg-[#0B1120]">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Topic: <strong className="text-slate-900 dark:text-white">{activeCategory}</strong> ·{" "}
              <span className="font-mono-tabular text-slate-500 dark:text-slate-400">{sessions.length} saved</span>
            </span>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-500/50"
            >
              {mobileSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span>{mobileSidebarOpen ? "Close Menu" : "Topics & History"}</span>
            </button>
          </div>

          {/* Left Sidebar */}
          <aside
            className={`${mobileSidebarOpen ? "flex" : "hidden"} flex-col gap-5 lg:flex`}
            aria-label="Topics and chat history"
          >
            {/* Category Selector */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 transition-colors dark:border-slate-800 dark:bg-[#0B1120]">
              <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Health Focus</h2>
              <div className="mt-3 flex flex-col gap-1">
                {(["All", "Nutrition", "Fitness", "Sleep", "Wellness"] as HealthCategoryId[]).map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat);
                        setMobileSidebarOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? "bg-sky-50 text-sky-800 dark:bg-cyan-500/15 dark:text-cyan-300 dark:shadow-[inset_0_0_0_1px_rgba(6,182,212,0.3)]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 whitespace-nowrap">
                        <span
                          className={
                            isActive
                              ? "text-sky-600 dark:text-cyan-400 dark:drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                              : "text-slate-400 dark:text-slate-500"
                          }
                        >
                          {getCategoryIcon(cat)}
                        </span>
                        <span>{cat === "All" ? "All Health Topics" : cat}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Simple Chat History */}
            <div className="flex flex-1 flex-col rounded-xl border border-slate-200 bg-white p-4 transition-colors dark:border-slate-800 dark:bg-[#0B1120]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-slate-400 dark:text-teal-400" aria-hidden="true" />
                  <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Chat History</h2>
                </div>
                {sessions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllHistory}
                    className="text-xs font-medium text-slate-500 transition-colors hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {sessions.length === 0 ? (
                <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-[#111827]/70">
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Your recent health Q&A sessions will appear here automatically.
                  </p>
                </div>
              ) : (
                <ul className="mt-3 flex max-h-[340px] flex-col gap-1.5 overflow-y-auto pr-0.5">
                  {sessions.map((session) => {
                    const isSelected = session.id === activeSessionId;
                    return (
                      <li key={session.id}>
                        <div
                          onClick={() => handleSelectSession(session)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleSelectSession(session);
                            }
                          }}
                          className={`group flex cursor-pointer items-start justify-between gap-2 rounded-lg p-2.5 transition-all duration-150 ${
                            isSelected
                              ? "bg-emerald-50/80 text-slate-900 dark:bg-teal-500/15 dark:text-white dark:shadow-[inset_0_0_0_1px_rgba(20,184,166,0.35)]"
                              : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/70"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                              {session.title}
                            </p>
                            <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                              {session.category} · {session.messages.length} msgs · {session.updatedAt}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSession(session.id, e)}
                            className="mt-0.5 shrink-0 rounded p-1 text-slate-400 opacity-70 transition-colors hover:bg-white hover:text-rose-600 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-slate-900 dark:hover:text-rose-400"
                            aria-label={`Delete conversation ${session.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>

          {/* Primary Interactive Chatbot Viewport */}
          <div className="flex min-h-[600px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-[#0B1120] dark:shadow-[0_0_40px_-15px_rgba(6,182,212,0.18)]">
            {/* Chat Header & Workspace Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 dark:bg-[#0D1526]">
              <div>
                <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Smart Health Information Assistant
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Active Topic: {activeCategory === "All" ? "General Health & Wellness" : activeCategory} ·
                  Non-diagnostic guidance
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-all hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-500/50 dark:hover:text-cyan-300"
                  aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
                {currentMessages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleStartNewChat()}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Chat</span>
                  </button>
                )}
              </div>
            </div>

            {/* Chat Message Area */}
            <div className="flex-1 overflow-y-auto px-5 py-5 dark:bg-[#080D1A]">
              {currentMessages.length === 0 ? (
                <div className="mx-auto flex max-w-2xl flex-col items-center py-4 text-center">
                  <div className="mb-4 h-24 w-24 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-cyan-500/35 dark:bg-[#0F172A] dark:shadow-[0_0_28px_-6px_rgba(6,182,212,0.45)]">
                    {!imageLoadFailed ? (
                      <img
                        src={ILLUSTRATION_SRC}
                        alt="HealthBot AI botanical leaf, medical cross, and wellness heartbeat emblem"
                        referrerPolicy="no-referrer"
                        onError={() => setImageLoadFailed(true)}
                        className="h-full w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-sky-50 to-emerald-50 text-sky-600 dark:from-cyan-950 dark:to-emerald-950 dark:text-cyan-400">
                        <HeartPulse className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <h2 className="font-display text-xl font-semibold text-slate-900 text-balance dark:text-white">
                    Ask a general health, nutrition, fitness, or sleep question
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Get clear, beginner-friendly wellness explanations powered by Gemini AI. Try one of the topic
                    prompts below or type your own question.
                  </p>

                  {/* Starter Prompts Grid */}
                  <div className="mt-6 grid w-full grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
                    {starterPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={isSending}
                        onClick={() => void sendMessage(prompt)}
                        className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-all duration-150 hover:border-sky-300 hover:bg-sky-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-cyan-500/50 dark:hover:bg-[#152033] dark:hover:shadow-[0_0_18px_-6px_rgba(6,182,212,0.35)]"
                      >
                        <span className="text-sm leading-snug font-medium text-slate-800 group-hover:text-sky-900 dark:text-slate-200 dark:group-hover:text-cyan-200">
                          {prompt}
                        </span>
                        <ArrowRight
                          className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-600 dark:text-slate-500 dark:group-hover:text-cyan-400"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex max-w-3xl flex-col gap-5">
                  {currentMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`animate-message-in flex flex-col ${
                        msg.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      {msg.role === "user" ? (
                        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-sky-600 px-4 py-3 text-[15px] leading-relaxed text-white dark:bg-gradient-to-r dark:from-cyan-600 dark:to-teal-600 dark:shadow-[0_0_22px_-6px_rgba(6,182,212,0.45)]">
                          {msg.text}
                        </div>
                      ) : (
                        <div className="w-full max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50/60 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111827]">
                          {msg.emergencyDetected && (
                            <div className="mb-3 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 dark:border-rose-500/35 dark:bg-rose-950/40 dark:text-rose-200">
                              <AlertTriangle
                                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                                aria-hidden="true"
                              />
                              <div>
                                <span className="font-semibold">Urgent Safety Notice:</span> If this is a medical
                                emergency, call <span className="font-mono-tabular font-semibold">911</span> or local
                                emergency services right away.
                              </div>
                            </div>
                          )}

                          <FormattedMessage text={msg.text} />

                          <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            <span className="font-mono-tabular">HealthBot AI · {msg.timestamp}</span>
                            <button
                              type="button"
                              onClick={() => void handleCopyMessage(msg)}
                              className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-cyan-300"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                                  <span className="text-emerald-700 dark:text-emerald-300">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                      {msg.role === "user" && (
                        <span className="mt-1 font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500">
                          You · {msg.timestamp}
                        </span>
                      )}
                    </div>
                  ))}

                  {isAwaitingFirstChunk && (
                    <div className="animate-message-in flex items-start" role="status" aria-live="polite">
                      <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50/70 px-4 py-3.5 dark:border-cyan-500/30 dark:bg-[#111827] dark:shadow-[0_0_20px_-8px_rgba(6,182,212,0.45)]">
                        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-cyan-200">
                          <RefreshCw className="h-4 w-4 animate-spin text-sky-600 dark:text-cyan-400" aria-hidden="true" />
                          <span>HealthBot is thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {chatError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-500/35 dark:bg-rose-950/35 dark:text-rose-200">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <AlertTriangle
                            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                            aria-hidden="true"
                          />
                          <span>{chatError}</span>
                        </div>
                        {lastFailedPrompt && (
                          <button
                            type="button"
                            onClick={() => void sendMessage(lastFailedPrompt)}
                            className="shrink-0 whitespace-nowrap rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950"
                          >
                            Retry Question
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Chat Composer */}
            <form
              onSubmit={handleFormSubmit}
              className="border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1526]"
            >
              <div className="mx-auto flex max-w-3xl items-end gap-3">
                <label htmlFor="health-chat-input" className="sr-only">
                  Ask a health or wellness question
                </label>
                <textarea
                  id="health-chat-input"
                  ref={chatInputRef}
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Ask about ${
                    activeCategory === "All"
                      ? "nutrition, fitness, sleep, or general symptoms"
                      : activeCategory.toLowerCase()
                  }...`}
                  disabled={isSending}
                  className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-sky-600 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-[#0F172A] dark:focus:shadow-[0_0_16px_-6px_rgba(34,211,238,0.4)]"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isSending}
                  className="inline-flex h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 dark:bg-gradient-to-r dark:from-teal-500 dark:to-emerald-500 dark:text-slate-950 dark:shadow-[0_0_22px_-5px_rgba(16,185,129,0.55)] dark:hover:from-teal-400 dark:hover:to-emerald-400 dark:disabled:from-slate-800 dark:disabled:to-slate-800 dark:disabled:text-slate-500 dark:disabled:shadow-none"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{isSending ? "Thinking..." : "Send"}</span>
                </button>
              </div>
              <p className="mx-auto mt-2 max-w-3xl text-[11px] text-slate-500 dark:text-slate-400">
                Press Enter to send · Shift + Enter for a new line · Always verify personal medical questions with a
                doctor.
              </p>
            </form>
          </div>
        </section>

        {/* Daily Health Tips Section */}
        <section id="daily-tips" className="mt-10 scroll-mt-20">
          <div className="rounded-xl border border-slate-200 bg-white p-6 transition-colors dark:border-slate-800 dark:bg-[#0B1120]">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 md:flex-row md:items-center dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Daily Wellness Habit · {displayedTip.category}
                  {displayedTip.source === "ai" ? " · Generated by Gemini AI" : ""}
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-white">
                  {displayedTip.title}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCycleCuratedTip}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Next Tip</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleGenerateAiTip()}
                  disabled={isLoadingTip}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white transition-all duration-200 hover:bg-sky-700 disabled:opacity-60 dark:bg-cyan-500 dark:font-semibold dark:text-slate-950 dark:shadow-[0_0_18px_-4px_rgba(6,182,212,0.5)] dark:hover:bg-cyan-400"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isLoadingTip ? "Generating..." : "AI Fresh Tip"}</span>
                </button>
              </div>
            </div>

            {tipError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-500/35 dark:bg-rose-950/35 dark:text-rose-200">
                {tipError}
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Why It Matters</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                  {displayedTip.tip}
                </p>
              </div>
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/25">
                <div>
                  <h3 className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    Today&apos;s Action Step
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {displayedTip.actionStep}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSending}
                  onClick={() =>
                    handleAskQuickPrompt(
                      `Can you explain more about "${displayedTip.title}" and how to build it into my routine?`,
                      displayedTip.category
                    )
                  }
                  className="inline-flex items-center gap-1.5 self-start whitespace-nowrap text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline disabled:opacity-60 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                  <span>Ask HealthBot AI about this tip</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Health Categories Grid */}
        <section id="categories" className="mt-10 scroll-mt-20">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                Health Categories
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Choose a core wellness pillar to explore topics or start a focused conversation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {HEALTH_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <article
                  key={category.id}
                  className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-all duration-200 dark:bg-[#0B1120] ${
                    isSelected
                      ? "border-sky-400 dark:border-cyan-500/60 dark:shadow-[0_0_24px_-8px_rgba(6,182,212,0.35)]"
                      : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700 dark:bg-cyan-500/15 dark:text-cyan-400 dark:shadow-[0_0_16px_-4px_rgba(6,182,212,0.45)]">
                        {getCategoryIcon(category.id, "h-5 w-5")}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartNewChat(category.id)}
                        className="text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400"
                      >
                        Focus Topic
                      </button>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {category.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {category.summary}
                    </p>

                    <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Quick Questions</p>
                      <div className="mt-2 flex flex-col gap-1.5">
                        {category.sampleQuestions.map((question) => (
                          <button
                            key={question}
                            type="button"
                            disabled={isSending}
                            onClick={() => handleAskQuickPrompt(question, category.id)}
                            className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-all duration-150 hover:border-sky-300 hover:bg-sky-50/50 hover:text-sky-900 disabled:opacity-60 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-cyan-500/45 dark:hover:bg-[#152033] dark:hover:text-cyan-200"
                          >
                            <span className="leading-snug">{question}</span>
                            <ArrowRight
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500"
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* General Symptom Information Guide (Non-Diagnostic) */}
        <section id="symptoms" className="mt-10 scroll-mt-20">
          <div className="rounded-xl border border-slate-200 bg-white p-6 transition-colors dark:border-slate-800 dark:bg-[#0B1120]">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-center dark:border-slate-800">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 dark:shadow-[0_0_16px_-4px_rgba(16,185,129,0.45)]">
                  <Stethoscope className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    General Symptom Information Guide
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    Educational overview of everyday symptoms, supportive self-care, and warning signs—never a
                    diagnosis.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSending}
                onClick={() => handleAskQuickPrompt(selectedSymptom.aiPrompt, "Wellness")}
                className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-emerald-700 disabled:opacity-60 md:self-auto dark:bg-gradient-to-r dark:from-teal-500 dark:to-emerald-500 dark:text-slate-950 dark:shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)] dark:hover:from-teal-400 dark:hover:to-emerald-400"
              >
                <span>Ask AI About {selectedSymptom.name}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
              {/* Symptom Selector List */}
              <div className="flex flex-col gap-1.5" role="tablist" aria-label="Common symptom topics">
                {SYMPTOM_TOPICS.map((topic) => {
                  const isActive = topic.id === selectedSymptom.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedSymptomId(topic.id)}
                      className={`rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? "bg-sky-50 text-sky-800 dark:bg-cyan-500/15 dark:text-cyan-300 dark:shadow-[inset_0_0_0_1px_rgba(6,182,212,0.3)]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                      }`}
                    >
                      {topic.name}
                    </button>
                  );
                })}
              </div>

              {/* Selected Symptom Educational Sheet */}
              <div className="border-t border-slate-200 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6 dark:border-slate-800">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {selectedSymptom.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedSymptom.overview}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Common Everyday Factors
                    </h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-300">
                      {selectedSymptom.commonFactors.map((item) => (
                        <li key={item} className="leading-snug">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Supportive Self-Care
                    </h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-300">
                      {selectedSymptom.selfCareSteps.map((item) => (
                        <li key={item} className="leading-snug">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                      When to Seek Medical Care
                    </h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-300">
                      {selectedSymptom.seekCareWhen.map((item) => (
                        <li key={item} className="leading-snug">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Medical Safety Warnings & Emergency Guidance Section */}
        <section id="safety" className="mt-10 scroll-mt-20">
          <div className="rounded-xl border border-rose-200 bg-white p-6 transition-colors dark:border-rose-500/30 dark:bg-[#0B1120]">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400 dark:shadow-[0_0_14px_-3px_rgba(244,63,94,0.4)]">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    Medical Safety & Emergency Guidance
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    Know when to skip online health tools and seek immediate professional emergency care.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-rose-700 sm:self-auto dark:shadow-[0_0_18px_-4px_rgba(244,63,94,0.5)] dark:hover:bg-rose-500"
              >
                <span>View Emergency Numbers</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {EMERGENCY_WARNING_SIGNS.map((sign) => (
                <div
                  key={sign.title}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{sign.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{sign.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-[#080D1A]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-400">
          <p>HealthBot AI – Smart Health Information Assistant · General wellness education only, not medical advice.</p>
          <button
            type="button"
            onClick={() => setEmergencyModalOpen(true)}
            className="font-medium text-rose-700 hover:underline dark:text-rose-400"
          >
            Emergency Care & Disclaimer
          </button>
        </div>
      </footer>

      <EmergencyModal isOpen={emergencyModalOpen} onClose={() => setEmergencyModalOpen(false)} />
    </div>
  );
}

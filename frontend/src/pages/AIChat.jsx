
import { useState, useEffect, useRef } from "react";
import api from "../services/api";
import {
  ArrowLeft,
  Bot,
  Send,
  User,
  Trash2,
  Sparkles,
  HeartPulse,
  ShieldCheck,
  LoaderCircle,
  MessageCircle,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

const suggestions = [
  "What can I do for sinus and headache?",
  "How can I improve my sleep?",
  "What are common symptoms of dehydration?",
  "When should I consult a doctor?",
];

const AIChat = ({ onBack }) => {
  const [symptoms, setSymptoms] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get("/ai/history");

        const historyMessages = res.data.history.map((msg) => ({
          role: msg.role === "USER" ? "user" : "ai",
          text: msg.content,
        }));

        setMessages(historyMessages);
      } catch (error) {
        console.error("Failed to load chat history:", error);
      }
    };

    fetchHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();

    if (!symptoms.trim() || loading) return;

    const userMessage = symptoms.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage },
    ]);

    setSymptoms("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", {
        question: userMessage,
      });

      setMessages((prev) => [
        ...prev,
        { role: "ai", text: res.data.answer },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            error.response?.data?.message ||
            "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = async () => {
    if (messages.length === 0) return;

    const confirmClear = window.confirm(
      "Are you sure you want to clear your chat history?"
    );

    if (!confirmClear) return;

    try {
      await api.delete("/ai/history");
      setMessages([]);
    } catch (error) {
      console.error("Failed to clear chat history:", error);
      alert("Failed to clear chat history. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8fc] text-slate-800 transition-colors duration-300 dark:bg-[#080f1c] dark:text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        {/* Top Navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium transition hover:border-teal-400 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <ShieldCheck size={16} className="text-teal-600" />
            AI Health Guidance
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Left Sidebar */}
          <aside className="space-y-5">
            <div className="rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-500 p-6 text-white shadow-lg shadow-teal-900/10">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <HeartPulse size={30} />
              </div>

              <h2 className="text-xl font-bold">
                Smart Health Assistant
              </h2>

              <p className="mt-3 text-sm leading-6 text-teal-50">
                Ask health-related questions and get helpful AI-powered
                guidance with our smart healthcare assistant.
              </p>

              <div className="mt-6 flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs">
                <Sparkles size={15} />
                Powered by AI & Healthcare Knowledge
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-4 flex items-center gap-2 font-semibold">
                <MessageCircle size={17} className="text-teal-600" />
                Suggested Questions
              </h3>

              <div className="space-y-3">
                {suggestions.map((question) => (
                  <button
                    key={question}
                    onClick={() => {
                      setSymptoms(question);
                      textareaRef.current?.focus();
                    }}
                    className="w-full rounded-xl border border-slate-100 px-3 py-3 text-left text-sm leading-5 text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <p className="text-xs leading-5 text-amber-800 dark:text-amber-300">
                <strong>Medical Disclaimer:</strong> AI guidance is for
                informational purposes only and is not a substitute for
                professional medical advice.
              </p>
            </div>
          </aside>

          {/* Chat Area */}
          <section className="flex min-h-[650px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:min-h-[780px]">
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-400">
                  <Bot size={25} />

                  <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
                </div>

                <div>
                  <h1 className="font-bold">AI Health Assistant</h1>
                  <p className="mt-1 text-xs text-emerald-600">
                    <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Ready to assist
                  </p>
                </div>
              </div>

              <button
                onClick={handleNewChat}
                disabled={loading || messages.length === 0}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500 transition hover:border-red-300 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm dark:border-slate-700"
              >
                <Trash2 size={15} />
                <span className="hidden sm:inline">New Chat</span>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
              {messages.length === 0 && (
                <div className="flex min-h-[430px] flex-col items-center justify-center text-center">
                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400">
                    <Bot size={42} />
                  </div>

                  <h2 className="text-2xl font-bold">
                    How can I help you today?
                  </h2>

                  <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
                    Ask about symptoms, health concerns, wellness or
                    medical information. I am here to help you understand.
                  </p>

                  <div className="mt-6 flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs text-slate-500 dark:bg-slate-800">
                    <Sparkles size={14} className="text-teal-600" />
                    Smart AI Healthcare Assistant
                  </div>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-3 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {message.role === "ai" && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-400">
                      <Bot size={19} />
                    </div>
                  )}

                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-4 text-sm leading-6 sm:max-w-[80%] ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-teal-600 text-white shadow-sm"
                        : "rounded-tl-sm border border-slate-100 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
                    }`}
                  >
                    {message.role === "ai" ? (
                      <ReactMarkdown
                        components={{
                          h1: ({ children }) => (
                            <h1 className="mb-3 text-lg font-bold text-teal-700 dark:text-teal-400">
                              {children}
                            </h1>
                          ),
                          h2: ({ children }) => (
                            <h2 className="mb-2 mt-4 text-base font-bold text-teal-700 dark:text-teal-400">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="mb-2 mt-3 font-semibold">
                              {children}
                            </h3>
                          ),
                          p: ({ children }) => (
                            <p className="mb-3 last:mb-0">{children}</p>
                          ),
                          ul: ({ children }) => (
                            <ul className="mb-3 list-disc space-y-2 pl-5">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="mb-3 list-decimal space-y-2 pl-5">
                              {children}
                            </ol>
                          ),
                          li: ({ children }) => (
                            <li className="pl-1">{children}</li>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-semibold text-teal-700 dark:text-teal-400">
                              {children}
                            </strong>
                          ),
                        }}
                      >
                        {message.text}
                      </ReactMarkdown>
                    ) : (
                      message.text
                    )}
                  </div>

                  {message.role === "user" && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                      <User size={19} />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-400">
                    <Bot size={19} />
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:bg-slate-800">
                    <LoaderCircle size={16} className="animate-spin text-teal-600" />
                    AI is preparing your response...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSend}
              className="border-t border-slate-100 p-4 sm:p-5 dark:border-slate-800"
            >
              <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2 transition focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-800/60">
                <textarea
                  ref={textareaRef}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(e);
                    }
                  }}
                  placeholder="Ask a health question or describe your symptoms..."
                  rows={2}
                  maxLength={3000}
                  required
                  className="max-h-36 min-h-[52px] flex-1 resize-none bg-transparent px-3 py-3 text-sm outline-none placeholder:text-slate-400 dark:text-white"
                />

                <button
                  type="submit"
                  disabled={loading || !symptoms.trim()}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Send message"
                >
                  <Send size={19} />
                </button>
              </div>

              <p className="mt-3 text-center text-[11px] text-slate-400">
                AI responses may not always be accurate. For emergencies,
                contact your local emergency service or seek immediate medical care.
              </p>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AIChat;

import { useState,useEffect } from "react";
import api from "../services/api";
import { ArrowLeft, Bot, Send, User, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";


const AIChat = ({ onBack }) => {
  const [symptoms, setSymptoms] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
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
  const handleSend = async (e) => {
    e.preventDefault();

    if (!symptoms.trim()) return;

    const userMessage = symptoms;
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setSymptoms("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", {
        question: userMessage,
      });

      setMessages((prev) => [...prev, { role: "ai", text: res.data.answer }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: error.response?.data?.message || "AI request failed",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 dark:bg-gray-950">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 rounded-xl bg-slate-200 px-4 py-2 dark:bg-gray-800 dark:text-white"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b p-5 dark:border-gray-800">
  <div className="flex items-center gap-3">
    <div className="rounded-xl bg-teal-100 p-3 text-teal-700 dark:bg-teal-900">
      <Bot size={24} />
    </div>

    <div>
      <h1 className="text-xl font-bold dark:text-white">
        AI Health Assistant
      </h1>
      <p className="text-sm text-slate-500">
        Ask health questions and get AI-powered guidance
      </p>
    </div>
  </div>

  <button
    onClick={async () => {
    try {
      await api.delete("/ai/history");
      setMessages([]);
    } catch (error) {
      console.error("Failed to clear chat history:", error);
    }
  }}
    className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm text-slate-600 transition hover:border-red-400 hover:text-red-500 dark:border-gray-700 dark:text-gray-300"
  >
    <Trash2 size={16} />
    New Chat
  </button>
</div>

        <div className="min-h-[350px] space-y-4 p-5">
          {messages.length === 0 && (
            <div className="py-12 text-center">
              <Bot size={40} className="mx-auto mb-4 text-teal-600" />

              <h2 className="mb-2 text-lg font-semibold dark:text-white">
                Hi! How can I help you?
              </h2>

              <p className="mb-6 text-sm text-slate-400">
                Ask me about symptoms, health concerns, or general wellness.
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                {[
                  "What can I do for sinus and headache?",
                  "How can I improve my sleep?",
                  "What are common symptoms of dehydration?",
                  "When should I consult a doctor?",
                ].map((question) => (
                  <button
                    key={question}
                    onClick={() => setSymptoms(question)}
                    className="rounded-xl border px-4 py-3 text-sm text-slate-600 transition hover:border-teal-500 hover:bg-teal-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "ai" && (
                <Bot className="mt-1 shrink-0 text-teal-600" size={20} />
              )}

              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl p-4 text-sm ${
                  message.role === "user"
                    ? "bg-teal-600 text-white"
                    : "bg-slate-100 text-slate-700 dark:bg-gray-800 dark:text-gray-200"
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
                        <h3 className="mb-2 mt-3 font-semibold">{children}</h3>
                      ),
                      p: ({ children }) => (
                        <p className="mb-3 leading-7">{children}</p>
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
                <User className="mt-1 shrink-0 text-teal-600" size={20} />
              )}
            </div>
          ))}

          {loading && (
            <p className="text-sm text-teal-600">
              AI is preparing your response...
            </p>
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="flex gap-3 border-t p-5 dark:border-gray-800"
        >
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Describe your symptoms..."
            rows={2}
            maxLength={3000}
            required
            className="flex-1 resize-none rounded-xl border p-3 outline-none focus:border-teal-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />

          <button
            type="submit"
            disabled={loading || !symptoms.trim()}
            className="rounded-xl bg-teal-600 px-5 text-white hover:bg-teal-700 disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIChat;

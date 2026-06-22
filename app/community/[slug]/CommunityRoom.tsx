"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCommunitySocket, type LiveQuestion, type LiveAnswer } from "@/hooks/useCommunitySocket";
import QuestionThread from "./QuestionThread";

interface Community {
  id: string;
  slug: string;
  subject: string;
  description: string;
  icon: string;
}

type Question = LiveQuestion & { answers?: LiveAnswer[] };

interface Props {
  community: Community;
  initialQuestions: Question[];
  initialTotal: number;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function CommunityRoom({ community, initialQuestions, initialTotal }: Props) {
  const { data: session } = useSession();
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [total, setTotal] = useState(initialTotal);
  const [onlineCount, setOnlineCount] = useState(1);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [showAskForm, setShowAskForm] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [newBadge, setNewBadge] = useState<string | null>(null); // id of newly arrived question

  // Ask form state
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [guestName, setGuestName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleNewQuestion = useCallback((q: LiveQuestion) => {
    setQuestions((prev) => [q, ...prev]);
    setTotal((t) => t + 1);
    setNewBadge(q.id);
    setTimeout(() => setNewBadge(null), 4000);
  }, []);

  const handleNewAnswer = useCallback((questionId: string, answer: LiveAnswer) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? { ...q, _count: { answers: q._count.answers + 1 }, answers: [...(q.answers || []), answer] }
          : q
      )
    );
    if (activeQuestion?.id === questionId) {
      setActiveQuestion((prev) =>
        prev ? { ...prev, _count: { answers: prev._count.answers + 1 }, answers: [...(prev.answers || []), answer] } : prev
      );
    }
  }, [activeQuestion]);

  const handleTyping = useCallback((authorName: string) => {
    setTypingUser(authorName);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setTypingUser(null), 2500);
  }, []);

  const { emitQuestion, emitAnswer, emitTyping } = useCommunitySocket({
    roomId: `community:${community.slug}`,
    onNewQuestion: handleNewQuestion,
    onNewAnswer: handleNewAnswer,
    onUsersCount: setOnlineCount,
    onUserTyping: handleTyping,
  });

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSubmitting(true);
    setError("");

    const authorName = session?.user?.name || guestName || "Anonymous";
    try {
      const res = await fetch(`/api/community/${community.slug}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, authorName }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }

      const newQ: Question = { ...data.question, answers: [] };
      // Optimistic update + broadcast
      setQuestions((prev) => [newQ, ...prev]);
      setTotal((t) => t + 1);
      emitQuestion(newQ);

      setTitle("");
      setBody("");
      setGuestName("");
      setShowAskForm(false);
    } catch {
      setError("Failed to post question");
    } finally {
      setSubmitting(false);
    }
  }

  function handleAnswerPosted(questionId: string, answer: LiveAnswer) {
    handleNewAnswer(questionId, answer);
    emitAnswer(questionId, answer);
  }

  // Typing indicator when user types in ask form
  function handleBodyChange(val: string) {
    setBody(val);
    const name = session?.user?.name || guestName || "Someone";
    emitTyping(name);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-700 to-blue-600 rounded-3xl p-6 text-white mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{community.icon}</span>
              <h1 className="text-2xl font-bold">{community.subject}</h1>
            </div>
            <p className="text-blue-200 text-sm leading-relaxed max-w-xl">{community.description}</p>
          </div>
          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-sm font-medium">{onlineCount} online</span>
            </div>
            <span className="text-xs text-blue-200">{total} questions</span>
          </div>
        </div>
        <div className="mt-4">
          <button
            onClick={() => setShowAskForm((v) => !v)}
            className="bg-white text-indigo-700 font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors"
          >
            {showAskForm ? "✕ Cancel" : "✏️ Ask a question"}
          </button>
        </div>
      </div>

      {/* Ask form */}
      {showAskForm && (
        <div className="bg-white rounded-2xl border border-indigo-200 p-6 mb-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Ask the community</h2>
          {error && <div className="bg-red-50 text-red-700 text-sm px-4 py-2.5 rounded-xl mb-4 border border-red-200">{error}</div>}
          <form onSubmit={handleAsk} className="space-y-4">
            {!session && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Your name (optional)</label>
                <input
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Anonymous"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Question title <span className="text-red-400">*</span></label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Which NIT is best for CSE placements?"
                maxLength={200}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <p className="text-xs text-gray-400 mt-1">{title.length}/200</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Details <span className="text-red-400">*</span></label>
              <textarea
                required
                rows={4}
                value={body}
                onChange={(e) => handleBodyChange(e.target.value)}
                placeholder="Add context, your background, what you've already considered..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
              >
                {submitting ? "Posting..." : "Post question"}
              </button>
              <button
                type="button"
                onClick={() => setShowAskForm(false)}
                className="text-sm font-medium text-gray-500 px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Typing indicator */}
      {typingUser && (
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-3 px-1">
          <span className="flex gap-0.5">
            {[0,1,2].map(i => (
              <span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </span>
          <span>{typingUser} is typing...</span>
        </div>
      )}

      {/* Question list or thread view */}
      {activeQuestion ? (
        <QuestionThread
          question={activeQuestion}
          communitySlug={community.slug}
          onBack={() => setActiveQuestion(null)}
          onAnswerPosted={handleAnswerPosted}
        />
      ) : (
        <div className="space-y-3">
          {questions.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
              <p className="text-4xl mb-3">💬</p>
              <p className="font-semibold text-gray-700">No questions yet</p>
              <p className="text-sm text-gray-500 mt-1">Be the first to ask something!</p>
            </div>
          )}
          {questions.map((q) => (
            <button
              key={q.id}
              onClick={() => setActiveQuestion(q)}
              className={`w-full text-left bg-white rounded-2xl border transition-all p-5 hover:border-indigo-300 hover:shadow-sm ${
                newBadge === q.id ? "border-indigo-400 shadow-md ring-2 ring-indigo-100" : "border-gray-200"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {newBadge === q.id && (
                      <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full animate-pulse">New</span>
                    )}
                    <h3 className="font-semibold text-gray-900 text-sm leading-snug">{q.title}</h3>
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-2 mt-0.5">{q.body}</p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                    <span className="font-medium text-gray-600">{q.authorName}</span>
                    <span>·</span>
                    <span>{timeAgo(q.createdAt)}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                      {q._count.answers} {q._count.answers === 1 ? "answer" : "answers"}
                    </span>
                  </div>
                </div>
                <svg className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Back to communities */}
      <div className="mt-6">
        <Link href="/community" className="text-sm text-gray-500 hover:text-indigo-700 transition-colors">← All communities</Link>
      </div>
    </div>
  );
}

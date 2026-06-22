"use client";
import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import type { LiveAnswer, LiveQuestion } from "@/hooks/useCommunitySocket";

type Question = LiveQuestion & { answers?: LiveAnswer[] };

interface Props {
  question: Question;
  communitySlug: string;
  onBack: () => void;
  onAnswerPosted: (questionId: string, answer: LiveAnswer) => void;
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

export default function QuestionThread({ question, communitySlug, onBack, onAnswerPosted }: Props) {
  const { data: session } = useSession();
  const [answers, setAnswers] = useState<LiveAnswer[]>(question.answers || []);
  const [body, setBody] = useState("");
  const [guestName, setGuestName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!question.answers);
  const bottomRef = useRef<HTMLDivElement>(null);

  // If answers weren't preloaded, fetch them
  useEffect(() => {
    if (question.answers) { setLoading(false); return; }
    fetch(`/api/community/${communitySlug}/questions/${question.id}/answers`)
      .then((r) => r.json())
      .then((d) => setAnswers(d.question?.answers || []))
      .finally(() => setLoading(false));
  }, [question.id, question.answers, communitySlug]);

  // Sync live answers arriving from socket through parent
  useEffect(() => {
    setAnswers(question.answers || []);
  }, [question.answers]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setError("");

    const authorName = session?.user?.name || guestName || "Anonymous";
    try {
      const res = await fetch(`/api/community/${communitySlug}/questions/${question.id}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, authorName }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }

      const newAnswer: LiveAnswer = data.answer;
      setAnswers((prev) => [...prev, newAnswer]);
      onAnswerPosted(question.id, newAnswer);
      setBody("");
      setGuestName("");
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch {
      setError("Failed to post answer");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Back */}
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-700 transition-colors group">
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back to questions
      </button>

      {/* Question */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 leading-snug mb-3">{question.title}</h2>
        <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{question.body}</p>
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
          <span className="font-medium text-gray-600">{question.authorName}</span>
          <span>·</span>
          <span>{timeAgo(question.createdAt)}</span>
          <span>·</span>
          <span>{answers.length} {answers.length === 1 ? "answer" : "answers"}</span>
        </div>
      </div>

      {/* Answers */}
      <div className="space-y-3">
        {loading ? (
          <div className="animate-pulse space-y-3">
            {[1,2].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}
          </div>
        ) : answers.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-300">
            <p className="text-3xl mb-2">💬</p>
            <p className="text-sm text-gray-500">No answers yet — be the first to help!</p>
          </div>
        ) : (
          answers.map((a, i) => (
            <div key={a.id} className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700 flex-shrink-0">
                  {a.authorName[0].toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-gray-800">{a.authorName}</span>
                <span className="text-xs text-gray-400">·</span>
                <span className="text-xs text-gray-400">{timeAgo(a.createdAt)}</span>
                {i === 0 && answers.length > 1 && (
                  <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full ml-auto">First answer</span>
                )}
              </div>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{a.body}</p>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Answer form */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Write an answer</h3>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!session && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Your name (optional)</label>
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Anonymous"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          )}
          <div>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share your knowledge, experience, or perspective..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting || !body.trim()}
            className="bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
          >
            {submitting ? "Posting..." : "Post answer"}
          </button>
        </form>
      </div>
    </div>
  );
}

import { getCommunities } from "@/services/community.service";
import Link from "next/link";

export default async function CommunitiesPage() {
  const communities = await getCommunities();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Communities</h1>
        <p className="text-gray-500 mt-2">Real-time discussion rooms for every stream — ask questions, share experiences, help others.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {communities.map((c: typeof communities[number]) => (
          <Link
            key={c.id}
            href={`/community/${c.slug}`}
            className="group bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all p-5 flex items-start gap-4"
          >
            <span className="text-3xl flex-shrink-0">{c.icon}</span>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors">{c.subject}</h2>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{c.description}</p>
              <div className="flex items-center gap-3 mt-3">
                <span className="text-xs text-indigo-600 font-medium bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
                  {(c as typeof c & { _count: { questions: number } })._count.questions} questions
                </span>
                <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                  Live
                </span>
              </div>
            </div>
            <svg className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 transition-colors flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}

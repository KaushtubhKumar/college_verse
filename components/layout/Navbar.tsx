"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCompareStore } from "@/stores/compare.store";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const { colleges: compareList } = useCompareStore();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🎓</span>
            <span className="font-bold text-xl text-indigo-700 tracking-tight">CollegeFinder</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-gray-600 hover:text-indigo-700 transition-colors">Colleges</Link>
            <Link href="/community" className="text-sm font-medium text-gray-600 hover:text-indigo-700 transition-colors">Community</Link>
            <Link href="/compare" className="relative text-sm font-medium text-gray-600 hover:text-indigo-700 transition-colors">
              Compare
              {compareList.length > 0 && (
                <span className="absolute -top-2 -right-4 bg-indigo-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{compareList.length}</span>
              )}
            </Link>
            {session ? (
              <>
                <Link href="/saved" className="text-sm font-medium text-gray-600 hover:text-indigo-700 transition-colors">Saved</Link>
                <button onClick={() => signOut()} className="text-sm font-medium text-gray-500 hover:text-red-600 transition-colors">Sign out</button>
                <span className="text-sm text-gray-400">{session.user.name || session.user.email}</span>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-indigo-700 transition-colors">Login</Link>
                <Link href="/signup" className="text-sm font-medium bg-indigo-700 text-white px-4 py-2 rounded-lg hover:bg-indigo-800 transition-colors">Sign up</Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2 rounded-lg text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-3 border-t border-gray-100 pt-3">
            <Link href="/" className="text-sm font-medium text-gray-700 py-1">Colleges</Link>
            <Link href="/community" className="text-sm font-medium text-gray-700 py-1">Community</Link>
            <Link href="/compare" className="text-sm font-medium text-gray-700 py-1">Compare {compareList.length > 0 && `(${compareList.length})`}</Link>
            {session ? (
              <>
                <Link href="/saved" className="text-sm font-medium text-gray-700 py-1">Saved</Link>
                <button onClick={() => signOut()} className="text-sm font-medium text-left text-red-600 py-1">Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-gray-700 py-1">Login</Link>
                <Link href="/signup" className="text-sm font-medium text-indigo-700 py-1">Sign up</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

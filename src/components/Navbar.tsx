'use client';

import Link from 'next/link';
import { useAuthStore } from '../store/authStore';
import { BookOpen, LogOut, PenSquare, User, LogIn, UserPlus } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[rgba(255,255,255,0.06)] bg-[rgba(5,5,8,0.7)] backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo Brand */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-lg shadow-indigo-500/30">
                <BookOpen size={18} />
              </span>
              <span className="accent-text-gradient bg-gradient-to-r font-extrabold tracking-wide">
                InkFlow
              </span>
            </Link>
          </div>

          {/* Navigation Action Links */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link
                  href="/write"
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:bg-indigo-500 hover:shadow-indigo-500/40"
                >
                  <PenSquare size={16} />
                  <span className="hidden sm:inline">Write Post</span>
                </Link>
                
                {/* Profile Display / Info */}
                <div className="flex items-center gap-3 pl-2 border-l border-[rgba(255,255,255,0.1)]">
                  <div className="hidden flex-col text-right md:flex">
                    <span className="text-xs font-semibold text-slate-300">
                      @{user?.username}
                    </span>
                    <span className="text-[10px] text-indigo-400 capitalize">
                      {user?.role}
                    </span>
                  </div>
                  
                  {/* User Profile Emblem */}
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-indigo-400 border border-slate-700">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="avatar" className="h-full w-full rounded-full object-cover" />
                    ) : (
                      <User size={16} />
                    )}
                  </div>

                  <button
                    onClick={logout}
                    title="Logout"
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-900 hover:text-rose-400"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
                >
                  <LogIn size={15} />
                  <span>Login</span>
                </Link>
                <Link
                  href="/register"
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600/10 border border-indigo-500/20 px-3.5 py-2 text-sm font-semibold text-indigo-400 transition-all hover:bg-indigo-600 hover:text-white"
                >
                  <UserPlus size={15} />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

'use client';

import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';

export default function AuthLinks() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="flex items-center space-x-4">
        <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
      </div>
    );
  }

  if (session) {
    return (
      <div className="flex items-center space-x-4">
        <span className="text-sm text-gray-600">
          Welcome, {session.user?.name || session.user?.email}
        </span>
        {session.user?.role === 'SELLER' && (
          <Link
            href="/seller"
            className="text-sm text-indigo-600 hover:text-indigo-500"
          >
            Seller Dashboard
          </Link>
        )}
        <button
          onClick={() => signOut()}
          className="text-sm text-gray-600 hover:text-gray-800"
        >
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-4">
      <Link
        href="/auth/signin"
        className="text-sm text-gray-600 hover:text-gray-800"
      >
        Sign In
      </Link>
      <Link
        href="/auth/signup"
        className="text-sm bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700"
      >
        Sign Up
      </Link>
    </div>
  );
}

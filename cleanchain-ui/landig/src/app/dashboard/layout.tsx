'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LogOut, Home, Compass } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role, user_name, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!role) {
      router.push('/login');
    }
  }, [role, router]);

  if (!role) return null; // Prevent hydration flash

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Top Navbar mimicking Streamlit render_top_navbar */}
      <nav className="h-16 border-b border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-8">
          <Link href={`/dashboard/${role}`} className="flex items-center gap-3">
            <Image src="/cleanchain_logo_v2.png" alt="Logo" width={32} height={32} />
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent">
              CleanChain
            </h1>
          </Link>
          <span className="text-sm text-gray-400 border-l border-gray-600 pl-4">
            Welcome, <strong className="text-white">{user_name}</strong>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/ai-assistant')}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600/20 text-emerald-400 rounded-lg hover:bg-emerald-600/30 transition-colors text-sm font-medium border border-emerald-500/20"
          >
            🤖 CleanChain AI
          </button>
          <button
            onClick={() => router.push(`/dashboard/${role}`)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Home"
          >
            <Home size={20} />
          </button>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto w-full p-6">
        {children}
      </main>
    </div>
  );
}

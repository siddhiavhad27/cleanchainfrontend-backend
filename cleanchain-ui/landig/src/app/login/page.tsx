'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/services/api';
import { Leaf, Building2, ShieldAlert, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type PortalType = 'NGO' | 'Corporate' | 'Admin';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const [portal, setPortal] = useState<PortalType>('NGO');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [regNo, setRegNo] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (portal === 'Admin') {
        if (password === 'admin123') {
          setAuth('admin', 'admin-id', 'Administrator');
          router.push('/dashboard/admin');
        } else {
          setError('Access Denied: Invalid Security Key');
        }
        setLoading(false);
        return;
      }

      const role = portal.toLowerCase() as 'ngo' | 'corporate';

      if (isLogin) {
        const res = await api.post('/users/login', { email, password, role });
        if (res.status === 200 && res.data) {
          setAuth(res.data.role, res.data._id, res.data.name);
          router.push(`/dashboard/${res.data.role}`);
        }
      } else {
        const payload = {
          name,
          email,
          password,
          role,
          verified: role === 'corporate', // Corporates are auto-verified in orig code
          ...(role === 'ngo' && { registration_number: regNo }),
        };
        const res = await api.post('/users/register', payload);
        if (res.status === 200) {
          if (role === 'ngo') {
            setSuccess('Registration submitted for admin verification. You can login once approved.');
          } else {
            setSuccess('Corporate account created successfully! You can now log in.');
          }
          setIsLogin(true); // Switch to login view
          setPassword('');
        }
      }
    } catch (err: any) {
      if (err.response?.status === 403) {
        setError('Account pending admin verification');
      } else {
        const detail = err.response?.data?.detail;
        if (typeof detail === 'string') {
          setError(detail);
        } else if (Array.isArray(detail)) {
          setError(detail.map((d: any) => d.msg).join(', '));
        } else {
          setError('Invalid credentials or connection error');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-950 to-black flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-green-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative z-10"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">CleanChain</h1>
          <p className="text-emerald-400/80 text-sm">Verifiably Green Impact</p>
        </div>

        {/* Portal Selection */}
        <div className="flex bg-black/40 rounded-lg p-1 mb-6 border border-white/5">
          {(['NGO', 'Corporate', 'Admin'] as PortalType[]).map((type) => (
            <button
              key={type}
              onClick={() => { setPortal(type); setError(''); setSuccess(''); }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 flex items-center justify-center gap-2
                ${portal === type 
                  ? 'bg-emerald-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              {type === 'NGO' && <Leaf size={16} />}
              {type === 'Corporate' && <Building2 size={16} />}
              {type === 'Admin' && <ShieldAlert size={16} />}
              {type}
            </button>
          ))}
        </div>

        {/* Toggle Login/Signup (Hidden for Admin) */}
        {portal !== 'Admin' && (
          <div className="flex gap-4 mb-6 relative">
            <button 
              className={`text-sm font-semibold pb-2 border-b-2 transition-colors ${isLogin ? 'border-emerald-500 text-white' : 'border-transparent text-gray-400'}`}
              onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
            >
              Login
            </button>
            <button 
              className={`text-sm font-semibold pb-2 border-b-2 transition-colors ${!isLogin ? 'border-emerald-500 text-white' : 'border-transparent text-gray-400'}`}
              onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
            >
              Sign Up
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-4 p-3 bg-red-500/10 border border-red-500/50 text-red-400 rounded-lg text-sm">
              {error}
            </motion.div>
          )}
          {success && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 rounded-lg text-sm">
              {success}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleAuth} className="space-y-4">
          {portal === 'Admin' ? (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Security Key</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          ) : (
            <>
              {!isLogin && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">{portal === 'NGO' ? 'NGO Name' : 'Company Name'}</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                  {portal === 'NGO' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">Registration Number</label>
                      <input
                        type="text"
                        required
                        value={regNo}
                        onChange={(e) => setRegNo(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  )}
                </motion.div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">{portal === 'Corporate' ? 'Work Email' : 'Email'}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder={portal === 'NGO' ? 'ngo@cleanchain.ai' : 'corp@company.com'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 mt-6 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : (
              portal === 'Admin' ? 'Unlock Admin' : (isLogin ? 'Enter Dashboard' : 'Create Account')
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

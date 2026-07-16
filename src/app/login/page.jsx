"use client";

import { useState, useContext } from 'react';
import { Mail, Lock, User, HeartPulse } from 'lucide-react';
import api from '@/axios';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthContext } from '@/context/AuthContext';

const Login = () => {
  const [step, setStep] = useState('credentials'); // steps: 'credentials' → '2fa'
  const [tempToken, setTempToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorPin, setTwoFactorPin] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const { refreshUser } = useContext(AuthContext);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { username, password });

      if (res.data.twoFactorRequired) {
        setTempToken(res.data.tempToken);
        setStep('2fa');
      } else {
        await refreshUser();
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid username or password');
    }
  };

  const handle2FAVerify = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/2fa/verify', {
        tempToken,
        token: twoFactorPin,
      });

      if (res.data.success) {
        await refreshUser();
        router.push('/dashboard');
      } else {
        setError('Invalid 2FA code');
      }
    } catch (err) {
      setError('2FA verification failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 selection:bg-blue-100 selection:text-blue-900">
      <main className="flex-grow flex items-center justify-center p-4 md:p-6">
        <div className="w-full max-w-5xl bg-white rounded-[2rem] shadow-2xl shadow-slate-200/50 overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-slate-100">
          
          {/* Left Side: Branding / Logo Showcase */}
          <div className="hidden md:flex flex-col justify-center items-center bg-gradient-to-br from-blue-50 to-indigo-100/40 p-12 relative overflow-hidden border-r border-slate-100">
            {/* Abstract Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-blue-400/10 via-transparent to-transparent"></div>
            <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-indigo-400/10 via-transparent to-transparent"></div>
            
            <div className="relative z-10 flex flex-col items-center justify-center w-full h-full">
              {/* Huge Icon Showcase */}
              <div className="relative mb-12 flex justify-center items-center group cursor-default">
                <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-3xl scale-150 group-hover:bg-blue-400/30 transition-all duration-700"></div>
                <div className="bg-white/80 backdrop-blur-md p-10 rounded-[3rem] shadow-2xl shadow-blue-500/10 border border-white/50 relative z-10 transform hover:scale-105 transition-transform duration-500">
                  <HeartPulse className="w-32 h-32 text-blue-600 drop-shadow-md animate-pulse" strokeWidth={1.5} />
                </div>
              </div>

              {/* Text Context */}
              <div className="text-center mt-4">
                <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-4">
                  HealthDesk
                </h1>
                <p className="text-slate-500 text-base max-w-sm mx-auto leading-relaxed font-medium">
                  The unified platform for modern healthcare professionals. Experience seamless patient management.
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Login Form */}
          <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative">
            <div className="max-w-sm w-full mx-auto">
              {/* Mobile Branding */}
              <div className="md:hidden flex items-center justify-center mb-8 space-x-3">
                <div className="bg-blue-50 p-2.5 rounded-xl border border-blue-100">
                  <HeartPulse className="w-6 h-6 text-blue-600" />
                </div>
                <h1 className="text-2xl font-bold text-slate-800">HealthDesk</h1>
              </div>

              <div className="mb-8 text-center md:text-left">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h2>
                <p className="text-sm text-slate-500 font-medium">
                  {step === 'credentials'
                    ? 'Please enter your details to sign in.'
                    : 'Enter the 2FA code sent to your device.'}
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl animate-in slide-in-from-top-2">
                  <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
              )}

              <form
                className="space-y-5"
                onSubmit={step === 'credentials' ? handleLogin : handle2FAVerify}
              >
                {step === 'credentials' ? (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider ml-1">Username</label>
                      <div className="flex items-center border border-slate-200 rounded-2xl px-4 py-3 bg-slate-50 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                        <User className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
                        <input
                          type="text"
                          placeholder="Enter your username"
                          className="bg-transparent w-full outline-none text-slate-800 text-sm font-medium placeholder:text-slate-400 placeholder:font-normal"
                          onChange={(e) => setUsername(e.target.value)}
                          value={username}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider ml-1">Password</label>
                      <div className="flex items-center border border-slate-200 rounded-2xl px-4 py-3 bg-slate-50 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                        <Lock className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
                        <input
                          type="password"
                          placeholder="••••••••"
                          className="bg-transparent w-full outline-none text-slate-800 text-sm font-medium placeholder:text-slate-400 placeholder:font-normal"
                          onChange={(e) => setPassword(e.target.value)}
                          value={password}
                          required
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider ml-1">Authentication Code</label>
                    <div className="flex items-center border border-slate-200 rounded-2xl px-4 py-3 bg-slate-50 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                      <Mail className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
                      <input
                        type="text"
                        placeholder="e.g. 123456"
                        className="bg-transparent w-full outline-none text-slate-800 text-sm font-medium tracking-widest placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-normal"
                        onChange={(e) => setTwoFactorPin(e.target.value)}
                        value={twoFactorPin}
                        required
                        autoFocus
                      />
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl text-sm font-bold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all duration-200 active:scale-[0.98]"
                  >
                    {step === 'credentials' ? 'Sign In' : 'Verify Identity'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-6 flex flex-col items-center justify-center space-y-2 text-center text-xs text-slate-400">
        <div className="font-bold tracking-wider uppercase">
          Developed & Improved by Zagros Solutions Company
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/privacy" className="hover:text-blue-600 transition-colors">Privacy Policy</Link>
          <span className="text-slate-300">&bull;</span>
          <Link href="/terms" className="hover:text-blue-600 transition-colors">Terms of Service</Link>
        </div>
      </footer>
    </div>
  );
};

export default Login;

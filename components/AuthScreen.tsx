
import React, { useState } from 'react';

interface AuthScreenProps {
  onAuthComplete: (name: string, email: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthComplete }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password || (!isLogin && !name)) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      setIsLoading(false);
      onAuthComplete(isLogin ? (email.split('@')[0]) : name, email);
    }, 1500);
  };

  return (
    <div className="min-h-screen gradient-green flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[48px] shadow-2xl overflow-hidden p-8 md:p-12 animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-10">
          <div className="w-20 h-20 gradient-orange rounded-[28px] flex items-center justify-center text-white mx-auto mb-6 shadow-xl animate-trolley">
            <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
            </svg>
          </div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tighter uppercase">Full Trolley</h1>
          <p className="text-gray-400 font-bold text-sm mt-2">
            {isLogin ? 'Welcome back to fresh savings' : 'Join the fresh grocery revolution'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold text-center border border-red-100 animate-bounce">
              {error}
            </div>
          )}

          {!isLogin && (
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-green-100 transition-all"
              />
            </div>
          )}

          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-green-100 transition-all"
            />
          </div>

          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-green-100 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 gradient-orange text-white rounded-2xl font-black text-lg shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center space-x-3"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <span>{isLogin ? 'SIGN IN' : 'CREATE ACCOUNT'}</span>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-black text-green-700 uppercase tracking-widest hover:underline decoration-2 underline-offset-4"
          >
            {isLogin ? "Don't have an account? Sign Up" : 'Already a member? Sign In'}
          </button>
        </div>

        <div className="mt-10 flex items-center justify-center space-x-4 opacity-30">
          <div className="h-px bg-gray-300 flex-1"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Secure Access</span>
          <div className="h-px bg-gray-300 flex-1"></div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;

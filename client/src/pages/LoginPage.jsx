import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Mail, Lock, Github, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { authApi } from '../api/auth';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const validateForm = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!password) {
      errors.password = 'Password is required';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    if (!validateForm()) return;

    const result = await login(email, password);
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  const handleGitHubLogin = async () => {
    try {
      const res = await authApi.getGitHubAuthUrl();
      if (res.success && res.data?.url) {
        window.location.href = res.data.url;
      }
    } catch (err) {
      // In case GitHub OAuth is not yet configured in local environment
      alert(err.message || 'GitHub OAuth is not configured on the server yet.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1020] flex flex-col justify-center items-center px-4 py-12 selection:bg-indigo-500/30 selection:text-indigo-200">
      <div className="w-full max-w-md">
        {/* Logo Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-[#F8FAFC]">
              DevMind<span className="text-[#6366F1]">.AI</span>
            </span>
          </Link>
          <h2 className="text-xl font-bold text-[#F8FAFC]">Welcome back</h2>
          <p className="text-xs text-[#94A3B8] mt-1">Sign in to your code intelligence console</p>
        </div>

        {/* Card */}
        <div className="bg-[#151E30] border border-[#1E293B] rounded-2xl p-6 sm:p-8 shadow-2xl">
          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-xs text-red-400">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* GitHub OAuth Button */}
          <Button
            type="button"
            variant="secondary"
            className="w-full mb-5 font-medium border-slate-700 hover:bg-[#1C2840]"
            onClick={handleGitHubLogin}
          >
            <Github className="h-4 w-4 mr-2" />
            Continue with GitHub
          </Button>

          <div className="relative flex py-2 items-center mb-5">
            <div className="flex-grow border-t border-[#1E293B]"></div>
            <span className="flex-shrink mx-4 text-[11px] font-semibold text-[#94A3B8] uppercase">
              Or with email
            </span>
            <div className="flex-grow border-t border-[#1E293B]"></div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              icon={Mail}
              placeholder="developer@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              autoComplete="current-password"
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              Sign In
            </Button>
          </form>

          <p className="text-center text-xs text-[#94A3B8] mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

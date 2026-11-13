import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, Github, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { BrandLogo } from '../components/ui/BrandLogo';

export const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});

  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const validateForm = () => {
    const errors = {};
    if (!name.trim()) errors.name = 'Full name is required';
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (!acceptTerms) {
      errors.terms = 'You must accept the terms and privacy policy';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    if (!validateForm()) return;

    const result = await register(name, email, password);
    if (result.success) {
      navigate('/dashboard', { replace: true });
    }
  };

  const handleGitHubClick = () => {
    window.open('https://github.com/signup', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#070A14] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Auth Card matching Image 2 */}
      <div className="w-full max-w-4xl bg-[#0C101D] border border-[#1E293B] rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 min-h-[640px]">
        {/* Left Side: Glowing Silk / Gradient Drape matching Image 2 */}
        <div className="md:w-5/12 bg-gradient-to-br from-[#4F46E5] via-[#7C3AED] to-[#0A0E1A] p-8 flex flex-col justify-between relative overflow-hidden hidden md:flex">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-400/30 via-transparent to-transparent pointer-events-none" />
          
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-2">
              <BrandLogo className="h-8 w-8 shadow-lg shadow-purple-500/30 border-purple-400" />
              <span className="text-lg font-bold text-white tracking-tight">DevMind AI</span>
            </Link>
          </div>

          <div className="relative z-10 space-y-3">
            <div className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white">
              Create Free Account
            </div>
            <h2 className="text-2xl font-extrabold text-white leading-snug">
              Supercharge your developer workflow with RAG.
            </h2>
            <p className="text-xs text-purple-100/80 leading-relaxed">
              Ask deep questions about any repository, inspect lines of code, and automate technical documentation instantly.
            </p>
          </div>

          <div className="relative z-10 text-[11px] text-purple-200/60 font-mono">
            devmind.ai • v1.0.0
          </div>
        </div>

        {/* Right Side: Sign Up Form matching Image 2 */}
        <div className="flex-1 p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto space-y-5">
            {/* Top Logo & Title */}
            <div className="text-center space-y-1">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-lg shadow-purple-500/20 mb-2.5">
                <BrandLogo className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">
                Sign Up
              </h1>
              <p className="text-xs text-[#94A3B8]">
                Get access to Your Account
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-red-400 text-xs">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div className="space-y-1">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#141A2D] border border-[#232F4A] focus:border-purple-500 focus:outline-none text-xs text-white placeholder-[#64748B] transition-colors shadow-inner"
                />
                {fieldErrors.name && (
                  <p className="text-[10px] text-red-400 pl-1">{fieldErrors.name}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-[#141A2D] border border-[#232F4A] focus:border-purple-500 focus:outline-none text-xs text-white placeholder-[#64748B] transition-colors shadow-inner"
                  />
                  <Mail className="h-4 w-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
                {fieldErrors.email && (
                  <p className="text-[10px] text-red-400 pl-1">{fieldErrors.email}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-[#141A2D] border border-[#232F4A] focus:border-purple-500 focus:outline-none text-xs text-white placeholder-[#64748B] transition-colors shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-[10px] text-red-400 pl-1">{fieldErrors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-[#141A2D] border border-[#232F4A] focus:border-purple-500 focus:outline-none text-xs text-white placeholder-[#64748B] transition-colors shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-[10px] text-red-400 pl-1">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              {/* Terms Checkbox */}
              <div className="space-y-1 pt-1">
                <label className="flex items-start gap-2 cursor-pointer text-[11px] text-[#94A3B8] leading-tight">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="h-3.5 w-3.5 mt-0.5 rounded bg-[#141A2D] border-[#232F4A] text-purple-600 focus:ring-0 cursor-pointer flex-shrink-0"
                  />
                  <span>
                    I accept the <a href="#" onClick={(e) => e.preventDefault()} className="text-purple-400 underline">terms</a> and <a href="#" onClick={(e) => e.preventDefault()} className="text-purple-400 underline">privacy policy</a>
                  </span>
                </label>
                {fieldErrors.terms && (
                  <p className="text-[10px] text-red-400 pl-1">{fieldErrors.terms}</p>
                )}
              </div>

              {/* Sign Up Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-white font-semibold text-xs shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer mt-2"
              >
                {isLoading ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>

            {/* "Or" Divider */}
            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-[#1E293B] w-full" />
              <span className="bg-[#0C101D] px-3 text-[11px] text-[#64748B] absolute font-medium">
                Or
              </span>
            </div>

            {/* Social Icons matching Image 2 */}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleGitHubClick}
                className="h-9 w-9 rounded-full bg-[#141A2D] border border-[#232F4A] hover:border-purple-500/50 flex items-center justify-center text-white transition-colors"
                title="Sign up with GitHub"
              >
                <Github className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => alert('Google authentication is integrated with your Google Workspace.')}
                className="h-9 w-9 rounded-full bg-[#141A2D] border border-[#232F4A] hover:border-purple-500/50 flex items-center justify-center text-white text-xs font-bold transition-colors"
                title="Google"
              >
                G
              </button>
              <button
                type="button"
                onClick={() => alert('Apple ID sign-up simulated.')}
                className="h-9 w-9 rounded-full bg-[#141A2D] border border-[#232F4A] hover:border-purple-500/50 flex items-center justify-center text-white text-xs font-bold transition-colors"
                title="Apple"
              >
                
              </button>
            </div>

            {/* Bottom Toggle Link */}
            <div className="text-center pt-1">
              <p className="text-xs text-[#94A3B8]">
                Already have an account?{' '}
                <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold ml-1">
                  Log In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

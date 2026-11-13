import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  BotMessageSquare,
  FileCode2,
  Database,
  Github,
  CheckCircle2,
  Terminal,
  Play,
  Search,
  BarChart3,
  Zap,
  Check,
  Layers,
  Code2,
  Lock,
  ChevronRight,
  FolderGit2,
  MessageSquare,
  TrendingUp,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { BrandLogo } from '../components/ui/BrandLogo';

export const LandingPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id) => {
    setActiveTab(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleGitHubConnect = () => {
    window.open('https://github.com/signup', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#070A14] text-[#F8FAFC] selection:bg-purple-500/30 selection:text-purple-200 overflow-x-hidden relative font-sans">
      {/* Background ambient lighting glows matching Image */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-purple-600/10 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-[400px] right-0 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-[200px] left-0 w-[500px] h-[500px] bg-purple-700/10 blur-[150px] rounded-full pointer-events-none -z-10" />

      {/* ======================================================== */}
      {/* 1. TOP NAVBAR matching Image                             */}
      {/* ======================================================== */}
      <header className="sticky top-0 z-50 bg-[#070A14]/85 backdrop-blur-md border-b border-[#1A2338]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          {/* Left Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 p-0.5 shadow-lg shadow-purple-500/20 group-hover:shadow-purple-500/40 transition-shadow">
              <div className="h-full w-full rounded-[10px] bg-[#0A0E1A] flex items-center justify-center text-purple-400 font-bold text-sm">
                <BrandLogo className="h-7 w-7 border-none shadow-none" />
              </div>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-white flex items-center">
              DevMind <span className="text-[#8B5CF6] ml-1">AI</span>
            </span>
          </Link>

          {/* Center Navigation Links matching Image */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#94A3B8]">
            <button
              onClick={() => scrollToSection('home')}
              className={`transition-colors relative py-1 ${
                activeTab === 'home'
                  ? 'text-white font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-purple-500 after:rounded-full'
                  : 'hover:text-white'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('features')}
              className={`transition-colors relative py-1 ${
                activeTab === 'features'
                  ? 'text-white font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-purple-500 after:rounded-full'
                  : 'hover:text-white'
              }`}
            >
              Features
            </button>
            <Link
              to="/dashboard"
              className="hover:text-white transition-colors"
            >
              Dashboard
            </Link>
            <button
              onClick={() => scrollToSection('pricing')}
              className={`transition-colors relative py-1 ${
                activeTab === 'pricing'
                  ? 'text-white font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-purple-500 after:rounded-full'
                  : 'hover:text-white'
              }`}
            >
              Pricing
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className={`transition-colors relative py-1 ${
                activeTab === 'about'
                  ? 'text-white font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-purple-500 after:rounded-full'
                  : 'hover:text-white'
              }`}
            >
              About
            </button>
          </nav>

          {/* Right Action Buttons matching Image */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={handleGitHubConnect}
              className="p-2 rounded-full text-[#94A3B8] hover:text-white hover:bg-[#141B2D] transition-colors"
              title="Sign up on GitHub"
            >
              <Github className="h-5 w-5" />
            </button>

            <Link
              to="/login"
              className="text-xs font-semibold text-[#CBD5E1] hover:text-white px-3 py-1.5 transition-colors"
            >
              Sign In
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-white text-xs font-semibold shadow-lg shadow-purple-500/25 transition-all"
            >
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-[#94A3B8] hover:text-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0A0E1A] border-b border-[#1B2338] px-6 py-4 space-y-3 text-sm">
            <button onClick={() => { scrollToSection('home'); setMobileMenuOpen(false); }} className="block w-full text-left py-1 text-white">Home</button>
            <button onClick={() => { scrollToSection('features'); setMobileMenuOpen(false); }} className="block w-full text-left py-1 text-[#94A3B8]">Features</button>
            <Link to="/dashboard" className="block py-1 text-[#94A3B8]">Dashboard</Link>
            <button onClick={() => { scrollToSection('pricing'); setMobileMenuOpen(false); }} className="block w-full text-left py-1 text-[#94A3B8]">Pricing</button>
            <div className="pt-2 border-t border-[#1B2338] flex flex-col gap-2">
              <Link to="/login" className="py-2 text-center rounded-xl bg-[#141B2D] text-white text-xs font-semibold">Sign In</Link>
              <Link to="/register" className="py-2 text-center rounded-xl bg-purple-600 text-white text-xs font-semibold">Get Started →</Link>
            </div>
          </div>
        )}
      </header>

      {/* ======================================================== */}
      {/* 2. HERO SECTION matching Image                           */}
      {/* ======================================================== */}
      <section id="home" className="relative pt-12 pb-20 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column (6 cols): Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
              Understand your codebase. <br />
              Find answers.{' '}
              <span className="bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#C084FC] bg-clip-text text-transparent">
                Build better software.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-xl font-normal">
              DevMind AI is an AI-powered GitHub repository intelligence platform. Connect your repositories, ask questions, detect issues, and generate documentation with the power of RAG and Gemini AI.
            </p>

            {/* CTAs matching Image */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={handleGitHubConnect}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-white text-xs font-semibold shadow-xl shadow-purple-600/30 transition-all cursor-pointer"
              >
                <Github className="h-4 w-4" />
                <span>Connect GitHub</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={() => scrollToSection('features')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#121828]/80 hover:bg-[#18233C] border border-[#232F4A] hover:border-purple-500/40 text-white text-xs font-medium transition-all cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 text-purple-400 fill-purple-400" />
                <span>Explore Features</span>
              </button>
            </div>

            {/* Social Proof matching Image */}
            <div className="flex items-center gap-3 pt-4">
              <div className="flex -space-x-2 overflow-hidden">
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-[#070A14] object-cover"
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face"
                  alt="Developer"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-[#070A14] object-cover"
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
                  alt="Developer"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-[#070A14] object-cover"
                  src="https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&h=100&fit=crop&crop=face"
                  alt="Developer"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-[#070A14] object-cover"
                  src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=face"
                  alt="Developer"
                />
              </div>
              <span className="text-xs text-[#94A3B8] font-medium">
                Trusted by developers worldwide
              </span>
            </div>
          </div>

          {/* Right Column (6 cols): Visual Graphic matching Image */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-lg">
              {/* Central Glowing Cyber AI Brain Graphic matching Image */}
              <div className="relative z-10 flex items-center justify-center">
                {/* Outer pulsing glow rings */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-purple-500/20 rounded-full blur-2xl animate-pulse pointer-events-none" />

                <div className="relative rounded-3xl bg-[#0B0F20]/90 border border-purple-500/30 p-6 shadow-2xl backdrop-blur-xl">
                  {/* Floating GitHub Card behind */}
                  <div className="absolute -top-6 -left-6 h-16 w-16 rounded-2xl bg-[#11172A] border border-[#243356] flex items-center justify-center text-white shadow-xl">
                    <Github className="h-8 w-8 text-white" />
                  </div>

                  {/* Central glowing AI Brain icon - FULL CIRCLE */}
                  <div className="relative h-48 w-48 sm:h-52 sm:w-52 mx-auto rounded-full p-2 bg-gradient-to-tr from-purple-600/30 via-cyan-500/20 to-purple-500/40 border-2 border-purple-400/70 shadow-[0_0_50px_rgba(168,85,247,0.4)] flex items-center justify-center">
                    {/* Concentric rotating neon circuit arcs */}
                    <svg className="absolute -inset-3.5 w-[calc(100%+28px)] h-[calc(100%+28px)] text-purple-400/40 animate-spin pointer-events-none" style={{ animationDuration: '30s' }} viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="6 6" />
                      <circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="4 8" />
                    </svg>

                    {/* The Full Circle Cybernetic Artwork */}
                    <div className="relative h-full w-full rounded-full overflow-hidden border-2 border-cyan-400/70 shadow-2xl group">
                      <img
                        src="/devmind-logo.webp"
                        alt="DevMind AI Core"
                        className="h-full w-full object-cover transform scale-110 group-hover:scale-115 transition-transform duration-500"
                      />
                      {/* Ethereal neon inner ring & subtle gradient vignette */}
                      <div className="absolute inset-0 rounded-full ring-2 ring-inset ring-purple-400/40 pointer-events-none" />
                      <div className="absolute inset-0 bg-gradient-to-t from-purple-950/40 via-transparent to-cyan-400/10 pointer-events-none" />
                    </div>
                  </div>

                  {/* Floating Code Snippet Card */}
                  <div className="mt-4 p-3.5 rounded-2xl bg-[#070A14]/90 border border-[#1E293B] font-mono text-[11px] text-[#94A3B8] shadow-lg leading-relaxed">
                    <div className="flex items-center gap-1.5 pb-2 border-b border-[#1A2234] mb-2">
                      <div className="h-2 w-2 rounded-full bg-red-400" />
                      <div className="h-2 w-2 rounded-full bg-yellow-400" />
                      <div className="h-2 w-2 rounded-full bg-green-400" />
                      <span className="text-[10px] text-[#64748B] ml-2">rag_agent.ts</span>
                    </div>
                    <p><span className="text-purple-400">const</span> chunks = <span className="text-blue-400">await</span> vectorIndex.retrieve(query);</p>
                    <p><span className="text-purple-400">return</span> gemini.generateGrounding(&#123; context: chunks &#125;);</p>
                  </div>
                </div>
              </div>

              {/* 3 Floating Feature Cards on Far Right matching Image */}
              <div className="hidden sm:flex flex-col gap-3 absolute -right-8 top-1/2 -translate-y-1/2 z-20 w-56">
                {/* Card 1: Ask Questions */}
                <div className="p-3 rounded-2xl bg-[#0D1224]/90 border border-[#222E4A] backdrop-blur-md shadow-xl flex items-center gap-3 transform translate-x-2 hover:translate-x-0 transition-transform">
                  <div className="h-9 w-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Ask Questions</h4>
                    <p className="text-[10px] text-[#94A3B8]">Get instant answers about your code</p>
                  </div>
                </div>

                {/* Card 2: Find Issues */}
                <div className="p-3 rounded-2xl bg-[#0D1224]/90 border border-[#222E4A] backdrop-blur-md shadow-xl flex items-center gap-3 transform translate-x-6 hover:translate-x-0 transition-transform">
                  <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Find Issues</h4>
                    <p className="text-[10px] text-[#94A3B8]">Detect bugs & security risks</p>
                  </div>
                </div>

                {/* Card 3: Generate Docs */}
                <div className="p-3 rounded-2xl bg-[#0D1224]/90 border border-[#222E4A] backdrop-blur-md shadow-xl flex items-center gap-3 transform translate-x-2 hover:translate-x-0 transition-transform">
                  <div className="h-9 w-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 flex-shrink-0">
                    <FileCode2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Generate Docs</h4>
                    <p className="text-[10px] text-[#94A3B8]">Create technical documentation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. FIVE HORIZONTAL FEATURE CARDS STRIP matching Image    */}
      {/* ======================================================== */}
      <section id="features" className="py-12 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Feature 1: GitHub Integration */}
          <div className="p-5 rounded-2xl bg-[#0B0F20] border border-[#1B2338] hover:border-purple-500/40 transition-all shadow-lg group">
            <div className="h-10 w-10 rounded-xl bg-[#141B2D] border border-[#232F4A] flex items-center justify-center text-white mb-3 group-hover:scale-105 transition-transform">
              <Github className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">GitHub Integration</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Connect and index your repositories with ease
            </p>
          </div>

          {/* Feature 2: AI Codebase Chat */}
          <div className="p-5 rounded-2xl bg-[#0B0F20] border border-[#1B2338] hover:border-purple-500/40 transition-all shadow-lg group">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-105 transition-transform">
              <BotMessageSquare className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">AI Codebase Chat</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Ask anything about your code
            </p>
          </div>

          {/* Feature 3: Code Review */}
          <div className="p-5 rounded-2xl bg-[#0B0F20] border border-[#1B2338] hover:border-purple-500/40 transition-all shadow-lg group">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400 mb-3 group-hover:scale-105 transition-transform">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">Code Review</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Find bugs, improve quality and get suggestions
            </p>
          </div>

          {/* Feature 4: Smart Analytics */}
          <div className="p-5 rounded-2xl bg-[#0B0F20] border border-[#1B2338] hover:border-purple-500/40 transition-all shadow-lg group">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-105 transition-transform">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">Smart Analytics</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Track your repository insights
            </p>
          </div>

          {/* Feature 5: Powered by Gemini */}
          <div className="p-5 rounded-2xl bg-[#0B0F20] border border-[#1B2338] hover:border-purple-500/40 transition-all shadow-lg group">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-105 transition-transform">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">Powered by Gemini</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Advanced AI with RAG technology
            </p>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 4. SPLIT PRODUCT SHOWCASE SECTION matching Image         */}
      {/* ======================================================== */}
      <section id="dashboard" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column (7 cols): Mini Dashboard Preview Window matching Image */}
          <div className="lg:col-span-7 rounded-3xl bg-[#090D1A] border border-[#1E293B] shadow-2xl overflow-hidden p-1 sm:p-2 relative group">
            {/* Window Outer Shell */}
            <div className="rounded-2xl bg-[#0C1122] border border-[#1A2338] p-4 sm:p-6 space-y-5">
              {/* Top Window Header matching Image */}
              <div className="flex items-center justify-between pb-3 border-b border-[#1A2338]">
                <div className="flex items-center gap-2">
                  <BrandLogo className="h-6 w-6 border-none shadow-none" />
                  <span className="text-xs font-bold text-white">DevMind AI</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Github className="h-4 w-4 text-[#94A3B8]" />
                  <div className="h-6 w-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-[10px] font-bold">
                    M
                  </div>
                </div>
              </div>

              {/* Welcome text matching Image */}
              <div>
                <h3 className="text-lg font-bold text-white">Welcome back, Mohd Bilal!</h3>
                <p className="text-xs text-[#94A3B8]">Here's what's happening with your repositories</p>
              </div>

              {/* 4 Mini Metric Cards matching Image */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-[#11172A] border border-[#1E293B]">
                  <p className="text-base font-extrabold text-white">12</p>
                  <p className="text-[10px] text-[#94A3B8]">Total Repositories</p>
                </div>
                <div className="p-3 rounded-xl bg-[#11172A] border border-[#1E293B]">
                  <p className="text-base font-extrabold text-white">8</p>
                  <p className="text-[10px] text-[#94A3B8]">Indexed Repositories</p>
                </div>
                <div className="p-3 rounded-xl bg-[#11172A] border border-[#1E293B]">
                  <p className="text-base font-extrabold text-white">24.8K</p>
                  <p className="text-[10px] text-[#94A3B8]">Files Analyzed</p>
                </div>
                <div className="p-3 rounded-xl bg-[#11172A] border border-[#1E293B]">
                  <p className="text-base font-extrabold text-white">156</p>
                  <p className="text-[10px] text-[#94A3B8]">AI Questions</p>
                </div>
              </div>

              {/* Dual Mini Charts matching Image */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {/* Repository Activity Wave */}
                <div className="p-3.5 rounded-xl bg-[#11172A] border border-[#1E293B] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white text-[11px]">Repository Activity</span>
                    <span className="text-[10px] text-[#64748B]">7 days ▾</span>
                  </div>
                  <div className="h-20 w-full flex items-end">
                    <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="landingWave" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d="M0,30 Q15,10 30,25 T60,15 T85,30 T100,20 L100,40 L0,40 Z" fill="url(#landingWave)" />
                      <path d="M0,30 Q15,10 30,25 T60,15 T85,30 T100,20" fill="none" stroke="#A855F7" strokeWidth="2" />
                    </svg>
                  </div>
                  <div className="flex justify-between text-[8px] text-[#64748B] font-mono">
                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                  </div>
                </div>

                {/* Language Distribution Donut matching Image */}
                <div className="p-3.5 rounded-xl bg-[#11172A] border border-[#1E293B] flex items-center justify-between gap-3">
                  <div className="relative h-18 w-18 flex-shrink-0">
                    <svg className="h-full w-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-[#F7DF1E]"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeDasharray="42, 100"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-[#3178C6]"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeDasharray="28, 100"
                        strokeDashoffset="-42"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-[#00ADD8]"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeDasharray="18, 100"
                        strokeDashoffset="-70"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                  </div>

                  <div className="space-y-1 text-[10px] text-[#94A3B8] flex-1">
                    <span className="font-semibold text-white block mb-1">Language Distribution</span>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#F7DF1E]" /> JavaScript</span>
                      <span className="text-white font-bold">42%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#3178C6]" /> TypeScript</span>
                      <span className="text-white font-bold">28%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#00ADD8]" /> Python</span>
                      <span className="text-white font-bold">18%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Value Proposition matching Image */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Your Complete <br />
              <span className="bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#C084FC] bg-clip-text text-transparent">
                Repository Intelligence Platform
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed font-normal">
              From GitHub integration to AI-powered insights, DevMind AI helps you understand, analyze and improve your codebase like never before.
            </p>

            {/* Checklist matching Image */}
            <div className="space-y-3 pt-2">
              {[
                'Real-time repository indexing',
                'Context-aware AI responses',
                'Detailed code analysis & review',
                'Secure and scalable infrastructure',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-xs sm:text-sm text-[#CBD5E1]">
                  <div className="h-5 w-5 rounded-full bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 flex-shrink-0">
                    <Check className="h-3 w-3" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Action Buttons matching Image */}
            <div className="flex items-center gap-4 pt-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-white text-xs font-semibold shadow-xl shadow-purple-600/30 transition-all cursor-pointer"
              >
                <span>Start for Free</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <button
                onClick={() => scrollToSection('about')}
                className="text-xs font-semibold text-[#94A3B8] hover:text-white flex items-center gap-1 transition-colors"
              >
                <span>Learn More</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 5. PRICING & ABOUT SECTIONS                              */}
      {/* ======================================================== */}
      <section id="pricing" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto border-t border-[#1A2338]">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
            Pricing Plans
          </span>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Built for individual developers & growing teams
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Start free with public repositories, upgrade when you need private repo analysis and team features.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Free Tier */}
          <div className="p-6 rounded-2xl bg-[#0B0F20] border border-[#1B2338] space-y-4">
            <h3 className="text-base font-bold text-white">Developer Free</h3>
            <p className="text-xs text-[#94A3B8]">For open source contributors and students</p>
            <div className="text-3xl font-extrabold text-white">$0 <span className="text-xs text-[#64748B]">/ forever</span></div>
            <ul className="space-y-2 text-xs text-[#CBD5E1]">
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Up to 5 public repositories</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Vector search & RAG chat</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Code quality audits</li>
            </ul>
            <Link to="/register" className="block text-center w-full py-2.5 rounded-xl bg-[#141B2D] border border-[#232F4A] hover:border-purple-500/40 text-xs font-semibold text-white">
              Get Started Free
            </Link>
          </div>

          {/* Pro Tier (Featured) */}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-[#141C33] to-[#0D1322] border-2 border-purple-500/50 shadow-2xl shadow-purple-500/10 space-y-4 relative">
            <div className="absolute -top-3 right-6 px-2.5 py-0.5 rounded-full bg-purple-600 text-[10px] font-bold text-white uppercase tracking-wider">
              Most Popular
            </div>
            <h3 className="text-base font-bold text-white">Pro Developer</h3>
            <p className="text-xs text-purple-200/80">For engineers needing private repo intelligence</p>
            <div className="text-3xl font-extrabold text-white">$19 <span className="text-xs text-[#64748B]">/ month</span></div>
            <ul className="space-y-2 text-xs text-white">
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Unlimited private & public repos</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Gemini 2.5 Flash reasoning</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Automated PR code reviews</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Technical documentation exports</li>
            </ul>
            <Link to="/register" className="block text-center w-full py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-xs font-semibold text-white shadow-lg shadow-purple-500/30">
              Start 14-Day Trial
            </Link>
          </div>

          {/* Team Tier */}
          <div className="p-6 rounded-2xl bg-[#0B0F20] border border-[#1B2338] space-y-4">
            <h3 className="text-base font-bold text-white">Team & Org</h3>
            <p className="text-xs text-[#94A3B8]">For engineering teams and organizations</p>
            <div className="text-3xl font-extrabold text-white">$49 <span className="text-xs text-[#64748B]">/ user/mo</span></div>
            <ul className="space-y-2 text-xs text-[#CBD5E1]">
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Shared workspace & code graph</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Role-based access control</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-purple-400" /> Priority vector search queue</li>
            </ul>
            <Link to="/register" className="block text-center w-full py-2.5 rounded-xl bg-[#141B2D] border border-[#232F4A] hover:border-purple-500/40 text-xs font-semibold text-white">
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto border-t border-[#1A2338]">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
            About DevMind AI
          </span>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Code intelligence built by developers, for developers
          </h2>
          <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
            Modern applications involve millions of lines of code across distributed repositories. DevMind AI connects to your GitHub repositories, parses code trees, and generates dense vector embeddings to deliver verifiable, line-grounded answers without hallucinations.
          </p>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 6. FOOTER matching Image                                 */}
      {/* ======================================================== */}
      <footer className="border-t border-[#1A2338] bg-[#05070E] py-10 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <BrandLogo className="h-6 w-6 border-none shadow-none" />
            <span className="font-bold text-white">DevMind AI</span>
            <span>•</span>
            <span>Understand your codebase. Build better software.</span>
          </div>

          <div className="flex items-center gap-6">
            <button onClick={() => scrollToSection('home')} className="hover:text-white transition-colors">Home</button>
            <button onClick={() => scrollToSection('features')} className="hover:text-white transition-colors">Features</button>
            <Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <button onClick={handleGitHubConnect} className="hover:text-white transition-colors">GitHub</button>
          </div>

          <p>© 2026 DevMind AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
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
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] overflow-hidden selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Top Navbar */}
      <nav className="border-b border-[#1E293B]/60 bg-[#0B1020]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-[#F8FAFC]">
              DevMind<span className="text-[#6366F1]">.AI</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Get Started
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 px-4 sm:px-8 max-w-7xl mx-auto text-center">
        {/* Background glow orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-500/15 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 mb-6 px-3.5 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
          <span>Next-Generation Codebase Intelligence & RAG Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#F8FAFC] max-w-4xl mx-auto leading-tight sm:leading-none mb-6">
          Understand your codebase. <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-emerald-400">
            Find answers. Build better software.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-[#94A3B8] max-w-2xl mx-auto mb-10 leading-relaxed">
          Connect your GitHub repositories, index source code with MongoDB Atlas Vector Search, ask complex architectural questions, and detect critical security vulnerabilities in seconds.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link to="/register" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto px-8 shadow-xl shadow-indigo-500/25">
              Start Free Today
              <ArrowRight className="h-5 w-5 ml-1" />
            </Button>
          </Link>
          <Link to="/login" className="w-full sm:w-auto">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto px-8">
              Explore Demo
            </Button>
          </Link>
        </div>

        {/* Interactive Code Preview Window */}
        <div className="max-w-4xl mx-auto rounded-2xl border border-[#1E293B] bg-[#111827]/90 shadow-2xl overflow-hidden text-left font-mono text-xs text-slate-300">
          <div className="h-10 bg-[#0E1422] border-b border-[#1E293B] px-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 text-[11px] text-[#94A3B8]">devmind-ai-terminal — rag-query</span>
            </div>
            <Badge variant="primary" size="sm">Gemini 2.5 Flash + Atlas Vector</Badge>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-indigo-400">
              <Terminal className="h-4 w-4" />
              <span>Query: "Where is user JWT validation and ownership verification implemented?"</span>
            </div>

            <div className="p-3.5 rounded-lg bg-[#0B1020] border border-[#1E293B] space-y-2">
              <div className="flex items-center justify-between text-emerald-400 font-semibold">
                <span>[Retrieval] Found 2 grounded source chunks:</span>
                <span className="text-[10px] text-slate-500">Cosine Similarity: 0.89</span>
              </div>
              <div className="text-slate-400">
                1. <span className="text-indigo-300">server/src/middleware/auth.js:L9-L48</span> — <span className="text-slate-500">requireAuth (Cookie & Bearer extraction + CSRF check)</span>
              </div>
              <div className="text-slate-400">
                2. <span className="text-indigo-300">server/src/middleware/auth.js:L52-L73</span> — <span className="text-slate-500">requireRepoOwnership (Verifies owner ID against req.user._id)</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-indigo-950/20 border border-indigo-500/20 text-slate-200 leading-relaxed font-sans text-sm">
              <p className="font-semibold text-indigo-300 mb-1">AI Explanation:</p>
              JWT authentication is enforced in <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-indigo-300 font-mono">server/src/middleware/auth.js</code>. The <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-indigo-300 font-mono">requireAuth</code> middleware inspects the HTTP-only cookie and Authorization Bearer header, validates signature against the secret, and enforces CSRF verification for state-changing requests. Repository ownership is verified in <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-indigo-300 font-mono">requireRepoOwnership</code>.
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="py-20 px-4 sm:px-8 max-w-7xl mx-auto border-t border-[#1E293B]">
        <div className="text-center mb-16">
          <Badge variant="primary" className="mb-3">Platform Capabilities</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-[#F8FAFC]">
            Engineered for Modern Engineering Teams
          </h2>
          <p className="text-[#94A3B8] text-sm mt-2 max-w-xl mx-auto">
            Everything you need to onboard faster, inspect dependencies, review pull requests and ship safer code.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Feature 1 */}
          <div className="p-6 rounded-xl bg-[#151E30] border border-[#1E293B] hover:border-indigo-500/40 transition-all group">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BotMessageSquare className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[#F8FAFC] mb-2">Codebase Chat & RAG</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Ask deep architectural questions and receive verifiable answers cited with exact file paths and line ranges.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-6 rounded-xl bg-[#151E30] border border-[#1E293B] hover:border-emerald-500/40 transition-all group">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[#F8FAFC] mb-2">Automated Code Review</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Audit code quality, detect missing error handlers, uncover security vulnerabilities, and get recommended fixes.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-6 rounded-xl bg-[#151E30] border border-[#1E293B] hover:border-indigo-500/40 transition-all group">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <FileCode2 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[#F8FAFC] mb-2">Instant Documentation</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Automatically generate comprehensive READMEs, API endpoint references, and setup guides from actual repository code.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="p-6 rounded-xl bg-[#151E30] border border-[#1E293B] hover:border-emerald-500/40 transition-all group">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Database className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[#F8FAFC] mb-2">Atlas Vector Search</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Resumable ingestion pipeline that parses, chunks, and indexes source code into MongoDB Atlas vector embeddings.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1E293B] py-8 text-center text-xs text-[#94A3B8]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 DevMind AI. Understand your codebase. Find answers. Build better software.</p>
          <div className="flex items-center gap-6">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-[#F8FAFC]">GitHub</a>
            <Link to="/login" className="hover:text-[#F8FAFC]">Sign In</Link>
            <Link to="/register" className="hover:text-[#F8FAFC]">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

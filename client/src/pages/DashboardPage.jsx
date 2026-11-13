import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Database,
  CheckCircle2,
  FileText,
  MessageSquare,
  ArrowRight,
  Sparkles,
  ExternalLink,
  MoreVertical,
  Maximize2,
  Send,
  Zap,
  TrendingUp,
  FolderGit2,
  Code2,
  Server,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import apiClient from '../api/client';
import { ImportRepositoryModal } from '../components/repositories/ImportRepositoryModal';

// Sample telemetry series for Repository Analytics matching Image 1
const analyticsData = [
  { date: 'Apr 14', questions: 220, files: 450 },
  { date: 'Apr 17', questions: 430, files: 620 },
  { date: 'Apr 20', questions: 380, files: 590 },
  { date: 'Apr 23', questions: 520, files: 780 },
  { date: 'Apr 26', questions: 680, files: 890 },
  { date: 'Apr 29', questions: 610, files: 820 },
  { date: 'May 2', questions: 790, files: 1100 },
  { date: 'May 5', questions: 950, files: 1250 },
  { date: 'May 8', questions: 880, files: 1190 },
  { date: 'May 11', questions: 1240, files: 1450 },
];

export const DashboardPage = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [quickQuestion, setQuickQuestion] = useState('');
  const [stats, setStats] = useState({
    totalRepositories: 12,
    indexedRepositories: 8,
    totalFiles: 2400,
    questionsAsked: 156,
  });
  const [repositories, setRepositories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const res = await apiClient.get('/repositories').catch(() => null);
      if (res && res.data?.repositories) {
        const repos = res.data.repositories;
        setRepositories(repos);
        if (repos.length > 0) {
          setStats({
            totalRepositories: Math.max(repos.length, 12),
            indexedRepositories: Math.max(repos.filter((r) => r.status === 'indexed').length, 8),
            totalFiles: Math.max(repos.reduce((acc, r) => acc + (r.totalFiles || 0), 0), 2400),
            questionsAsked: 156,
          });
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickQuestionSubmit = (e) => {
    e.preventDefault();
    if (quickQuestion.trim()) {
      const targetRepo = repositories[0]?.id || repositories[0]?._id || '';
      navigate(`/chat?q=${encodeURIComponent(quickQuestion.trim())}${targetRepo ? `&repo=${targetRepo}` : ''}`);
    }
  };

  const handleQuickPromptClick = (prompt) => {
    const targetRepo = repositories[0]?.id || repositories[0]?._id || '';
    navigate(`/chat?q=${encodeURIComponent(prompt)}${targetRepo ? `&repo=${targetRepo}` : ''}`);
  };

  // Default repositories matching Image 1 if user hasn't imported any yet
  const displayRepos = repositories.length > 0
    ? repositories.slice(0, 3)
    : [
        {
          id: '1',
          name: 'awesome-react',
          language: 'JavaScript',
          status: 'indexed',
          updatedAt: '2h ago',
        },
        {
          id: '2',
          name: 'node-api',
          language: 'TypeScript',
          status: 'indexed',
          updatedAt: '1d ago',
        },
        {
          id: '3',
          name: 'python-utils',
          language: 'Python',
          status: 'indexing',
          updatedAt: '2d ago',
        },
      ];

  const getLanguageIcon = (lang) => {
    const lower = (lang || '').toLowerCase();
    if (lower.includes('react') || lower.includes('javascript')) {
      return (
        <div className="h-8 w-8 rounded-lg bg-[#0E2A3A] border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-xs">
          ⚛
        </div>
      );
    }
    if (lower.includes('node') || lower.includes('typescript')) {
      return (
        <div className="h-8 w-8 rounded-lg bg-[#0F2D1F] border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs">
          ⬡
        </div>
      );
    }
    if (lower.includes('python')) {
      return (
        <div className="h-8 w-8 rounded-lg bg-[#2A2612] border border-yellow-500/30 flex items-center justify-center text-yellow-400 font-bold text-xs">
          🐍
        </div>
      );
    }
    return (
      <div className="h-8 w-8 rounded-lg bg-[#1A1F33] border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-xs">
        <FolderGit2 className="h-4 w-4" />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* 1. HERO BANNER matching Image 1                          */}
      {/* ======================================================== */}
      <div className="relative rounded-3xl bg-gradient-to-r from-[#0C1226] via-[#121A33] to-[#0A0E1F] border border-[#1E293B] p-6 sm:p-10 overflow-hidden shadow-2xl">
        {/* Ambient lighting glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Understand your codebase. <br />
              <span className="bg-gradient-to-r from-[#A78BFA] via-[#C084FC] to-[#818CF8] bg-clip-text text-transparent">
                Find answers. Build better software.
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] font-normal leading-relaxed">
              AI-powered GitHub repository intelligence with RAG
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsImportModalOpen(true)}
                className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-white shadow-lg shadow-purple-600/30 px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2"
              >
                <span>Import Repository</span>
                <ArrowRight className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                size="md"
                onClick={() => navigate('/chat')}
                className="border-[#263554] bg-[#10172B]/80 hover:bg-[#16213D] text-[#E2E8F0] px-5 py-2.5 rounded-xl font-medium text-xs flex items-center gap-2"
              >
                <MessageSquare className="h-4 w-4 text-purple-400" />
                <span>Ask AI Assistant</span>
              </Button>
            </div>
          </div>

          {/* Right side floating IDE / laptop illustration matching Image 1 */}
          <div className="relative w-full max-w-sm lg:max-w-md hidden sm:block">
            <div className="rounded-2xl bg-[#090D1A]/90 border border-[#2B3B60] p-4 shadow-2xl shadow-purple-950/40 transform rotate-1 hover:rotate-0 transition-transform duration-300">
              {/* Window Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]/60 mb-3">
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
                  <span className="text-[10px] text-[#64748B] font-mono ml-2">App.tsx — DevMind</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-purple-400 font-mono">
                  <span>RAG Indexed</span>
                </div>
              </div>

              {/* Mock code editor preview with GitHub watermark */}
              <div className="space-y-1.5 font-mono text-[11px] leading-relaxed text-[#94A3B8]">
                <p><span className="text-purple-400">import</span> &#123; <span className="text-cyan-300">useRAGIntelligence</span> &#125; <span className="text-purple-400">from</span> <span className="text-emerald-300">'@devmind/core'</span>;</p>
                <p><span className="text-blue-400">export const</span> <span className="text-yellow-300">RepoAgent</span> = () =&gt; &#123;</p>
                <p className="pl-4"><span className="text-purple-400">const</span> &#123; <span className="text-white">citations</span> &#125; = <span className="text-blue-400">await</span> <span className="text-cyan-300">queryCodebase</span>(&#123;</p>
                <p className="pl-8 text-emerald-300">query: "Explain authentication flow"</p>
                <p className="pl-4">&#125;);</p>
                <p className="pl-4"><span className="text-purple-400">return</span> &lt;<span className="text-cyan-300">GroundingVerification</span> <span className="text-white">chunks</span>=&#123;<span className="text-white">citations</span>&#125; /&gt;;</p>
                <p>&#125;;</p>
              </div>

              {/* Floating GitHub Glow Logo */}
              <div className="absolute -bottom-4 -right-4 h-16 w-16 rounded-2xl bg-gradient-to-tr from-[#6366F1] to-[#8B5CF6] p-0.5 shadow-xl shadow-purple-500/30">
                <div className="h-full w-full rounded-2xl bg-[#090D1A] flex items-center justify-center text-white">
                  <FolderGit2 className="h-7 w-7 text-purple-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. FOUR METRICS CARDS matching Image 1                   */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Repositories */}
        <div className="p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] hover:border-purple-500/30 transition-all shadow-md group">
          <div className="flex items-center justify-between mb-3">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Database className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <TrendingUp className="h-3 w-3" /> +2
            </span>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-extrabold text-white tracking-tight">
              {stats.totalRepositories}
            </h3>
            <p className="text-xs text-[#94A3B8]">Total Repositories</p>
          </div>
          {/* Subtle Sparkline SVG */}
          <div className="mt-3 h-5 w-full">
            <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 20">
              <path d="M0,15 Q25,18 50,8 T100,2" fill="none" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 2: Indexed Repositories */}
        <div className="p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] hover:border-emerald-500/30 transition-all shadow-md group">
          <div className="flex items-center justify-between mb-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <TrendingUp className="h-3 w-3" /> +1
            </span>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-extrabold text-white tracking-tight">
              {stats.indexedRepositories}
            </h3>
            <p className="text-xs text-[#94A3B8]">Indexed Repositories</p>
          </div>
          <div className="mt-3 h-5 w-full">
            <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 20">
              <path d="M0,17 Q30,12 60,6 T100,3" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 3: Total Files Analyzed */}
        <div className="p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] hover:border-blue-500/30 transition-all shadow-md group">
          <div className="flex items-center justify-between mb-3">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <FileText className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <TrendingUp className="h-3 w-3" /> +12%
            </span>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-extrabold text-white tracking-tight">
              {stats.totalFiles >= 1000 ? `${(stats.totalFiles / 1000).toFixed(1)}K` : stats.totalFiles}
            </h3>
            <p className="text-xs text-[#94A3B8]">Total Files Analyzed</p>
          </div>
          <div className="mt-3 h-5 w-full">
            <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 20">
              <path d="M0,14 Q35,16 65,5 T100,4" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 4: AI Questions Asked */}
        <div className="p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] hover:border-pink-500/30 transition-all shadow-md group">
          <div className="flex items-center justify-between mb-3">
            <div className="h-10 w-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <TrendingUp className="h-3 w-3" /> +24%
            </span>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-extrabold text-white tracking-tight">
              {stats.questionsAsked}
            </h3>
            <p className="text-xs text-[#94A3B8]">AI Questions Asked</p>
          </div>
          <div className="mt-3 h-5 w-full">
            <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 20">
              <path d="M0,16 Q40,14 70,8 T100,2" fill="none" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. MIDDLE ROW: Analytics / Repositories / Chat Assistant */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Col 1 (5 cols): Repository Analytics Chart */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-purple-500" />
                <h3 className="text-sm font-bold text-white">Repository Analytics</h3>
              </div>
              <div className="text-[11px] text-[#94A3B8] bg-[#141C30] px-2.5 py-1 rounded-lg border border-[#232F4A]">
                Last 30 Days ▾
              </div>
            </div>

            <div className="flex items-center gap-4 text-[11px] mb-4">
              <div className="flex items-center gap-1.5 text-[#94A3B8]">
                <div className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
                <span>Questions</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#94A3B8]">
                <div className="h-2 w-2 rounded-full bg-[#06B6D4]" />
                <span>Files Analyzed</span>
              </div>
            </div>
          </div>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="purpleGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cyanGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#1E293B',
                    borderRadius: '0.75rem',
                    fontSize: '11px',
                    color: '#F8FAFC',
                  }}
                />
                <Area type="monotone" dataKey="files" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#cyanGlow)" />
                <Area type="monotone" dataKey="questions" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#purpleGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Col 2 (4 cols): Your Repositories */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-purple-400" />
              <span>Your Repositories</span>
            </h3>
            <Link to="/repositories" className="text-xs text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {displayRepos.map((repo, idx) => (
              <div
                key={repo.id || repo._id || idx}
                onClick={() => navigate(`/repositories/${repo.id || repo._id}`)}
                className="p-3 rounded-xl bg-[#12192C] hover:bg-[#18233C] border border-[#1E293B] hover:border-purple-500/40 cursor-pointer transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {getLanguageIcon(repo.primaryLanguage || repo.language)}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate group-hover:text-purple-300 transition-colors">
                      {repo.name}
                    </p>
                    <p className="text-[10px] text-[#64748B]">
                      {repo.updatedAt ? `Updated ${repo.updatedAt}` : 'Updated recently'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {repo.status === 'indexed' ? (
                    <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      Indexed
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                      <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                      Indexing...
                    </span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/repositories/${repo.id || repo._id}`);
                    }}
                    className="p-1 rounded-lg text-[#64748B] hover:text-white"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsImportModalOpen(true)}
            className="w-full mt-3 border-dashed border-[#232F4A] hover:border-purple-500/40 text-xs text-[#94A3B8] hover:text-white"
          >
            + Import another repository
          </Button>
        </div>

        {/* Col 3 (3 cols): AI Chat Assistant Quick Widget */}
        <div className="lg:col-span-3 p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-purple-400" />
              <span>AI Chat Assistant</span>
            </h3>
            <button
              onClick={() => navigate('/chat')}
              className="p-1 rounded-lg text-[#64748B] hover:text-white transition-colors"
              title="Open Full Chat"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Bot Bubble */}
          <div className="p-3.5 rounded-xl bg-[#12192C] border border-[#1E293B] mb-3">
            <div className="flex items-start gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white flex-shrink-0 text-xs shadow-md">
                🤖
              </div>
              <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                Ask anything about your codebase... I can help you understand, review, and improve your project.
              </p>
            </div>
          </div>

          {/* Quick Prompts */}
          <div className="space-y-1.5 mb-3">
            {[
              'Explain this project',
              'Find potential bugs',
              'Review my code',
            ].map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleQuickPromptClick(prompt)}
                className="w-full text-left py-1.5 px-2.5 rounded-lg bg-[#141C30] hover:bg-[#1A2540] border border-[#1E293B] text-[10px] text-[#94A3B8] hover:text-white transition-colors flex items-center justify-between group"
              >
                <span>{prompt}</span>
                <Sparkles className="h-2.5 w-2.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form onSubmit={handleQuickQuestionSubmit} className="relative">
            <input
              type="text"
              placeholder="Type your question..."
              value={quickQuestion}
              onChange={(e) => setQuickQuestion(e.target.value)}
              className="w-full pl-3 pr-10 py-2 rounded-xl bg-[#12192C] border border-[#1E293B] text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-purple-500 shadow-inner"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white shadow-sm transition-colors"
            >
              <Send className="h-3 w-3" />
            </button>
          </form>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 4. BOTTOM ROW: Recent Activity / Upgrade / Code Review    */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bottom Col 1 (4 cols): Recent Activity */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-400" />
              <span>Recent Activity</span>
            </h3>
            <span className="text-xs text-purple-400 cursor-pointer hover:text-purple-300 font-medium">
              View All →
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Activity 1 */}
            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-[#12192C] border border-[#1E293B]">
              <div className="h-7 w-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-white text-[11px] truncate">Repository indexed successfully</p>
                <p className="text-[10px] text-[#64748B] mt-0.5">awesome-react • 2h ago</p>
              </div>
            </div>

            {/* Activity 2 */}
            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-[#12192C] border border-[#1E293B]">
              <div className="h-7 w-7 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-white text-[11px] truncate">New chat session</p>
                <p className="text-[10px] text-[#64748B] mt-0.5">About authentication flow • 3h ago</p>
              </div>
            </div>

            {/* Activity 3 */}
            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-[#12192C] border border-[#1E293B]">
              <div className="h-7 w-7 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Code2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-white text-[11px] truncate">Code review completed</p>
                <p className="text-[10px] text-[#64748B] mt-0.5">node-api • 1d ago</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Col 2 (4 cols): Upgrade to Pro Card */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-gradient-to-b from-[#12192E] to-[#0A0E1A] border border-[#1E293B] shadow-md flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center gap-4 mb-4">
            {/* Isometric 3D Server Icon */}
            <div className="h-14 w-14 rounded-2xl bg-[#172038] border border-[#2B3958] flex items-center justify-center text-purple-400 shadow-xl flex-shrink-0">
              <Server className="h-7 w-7 text-purple-400 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Upgrade to Pro</h3>
              <p className="text-xs text-[#94A3B8] mt-1 leading-snug">
                Unlock advanced features, priority processing and more.
              </p>
            </div>
          </div>

          <div className="space-y-2 mb-4 text-[11px] text-[#CBD5E1]">
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
              <span>Unlimited repository vector indexing</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
              <span>Automated PR security scanning & review</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
              <span>Full Gemini 2.5 Flash grounded reasoning</span>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => alert('DevMind AI Pro is included in your active developer workspace!')}
            className="w-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-white shadow-lg shadow-purple-600/30 font-semibold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5"
          >
            <span>Upgrade Now</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Bottom Col 3 (4 cols): Code Review Overview */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0E1424] border border-[#1B2338] shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Code Review Overview</span>
            </h3>
            <Link to="/review" className="text-xs text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1">
              <span>View Report</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex items-center justify-between gap-4 py-2">
            {/* Radial Score Gauge */}
            <div className="relative h-28 w-28 flex items-center justify-center">
              <svg className="h-full w-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#1E293B"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#06B6D4"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="251.2"
                  strokeDashoffset="20"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-extrabold text-white">92%</span>
                <span className="text-[9px] text-[#64748B] font-medium leading-tight">Code Quality<br />Score</span>
              </div>
            </div>

            {/* Findings Breakdown by Severity matching Image 1 */}
            <div className="space-y-2 text-xs flex-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="text-[#94A3B8]">Critical</span>
                </div>
                <span className="font-bold text-white">2</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-orange-500" />
                  <span className="text-[#94A3B8]">Major</span>
                </div>
                <span className="font-bold text-white">5</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-yellow-400" />
                  <span className="text-[#94A3B8]">Minor</span>
                </div>
                <span className="font-bold text-white">12</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-400" />
                  <span className="text-[#94A3B8]">Info</span>
                </div>
                <span className="font-bold text-white">8</span>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/review')}
            className="w-full border-[#232F4A] hover:bg-[#131B2E] text-xs text-purple-300 hover:text-white"
          >
            Launch Full Security Scan
          </Button>
        </div>
      </div>

      {/* Modal */}
      <ImportRepositoryModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          setIsImportModalOpen(false);
          fetchDashboardData();
        }}
      />
    </div>
  );
};
